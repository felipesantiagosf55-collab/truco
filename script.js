// Marcador de Truco Paulista
// Partida até 12 pontos. Mão vale 1; truco sobe para 3, depois 6, 9 e 12.
// Mão de onze: uma dupla com 11 joga valendo 3, sem truco (se correr, o outro leva 1).
// Mão de ferro: as duas com 11, vale 1 e não se pede truco.

const STORAGE_KEY = "marcador-truco-v1";
const UNDO_KEY = "marcador-truco-desfazer";
const UNDO_LIMIT = 100;
const LOG_LIMIT = 100;
const HOLD_MS = 600; // tempo segurando o troféu para somar uma vitória

const TARGET = 12;        // pontos para fechar a partida
const LAST = TARGET - 1;  // a um ponto do fim: mão de onze
const MAX_HAND = 12;      // maior valor que uma mão pode ter
const LAST_LABEL = LAST === 11 ? "Mão de onze" : `Mão de ${LAST}`;
const HAND_NAMES = { 1: "Mão simples", 3: "Truco", 6: "Seis", 9: "Nove", 12: "Doze" };
const CALLS = { 1: "Truco!", 3: "Seis!", 6: "Nove!", 9: "Doze!" };

const $ = (id) => document.getElementById(id);

const els = {
  names: [$("name0"), $("name1")],
  scores: [$("score0"), $("score1")],
  tallies: [$("tally0"), $("tally1")],
  wins: [$("wins0"), $("wins1")],
  winNames: [$("winsName0"), $("winsName1")],
  teams: document.querySelectorAll(".team"),
  addBtns: document.querySelectorAll("[data-add]"),
  subBtns: document.querySelectorAll("[data-sub]"),
  trophyBtns: document.querySelectorAll("[data-trophy]"),
  trophyMinus: document.querySelectorAll("[data-trophy-minus]"),
  truco: $("trucoBtn"),
  trucoLabel: $("trucoLabel"),
  cancel: $("cancelBtn"),
  runBtns: document.querySelectorAll("[data-run]"),
  runNames: [$("runName0"), $("runName1")],
  dealerBtn: $("dealerBtn"),
  dealerName: $("dealerName"),
  dealerDialog: $("dealerDialog"),
  dealerClose: $("dealerCloseBtn"),
  seats: $("seats"),
  countBtns: document.querySelectorAll("[data-count]"),
  logBtn: $("logBtn"),
  logDialog: $("logDialog"),
  logTitle: $("logTitle"),
  logList: $("logList"),
  logEmpty: $("logEmpty"),
  logClose: $("logCloseBtn"),
  status: $("handStatus"),
  ladder: $("ladder"),
  series: $("series"),
  undo: $("undoBtn"),
  reset: $("resetBtn"),
  dialog: $("winDialog"),
  winTitle: $("winTitle"),
  winScore: $("winScore"),
  nextGame: $("nextGameBtn"),
  awake: $("awakeBtn"),
  install: $("installBtn"),
  toast: $("toast"),
};

const defaultState = () => ({
  names: ["Nós", "Eles"],
  scores: [0, 0],
  wins: [0, 0],
  hand: 1,
  game: 1,
  pendingWin: null, // índice da equipe que fechou 12 e ainda não começou nova partida
  players: { count: 4, names: ["", "", "", "", "", ""] }, // na ordem da mesa, uma equipe de cada vez
  dealer: 0,        // lugar de quem embaralha esta mão
  log: [],          // lances da partida atual: { team, points, what, scores }
});

let state = load();
let history = loadHistory();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.scores)) return { ...defaultState(), ...saved };
  } catch (_) { /* estado corrompido: começa do zero */ }
  return defaultState();
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(UNDO_KEY));
    if (Array.isArray(saved)) return saved.filter((s) => typeof s === "string");
  } catch (_) { /* histórico corrompido: começa vazio */ }
  return [];
}

function saveHistory() {
  try {
    localStorage.setItem(UNDO_KEY, JSON.stringify(history));
  } catch (_) { /* sem espaço: o desfazer segue valendo até fechar a página */ }
}

function snapshot() {
  history.push(JSON.stringify(state));
  if (history.length > UNDO_LIMIT) history.shift();
}

/* ---------- Regras ---------- */

function situation() {
  const [a, b] = state.scores;
  if (a === LAST && b === LAST) return { kind: "ferro", base: 1 };
  if (a === LAST || b === LAST) return { kind: "onze", base: 3, team: a === LAST ? 0 : 1 };
  return { kind: "normal", base: 1 };
}

// Quanto a mão valia antes do último pedido: é o que leva quem pediu, se o outro correr.
function previousHand(hand) {
  return hand <= 3 ? 1 : hand - 3;
}

function handName() {
  const { kind } = situation();
  if (kind === "ferro") return "Mão de ferro";
  if (kind === "onze") return LAST_LABEL;
  return HAND_NAMES[state.hand];
}

function teamName(i) {
  return state.names[i].trim() || `Equipe ${i + 1}`;
}

// Lugares pares são da equipe 1 e ímpares da equipe 2. Sem nome, usa o da equipe.
function defaultPlayerName(seat) {
  const team = teamName(seat % 2);
  return state.players.count === 2 ? team : `${team} ${Math.floor(seat / 2) + 1}`;
}

function playerName(seat) {
  return state.players.names[seat].trim() || defaultPlayerName(seat);
}

/* ---------- Ações ---------- */

function addPoints(team) {
  award(team, state.hand, handName());
}

// A equipe "runner" correu: a outra leva o valor de antes do pedido.
function runAway(runner) {
  const sit = situation();
  const winner = runner === 0 ? 1 : 0;
  if (sit.kind === "onze" && sit.team === runner) {
    award(winner, 1, `Correram da ${LAST_LABEL.toLowerCase()}`);
  } else if (sit.kind === "normal" && state.hand > 1) {
    award(winner, previousHand(state.hand), `Correram do ${HAND_NAMES[state.hand].toLowerCase()}`);
  }
}

function logEntry(team, points, what) {
  state.log.push({ team, points, what, scores: [...state.scores] });
  if (state.log.length > LOG_LIMIT) state.log.shift();
}

function award(team, points, what) {
  if (state.pendingWin !== null) return;
  snapshot();
  state.scores[team] = Math.min(TARGET, state.scores[team] + points);
  logEntry(team, points, what);
  state.hand = situation().base;
  state.dealer = (state.dealer + 1) % state.players.count;
  bump(team);

  if (state.scores[team] >= TARGET) {
    state.wins[team] += 1;
    state.pendingWin = team;
    commit();
    showWin(team);
    return;
  }
  commit();
}

function subPoint(team) {
  if (state.scores[team] === 0) return;
  snapshot();
  state.scores[team] -= 1;
  logEntry(team, -1, "Correção");
  state.hand = situation().base;
  bump(team);
  commit();
}

function raiseHand() {
  const sit = situation();
  if (sit.kind !== "normal" || state.hand >= MAX_HAND) return;
  snapshot();
  state.hand = state.hand === 1 ? 3 : state.hand + 3;
  els.truco.classList.remove("shout");
  void els.truco.offsetWidth; // reinicia a animação
  els.truco.classList.add("shout");
  if (navigator.vibrate) navigator.vibrate(30);
  commit();
}

function cancelHand() {
  snapshot();
  state.hand = 1;
  commit();
}

function changeWins(team, delta) {
  if (delta < 0 && state.wins[team] === 0) return;
  snapshot();
  state.wins[team] += delta;
  if (delta > 0) celebrateTrophy(team);
  commit();
}

function startNextGame() {
  if (state.pendingWin === null) return;
  state.scores = [0, 0];
  state.log = [];
  state.hand = 1;
  state.game += 1;
  state.pendingWin = null;
  commit();
}

function resetGame() {
  if (!confirm("Zerar os pontos desta partida? Os troféus continuam.")) return;
  snapshot();
  state.scores = [0, 0];
  state.log = [];
  state.hand = 1;
  state.pendingWin = null;
  commit();
}

function undo() {
  const prev = history.pop();
  if (!prev) return;
  // Nomes e jogadores não fazem parte do desfazer: ficam como estão agora.
  const { names, players } = state;
  state = { ...defaultState(), ...JSON.parse(prev), names, players };
  state.dealer %= players.count;
  if (els.dialog.open && state.pendingWin === null) els.dialog.close("undo");
  commit();
}

function setDealer(seat) {
  if (seat === state.dealer) return;
  snapshot();
  state.dealer = seat;
  commit();
}

function setPlayerCount(count) {
  state.players.count = count;
  state.dealer %= count;
  commit();
  buildSeats();
}

function commit() {
  save();
  saveHistory();
  render();
}

/* ---------- Efeitos ---------- */

function bump(team) {
  const el = els.scores[team];
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");
}

function celebrateTrophy(team) {
  const el = els.trophyBtns[team];
  el.classList.remove("gain");
  void el.offsetWidth;
  el.classList.add("gain");
}

function showWin(team) {
  const other = team === 0 ? 1 : 0;
  els.winTitle.textContent = teamName(team);
  els.winScore.textContent = `Fim de partida: ${state.scores[team]} a ${state.scores[other]}`;
  celebrateTrophy(team);
  if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
  els.dialog.showModal();
}

function buildSeats() {
  const rows = [];
  for (let seat = 0; seat < state.players.count; seat++) {
    const li = document.createElement("li");
    const mark = document.createElement("button");
    mark.type = "button";
    mark.className = "seat-mark";
    mark.textContent = "♣";
    mark.addEventListener("click", () => setDealer(seat));

    const input = document.createElement("input");
    input.type = "text";
    input.className = "seat-name";
    input.maxLength = 14;
    input.spellcheck = false;
    input.value = state.players.names[seat];
    input.placeholder = defaultPlayerName(seat);
    input.setAttribute("aria-label", `Nome do jogador ${seat + 1}, equipe ${teamName(seat % 2)}`);
    input.addEventListener("input", () => {
      state.players.names[seat] = input.value;
      save();
      renderDealer();
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });

    const team = document.createElement("span");
    team.className = "seat-team";
    team.textContent = teamName(seat % 2);

    li.append(mark, input, team);
    rows.push(li);
  }
  els.seats.replaceChildren(...rows);
  renderDealer();
}

function showDealer() {
  buildSeats();
  els.dealerDialog.showModal();
}

let shownDealer = null;
function renderDealer() {
  const name = playerName(state.dealer);
  els.dealerName.textContent = name;
  els.dealerBtn.setAttribute("aria-label", `Embaralha: ${name}. Toque para mudar.`);
  if (shownDealer !== null && shownDealer !== state.dealer) {
    els.dealerBtn.classList.remove("passed-on");
    void els.dealerBtn.offsetWidth;
    els.dealerBtn.classList.add("passed-on");
  }
  shownDealer = state.dealer;

  [...els.seats.children].forEach((li, seat) => {
    const mark = li.querySelector(".seat-mark");
    mark.setAttribute("aria-pressed", String(seat === state.dealer));
    mark.setAttribute("aria-label", `${playerName(seat)} embaralha agora`);
  });
  els.countBtns.forEach((b) => {
    b.setAttribute("aria-pressed", String(Number(b.dataset.count) === state.players.count));
  });
}

function showLog() {
  els.logTitle.textContent = `Histórico da partida ${state.game}`;
  els.logEmpty.hidden = state.log.length > 0;
  els.logList.replaceChildren(...[...state.log].reverse().map((entry) => {
    const li = document.createElement("li");
    const add = (cls, text) => {
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = text;
      li.appendChild(span);
    };
    add("log-points", entry.points > 0 ? `+${entry.points}` : `−${-entry.points}`);
    add("log-team", teamName(entry.team));
    add("log-what", entry.what);
    add("log-score", `${entry.scores[0]} a ${entry.scores[1]}`);
    li.classList.toggle("is-fix", entry.points < 0);
    return li;
  }));
  els.logDialog.showModal();
  els.logList.scrollTop = 0;
}

/* ---------- Desenho ---------- */

function buildTallies() {
  els.tallies.forEach((t) => {
    t.innerHTML = "";
    for (let i = 0; i < TARGET; i++) {
      const m = document.createElement("span");
      m.className = "match";
      t.appendChild(m);
    }
  });
  document.querySelectorAll(".win-target").forEach((el) => { el.textContent = TARGET; });
}

function render() {
  const sit = situation();

  state.names.forEach((n, i) => {
    if (document.activeElement !== els.names[i]) els.names[i].value = n;
    els.winNames[i].textContent = teamName(i);
    els.runNames[i].textContent = teamName(i);
    els.addBtns[i].setAttribute("aria-label", `Dar ${state.hand} ${state.hand === 1 ? "ponto" : "pontos"} para ${teamName(i)}`);
    els.subBtns[i].setAttribute("aria-label", `Tirar 1 ponto de ${teamName(i)}`);
    els.trophyBtns[i].setAttribute("aria-label", `${teamName(i)}: ${state.wins[i]} vitórias. Segure para adicionar uma.`);
  });

  state.scores.forEach((s, i) => {
    els.scores[i].textContent = s;
    els.teams[i].classList.toggle("is-eleven", s === LAST);
    [...els.tallies[i].children].forEach((m, k) => m.classList.toggle("lit", k < s));
    els.subBtns[i].disabled = s === 0;
  });

  els.addBtns.forEach((b) => {
    b.querySelector(".add-value").textContent = state.hand;
    b.classList.toggle("raised", state.hand > 1);
  });

  state.wins.forEach((w, i) => {
    els.wins[i].textContent = w;
    els.trophyMinus[i].disabled = w === 0;
  });

  // Botão de truco
  const plural = state.hand === 1 ? "ponto" : "pontos";
  if (sit.kind === "ferro") {
    els.truco.disabled = true;
    els.trucoLabel.textContent = "Mão de ferro";
    els.status.textContent = `Os dois com ${LAST}: vale 1, sem truco`;
  } else if (sit.kind === "onze") {
    els.truco.disabled = true;
    els.trucoLabel.textContent = LAST_LABEL;
    els.status.textContent = `${teamName(sit.team)} com ${LAST}: vale 3, sem truco`;
  } else {
    els.truco.disabled = state.hand >= MAX_HAND;
    els.trucoLabel.textContent = state.hand >= MAX_HAND ? `Valendo ${MAX_HAND}` : CALLS[state.hand];
    els.status.textContent = state.hand === 1
      ? "Mão valendo 1 ponto"
      : `Trucado! A mão vale ${state.hand} ${plural}`;
  }

  // Botões de correr e de voltar: só com a mão trucada.
  // Na mão de onze, só quem tem 11 pode correr.
  const raised = sit.kind === "normal" && state.hand > 1;
  els.cancel.hidden = !raised;
  els.runBtns.forEach((b, i) => {
    b.hidden = !(raised || (sit.kind === "onze" && sit.team === i));
    const other = i === 0 ? 1 : 0;
    const value = raised ? previousHand(state.hand) : 1;
    b.setAttribute("aria-label", `Correu: ${teamName(i)}. Dar ${value} ${value === 1 ? "ponto" : "pontos"} para ${teamName(other)}`);
  });

  // Quem embaralha ocupa o espaço que os botões de correr deixam livre.
  els.dealerBtn.hidden = raised;
  els.dealerBtn.dataset.space = sit.kind !== "onze" ? "full" : sit.team === 0 ? "right" : "left";
  renderDealer();

  // Escada 1-3-6-9-12
  els.ladder.querySelectorAll("li").forEach((li) => {
    const v = Number(li.dataset.v);
    li.classList.toggle("current", v === state.hand);
    li.classList.toggle("passed", v < state.hand);
  });

  els.series.textContent = `Partida ${state.game}`;
  els.undo.disabled = history.length === 0;
}

/* ---------- Eventos ---------- */

els.addBtns.forEach((b) => b.addEventListener("click", () => addPoints(Number(b.dataset.add))));
els.subBtns.forEach((b) => b.addEventListener("click", () => subPoint(Number(b.dataset.sub))));
els.runBtns.forEach((b) => b.addEventListener("click", () => runAway(Number(b.dataset.run))));

// Somar troféu à mão exige segurar, para um esbarrão não contar como vitória.
els.trophyBtns.forEach((b) => {
  const team = Number(b.dataset.trophy);
  let timer = null;
  let held = false;
  const stop = () => {
    clearTimeout(timer);
    b.classList.remove("holding");
  };
  b.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    held = false;
    stop();
    b.classList.add("holding");
    timer = setTimeout(() => {
      held = true;
      stop();
      if (navigator.vibrate) navigator.vibrate(40);
      changeWins(team, 1);
    }, HOLD_MS);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((type) => b.addEventListener(type, stop));
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  b.addEventListener("click", (e) => {
    if (e.detail === 0) changeWins(team, 1); // teclado: Enter ou espaço
    else if (!held) showToast("Segure o troféu para somar uma vitória");
    held = false;
  });
});
els.trophyMinus.forEach((b) => b.addEventListener("click", () => changeWins(Number(b.dataset.trophyMinus), -1)));
els.truco.addEventListener("click", raiseHand);
els.cancel.addEventListener("click", cancelHand);
els.undo.addEventListener("click", undo);
els.reset.addEventListener("click", resetGame);
els.nextGame.addEventListener("click", () => { startNextGame(); els.dialog.close("next"); });
els.dialog.addEventListener("close", () => {
  if (els.dialog.returnValue !== "undo") startNextGame();
  els.dialog.returnValue = "";
});

els.dealerBtn.addEventListener("click", showDealer);
els.dealerClose.addEventListener("click", () => els.dealerDialog.close());
els.dealerDialog.addEventListener("click", (e) => { if (e.target === els.dealerDialog) els.dealerDialog.close(); });
els.countBtns.forEach((b) => b.addEventListener("click", () => setPlayerCount(Number(b.dataset.count))));

els.logBtn.addEventListener("click", showLog);
els.logClose.addEventListener("click", () => els.logDialog.close());
// Tocar fora da folha também fecha.
els.logDialog.addEventListener("click", (e) => { if (e.target === els.logDialog) els.logDialog.close(); });

els.names.forEach((input, i) => {
  input.addEventListener("input", () => {
    state.names[i] = input.value;
    save();
    els.winNames[i].textContent = teamName(i);
    els.runNames[i].textContent = teamName(i);
    renderDealer();
  });
  input.addEventListener("focus", () => input.select());
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });
  input.addEventListener("blur", () => {
    state.names[i] = input.value.trim() || `Equipe ${i + 1}`;
    commit();
  });
});

/* ---------- Tela sempre acesa (Screen Wake Lock) ---------- */
// Impede que o celular escureça ou apague a tela durante o jogo.
// Só funciona em HTTPS ou localhost; abrindo o arquivo direto (file://) o botão some.

const AWAKE_KEY = "marcador-truco-tela-acesa";
const wakeSupported = "wakeLock" in navigator;
let awakeWanted = localStorage.getItem(AWAKE_KEY) !== "0";
let wakeLock = null;

async function requestWake() {
  if (!wakeSupported || !awakeWanted || document.visibilityState !== "visible") return false;
  if (wakeLock) return true;
  try {
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => { wakeLock = null; });
    return true;
  } catch (_) {
    // Bateria fraca ou economia de energia podem recusar; tenta de novo no próximo toque.
    wakeLock = null;
    return false;
  }
}

function releaseWake() {
  if (wakeLock) wakeLock.release();
  wakeLock = null;
}

function renderAwake() {
  els.awake.hidden = !wakeSupported;
  els.awake.setAttribute("aria-pressed", String(awakeWanted));
  els.awake.title = awakeWanted ? "Tela sempre acesa: ligado" : "Tela sempre acesa: desligado";
}

let toastTimer;
function showToast(text, ms = 2600) {
  els.toast.textContent = text;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), ms);
}

els.awake.addEventListener("click", async () => {
  awakeWanted = !awakeWanted;
  localStorage.setItem(AWAKE_KEY, awakeWanted ? "1" : "0");
  renderAwake();
  if (!awakeWanted) {
    releaseWake();
    showToast("A tela pode apagar normalmente");
    return;
  }
  const ok = await requestWake();
  showToast(ok
    ? "A tela vai ficar sempre acesa"
    : "O navegador não deixou manter a tela acesa. Desligue a economia de bateria e tente de novo");
});

// O sistema solta o bloqueio quando a aba some; pega de volta ao voltar.
document.addEventListener("visibilitychange", requestWake);
// Alguns celulares só liberam o bloqueio depois de um toque na página.
document.addEventListener("pointerdown", requestWake);

// Sem pinça para dar zoom no iPhone (o Safari ignora user-scalable=no).
document.addEventListener("gesturestart", (e) => e.preventDefault());

/* ---------- App instalável (PWA) ---------- */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => { /* sem app offline, o site segue normal */ });
  });
}

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
// iPhone e iPad não têm botão de instalar automático: a instalação é pelo menu Compartilhar.
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

let installPrompt = null;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  els.install.hidden = false;
});

window.addEventListener("appinstalled", () => {
  installPrompt = null;
  els.install.hidden = true;
  showToast("App instalado! Procure o ícone Truco na tela inicial", 4000);
});

els.install.addEventListener("click", async () => {
  if (installPrompt) {
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") els.install.hidden = true;
    installPrompt = null;
    return;
  }
  showToast("Para instalar: toque em Compartilhar e depois em Adicionar à Tela de Início", 6000);
});

if (isIOS && !isInstalled()) els.install.hidden = false;

// Placar salvo por uma versão antiga pode trazer um valor que não existe mais nesta situação.
if (situation().kind !== "normal") state.hand = situation().base;

buildTallies();
render();
renderAwake();
requestWake();
if (state.pendingWin !== null) showWin(state.pendingWin);
