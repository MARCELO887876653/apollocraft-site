/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { createHmac } from "node:crypto";
import { afterEach, describe, expect, test, vi } from "vitest";
import schema from "../schema";
import { api, internal } from "../_generated/api";

const modules = import.meta.glob(["../**/*.ts", "!../**/*.test.ts"]);

type T = ReturnType<typeof convexTest>;

function identity(subject: string) {
  return { subject, issuer: "test", tokenIdentifier: `test|${subject}` };
}

const MP_PIX = {
  id: 987654321,
  point_of_interaction: {
    transaction_data: {
      qr_code: "00020126580014br.gov.bcb.pix-copia-e-cola",
      qr_code_base64: "iVBORw0KGgo=",
      ticket_url: "https://mercadopago/ticket/987654321",
    },
  },
};

async function seedOrder(t: T, opts: { withOwner?: boolean; webhookSecret?: string } = {}) {
  return await t.run(async (ctx) => {
    const now = Date.now();
    const productId = await ctx.db.insert("products", {
      name: "KIT DUO",
      slug: "kit-duo",
      images: [],
      tags: [],
      priceCents: 2199,
      stock: 0,
      unlimitedStock: true,
      active: true,
      featured: false,
      popular: false,
      hidden: false,
      minQty: 1,
      maxQty: 99,
      order: 0,
      benefits: [],
      salesCount: 0,
      delivery: { type: "none", showToCustomer: true },
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("settings", {
      key: "gateway_mercadopago",
      value: {
        accessToken: "TEST-MP-TOKEN",
        ...(opts.webhookSecret ? { webhookSecret: opts.webhookSecret } : {}),
      },
      updatedAt: now,
    });
    await ctx.db.insert("settings", {
      key: "store",
      value: { name: "ApolloCraft Shop" },
      updatedAt: now,
    });
    const ownerId = opts.withOwner
      ? await ctx.db.insert("users", { name: "Cliente", email: "ccoffezera@gmail.com" })
      : null;
    const orderId = await ctx.db.insert("orders", {
      number: "#MAT2ZDZB",
      customerName: "Cliente",
      customerEmail: "ccoffezera@gmail.com",
      items: [
        { productId, name: "KIT DUO", unitPriceCents: 2199, quantity: 1, totalCents: 2199 },
      ],
      subtotalCents: 2199,
      discountCents: 0,
      totalCents: 2199,
      paymentStatus: "pending",
      deliveryStatus: "pending",
      statusHistory: [],
      accessToken: "tok-pedido",
      createdAt: now,
      updatedAt: now,
    });
    return { orderId, ownerId };
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("payments.createPixPayment", () => {
  test("com o token do pedido, cria o PIX e devolve o QR Code/copia e cola", async () => {
    const t = convexTest(schema, modules);
    const { orderId } = await seedOrder(t);
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(MP_PIX), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const res: any = await t.action(api.payments.createPixPayment, {
      orderId,
      token: "tok-pedido",
    });

    expect(res.alreadyPaid).toBe(false);
    expect(res.qrCode).toBe(MP_PIX.point_of_interaction.transaction_data.qr_code);
    expect(res.qrCodeBase64).toBe(MP_PIX.point_of_interaction.transaction_data.qr_code_base64);

    // O gateway precisa receber o valor do pedido (R$ 21,99).
    const init = (fetchMock.mock.calls[0] as any[])[1];
    expect(init.headers.Authorization).toBe("Bearer TEST-MP-TOKEN");
    expect(JSON.parse(init.body).transaction_amount).toBe(21.99);

    // O pedido passa a ter a cobrança e o QR fica disponível na tela.
    const view: any = await t.query(api.orders.getByNumber, {
      number: "#MAT2ZDZB",
      token: "tok-pedido",
    });
    expect(view.gatewayPaymentId).toBe("987654321");
    expect(view.pixQrCode).toBe(MP_PIX.point_of_interaction.transaction_data.qr_code);
    expect(view.pixQrCodeBase64).toBe(MP_PIX.point_of_interaction.transaction_data.qr_code_base64);
  });

  test("o dono logado pode gerar o PIX sem token no link", async () => {
    const t = convexTest(schema, modules);
    const { orderId, ownerId } = await seedOrder(t, { withOwner: true });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(MP_PIX), { status: 201 })),
    );

    const res: any = await t
      .withIdentity(identity(ownerId!))
      .action(api.payments.createPixPayment, { orderId });
    expect(res.qrCode).toBe(MP_PIX.point_of_interaction.transaction_data.qr_code);
  });

  test("sem token e sem ser o dono, nega antes de chamar o Mercado Pago", async () => {
    const t = convexTest(schema, modules);
    const { orderId } = await seedOrder(t);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      t.action(api.payments.createPixPayment, { orderId }),
    ).rejects.toThrow(/Acesso negado/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("confirmação PIX com Mercado Pago simulado", () => {
  async function createPendingPayment(webhookSecret?: string) {
    const t = convexTest(schema, modules);
    const { orderId } = await seedOrder(t, { webhookSecret });
    const gateway = vi.fn<typeof fetch>(async (_input, options) =>
      options?.method === "POST"
        ? Response.json(MP_PIX, { status: 201 })
        : Response.json({ id: MP_PIX.id, status: "approved", transaction_amount: 21.99 }),
    );
    vi.stubGlobal("fetch", gateway);
    await t.action(api.payments.createPixPayment, { orderId, token: "tok-pedido" });
    return { t, gateway, readOrder: () => t.run(ctx => ctx.db.get(orderId)) };
  }

  const body = JSON.stringify({ type: "payment", data: { id: String(MP_PIX.id) } });
  const requestId = "webhook-test";
  const timestamp = "1798660800";
  const signature = createHmac("sha256", "local-test-secret")
    .update(`id:${MP_PIX.id};request-id:${requestId};ts:${timestamp};`)
    .digest("hex");

  test.each([true, false])("o webhook confirma o PIX uma só vez (segredo configurado: %s)", async (signed) => {
    const { t, gateway, readOrder } = await createPendingPayment(signed ? "local-test-secret" : undefined);
    const sendEvent = () => t.fetch("/webhooks/mercadopago", {
      method: "POST",
      body,
      headers: signed
        ? { "x-request-id": requestId, "x-signature": `ts=${timestamp},v1=${signature}` }
        : { "x-request-id": requestId },
    });

    expect((await sendEvent()).status).toBe(200);
    expect(gateway).toHaveBeenLastCalledWith(
      `https://api.mercadopago.com/v1/payments/${MP_PIX.id}`,
      { headers: { Authorization: "Bearer TEST-MP-TOKEN" } },
    );
    const paidOrder = await readOrder();
    expect(paidOrder?.paymentStatus).toBe("paid");
    expect(paidOrder?.statusHistory.filter(entry => entry.status === "paid")).toHaveLength(1);

    expect((await sendEvent()).status).toBe(200);
    expect(await readOrder()).toEqual(paidOrder);
  });

  test("o handler recusa assinatura inválida antes de consultar o gateway", async () => {
    const { t, gateway, readOrder } = await createPendingPayment("local-test-secret");
    const pendingOrder = await readOrder();
    gateway.mockClear();

    expect(await t.action(api.payments.handleWebhook, {
      body, requestId, signatureHeader: `ts=${timestamp},v1=${"0".repeat(64)}`,
    })).toEqual({ ok: false, code: 401 });
    const response = await t.fetch("/webhooks/mercadopago", {
      method: "POST",
      body,
      headers: { "x-request-id": requestId, "x-signature": `ts=${timestamp},v1=${"0".repeat(64)}` },
    });
    // O endpoint confirma recebimento; o handler ainda impede o processamento.
    expect(response.status).toBe(200);
    expect(gateway).not.toHaveBeenCalled();
    expect(await readOrder()).toEqual(pendingOrder);
  });

  test("a reconciliação confirma um PIX pendente mesmo sem webhook", async () => {
    const { t, readOrder } = await createPendingPayment();
    expect((await readOrder())?.paymentStatus).toBe("pending");

    expect(await t.action(internal.payments.reconcilePending, {})).toMatchObject({ checked: 1, synced: 1 });
    expect((await readOrder())?.paymentStatus).toBe("paid");
    expect(await t.action(internal.payments.reconcilePending, {})).toMatchObject({ checked: 0, synced: 0 });
  });
});
