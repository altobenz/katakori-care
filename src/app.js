import { exercises, REST_SECONDS } from "./exercises.js";
import { createTimer } from "./timer.js";
import { computeStreak } from "./streak.js";
import { loadState, saveState, todayStr } from "./storage.js";

const $ = (id) => document.getElementById(id);

const state = {
  view: "home",
  index: 0,
  resting: false,
  timer: null,
  totalForBar: 0,
};

function fmt(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function showView(name) {
  state.view = name;
  for (const v of ["home", "exercise", "done"]) {
    $(`view-${v}`).classList.toggle("hidden", v !== name);
  }
}

function renderHome() {
  const { streak } = loadState();
  $("home-streak").textContent = `🔥 ${streak}日連続`;
  $("ex-count").textContent = String(exercises.length);
  const list = $("home-list");
  list.innerHTML = "";
  for (const ex of exercises) {
    const li = document.createElement("li");
    li.textContent = `${ex.name}（${ex.target}）`;
    list.appendChild(li);
  }
}

function stopTimer() {
  if (state.timer) {
    state.timer.stop();
    state.timer = null;
  }
}

function startStep() {
  // 全種目終了 → 完了へ
  if (state.index >= exercises.length) {
    finish();
    return;
  }
  const ex = exercises[state.index];

  if (state.resting) {
    // ひと休み画面
    $("ex-progress").textContent = `ひと休み`;
    $("ex-figure").innerHTML = "";
    $("ex-name").textContent = "ひと休み";
    $("ex-how").textContent = "深呼吸して、次の運動に備えましょう。";
    $("ex-target").textContent = "";
    $("ex-note").textContent = "";
    runTimer(REST_SECONDS, () => {
      state.resting = false;
      startStep();
    });
    return;
  }

  $("ex-progress").textContent = `${state.index + 1}/${exercises.length}`;
  $("ex-figure").innerHTML = ex.svg;
  $("ex-name").textContent = ex.name;
  $("ex-how").textContent = ex.how;
  $("ex-target").textContent = ex.target;
  $("ex-note").textContent = ex.note;
  runTimer(ex.seconds, () => advance());
}

function runTimer(seconds, onDone) {
  stopTimer();
  state.totalForBar = seconds;
  $("ex-timer").textContent = fmt(seconds);
  $("ex-bar").style.width = "100%";
  $("btn-pause").textContent = "一時停止";
  state.timer = createTimer(
    seconds,
    (remaining) => {
      $("ex-timer").textContent = fmt(remaining);
      const pct = state.totalForBar ? (remaining / state.totalForBar) * 100 : 0;
      $("ex-bar").style.width = `${pct}%`;
    },
    onDone
  );
  state.timer.start();
}

function advance() {
  stopTimer();
  state.index += 1;
  if (state.index >= exercises.length) {
    finish();
    return;
  }
  state.resting = true; // 次の種目の前に休憩
  startStep();
}

function finish() {
  stopTimer();
  const prev = loadState();
  const next = computeStreak(prev.lastCompletedDate, prev.streak, todayStr());
  saveState(next);
  $("done-streak").textContent = `🔥 ${next.streak}日連続`;
  showView("done");
}

function beginWorkout() {
  state.index = 0;
  state.resting = false;
  showView("exercise");
  startStep();
}

function bind() {
  $("btn-start").addEventListener("click", beginWorkout);

  $("btn-pause").addEventListener("click", () => {
    if (!state.timer) return;
    if (state.timer.isRunning()) {
      state.timer.pause();
      $("btn-pause").textContent = "再開";
    } else {
      state.timer.start();
      $("btn-pause").textContent = "一時停止";
    }
  });

  // 「次へ」「スキップ」は同じ動作。連打で種目が飛ばされないよう400msのガードを設ける。
  let lastSkipMs = 0;
  function handleSkip() {
    const now = Date.now();
    if (now - lastSkipMs < 400) return;
    lastSkipMs = now;
    if (state.resting) {
      stopTimer();
      state.resting = false;
      startStep();
    } else {
      advance();
    }
  }
  $("btn-next").addEventListener("click", handleSkip);
  $("btn-skip").addEventListener("click", handleSkip);

  $("btn-again").addEventListener("click", beginWorkout);
  $("btn-home").addEventListener("click", () => {
    renderHome();
    showView("home");
  });
}

// 初期化
renderHome();
showView("home");
bind();
