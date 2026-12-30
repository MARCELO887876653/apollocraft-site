import { useAuthToken } from "@convex-dev/auth/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

// ─────────────────────────────────────────────────────────────
// Upload de imagens do painel.
//
// Em produção e no preview usamos o Worker de mídia (Cloudflare) quando o
// domínio está na lista: ele reencoda em WebP, guarda no R2 com cache
// imutável e devolve a URL de `media.apolloshop.online`. Em qualquer outro
// domínio (localhost, hospedagens alternativas) o upload segue pelo Convex
// Storage como antes.
//
// ─────────────────────────────────────────────────────────────

const uploadEndpoints = new Map([
  ["https://www.apolloshop.online", "https://uploads.apolloshop.online/upload"],
  ["https://apollocraft-hln93v-preview.freebuff.site", "https://uploads-preview.apolloshop.online/upload"],
]);

function resolveUploadEndpoint(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return uploadEndpoints.get(window.location.origin);
}

export const publicImageAccept = resolveUploadEndpoint()
  ? "image/jpeg,image/png,image/webp"
  : "image/*,.gif";

export function usePublicImageUpload() {
  const token = useAuthToken();
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const finalizeUpload = useMutation(api.files.finalizeUpload);

  const uploadToConvexStorage = async (
    file: File,
  ): Promise<{ url: string; contentType: string }> => {
    const postUrl = await generateUploadUrl();
    const response = await fetch(postUrl, {
      method: "POST",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file,
    });
    if (!response.ok) throw new Error("Falha ao enviar a imagem.");
    const { storageId } = (await response.json()) as { storageId: string };
    const { url } = await finalizeUpload({ storageId: storageId as never });
    return { url, contentType: file.type };
  };

  return async (file: File): Promise<{ url: string; contentType: string }> => {
    const endpoint = resolveUploadEndpoint();
    const allowedTypes = endpoint ? ["image/jpeg", "image/png", "image/webp"] : null;

    if (endpoint) {
      if (!allowedTypes!.includes(file.type)) {
        throw new Error("Use JPG, PNG ou WebP. Novos GIFs não são aceitos.");
      }
    } else if (!file.type.startsWith("image/")) {
      throw new Error("Selecione uma imagem.");
    }

    const maxMb = !endpoint && file.type === "image/gif" ? 8 : 5;
    if (!file.size || file.size > maxMb * 1024 * 1024) {
      throw new Error(`Selecione uma imagem de até ${maxMb} MB.`);
    }

    if (endpoint) {
      if (!token) throw new Error("Entre no painel para enviar imagens.");
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          credentials: "omit",
          redirect: "error",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": file.type },
          body: file,
        });
        if (response.ok) {
          const result = (await response.json()) as { url: string; contentType: string };
          if (result?.url) return result;
        } else if (response.status !== 503) {
          // 403/413/415/422/429/409: erro real do Worker (permissão, tamanho,
          // formato, cota). Mostra a mensagem sem cair para o Storage.
          const result = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(result?.error || "Falha ao enviar a imagem.");
        }
      } catch (e) {
        // Erro de rede ou 503 (Worker/backend ainda sem a rota de reserva):
        // cai para o Convex Storage para o painel não ficar sem upload.
        if (!(e instanceof TypeError)) throw e;
      }
    }

    return await uploadToConvexStorage(file);
  };
}
