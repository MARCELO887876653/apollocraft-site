import { createHash, randomUUID } from "node:crypto";
import { readFile, writeFile, rename } from "node:fs/promises";
import { parseArgs } from "node:util";

const targets = {
  preview: {
    convex: "https://quiet-rabbit-169.convex.cloud",
    store: "https://apollocraft-hln93v-preview.freebuff.site",
    upload: "https://uploads-preview.apolloshop.online/upload",
    media: "https://media-preview.apolloshop.online",
  },
  production: {
    convex: "https://expert-peacock-641.convex.cloud",
    store: "https://www.apolloshop.online",
    upload: "https://uploads.apolloshop.online/upload",
    media: "https://media.apolloshop.online",
  },
};
const tables = ["products", "categories", "banners", "posts", "settings"];
const maxInput = 5 * 1024 * 1024;
const maxOutput = 768 * 1024;
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function request(label, url, options = {}) {
  const response = await fetch(url, {
    ...options,
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 429)
    throw new Error(`${label}: HTTP 429. Retome depois da renovação da cota.`);
  return response;
}

async function boundedBytes(response, limit) {
  if (
    !response.body ||
    Number(response.headers.get("Content-Length")) > limit
  ) {
    await response.body?.cancel();
    return null;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > limit) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

function hasChunk(bytes, type, offset, littleEndian) {
  while (offset + 8 <= bytes.length) {
    const length = littleEndian
      ? bytes.readUInt32LE(offset + 4)
      : bytes.readUInt32BE(offset);
    const nameOffset = littleEndian ? offset : offset + 4;
    if (bytes.toString("ascii", nameOffset, nameOffset + 4) === type)
      return true;
    offset += littleEndian ? 8 + length + (length % 2) : 12 + length;
  }
  return false;
}

function staticFormat(bytes) {
  if (bytes.length < 12) return null;
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])))
    return "image/jpeg";
  if (
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return hasChunk(bytes, "acTL", 8, false) ? null : "image/png";
  }
  if (
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return hasChunk(bytes, "ANIM", 12, true) ? null : "image/webp";
  }
  return null;
}

function storageUrl(target, url) {
  return (
    url.startsWith(target.convex + "/") &&
    /^\/api\/storage\/[a-zA-Z0-9-]+$/.test(url.slice(target.convex.length))
  );
}

function mediaHash(target, url) {
  return typeof url === "string" && url.startsWith(target.media + "/")
    ? /^\/public\/images\/([a-f0-9]{64})\.webp$/.exec(
        url.slice(target.media.length),
      )?.[1]
    : undefined;
}

async function readCheckpoint(path, targetName) {
  const empty = { target: targetName, byUrl: {}, byHash: {}, skipped: {} };
  try {
    const state = JSON.parse(await readFile(path, "utf8"));
    if (state.target !== targetName)
      throw new Error("Checkpoint de outro ambiente.");
    return state;
  } catch (error) {
    if (error.code === "ENOENT") return empty;
    throw error;
  }
}

async function saveCheckpoint(path, state) {
  const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(state, null, 2) + "\n", {
    mode: 0o600,
  });
  await rename(temporary, path);
}

async function run() {
  const { values } = parseArgs({
    options: {
      target: { type: "string" },
      apply: { type: "boolean" },
      "rollback-batch": { type: "string" },
      product: { type: "string", multiple: true },
      "max-uploads": { type: "string", default: "10" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log(
      "Uso: node scripts/migrate-media-to-r2.mjs --target preview|production [--product ID] [--apply] [--max-uploads 10] [--rollback-batch ID]",
    );
    return;
  }
  if (!Object.hasOwn(targets, values.target))
    throw new Error("Informe --target preview ou --target production.");
  if (values.apply && values["rollback-batch"]) {
    throw new Error("Escolha aplicação ou reversão.");
  }
  const maxUploads = Number(values["max-uploads"]);
  if (!Number.isSafeInteger(maxUploads) || maxUploads < 1)
    throw new Error("--max-uploads exige um inteiro positivo.");
  const token = process.env.CONVEX_ADMIN_TOKEN;
  if (!token || !/^[\w.-]+$/.test(token))
    throw new Error(
      "Forneça o JWT da sessão administrativa em CONVEX_ADMIN_TOKEN.",
    );
  const target = targets[values.target];
  const checkpoint = `.media-migration-${values.target}.json`;
  const state = values.apply
    ? await readCheckpoint(checkpoint, values.target)
    : null;
  const verified = new Set();
  const seen = new Set();
  const skipped = new Map(Object.entries(state?.skipped ?? {}));
  let uploads = 0;
  let deduplicated = 0;
  let changed = 0;
  let referenceCount = 0;
  const replacements = [];

  async function convex(kind, name, args) {
    const response = await request("Convex", `${target.convex}/api/${kind}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        path: `mediaMigration:${name}`,
        args,
        format: "json",
      }),
    });
    if (!response.ok)
      throw new Error(`Convex ${name}: HTTP ${response.status}.`);
    const result = await response.json();
    if (result.status !== "success") {
      throw new Error(
        `Convex recusou ${name}. Confira o deployment e a sessão administrativa.`,
      );
    }
    return result.value;
  }

  async function verifyObject(url) {
    const objectHash = mediaHash(target, url);
    if (!objectHash) throw new Error("URL de mídia fora do destino esperado.");
    if (verified.has(url)) return;
    const response = await request("Leitura pública R2", url);
    const cache = new Set(
      (response.headers.get("Cache-Control") ?? "")
        .toLowerCase()
        .split(",")
        .map((part) => part.trim()),
    );
    if (
      !response.ok ||
      response.headers.get("Content-Type")?.split(";")[0] !== "image/webp" ||
      !["public", "max-age=31536000", "immutable"].every((part) =>
        cache.has(part),
      )
    ) {
      await response.body?.cancel();
      throw new Error(
        `WebP indisponível ou com cache inesperado no domínio de mídia (HTTP ${response.status}).`,
      );
    }
    const bytes = await boundedBytes(response, maxOutput);
    if (
      !bytes ||
      staticFormat(bytes) !== "image/webp" ||
      hash(bytes) !== objectHash
    ) {
      throw new Error("O conteúdo publicado não corresponde ao WebP esperado.");
    }
    verified.add(url);
    console.log(
      JSON.stringify({
        object: url,
        bytes: bytes.length,
        sha256: objectHash,
        http: response.status,
        cacheControl: response.headers.get("Cache-Control"),
        cacheStatus: response.headers.get("CF-Cache-Status"),
      }),
    );
  }

  async function skipImage(url, reason) {
    skipped.set(url, reason);
    state.skipped = Object.fromEntries(skipped);
    await saveCheckpoint(checkpoint, state);
    return null;
  }

  async function prepareObject(oldUrl) {
    if (state.byUrl[oldUrl]) {
      deduplicated++;
      return state.byUrl[oldUrl];
    }
    const original = await request("Convex Storage", oldUrl);
    if (original.status === 404 || original.status === 410) {
      await original.body?.cancel();
      return await skipImage(oldUrl, "origem indisponível");
    }
    if (!original.ok)
      throw new Error(`Convex Storage: HTTP ${original.status}.`);
    const bytes = await boundedBytes(original, maxInput);
    const mime = bytes && staticFormat(bytes);
    if (!mime) {
      return await skipImage(
        oldUrl,
        bytes?.length
          ? "formato incompatível ou animado"
          : "arquivo acima de 5 MiB ou vazio",
      );
    }
    const inputHash = hash(bytes);
    let url = state.byHash[inputHash];
    if (url) {
      deduplicated++;
    } else {
      uploads++;
      const response = await request("Worker de upload", target.upload, {
        method: "POST",
        headers: {
          Origin: target.store,
          Authorization: `Bearer ${token}`,
          "Content-Type": mime,
        },
        body: bytes,
      });
      if (response.status === 413 || response.status === 415) {
        await response.body?.cancel();
        return await skipImage(
          oldUrl,
          `Worker recusou a imagem (HTTP ${response.status})`,
        );
      }
      // O Worker também usa 422 para falha na transformação. Pare e preserve o item para diagnóstico.
      if (!response.ok) {
        const { error } = (await response.json().catch(() => null)) ?? {};
        const detail =
          typeof error === "string" ? ` ${error.slice(0, 200)}` : "";
        throw new Error(`Worker de upload: HTTP ${response.status}.${detail}`);
      }
      const result = await response.json();
      if (
        result.contentType !== "image/webp" ||
        !mediaHash(target, result.url)
      ) {
        throw new Error("Resposta de upload inválida.");
      }
      url = result.url;
      console.log(
        JSON.stringify({
          uploadHttp: response.status,
          original: oldUrl,
          bytes: bytes.length,
          sha256: inputHash,
        }),
      );
    }
    await verifyObject(url);
    state.byUrl[oldUrl] = url;
    state.byHash[inputHash] = url;
    await saveCheckpoint(checkpoint, state);
    return url;
  }

  console.log(
    `${values.apply ? "Aplicação" : "Inventário de leitura"} em ${values.target}.`,
  );
  async function* pages() {
    if (values.product?.length) {
      yield await convex("query", "getProductReferences", {
        ids: [...new Set(values.product)],
      });
      return;
    }
    for (const table of tables) {
      let cursor = null;
      while (true) {
        const page = await convex("query", "listReferences", {
          table,
          paginationOpts: { cursor, numItems: 20 },
        });
        yield page.entries;
        if (page.isDone) break;
        cursor = page.continueCursor;
      }
    }
  }
  if (values["rollback-batch"]) {
    const batch = values["rollback-batch"];
    console.log(
      JSON.stringify({
        batch,
        ...(await convex("mutation", "rollbackBatch", { batch })),
      }),
    );
    return;
  }
  if (state?.pendingBatch) {
    const batch = state.pendingBatch;
    const result = await convex("mutation", "rollbackBatch", { batch });
    delete state.pendingBatch;
    await saveCheckpoint(checkpoint, state);
    console.log(
      JSON.stringify({ batch, ...result, pendingBatchRecovered: true }),
    );
    return;
  }
  scan: for await (const entries of pages()) {
    for (const { id, urls, referenceCount: entryCount } of entries) {
      referenceCount += entryCount;
      for (const oldUrl of urls) {
        if (!storageUrl(target, oldUrl))
          throw new Error("Origem inesperada no inventário.");
        seen.add(oldUrl);
        if (!values.apply || skipped.has(oldUrl)) continue;
        const newUrl = await prepareObject(oldUrl);
        if (newUrl) {
          await verifyObject(newUrl);
          replacements.push({ id, oldUrl, newUrl });
        }
        if (uploads >= maxUploads || replacements.length >= 20) break scan;
      }
    }
  }
  if (!values.apply) {
    let bytes = 0;
    let unknownSizes = 0;
    for (const url of seen) {
      const response = await request("Metadados do Convex Storage", url, {
        method: "HEAD",
      });
      const sizeHeader = response.headers.get("Content-Length");
      const size = Number(sizeHeader);
      if (
        !response.ok ||
        !sizeHeader ||
        !Number.isSafeInteger(size) ||
        size < 0
      ) {
        unknownSizes++;
        continue;
      }
      bytes += size;
    }
    console.log(
      JSON.stringify({
        images: seen.size,
        references: referenceCount,
        knownBytes: bytes,
        knownMB: bytes / 1_000_000,
        unknownSizes,
      }),
    );
  }
  if (replacements.length) {
    const batch = randomUUID();
    state.pendingBatch = batch;
    await saveCheckpoint(checkpoint, state);
    console.log(JSON.stringify({ batch, proposed: replacements.length }));
    try {
      const results = await convex("mutation", "applyBatch", {
        batch,
        replacements,
      });
      results.forEach((result, index) => {
        changed += result.changed;
        console.log(
          JSON.stringify({ batch, ...replacements[index], ...result }),
        );
      });
    } catch (error) {
      const rollback = await convex("mutation", "rollbackBatch", { batch });
      console.log(JSON.stringify({ batch, ...rollback, rolledBack: true }));
      delete state.pendingBatch;
      await saveCheckpoint(checkpoint, state);
      throw error;
    }
    delete state.pendingBatch;
    await saveCheckpoint(checkpoint, state);
  }
  console.log(
    `${seen.size} URLs de origem encontradas, ${uploads} tentativas de upload, ${deduplicated} reaproveitamentos, ${changed} referências trocadas.`,
  );
  if (uploads >= maxUploads || replacements.length >= 20)
    console.log(
      "Limite desta execução atingido. Use o mesmo checkpoint para retomar.",
    );
  for (const [url, reason] of skipped)
    console.log(`Preservada: ${url} (${reason}).`);
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
