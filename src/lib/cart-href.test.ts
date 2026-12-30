import { describe, expect, it } from "vitest";
import { cartItemHref } from "./cart";

describe("cartItemHref", () => {
  it("abre o produto quando o item tem slug", () => {
    expect(cartItemHref("kit-duo")).toBe("/produto/kit-duo");
  });

  it("nao manda carrinho antigo sem slug para a pagina errada de catalogo generico", () => {
    expect(cartItemHref(undefined)).toBe("/loja");
    expect(cartItemHref("")).toBe("/loja");
  });

  it("nao regride para o link fixo /loja quando existe slug", () => {
    expect(cartItemHref("vip")).not.toBe("/loja");
    expect(cartItemHref("vip")).toMatch(/^\/produto\//);
  });
});
