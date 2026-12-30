---
name: loja-ui
description: Visual da ApolloCraft Shop. Usar ao mexer em página, card, botão, menu, checkout ou animação da loja.
---

# Loja — interface

Identidade fechada: fundo navy, texto claro, um acento azul-gelo, fonte Outfit. Não inventar outra paleta, nem gradiente roxo, nem cursor personalizado.

Skills de terceiros (pacotes soltos no GitHub) não entram no repositório. O que vale daqui foi filtrado de práticas públicas de interface (Addy Osmani / engenharia de UI) e de motion: só o que cabe nesta loja.

## O que não fazer

- Não animar blur grande em loop.
- Não usar `transition-all`. Animar só transform, opacity, cor, borda ou sombra.
- Não colocar blur de entrada em lista de produtos.
- Não abrir consulta nova no Convex só para enfeitar a tela.
- Não usar emoji no lugar de ícone de interface. A loja usa lucide.
- Não espremer o card horizontal (`ProductCard`) em duas colunas no celular. Uma coluna no telefone, duas no tablet, três no desktop. Card quadrado de categoria pode ficar em duas colunas.

## Movimento

- Entrada: opacidade + 12px, uma vez, até 400ms.
- Botão ao toque: scale 0.96, 150ms. Nunca menor que 0.95.
- Alvo de toque de pelo menos 44px.
- Respeitar `prefers-reduced-motion`.
- Foco visível no teclado. O link "Pular para o conteúdo" fica no layout.

## Hierarquia

Uma ação principal por tela. Estado vazio, carregando e erro fazem parte da tela.
