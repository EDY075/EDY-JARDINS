<p align="center">
  <img src="docs/desktop.jpg" width="100%" alt="EDY JARDINS ao entardecer com o 11º andar selecionado">
</p>

<h1 align="center">EDY JARDINS</h1>
<p align="center">Um passeio arquitetônico pelos Jardins, em São Paulo.<br>Concepção digital de <strong>Edmilson Gomes</strong>.</p>
<p align="center">
  <a href="https://edy-jardins.edy-scanurl-family-worker.workers.dev/"><strong>Visitar o edifício</strong></a> ·
  <a href="LEIA-ME.md">Guia da visita</a> ·
  <a href="VERIFICACAO.md">Testes</a> ·
  <a href="licencas/materiais.md">Materiais</a>
</p>

## Da rua à cobertura

Escolha um dos 18 andares na fachada ou entre pelo térreo e chame o elevador. Cada unidade tem uma planta interativa. A visita em primeira pessoa permite caminhar, olhar ao redor e abrir as fotos do ambiente sem perder o horário selecionado.

Para experimentar a iluminação, abra o **18º andar**, entre em **Percorrer em 3D** e selecione **Terraço e piscina**. Deslize a barra das 7h às 19h e observe a sombra do pergolado e o reflexo na água.

<p align="center">
  <img src="docs/planta.jpg" width="31%" alt="Planta da cobertura no celular">
  <img src="docs/piscina.jpg" width="31%" alt="Piscina às sete da manhã em 3D">
  <img src="docs/noite.jpg" width="31%" alt="Galeria da cobertura às dezenove horas">
</p>

## Como explorar

| Ação | Celular | Computador |
| --- | --- | --- |
| Escolher andar | Toque em Escolher andar | Clique na fachada ou na lista |
| Explorar a planta | Arraste e use a pinça | Arraste e use a roda do mouse |
| Caminhar | Controle circular | WASD ou setas |
| Olhar | Arraste a cena | Arraste ou use Q, E, R e F |
| Trocar ambiente | Ambientes | Ambientes ou G |
| Comparar horários | Arraste a bolinha ou toque na escala | Use a barra, as setas, Home e End |

A experiência respeita o movimento reduzido do dispositivo e oferece um controle próprio. Sem WebGL 2, a planta estática mantém o acesso às fotos. O projeto é conceitual. A luz é uma aproximação artística e o mapa é ilustrativo. **Planejar visita** cria um lembrete pessoal no calendário, sem reserva nem envio de dados.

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
- Three.js e WebGL 2 renderizam a planta e os 145 destinos do passeio. As fontes do modelo ficam em [fonte-3d](fonte-3d/).
- [horario.js](horario.js) compartilha o relógio entre a planta, o passeio e as fotos. [ceu.js](ceu.js) aplica a trajetória às máscaras calculadas durante o build.
- [scripts/build.mjs](scripts/build.mjs) reúne os estilos e scripts, gera nomes com hash e separa a distribuição web dos arquivos locais. As imagens e os vídeos são servidos pela própria aplicação.
- [scripts/test.mjs](scripts/test.mjs) usa Playwright e axe-core. As capturas ficam em `test-results/`. Defina `TEST_URL` para repetir o teste contra a publicação.

## Publicação

A entrega usa Cloudflare Workers Static Assets e somente a pasta `dist/`. Confira o destino em [wrangler.jsonc](wrangler.jsonc) e autentique o Wrangler na conta que administra o projeto.

```sh
npm run build
npm test
npx wrangler deploy --dry-run
npm run deploy
```

O endereço de compartilhamento vem de `homepage` em [package.json](package.json). Para uma publicação em outro domínio, defina `SITE_URL` com a URL HTTPS final antes do build. A publicação é manual. Credenciais, dependências e arquivos gerados ficam fora do Git.

## Créditos

**Edmilson Gomes** · EDY JARDINS. Consulte a [direção visual](direcao-da-fachada.md), as [notas sobre imagens e simulação](LEIA-ME.md) e as [licenças de terceiros](licencas/).
