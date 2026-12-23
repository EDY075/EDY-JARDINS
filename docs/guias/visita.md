# EDY JARDINS

Concepção digital de Edmilson Gomes. O monograma une o E de EDY ao J de Jardins. As iniciais compartilham a barra superior e a curva do J acompanha a base do E.

Na versão offline pronta ou após a [compilação do repositório](desenvolvimento.md#como-executar), abra `index.html` no Chrome ou Edge. Se recebeu o ZIP, extraia a pasta inteira antes de abrir. O site funciona sem conexão. Nenhuma instalação é necessária para visitar o projeto.

## Como explorar

- A abertura apresenta a torre em uma volta de 360°. Use **Pular abertura** ou Esc para ir à fachada. Para rever a sequência, use **Rever abertura em 360°** no rodapé. A abertura automática respeita a preferência de movimento reduzido.
- **Reduzir movimento** fica na navegação do computador, no menu do celular e no rodapé. A preferência é salva no navegador quando o armazenamento local está disponível. A configuração de acessibilidade do sistema tem prioridade. A página respeita a escolha na abertura, nos vídeos, nas transições, na rolagem e na visita.
- Na fachada, selecione **Ver à noite** ou **Ver entardecer**. A escolha acompanha a planta, as luzes internas e o panorama do passeio. Com movimento ativo, o controle ao lado pausa e retoma o cenário. Use o ícone de quatro cantos para ver a tomada inteira. No celular em pé, toque nela para ampliar e arraste para os lados. Toque novamente para reduzir. Use Voltar ou Esc para sair.
- **Entrar pelo térreo** abre a sequência da calçada, do hall e dos elevadores. Em **Chamar elevador**, toque na porta ou use **Abrir portas** para ver a cabine. Selecione um destino para iniciar a viagem. O botão **T** volta ao térreo. O painel também está em **Escolher andar** e na planta de cada apartamento.
- Passe o mouse sobre a fachada e clique em uma laje. No celular, toque no prédio ou use **Escolher andar** para escolher com precisão.
- Arraste a maquete para girar e inclinar. Use a roda do mouse ou a pinça para aproximar. Com zoom, arraste com dois dedos ou use Shift e o mouse para deslocar a vista.
- Os controles permitem afastar, aproximar, girar, ver de cima e restaurar a câmera. Os pontos iluminados e a lista lateral abrem os mesmos ambientes.
- **Percorrer em 3D** abre o apartamento na altura dos olhos. Arraste para olhar ao redor. Arraste o controle circular para caminhar ou toque no centro para dar um passo. Também funcionam as setas do teclado e WASD. Q e E giram a câmera. R e F mudam a inclinação. **Ambientes** ou G oferece oito destinos por apartamento e nove na cobertura, num total de 145. O ícone de planta liga o mapa com sua posição e direção. **Ver foto** ou P abre a referência nos cinco ambientes ilustrados de cada unidade. Em uma foto da planta, use **Ver em 3D** para ir ao cômodo. M mostra ou oculta o mapa. A tecla Home ou a opção de restaurar vista em **?** reposiciona a câmera.
- Na galeria, deslize para os lados ou use as setas do teclado. Use a lupa, dois toques, roda ou pinça para ampliar até 5×. Arraste para examinar detalhes. O ícone de cantos mostra a foto inteira e o olho esconde as legendas. Esc volta um nível.
- **Luz aproximada** funciona na planta interativa, no passeio e nas fotos. Arraste a bolinha das 7h às 19h ou toque nos números. Com a barra em foco, as setas ajustam um minuto, Page Up e Page Down avançam e recuam uma hora, Home e End selecionam os extremos. O horário acompanha mudanças de ambiente e de andar durante a sessão. **Original** restaura as fotos intactas e o padrão do 3D conforme a fachada.
- Às 7h, procure o sol no horizonte da varanda gourmet, da varanda da suíte ou do terraço. No passeio, arraste para seguir o sol à medida que ele sobe e cruza o céu. No modelo ilustrativo, o disco desaparece até 18h30. Às 19h restam o céu noturno, a luz ambiente e as luminárias. As imagens com vista para o céu usam recortes para preservar obstáculos como árvores, fachadas e caixilhos. Em retrato, o enquadramento da simulação prioriza a vista externa. A opção Original mantém o enquadramento da foto.
- A luz é ilustrativa. No 3D variam a direção da luz principal, as sombras, a iluminação ambiente e as luminárias. A galeria adapta cor, exposição e faixas de luz por foto. As sombras presentes nas imagens de origem permanecem. A simulação não determina a insolação de uma unidade.
- Em **Localização**, escolha **Ampliar mapa**. O mapa dos Jardins é conceitual, sem escala ou endereço real. No celular, arraste o mapa ampliado para examinar as ruas.
- **Planejar visita** baixa um lembrete pessoal de uma hora em formato ICS, com horário de Brasília. Para guardá-lo, abra o arquivo no seu aplicativo de calendário. Não há envio de dados, reserva comercial ou integração com imobiliária.

## Escopo conceitual

O projeto se inspira na [demonstração da Profitize](https://www.instagram.com/p/DfvHXQ_sxGw/). A marca, a torre, a localização, as dimensões, as vagas e a decoração são ilustrativas. Há 18 pavimentos residenciais na fachada criada. As plantas servem à apresentação visual e não têm validade técnica.

| Andares | Tipologia | Área ilustrativa | Característica |
| --- | --- | --- | --- |
| 1 a 6 | Jardim | 218 m² | Escritório e varanda com jardineiras |
| 7 a 12 | Horizonte | 228 m² | Escritório aberto ou área de leitura |
| 13 a 17 | Panorama | 236 m² | Quatro suítes |
| 18 | Cobertura | 256 m² | Deque, piscina e pergolado |

A posição das suítes, o mobiliário, as madeiras e as cores variam entre pavimentos. A sala tem uma imagem para cada tipologia. A cozinha, os quartos e a varanda usam imagens compartilhadas. A cobertura tem uma vista própria do terraço. São perspectivas ilustrativas geradas por IA, sem correspondência exata com os móveis da maquete.

O giro reproduz o ritmo das lajes e das esquadrias da imagem frontal. As laterais, o fundo e a cobertura são estimados. Sem WebGL, a abertura mostra uma vista estática. A cena principal combina a fachada de 1672 × 941 ao entardecer e a de 2720 × 1530 à noite com dois vídeos locais. O Google AI Studio apoiou a direção de movimento. O Google Flow produziu a tomada do exterior e o Nano Banana 3 gerou a cabine, a fachada noturna e o panorama noturno. Consulte o [prompt e as notas de composição](direcao-da-fachada.md).

## Desempenho e verificação

Os vídeos de entardecer e noite têm cerca de 2,2 e 1,8 MB. As imagens estáticas preservam o enquadramento e os galhos quando a reprodução automática é desativada. O vídeo noturno carrega ao selecionar a noite com movimento ativo. A reprodução pausa com a aba oculta, a fachada fora da tela ou um diálogo aberto. A planta e o passeio compartilham o motor Three.js, carregado ao abrir uma unidade. Os dois panoramas são carregados na primeira visita em 3D para permitir a transição até o anoitecer. Os mapas de madeira, pedra, tecido e reboco são solicitados só ao entrar no passeio. O mapa de sombras é atualizado na montagem e quando o horário muda, em 2048 × 2048 ou 1024 × 1024 em telas de toque compactas. A resolução do passeio fica limitada a 2,2 milhões de pixels ou 1,15 milhão nessas telas. Sem WebGL 2, o visitante recebe uma imagem da planta daquele andar e pode usar os cinco pontos para abrir os ambientes.

No Chrome, os 18 andares foram testados em 1440 × 900 e 390 × 844 com toque emulado. Foram conferidos os alvos da fachada nos dois horários, os cinco pontos de cada planta, a troca de ambiente e a navegação por elevador. Os testes foram locais e não medem o desempenho de um celular físico nem de uma hospedagem pública.

## Arquivos editáveis

- `index.html`, `site.css`, `wedge.css`, `experiencia.css`, `experiencia.js` e `site.js` contêm a página, a identidade, os dados de cada tipologia e a navegação.
- O mapa de `assets/jardins-conceitual.svg` está incorporado em `index.html` para usar as mesmas duas famílias tipográficas da página, Manrope e Cormorant Garamond. Mantenha as duas versões em sintonia se editar o desenho.
- `orbita.js` desenha a torre com WebGL usando a textura local de `torre-textura.js`, derivada da região de 410 × 941 pixels a partir de x = 630 de `assets/torre.webp`. `fachada.css` e `fachada.js` controlam a abertura e a cena externa. `elevador.css` e `elevador.js` controlam as portas, a cabine e a viagem.
- `ceu.js` desenha a atmosfera e o sol sobre as áreas visíveis definidas por `mascaras-ceu.js`. Essas máscaras já estão incluídas e dispensam instalação. Para recalculá-las após uma mudança de fotografia, revise a geometria e os limites de cor em `fonte-3d/ceu.cjs`, disponibilize o pacote de desenvolvimento `sharp` (versão usada 0.35.6) e execute `node fonte-3d/ceu.cjs` na pasta do site.
- `lente.js` controla os gestos na galeria. `horario.js` sincroniza os controles de `luz.css`. `luz.js` define as zonas de luz nas fotos e `fonte-3d/horario.js` atualiza as luzes e as sombras do modelo. `visita.css` define os controles do passeio. Em `fonte-3d`, `model.js` define a geometria e os materiais, `viewer.js` gerencia a planta, `revestimentos.js` controla os materiais e `oclusao.js` pré-calcula a sombra de contato do passeio, `walk.js` controla a iluminação e a circulação. Execute `npm ci` e `npm run build` na raiz do projeto para atualizar a versão local e gerar a pasta de publicação.
- Se mudar as posições dos ambientes, atualize também as imagens estáticas de 1000 × 680 em `assets/plantas` e a matriz `planPoints` em `site.js`.
- As licenças das fontes e do Three.js estão em `licencas`. Veja também a [origem dos materiais](../../licencas/materiais.md).

Para hospedagem estática, publique somente o conteúdo de `dist/`. Consulte o [roteiro de melhorias por andar](roteiro-de-melhorias.md) para o histórico de decisões.
