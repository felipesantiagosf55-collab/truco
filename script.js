// Marcador de Truco Paulista
// Partida até 12 pontos. Mão vale 1; truco sobe para 3, depois 6, 9 e 12.
// Mão de onze: uma dupla com 11 joga valendo 3, sem truco (se correr, o outro leva 1).
// Mão de ferro: as duas com 11, vale 1 e não se pede truco.

const STORAGE_KEY = "marcador-truco-v1";
const TARGET = 12;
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
  status: $("handStatus"),
  ladder: $("ladder"),
  series: $("series"),
  undo: $("undoBtn"),
  reset: $("resetBtn"),
  dialog: $("winDialog"),
  winTitle: $("winTitle"),
  winScore: $("winScore"),
  nextGame: $("nextGameBtn"),
};

const defaultState = () => ({
  names: ["Nós", "Eles"],
  scores: [0, 0],
  wins: [0, 0],
  hand: 1,
  game: 1,
  pendingWin: null, // índice da equipe que fechou 12 e ainda não começou nova partida
});

let state = load();
let history = [];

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

function snapshot() {
  history.push(JSON.stringify(state));
  if (history.length > 100) history.shift();
}

/* ---------- Regras ---------- */

function situation() {
  const [a, b] = state.scores;
  if (a === 11 && b === 11) return { kind: "ferro", base: 1 };
  if (a === 11 || b === 11) return { kind: "onze", base: 3, team: a === 11 ? 0 : 1 };
  return { kind: "normal", base: 1 };
}

function teamName(i) {
  return state.names[i].trim() || `Equipe ${i + 1}`;
}

/* ---------- Ações ---------- */

function addPoints(team) {
  if (state.pendingWin !== null) return;
  snapshot();
  const before = state.scores[team];
  state.scores[team] = Math.min(TARGET, before + state.hand);
  state.hand = situation().base;
  bump(team);

  if (state.scores[team] >= TARGET) {
    state.wins[team] += 1;
    state.pendingWin = team;
    render();
    save();
    showWin(team);
    return;
  }
  commit();
}

function subPoint(team) {
  if (state.scores[team] === 0) return;
  snapshot();
  state.scores[team] -= 1;
  state.hand = situation().base;
  bump(team);
  commit();
}

function raiseHand() {
  const sit = situation();
  if (sit.kind !== "normal" || state.hand >= TARGET) return;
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
  // Na mão de onze, "Correram" faz a mão valer 1 para o adversário.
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
  state.hand = 1;
  state.game += 1;
  state.pendingWin = null;
  commit();
}

function resetGame() {
  if (!confirm("Zerar os pontos desta partida? Os troféus continuam.")) return;
  snapshot();
  state.scores = [0, 0];
  state.hand = 1;
  state.pendingWin = null;
  commit();
}

function undo() {
  const prev = history.pop();
  if (!prev) return;
  state = JSON.parse(prev);
  if (els.dialog.open && state.pendingWin === null) els.dialog.close("undo");
  commit();
}

function commit() {
  save();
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
  els.winTitle.textContent = `${teamName(team)} venceu!`;
  els.winScore.textContent = `Placar final: ${state.scores[team]} a ${state.scores[other]}`;
  celebrateTrophy(team);
  if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
  els.dialog.showModal();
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
}

function render() {
  const sit = situation();

  state.names.forEach((n, i) => {
    if (document.activeElement !== els.names[i]) els.names[i].value = n;
    els.winNames[i].textContent = teamName(i);
    els.addBtns[i].setAttribute("aria-label", `Dar ${state.hand} ${state.hand === 1 ? "ponto" : "pontos"} para ${teamName(i)}`);
    els.subBtns[i].setAttribute("aria-label", `Tirar 1 ponto de ${teamName(i)}`);
    els.trophyBtns[i].setAttribute("aria-label", `${teamName(i)}: ${state.wins[i]} vitórias. Toque para adicionar uma.`);
  });

  state.scores.forEach((s, i) => {
    els.scores[i].textContent = s;
    els.teams[i].classList.toggle("is-eleven", s === 11);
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
    els.status.textContent = "Os dois com 11: vale 1 ponto e não tem truco";
  } else if (sit.kind === "onze") {
    els.truco.disabled = true;
    els.trucoLabel.textContent = "Mão de onze";
    els.status.textContent = state.hand === 1
      ? `${teamName(sit.team)} correu: a mão vale 1 ponto`
      : `${teamName(sit.team)} decide se joga. Vale 3 pontos, sem truco`;
  } else {
    els.truco.disabled = state.hand >= TARGET;
    els.trucoLabel.textContent = state.hand >= TARGET ? "Valendo 12" : CALLS[state.hand];
    els.status.textContent = state.hand === 1
      ? "Mão valendo 1 ponto"
      : `Trucado! A mão vale ${state.hand} ${plural}`;
  }

  // Botão de voltar / correr
  if (sit.kind === "onze" && state.hand === 3) {
    els.cancel.hidden = false;
    els.cancel.textContent = "Correram (vale 1)";
  } else if (sit.kind === "normal" && state.hand > 1) {
    els.cancel.hidden = false;
    els.cancel.textContent = "Voltar para 1";
  } else {
    els.cancel.hidden = true;
  }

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
els.trophyBtns.forEach((b) => b.addEventListener("click", () => changeWins(Number(b.dataset.trophy), 1)));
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

els.names.forEach((input, i) => {
  input.addEventListener("input", () => {
    state.names[i] = input.value;
    save();
    els.winNames[i].textContent = teamName(i);
  });
  input.addEventListener("focus", () => input.select());
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });
  input.addEventListener("blur", () => {
    state.names[i] = input.value.trim() || `Equipe ${i + 1}`;
    commit();
  });
});

buildTallies();
render();
if (state.pendingWin !== null) showWin(state.pendingWin);
