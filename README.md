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
- [Desfazer, zerar e salvamento](#desfazer-zerar-e-salvamento)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como o código funciona](#como-o-código-funciona)
- [Visual](#visual)
- [Fontes das regras](#fontes-das-regras)

---

## Como abrir

O site não precisa de instalação nem de servidor. São três arquivos estáticos.

**Jeito mais simples:** abra o `index.html` com dois cliques no navegador.

**Com um servidor local** (útil para testar no celular pela mesma rede Wi-Fi):

```powershell
python -m http.server 5173
```

Depois acesse `http://localhost:5173` no computador, ou `http://IP-DO-SEU-PC:5173` no celular.

**Publicar na internet:** como são só arquivos estáticos, dá para publicar de graça no GitHub Pages. No repositório, vá em *Settings → Pages*, escolha a branch `main` e a pasta raiz.

> As fontes vêm do Google Fonts. Sem internet o site funciona normalmente, só que com as fontes padrão do sistema.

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
| **Voltar para 1** | Aparece quando a mão está trucada. Cancela o truco se alguém tocou sem querer. |
| **Troféus** (rodapé) | Quantas partidas cada equipe já ganhou. |
| **Partida N** | Número da partida atual. |
| **↶ (topo)** | Desfaz a última ação. |
| **⟳ (topo)** | Zera os pontos da partida atual (pede confirmação). |

### Fluxo de uma mão

1. A mão começa valendo **1 ponto**: os botões das equipes mostram `+1`.
2. Alguém pediu truco? Toque em **Truco!**. Os botões passam a mostrar `+3` e ficam dourados.
3. Pediram seis? Toque de novo (agora o botão diz **Seis!**). Os botões mostram `+6`. E assim até 12.
4. Quem ganhar a mão leva o valor: toque no botão dessa equipe.
5. Se uma equipe **correu**, quem fez o pedido leva o valor que valia **antes** dele. Toque em **↶ desfazer** para descer um degrau (de 6 para 3, por exemplo) e depois no botão de quem pediu. Se correram logo do primeiro truco, use **Voltar para 1**.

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
- Se correr, a equipe adversária ganha **1 ponto**. Toque em **Correram (vale 1)** e depois no `+1` do adversário.
- A carta de quem está com 11 fica com o número e os naipes em **vermelho (copas)**, para chamar atenção.

**Mão de ferro**: quando **as duas** equipes têm 11 pontos.

- A mão vale **1 ponto** e não tem truco. Quem ganhar, fecha a partida.
- O botão de truco mostra "Mão de ferro" e fica bloqueado.

> Existem variações regionais: em algumas mesas, a mão de ferro é jogada às cegas. O placar usa a versão mais comum, em que ela vale 1.

---

## Vitórias e troféus

<p align="center">
  <img src="docs/screenshots/vitoria.jpg" alt="Carta de vitória da equipe Nós, fim de partida 12 a 8" width="260">
</p>

- Quando uma equipe chega a **12**, aparece uma carta com o nome dela e o placar de fim de partida, e ela **ganha um troféu** automaticamente.
- Toque em **Nova partida** (ou aperte Esc) para zerar os pontos e começar a próxima. O contador "Partida N" sobe.
- Os troféus podem ser ajustados à mão: **toque no troféu** para somar uma vitória, ou no **−** ao lado para tirar uma. É útil para continuar uma série que começou em outro lugar.

---

## Desfazer, zerar e salvamento

- **Desfazer (↶)** volta qualquer ação: pontos, truco, troféus. Guarda até 100 passos. Se você desfizer o ponto que fechou a partida, o troféu também é retirado.
- **Zerar (⟳)** limpa só os pontos da partida atual. Os troféus continuam.
- **Tudo é salvo no navegador** (`localStorage`). Se a página fechar ou o celular travar, o placar, os nomes e os troféus voltam iguais ao abrir de novo.
- Para apagar tudo, inclusive os troféus, limpe os dados do site no navegador.

---

## Estrutura do projeto

```
truco/
├── index.html            # Estrutura da página
├── style.css             # Visual: feltro, cartas, palitos, troféus
├── script.js             # Regras, pontuação, troféus, desfazer e salvamento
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
  pendingWin: null         // equipe que acabou de fechar 12 (esperando "Nova partida")
}
```

O ciclo é sempre o mesmo:

1. Uma ação (`addPoints`, `raiseHand`, `subPoint`, `changeWins`...) guarda uma **cópia do estado** na pilha de desfazer.
2. A ação altera o estado.
3. `commit()` salva no `localStorage` e chama `render()`.
4. `render()` redesenha a tela inteira a partir do estado: números, palitos, textos dos botões, escada de valores e troféus.

A função `situation()` olha o placar e diz se é uma mão **normal**, de **onze** ou de **ferro**, e qual o valor base da mão em cada caso. Depois de cada ponto marcado, a mão volta para esse valor base: 1 na mão normal, 3 na mão de onze e 1 na mão de ferro.

Para mudar a pontuação máxima (por exemplo, jogar até 24), altere a constante `TARGET` no topo de `script.js`.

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
