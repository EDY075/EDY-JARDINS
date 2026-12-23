# EDY JARDINS · Desenvolvimento

## Como executar

Use Node.js 22.12 ou superior, npm e Google Chrome para os testes.

```sh
git clone https://github.com/EDY075/EDY-JARDINS.git
cd EDY-JARDINS
npm ci
npm run build
npm test
npm run dev
```

O Wrangler exibe o endereço local. Após o build, também é possível abrir o `index.html` da raiz diretamente, sem servidor. Para a distribuição offline, mantenha os arquivos gerados ao lado do HTML.

## Arquitetura

- HTML, CSS e JavaScript organizam a navegação, o elevador, a galeria e o lembrete.
- Three.js e WebGL 2 renderizam a planta e os 145 destinos do passeio. As fontes do modelo ficam em [fonte-3d](../../fonte-3d/).
- [horario.js](../../horario.js) compartilha o relógio entre a planta, o passeio e as fotos. [ceu.js](../../ceu.js) aplica a trajetória às máscaras calculadas durante o build.
- [scripts/build.mjs](../../scripts/build.mjs) reúne os estilos e scripts, gera nomes com hash e separa a distribuição web dos arquivos locais. As imagens e os vídeos são servidos pela própria aplicação.
- [scripts/test.mjs](../../scripts/test.mjs) usa Playwright e axe-core. As capturas ficam em `test-results/`. Defina `TEST_URL` para repetir o teste contra a publicação.

## Publicação

A entrega usa Cloudflare Workers Static Assets e somente a pasta `dist/`. Confira o destino em [wrangler.jsonc](../../wrangler.jsonc) e autentique o Wrangler na conta que administra o projeto.

```sh
npm run build
npm test
npx wrangler deploy --dry-run
npm run deploy
```

O endereço de compartilhamento vem de `homepage` em [package.json](../../package.json). Para uma publicação em outro domínio, defina `SITE_URL` com a URL HTTPS final antes do build. A publicação é manual. Credenciais, dependências e arquivos gerados ficam fora do Git.

## Créditos

**Edmilson Gomes** · EDY JARDINS. Consulte a [direção visual](direcao-da-fachada.md), as [notas sobre imagens e simulação](visita.md) e as [licenças de terceiros](../../licencas/).
