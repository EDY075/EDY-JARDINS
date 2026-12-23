<h1 align="center">EDY JARDINS</h1>

<p align="center">
  Um passeio por 18 andares nos Jardins, em São Paulo.<br>
  Escolha uma planta, caminhe pelos ambientes em 3D e veja a luz mudar das 7h às 19h.
</p>

<p align="center">
  <a href="https://edy-jardins.edy-scanurl-family-worker.workers.dev/"><strong>Visitar o edifício</strong></a> ·
  <a href="https://raw.githubusercontent.com/EDY075/EDY-JARDINS/main/docs/media/edy-jardins.mp4">Vídeo em Full HD · 10 s</a> ·
  <a href="docs/guias/visita.md">Guia da visita</a>
</p>

<p align="center">
  <a href="https://edy-jardins.edy-scanurl-family-worker.workers.dev/"><img src="docs/media/edy-jardins.gif" width="880" alt="Da fachada à planta do 11º andar, seguida do passeio pela varanda e da transição entre manhã e noite"></a>
</p>

## Tecnologias

<p>
  <img src="https://img.shields.io/badge/HTML5-173432?style=flat-square&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS-173432?style=flat-square&logo=css&logoColor=white" alt="CSS">
  <img src="https://img.shields.io/badge/JavaScript-173432?style=flat-square&logo=javascript&logoColor=F7DF1E" alt="JavaScript">
  <img src="https://img.shields.io/badge/Three.js-173432?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js">
  <img src="https://img.shields.io/badge/WebGL_2-173432?style=flat-square&logo=webgl&logoColor=white" alt="WebGL 2">
  <img src="https://img.shields.io/badge/Cloudflare_Workers-173432?style=flat-square&logo=cloudflare&logoColor=F38020" alt="Cloudflare Workers">
</p>

A interface usa HTML, CSS e JavaScript. Three.js e WebGL 2 renderizam as plantas e os interiores. O Canvas aplica a luz simulada às fotos. O projeto usa Node.js, esbuild e Sharp na compilação, Playwright e axe-core nos testes.

<details>
<summary><strong>Ver a experiência no celular</strong></summary>

<p align="center">
  <img src="docs/media/planta.jpg" width="31%" alt="Planta da cobertura">
  <img src="docs/media/piscina.jpg" width="31%" alt="Passeio pela piscina às 7h">
  <img src="docs/media/noite.jpg" width="31%" alt="Terraço às 19h">
</p>
</details>

<details>
<summary><strong>Como executar</strong></summary>

Use Node.js 22.12 ou superior e npm. Os testes também usam o Google Chrome.

```sh
git clone https://github.com/EDY075/EDY-JARDINS.git
cd EDY-JARDINS
npm ci
npm run build
npm test
npm run dev
```

O Wrangler informa o endereço local. Após a compilação, abra `index.html` na raiz para explorar a versão offline.

[Arquitetura e publicação](docs/guias/desenvolvimento.md) · [Testes](docs/guias/testes.md) · [Licenças](licencas/)

</details>

---

**Edmilson Gomes** · Projeto conceitual. As imagens, a localização e a simulação de luz são ilustrativas.
