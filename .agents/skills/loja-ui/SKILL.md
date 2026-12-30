---
name: loja-ui
description: Visual da ApolloCraft Shop. Usar ao mexer em página, card, botão, menu, checkout ou animação da loja.
---

# Loja — interface

A loja já tem identidade: fundo navy, texto claro, um acento azul-gelo. Não inventar outra paleta, outra fonte, nem gradiente roxo.

## O que não fazer

- Não animar blur grande em loop. Isso trava o scroll no celular.
- Não usar `transition-all`. Animar só transform, opacity, cor, borda ou sombra.
- Não colocar blur de entrada em lista de produtos.
- Não abrir consulta nova no Convex só para enfeitar a tela.
- Não usar emoji no lugar de ícone. A loja usa lucide.

## Movimento

- Entrada de página: opacidade + 12px para cima, uma vez, 200–400ms.
- Botão ao toque: scale 0.96, 150ms, ease-out. Nunca menor que 0.95.
- Saída mais curta que a entrada.
- Hover de card: só translate, borda e sombra.
- Respeitar `prefers-reduced-motion` (já está no `src/index.css`).

## Hierarquia

Uma ação principal por tela. Alvo de toque de pelo menos 44px. Estado vazio, carregando e erro fazem parte da tela — não deixar bloco em branco.
