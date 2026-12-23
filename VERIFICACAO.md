# Verificação do EDY JARDINS

## Site responsivo e publicação

- Na fachada, a revisão local abrangeu 19 tamanhos de 320 a 1440 pixels. O seletor de andar e o elevador foram verificados em 12 formatos. A navegação por toque na versão pública incluiu as telas 320 × 568, 568 × 320, 390 × 844, 844 × 390, 768 × 1024 e 1024 × 768. O roteiro passou pela planta, pelo passeio, pelos horários de 7h e 19h na galeria, pelo mapa e pelo elevador até a cobertura.
- Na comparação local de 390 × 844, com movimento reduzido, a soma dos tamanhos dos arquivos únicos requisitados antes de interagir caiu de 2.091.498 para 865.237 bytes. A comparação usou o mesmo Chrome e o mesmo intervalo nas versões 5 e 6. O valor não representa o tráfego total da visita nem o consumo com vídeo ativo.
- Em uma execução pública do Chrome, o teste de 375 × 812 com movimento reduzido mediu LCP de 1,22 s e CLS abaixo de 0,001. O de 1440 × 900 com abertura pulada mediu CLS abaixo de 0,004. Os tempos variam com rede, cache e hardware. O teste em tablet usou 768 × 1024.
- As verificações automatizadas de acessibilidade da página inicial com axe-core em celular e desktop não retornaram violações nas regras WCAG A e AA selecionadas. Este recorte não cobre todas as interações nem substitui a revisão com leitores de tela. O teste do lembrete confirmou o arquivo ICS. Não houve teste em telefone físico.
- Os testes de publicação estão em `scripts/test.mjs`. Para repetir contra o site publicado, defina `TEST_URL` no ambiente e execute `npm test`.

## Verificações das versões anteriores

Testes locais no Chrome com os arquivos abertos por file:// e rede desativada. A máquina usou uma GeForce RTX 3060 Ti. A tela de celular teve dimensão, densidade e toque emulados. Os tempos não representam um aparelho físico ou um servidor.

## Trajetória solar

- Na varanda gourmet, a leitura do disco na camada de céu confirmou o deslocamento entre 7h, 9h, 12h45, 16h e 18h. Às 18h30 e às 19h nenhum pixel do disco permaneceu. A área ao lado do tronco foi revista em detalhe para remover o brilho fixo da foto durante a simulação. A opção Original desativa as camadas.
- No Chrome offline, conferi os quartos e as salas com vista, a varanda gourmet e a cobertura em desktop e celular emulado. Conferi também as varandas da suíte e o pergolado em 3D. O mapa de sombra, o reflexo na água e o disco compartilham a direção solar. A câmera permanece livre.
- O percurso automatizado cobriu os 145 destinos nos 18 andares em cada formato. Testes de coordenadas confirmaram os 145 pontos iniciais dentro dos ambientes, fora dos obstáculos. Os testes da galeria cobriram 168 estados por formato. Os arquivos de imagens e vídeos foram preservados.
- Testei a volta de 2,25× a 1× em retrato depois de ativar ou desativar a simulação. Na varredura da varanda em 120 intervalos de requestAnimationFrame, a mediana foi de 4,2 ms e o percentil 95 de 4,3 ms. Houve dois intervalos acima de 50 ms no celular emulado. Os tempos abaixo na seção da barra correspondem à versão anterior.
- A trajetória usa um horário artístico compartilhado. O enquadramento das fotos é ajustado por ambiente e as sombras gravadas nas superfícies continuam fazendo parte da fotografia. A simulação não substitui uma análise de insolação.

## Barra de luz das 7h às 19h

- Em 1440 × 900 e 390 × 844, o teste percorreu os 18 andares e os 145 destinos por formato, alterando a hora em cada destino. As 12 fotos foram verificadas em cada uma das 13 horas inteiras e na opção Original, totalizando 168 estados por formato.
- O arraste com mouse e toque emulado alcançou 14h30 nos três controles. A hora foi mantida durante as trocas entre a planta, o passeio e a foto. Testei a posição da câmera pelo indicador do mapa, a seleção de 11h pelo número, as setas, Page Up, Home e End, a restauração do original e a preferência de movimento reduzido. O cálculo das cores e luzes foi conferido separadamente nos 721 valores de minuto.
- A inspeção de telas entre 320 e 1440 pixels revelou sobreposição com o mapa e o grupo de botões em larguras intermediárias. Corrigi as posições e repeti a medição em retrato e paisagem.
- Durante uma varredura da barra em passos de seis minutos, medi 120 intervalos de requestAnimationFrame por visualização e formato, com mediana de 4,2 ms e nenhum intervalo acima de 50 ms. A medição é local e descreve a cadência dos callbacks do navegador. O tempo de GPU e o desempenho em um telefone físico podem diferir.
- A simulação é ilustrativa. A gradação das fotos preserva as sombras de origem. A iluminação do 3D depende de um arco artístico e dos dois panoramas disponíveis. As fotos e os vídeos da fachada foram comparados byte a byte com o pacote v3.

## Verificação anterior da abertura, passeio e galeria de luz

### Abertura

- Revisei a projeção frontal, as duas laterais e a face posterior. O giro usa 18 andares residenciais, além do térreo. O recorte da fachada é o mesmo nos dois tamanhos de tela. Os lados e o terraço superior são interpretações.
- A abertura terminou em 3,70 segundos no desktop e em 3,58 segundos no celular emulado, contando o carregamento local e a saída. O intervalo mediano observado durante o giro foi de 16,7 ms. São amostras, não uma garantia de desempenho.
- Foram testados o fechamento por Esc, a opção de pular, a repetição, a abertura estática solicitada com movimento reduzido e a entrada sem WebGL.

### Visita

- Os 145 destinos dos 18 andares foram acessados em cada uma das configurações, desktop de 1440 × 900 ao entardecer e celular emulado de 390 × 844 à noite. Nenhum erro de destino ou recurso HTTP nos dois percursos. Conferi o acesso às fotos, o elevador, a planta, o indicador de posição e os controles de olhar e andar.
- A revisão visual comparou 41 vistas em cada formato nos andares 1, 8, 11, 14 e 18. Corrigi o ângulo da terceira e da quarta suíte e diferenciei os móveis e os acabamentos. A planta estática de contingência continua a usar as imagens originais, por isso alguns itens decorativos diferem.
- Testes numéricos de colisão incluíram 190 travessias de portas, 59 pontos adicionais nos banheiros e 180 mil deslocamentos. O raio de circulação de 18 cm e volumes de colisão simplificados protegem a posição da câmera. As folhas e algumas peças arredondadas têm contorno aproximado.
- Na amostra de 1280 × 800 do 11º andar, a entrada até dois quadros após a preparação levou 914 ms ao entardecer e 1015 ms à noite. Não houve intervalo acima de 33,5 ms nas amostras de 70 intervalos de animação por horário. As medições de requestAnimationFrame não equivalem a um teste do tempo de GPU.
- No celular emulado foram verificados avanço por toque, arraste da câmera, menu de ambientes e ajuda. No teclado foram testados giro, deslocamento, mapa, fotos e escolha dos ambientes.

### Luz e preservação

- As 12 fotos foram abertas no estado original e nos horários 9h, 12h, 15h e 17h. Foram 60 estados por formato. Apliquei o teste de retorno ao original em quatro ciclos na suíte, com as legendas ocultas. A diferença máxima em cada canal RGB foi de 1 em 255 nas capturas do navegador. A alteração de cor e as máscaras são desativadas na opção Original.
- Foram verificadas a troca de horário pelo teclado, a volta ao original ao reabrir a galeria, a foto inteira, a ampliação e a coincidência da camada de iluminação com a imagem depois de arrastar com mouse ou toque. As opções de luz representam uma aproximação artística. A luz e as sombras já presentes nas fotos não são reconstruídas fisicamente.
- Os testes de largura cobriram tamanhos de 320 a 1440 pixels, inclusive celular deitado. A revisão de capturas é amostral. Nenhum teste em telefone físico foi executado.
- A comparação SHA-256 abrangeu os 44 arquivos originais WebP, SVG, WOFF2 e MP4 da pasta do site. Nenhum sofreu alteração. Os vídeos da fachada e a trajetória do carro foram mantidos integralmente.

## Verificação anterior da fachada

Os resultados a seguir documentam a revisão anterior da vegetação e dos vídeos, mantidos nesta versão.

O rastreamento óptico comparou pontos das copas, das bases e da torre nos 240 quadros de cada vídeo, incluindo a passagem do último quadro para o primeiro. Os valores abaixo representam a excursão horizontal das medianas dos pontos, em pixels de um vídeo de 1280 × 720.

| Região | Entardecer anterior | Entardecer atual | Noite anterior | Noite atual |
| --- | ---: | ---: | ---: | ---: |
| Copa esquerda | 15,70 | 1,86 | 15,46 | 1,91 |
| Copa direita | 7,74 | 2,30 | 7,90 | 2,28 |
| Base esquerda | 4,69 | 0,00 | 2,87 | 0,00 |
| Base direita | 5,80 | 0,00 | 4,11 | 0,00 |
| Torre | 0,00 | 0,00 | 0,00 | 0,00 |

- O deslocamento mediano na emenda, entre os grupos de pontos rastreados, ficou abaixo de 0,12 pixel nos dois vídeos. Antes, a copa esquerda passava de 1 pixel nessa transição.
- Três viradas de ciclo por horário e formato de tela, em quatro sessões simultâneas. O teste incluiu o enquadramento normal e a vista completa no celular. A reprodução continuou nas quatro sessões, com alguns descartes de quadros.
- Com movimento reduzido, as capturas de cada sessão, separadas por 30,5 segundos, foram idênticas. O tempo de reprodução e os contadores de quadros permaneceram parados. A escolha persistiu após recarregar e foi possível retomar a reprodução.
- Em duas medições isoladas de 22,1 segundos por vídeo, o intervalo mediano entre quadros foi de 41,7 ms e o percentil 95 foi de 41,8 ms. A cadência de referência é 24 quadros por segundo. O contador do Chrome registrou 16 de 545 e 12 de 541 quadros descartados no entardecer. À noite, foram zero de 529 e zero de 531. Nas viradas, o maior intervalo observado nessas medições foi de 70,8 ms.

### Página e visita na revisão anterior

- Validação das três imagens, do mapa ampliado, do retorno por Esc, do acesso pelo menu, do lembrete e das larguras de 320, 390, 768, 904 e 1024 pixels. A rolagem de roda de 160 pixels chegou a 138 pixels com interpolação.
- O arquivo ICS foi baixado e conferido com data futura às 9h de Brasília, convertida para 12h UTC. A entrada é pessoal, provisória e mantém o calendário livre. O formulário não envia dados.
- 18 andares, 90 pontos de galeria e 145 destinos do passeio em cada configuração. Entardecer em 1440 × 900 e noite em 390 × 844 a 2×. Foram testados também a cobertura, o elevador, a mudança de ambiente, a posição no mapa, o giro e o avanço por toque. Nenhum recurso HTTP foi solicitado.
