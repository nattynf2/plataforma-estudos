# Mundo da Nat: plataforma de estudos

App instalável (PWA) com exercícios de porcentagem. Funciona no navegador, instala no celular e no computador e roda offline.

## Testar no computador

```bash
cd plataforma-estudos
python3 -m http.server 8000
```

Abra http://localhost:8000. O service worker funciona em `localhost`, então dá para testar o modo offline e a instalação no Chrome (ícone de instalar na barra de endereço).

## Publicar (necessário para instalar no celular)

O app precisa estar num endereço **https**. Qualquer hospedagem de arquivos estáticos serve:

- **Netlify Drop**: arraste a pasta `plataforma-estudos` para https://app.netlify.com/drop.
- **GitHub Pages**: crie um repositório, envie os arquivos e ative Pages em *Settings → Pages*.

## Instalar

- **Android (Chrome)**: abra o site e toque em **Instalar app** no topo (ou menu ⋮ → *Instalar app*).
- **iPhone/iPad (Safari)**: toque em **Instalar app** para ver o passo a passo: Compartilhar → *Adicionar à Tela de Início*.
- **Computador (Chrome/Edge)**: botão **Instalar app** ou ícone na barra de endereço.

## Atualizar o app

Depois de alterar qualquer arquivo, aumente `VERSAO` em `sw.js` (ex.: `caderno-v2`). Quem já instalou verá o aviso "Nova versão disponível" com o botão **Atualizar**.
Se adicionar arquivos novos (ex.: um módulo), inclua-os na lista `ARQUIVOS` do `sw.js`.

## Estrutura

| Arquivo | Função |
|---|---|
| `index.html` | página do app |
| `css/style.css` | visual |
| `js/util.js` | funções compartilhadas (sorteio, leitura de números, formatação) |
| `js/modulos/porcentagem.js` | conteúdo do módulo: tópicos, teoria e geradores de exercícios |
| `js/app.js` | interface: praticar, lista de 10, progresso |
| `js/pwa.js` | instalação, offline e aviso de atualização |
| `sw.js` | service worker (cache offline) |
| `manifest.webmanifest` | nome, cores e ícones do app |
| `icons/` | ícones; gerados por `python3 tools/gerar_icones.py` |

Para uma nova matéria, crie `js/modulos/<materia>.js` no mesmo formato de `porcentagem.js`.
