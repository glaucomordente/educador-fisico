# Educador físico

App web instalável de treino de academia, em português. Depois da primeira abertura, funciona sem internet.

- Treinos, histórico e ajustes ficam só no celular (IndexedDB). Este repositório não contém dados de ninguém.
- Sem etapa de compilação: `index.html`, `app.js` (telas), `logica.js` (regras), `dados.js` (armazenamento).

## Depois de mudar algo

    python3 ferramentas/publicar.py           # refaz ícones e sw.js (precisa do Pillow)
    node --test ferramentas/testar_logica.mjs
    node ferramentas/testar_app.cjs           # precisa do playwright

## Créditos

- Exercícios: [exercicios-bd-ptbr](https://github.com/gugeldev/exercicios-bd-ptbr) (CC0), com nomes e parte das instruções revisados.
- Fonte Archivo (OFL), Preact (MIT) e HTM (Apache 2.0). Licenças em `fontes/` e `lib/`.
