# Educador físico

App web instalável de treino de academia, em português. Depois da primeira abertura, funciona sem internet.

- Treinos, histórico e ajustes ficam só no celular (IndexedDB). Este repositório não contém dados de ninguém.
- Sem etapa de compilação: `index.html`, `app.js` (telas), `logica.js` (regras), `dados.js` (armazenamento).

## Versão dentro do Claude

O ramo `dentro-do-claude` traz também perfil, comida, corpo (bioimpedância) e conversa. Publicado como página do claude.ai, guarda os dados na conta de quem abre e usa o Claude dessa conta, sem chave de API. `ferramentas/publicar.py` monta os arquivos em `saida-claude/`.

- `saude.js`: metas, plano de treino e leitura da bioimpedância. `ia.js`: pedidos ao Claude. `telas.js`: telas novas.
- Precisa de internet para abrir. Com o treino já aberto, as séries ficam no aparelho se a rede cair e são enviadas depois.

## Depois de mudar algo

    python3 ferramentas/publicar.py           # refaz ícones e sw.js (precisa do Pillow)
    node --test ferramentas/testar_logica.mjs
    node --test ferramentas/testar_saude.mjs
    node ferramentas/testar_claude.cjs        # Claude e conta simulados
    node ferramentas/testar_app.cjs           # precisa do playwright

## Créditos

- Exercícios: [exercicios-bd-ptbr](https://github.com/gugeldev/exercicios-bd-ptbr) (CC0), com nomes e parte das instruções revisados.
- Fonte Archivo (OFL), Preact (MIT), HTM (Apache 2.0) e PDF.js (Apache 2.0). Licenças em `fontes/` e `lib/`.
