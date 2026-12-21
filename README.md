# Marcador de Truco

Um placar de **Truco Paulista** para usar no celular durante o jogo. Ele marca os pontos das duas equipes, sobe o valor da mão a cada pedido de truco (3, 6, 9, 12) e guarda as vitórias de cada equipe em troféus.

O visual é o de uma mesa de bar: feltro verde, o placar em cartas de baralho e palitos de fósforo que acendem a cada ponto, do jeito que se conta truco na mesa.

<p align="center">
  <img src="docs/screenshots/placar.jpg" alt="Placar com Nós 7 a 4 Eles, palitos de fósforo acesos e troféus no rodapé" width="240">
  &nbsp;
  <img src="docs/screenshots/truco.jpg" alt="Mão trucada valendo 6 pontos, botões das equipes mostrando +6 e o botão pedindo Nove!" width="240">
</p>

---

## Sumário

- [Como abrir](#como-abrir)
- [Como usar](#como-usar)
- [As regras que o placar segue](#as-regras-que-o-placar-segue)
- [Mão de onze e mão de ferro](#mão-de-onze-e-mão-de-ferro)
- [Vitórias e troféus](#vitórias-e-troféus)
- [Disputa em melhor de 3, 5 ou 7](#disputa-em-melhor-de-3-5-ou-7)
- [Quem embaralha](#quem-embaralha)
- [Histórico da partida](#histórico-da-partida)
- [Voz](#voz)
- [Desfazer, zerar e salvamento](#desfazer-zerar-e-salvamento)
- [Usando no celular](#usando-no-celular)
- [Instalar como app](#instalar-como-app)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como o código funciona](#como-o-código-funciona)
- [Visual](#visual)
- [Fontes das regras](#fontes-das-regras)

---

## Como abrir

O site é feito só de arquivos estáticos e não precisa de build. Ele está publicado na **Vercel**, que serve tudo em HTTPS e atualiza sozinha a cada push na branch `main`.

**Jeito mais simples:** abra o `index.html` com dois cliques no navegador.

**Com um servidor local** (útil para testar no celular pela mesma rede Wi-Fi):

```powershell
python -m http.server 5173
```

Depois acesse `http://localhost:5173` no computador, ou `http://IP-DO-SEU-PC:5173` no celular.

**Publicar na internet:** o projeto já está na Vercel e não precisa de nenhuma configuração extra (nem `vercel.json`). Também funcionaria em qualquer hospedagem estática com HTTPS, como o GitHub Pages.

> As fontes vêm do Google Fonts. Depois da primeira visita, elas ficam guardadas e o app funciona sem internet com as fontes certas.

---

## Como usar

| Elemento | O que faz |
|---|---|
| **Nome da equipe** (no topo de cada lado) | Toque para editar. Enter ou tocar fora salva. Se ficar vazio, vira "Equipe 1" ou "Equipe 2". |
| **Carta com o número** | Mostra os pontos da partida (de 0 a 12). |
| **Palitos de fósforo** | 12 palitos por equipe; cada ponto acende um. Dá para ver de longe quanto falta para fechar. |
| **Botão `+1` / `+3` / `+6`...** | Dá à equipe o valor atual da mão. Depois de marcar, a mão volta a valer 1. |
| **Botão `−1`** | Tira 1 ponto da equipe, para corrigir erros. |
| **Botão `Truco!`** | Sobe o valor da mão. O texto mostra o próximo pedido: *Truco! → Seis! → Nove! → Doze!* |
| **Escada `1 3 6 9 12`** | Mostra em dourado quanto a mão está valendo agora. |
| **Correu** (um para cada equipe) | Aparece quando a mão está trucada. Toque no lado de **quem correu**: a outra equipe ganha na hora o valor de antes do pedido. |
| **Voltar para 1** | Aparece quando a mão está trucada. Cancela o truco se alguém tocou sem querer. |
| **Embaralha** | Mostra de quem é a vez de embaralhar. Toque para escrever os nomes ou mudar a vez. Some enquanto a mão está trucada. |
| **Troféus** (rodapé) | Quantas partidas cada equipe já ganhou. Segure para somar uma à mão. |
| **Partida N / Disputa** (rodapé) | Toque para criar uma disputa em melhor de 3, 5 ou 7. Com a disputa ligada, mostra o formato e uma marca dourada para cada partida ganha. |
| **Histórico** (rodapé) | Toque para ver a lista de lances da partida atual. |
| **⬇ (topo, dourado)** | Instala o site como app no celular. Só aparece quando dá para instalar (veja [Instalar como app](#instalar-como-app)). |
| **Alto-falante (topo)** | Liga ou desliga a **voz** que fala os pontos marcados. Vem desligada (veja [Voz](#voz)). |
| **☀ (topo)** | Liga ou desliga a **tela sempre acesa**. Dourado: a tela não escurece. Riscado: a tela apaga normalmente. |
| **↶ (topo)** | Desfaz a última ação, mesmo depois de fechar e abrir o app. |
| **⟳ (topo)** | Abre a tela **Zerar**: só a partida atual, ou também os troféus para começar outra noite. |

### Fluxo de uma mão

1. A mão começa valendo **1 ponto**: os botões das equipes mostram `+1`.
2. Alguém pediu truco? Toque em **Truco!**. Os botões passam a mostrar `+3` e ficam dourados.
3. Pediram seis? Toque de novo (agora o botão diz **Seis!**). Os botões mostram `+6`. E assim até 12.
4. Quem ganhar a mão leva o valor: toque no botão dessa equipe.
5. Se uma equipe **correu**, toque no botão **Correu** do lado dela. A outra equipe leva o valor que valia **antes** do pedido:

| Correram do... | Quem pediu ganha |
|---|---|
| Truco | 1 |
| Seis | 3 |
| Nove | 6 |
| Doze | 9 |

<p align="center">
  <img src="docs/screenshots/truco.jpg" alt="Tela com a mão valendo 6 pontos" width="260">
</p>

---

## As regras que o placar segue

Antes de fazer o site, pesquisamos como funciona a contagem do Truco Paulista:

- A partida vai até **12 pontos**.
- Cada mão começa valendo **1 ponto**.
- Pedir **truco** faz a mão valer **3**. Depois podem pedir **seis**, **nove** e **doze**, sempre subindo de 3 em 3.
- Quem **corre** de um pedido entrega o valor que já estava aceito antes dele.
- A equipe que chega a 12 vence a partida. Se uma mão valendo 6 levar a equipe de 9 para 15, o placar para em 12.

| Pedido | A mão passa a valer |
|---|---|
| (nenhum) | 1 |
| Truco | 3 |
| Seis | 6 |
| Nove | 9 |
| Doze | 12 |

---

## Mão de onze e mão de ferro

O placar reconhece essas duas situações sozinho e muda o botão de truco.

<p align="center">
  <img src="docs/screenshots/mao-de-onze.jpg" alt="Mão de onze: Nós com 11 em vermelho, botões mostrando +3 e truco bloqueado" width="260">
</p>

**Mão de onze**: quando **uma** equipe tem 11 pontos.

- Essa equipe vê as cartas e decide se joga.
- Se jogar, a mão já vale **3 pontos** e ninguém pode pedir truco. Os botões mostram `+3` e o botão de truco fica bloqueado com o texto "Mão de onze".
- Se correr, toque em **Correu** do lado dela: a equipe adversária ganha **1 ponto** na hora.
- A carta de quem está com 11 fica com o número e os naipes em **vermelho (copas)**, para chamar atenção.

**Mão de ferro**: quando **as duas** equipes têm 11 pontos.

- A mão vale **1 ponto** e não tem truco. Quem ganhar, fecha a partida.
- O botão de truco mostra "Mão de ferro" e fica bloqueado.

> As fontes divergem sobre a mão de ferro: umas dizem que ela vale 1, outras que vale 12 e é jogada às cegas. No placar dá no mesmo, porque com 11 a 11 quem ganhar a mão fecha a partida.

---

## Vitórias e troféus

<p align="center">
  <img src="docs/screenshots/vitoria.jpg" alt="Carta de vitória da equipe Nós, fim de partida 12 a 8" width="260">
</p>

- Quando uma equipe chega a **12**, aparece uma carta com o nome dela e o placar de fim de partida, e ela **ganha um troféu** automaticamente.
- Toque em **Nova partida** (ou aperte Esc) para zerar os pontos e começar a próxima. O contador "Partida N" sobe.
- Os troféus podem ser ajustados à mão: **segure o troféu** por pouco mais de meio segundo para somar uma vitória, ou toque no **−** ao lado para tirar uma. Um toque rápido não soma nada, para um esbarrão não virar vitória. No teclado, use Enter ou espaço.

---

## Disputa em melhor de 3, 5 ou 7

<p align="center">
  <img src="docs/screenshots/disputa.jpg" alt="Tela Disputa: melhor de 5 escolhida, Nós 2 a 1 Eles" width="260">
  &nbsp;
  <img src="docs/screenshots/campea.jpg" alt="Carta dourada: Nós, equipe campeã da melhor de 5, por 3 a 1" width="260">
</p>

Toque em **Disputa**, no meio do rodapé, para escolher quantas partidas valem. A primeira equipe a vencer a maioria é a campeã:

| Formato | Partidas para ser campeã |
|---|---|
| Melhor de 3 | 2 |
| Melhor de 5 | 3 |
| Melhor de 7 | 4 |

- A partida que já está em andamento conta para a disputa.
- As marcas no rodapé ficam douradas a cada partida ganha, uma equipe de cada lado.
- Quando a disputa acaba, aparece uma **carta dourada** com a equipe campeã. **Nova disputa** recomeça do 0 a 0 no mesmo formato.
- Os **troféus são separados**: continuam somando todas as partidas e não zeram com a disputa.
- Somar ou tirar um troféu à mão também muda a contagem da disputa.
- Dá para trocar o formato no meio sem perder as partidas já ganhas. Um formato que já estaria decidido fica bloqueado: com 2 vitórias, não dá para voltar para melhor de 3.
- **Recomeçar do 0 a 0** zera só a disputa, e **Livre** encerra a disputa. **Desfazer** vale para os dois.

---

## Quem embaralha

<p align="center">
  <img src="docs/screenshots/embaralhar.jpg" alt="Tela Quem embaralha: escolha de 2, 4 ou 6 jogadores e a lista na ordem da mesa, com Eles 1 marcado" width="260">
</p>

Embaixo do valor da mão, o placar mostra de quem é a vez de embaralhar. A vez passa para o próximo jogador sempre que uma mão termina, com ponto marcado ou com alguém correndo.

- Toque em **Embaralha** para escolher **2, 4 ou 6 jogadores** e escrever os nomes na ordem da mesa, alternando as equipes.
- Os nomes são opcionais. Sem eles, aparecem "Nós 1", "Eles 1", "Nós 2"...
- Toque no **♣** ao lado de um jogador para dar a vez a ele. Use isso no começo do jogo e quando a mão **empata**: como ninguém marca ponto, o placar não percebe que ela acabou.
- O botão `−1` não passa a vez, porque é só uma correção.
- **Desfazer** também volta a vez. Os nomes ficam como estão.
- Em uma nova partida, a ordem continua de onde parou.

---

## Histórico da partida

<p align="center">
  <img src="docs/screenshots/historico.jpg" alt="Histórico da partida 4: lista de lances com pontos, equipe, tipo da mão e placar" width="260">
</p>

Toque em **Histórico**, no meio do rodapé, para ver os lances da partida atual, do mais novo para o mais antigo. Cada linha mostra quantos pontos, para qual equipe, de onde vieram (mão simples, truco, "Correram do seis", correção...) e como ficou o placar. Serve para tirar a dúvida quando a mesa discorda da conta.

A lista mostra só a partida atual: ela recomeça em **Nova partida** e ao **zerar**.

---

## Voz

Toque no **alto-falante**, no topo, para o app falar cada ponto marcado: "Mais um ponto para Nós", "Mais três pontos para Eles". Ao ligar, ele diz "Voz ligada", o que já serve para acertar o volume.

- Fala em todo ponto ganho, inclusive quando alguém corre. O `−1`, o truco e os troféus não têm fala.
- Em toques seguidos, a fala anterior é cortada e vale a mais recente. **Desfazer** também corta a fala.
- **Vem desligada.** A escolha fica salva no aparelho.
- **A voz é a do próprio aparelho** ([Web Speech API](https://developer.mozilla.org/pt-BR/docs/Web/API/Web_Speech_API)), por isso muda de um celular para outro. O app prefere uma voz do Brasil; se não houver, usa a de Portugal.
- Algumas vozes, como as brasileiras do Chrome e do Edge no computador, precisam de internet. Sem conexão, o app usa uma voz em português instalada no aparelho, se houver.

---

## Desfazer, zerar e salvamento

<p align="center">
  <img src="docs/screenshots/zerar.jpg" alt="Tela Zerar, com as opções Zerar esta partida e Zerar os troféus e a partida" width="260">
</p>

- **Desfazer (↶)** volta pontos, truco, corridas e troféus. Guarda até 100 passos, e eles continuam lá depois de recarregar a página. Se você desfizer o ponto que fechou a partida, o troféu também é retirado. Os nomes das equipes não mudam ao desfazer.
- **Zerar (⟳)** tem duas opções, e o **Desfazer** traz tudo de volta nas duas:
  - **Zerar esta partida** limpa os pontos e o histórico da partida atual. Os troféus e a disputa continuam.
  - **Zerar os troféus e a partida** serve para começar outra noite: zera também os troféus e a contagem da disputa, e volta para a Partida 1. É preciso tocar duas vezes, a segunda para confirmar. Ficam os nomes, os jogadores, a vez de embaralhar e o formato da disputa.
- **Tudo é salvo no navegador** (`localStorage`). Se a página fechar ou o celular travar, o placar, os nomes e os troféus voltam iguais ao abrir de novo.
- Para apagar tudo, inclusive os nomes, limpe os dados do site no navegador.

---

## Usando no celular

### Sem zoom ao tocar rápido

Num jogo de truco os botões são tocados muitas vezes seguidas, e o celular costuma entender dois toques rápidos como pedido de zoom. O site desliga isso:

- `touch-action: manipulation` no CSS faz o navegador tratar toques rápidos como cliques, sem zoom de toque duplo. Cada toque no `+1` conta.
- A tag `viewport` com `maximum-scale=1, user-scalable=no` bloqueia o zoom no Android.
- No iPhone, o Safari ignora o `user-scalable=no`, então o site também cancela o gesto de pinça (`gesturestart`).
- Os botões não selecionam texto nem abrem o menu de copiar quando são segurados.

### Tela sempre acesa

Por padrão o celular escurece e depois apaga a tela quando ninguém encosta nela, e no meio de uma mão isso atrapalha. O botão **☀** no topo usa a [Screen Wake Lock API](https://developer.mozilla.org/pt-BR/docs/Web/API/Screen_Wake_Lock_API) para pedir ao sistema que mantenha a tela acesa enquanto o site estiver aberto.

- **Vem ligado.** A escolha fica salva: se você desligar, continua desligado da próxima vez.
- **Quando você sai do site,** o sistema solta o bloqueio sozinho. Ao voltar para a aba, o site pede de novo.
- **Se o navegador recusar** (por exemplo, com a economia de bateria ligada), aparece um aviso no topo. Desligue a economia de bateria e toque no ☀ de novo.
- **Funciona em:** Chrome e Edge no Android, e Safari no iPhone (iOS 16.4 ou mais novo).

> **Importante:** o navegador só libera essa função em sites com **HTTPS** (ou em `localhost`). Abrindo o `index.html` direto pelo arquivo, o botão ☀ nem aparece. No endereço da Vercel isso já está resolvido, porque ele é HTTPS.

---

## Instalar como app

O Marcador de Truco é um **PWA** (Progressive Web App): o próprio site pode ser instalado no celular como um app. Ele ganha ícone na tela inicial, abre em tela cheia sem a barra do navegador e **funciona sem internet**. Não precisa de loja nem de conta de desenvolvedor: basta mandar o link do site.

<p align="center">
  <img src="icons/icon-512.png" alt="Ícone do app: duas cartas sobre feltro verde, a da frente com o naipe de paus" width="120">
</p>

### No Android (Chrome, Edge, Samsung Internet)

1. Abra o link do site.
2. Toque no botão **⬇** dourado no topo do placar e confirme em **Instalar**.
3. Se o botão não aparecer, use o menu **⋮** do navegador e depois **Instalar app** (ou **Adicionar à tela inicial**).

### No iPhone e iPad (Safari)

O iPhone não tem instalação automática; ela é feita pelo menu de compartilhar. Tocar no **⬇** mostra estas instruções na tela:

1. Abra o link do site **no Safari**.
2. Toque em **Compartilhar** (o quadrado com a seta para cima).
3. Escolha **Adicionar à Tela de Início** e toque em **Adicionar**.

> No app instalado no iPhone, a tela sempre acesa funciona a partir do iOS 18.4. Em versões mais antigas, ela funciona só pelo Safari.

### Como funciona por dentro

| Arquivo | Para que serve |
|---|---|
| `manifest.webmanifest` | Nome do app, cores, ícones, orientação em pé e capturas de tela que o Android mostra na hora de instalar. |
| `sw.js` | *Service worker*: guarda os arquivos do app no celular. Para os arquivos do site, tenta a internet primeiro (assim um deploy novo chega na hora) e usa a cópia guardada se a rede falhar ou demorar mais de 3 segundos. As fontes do Google ficam guardadas e são atualizadas em segundo plano. |
| `icons/` | Ícones do app: normal (192 e 512), "maskable" com margem para o Android recortar em círculo ou gota, `apple-touch-icon.png` para o iPhone e `favicon.svg` para a aba do navegador. |

**Ao publicar uma versão nova:** basta dar push, porque o app busca os arquivos novos sozinho. Só é preciso subir a constante `VERSION` em `sw.js` (por exemplo, de `truco-v1` para `truco-v2`) quando um arquivo for **adicionado ou removido** da lista `APP_SHELL`.

---

## Estrutura do projeto

```
truco/
├── index.html            # Estrutura da página
├── style.css             # Visual: feltro, cartas, palitos, troféus
├── script.js             # Regras, pontuação, troféus, desfazer, salvamento, voz, tela acesa e instalação
├── manifest.webmanifest  # Dados do app instalável (nome, cores, ícones)
├── sw.js                 # Service worker: guarda o app para funcionar sem internet
├── icons/                # Ícones do app e favicon
├── docs/
│   └── screenshots/      # Fotos usadas neste README
└── README.md
```

Não tem dependências, build nem framework. É HTML, CSS e JavaScript puro.

---

## Como o código funciona

Todo o estado do jogo fica em um único objeto em `script.js`:

```js
{
  names: ["Nós", "Eles"],  // nomes das equipes
  scores: [0, 0],          // pontos da partida atual
  wins: [0, 0],            // troféus
  hand: 1,                 // quanto a mão está valendo (1, 3, 6, 9 ou 12)
  game: 1,                 // número da partida
  pendingWin: null,        // equipe que acabou de fechar 12 (esperando "Nova partida")
  players: {               // quem está na mesa, na ordem
    count: 4,              // 2, 4 ou 6
    names: ["", "", "", "", "", ""]
  },
  dealer: 0,               // lugar de quem embaralha esta mão
  bestOf: 0,               // disputa: 3, 5 ou 7; 0 é jogo livre
  series: [0, 0],          // partidas ganhas na disputa atual
  log: []                  // lances da partida: { team, points, what, scores }
}
```

O ciclo é sempre o mesmo:

1. Uma ação (`award`, `raiseHand`, `subPoint`, `changeWins`...) guarda uma **cópia do estado** na pilha de desfazer.
2. A ação altera o estado.
3. `commit()` salva o estado e a pilha de desfazer no `localStorage` e chama `render()`.
4. `render()` redesenha a tela inteira a partir do estado: números, palitos, textos dos botões, escada de valores e troféus.

A função `situation()` olha o placar e diz se é uma mão **normal**, de **onze** ou de **ferro**, e qual o valor base da mão em cada caso. Depois de cada ponto marcado, a mão volta para esse valor base: 1 na mão normal, 3 na mão de onze e 1 na mão de ferro.

Todo ponto ganho passa por `award()`: `addPoints()` dá o valor da mão, e `runAway()` dá o valor anterior ao pedido quando alguém corre. É ali também que a vez de embaralhar passa para o próximo.

A função `champion()` compara `series` com o número de vitórias que o formato exige e diz se já há equipe campeã. `showWin()` usa isso para escolher entre a carta de partida e a carta dourada.

Para mudar a pontuação máxima, altere a constante `TARGET` no topo de `script.js`. Com `TARGET = 24`, por exemplo, os palitos ganham uma segunda fileira e a mão de onze vira "Mão de 23". O valor de uma mão continua indo até 12 (`MAX_HAND`).

---

## Visual

- **Fontes:** *Alfa Slab One* (números e títulos, com cara de letreiro de bar) e *Chivo* (textos).
- **Cores:** verde-feltro `#1d5c3f`, branco de carta `#fbfaf6`, vermelho de copas `#d2232f` e dourado de troféu `#e8b43a`.
- **Palitos de fósforo:** representam a contagem tradicional de truco com palitos ou grãos de feijão na mesa.
- **Responsivo:** feito primeiro para celular em pé (cabe inteiro numa tela de 375×812), mas funciona em tablet e computador.
- **Acessibilidade:** foco visível no teclado, rótulos para leitores de tela nos botões e respeito à opção do sistema de reduzir animações.

---

## Fontes das regras

- [Brazilian Truco (Pagat)](https://www.pagat.com/put/truco_br.html)
- [Como jogar truco paulista (Focus GN)](https://focusgn.com/brasil/como-jogar-truco-paulista)
- [Qual a melhor hora para pedir truco? (Auditório Ibirapuera)](https://www.auditorioibirapuera.com.br/qual-a-melhor-hora-para-pedir-truco/)
- [Regulamento de truco 2019 (UNESP)](https://www.ict.unesp.br/Home/sobreoict/fundacoeseassociacoes/asfo/regulamento-de-truco-2019.pdf)
- [Regulamento Truco Paulista (UFFS)](https://site-antigo-2025.uffs.edu.br/pastas-ocultas/bd/pro-reitoria-de-assuntos-estudantis/arquivos/regulamento-truco-paulista/@@download/file)
