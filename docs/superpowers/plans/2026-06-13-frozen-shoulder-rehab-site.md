# 五十肩リハビリ・サポートサイト Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 五十肩の運動6種をガイド＋カウントダウンタイマーで通し実施でき、完了で連続日数を保存・表示する、スマホ向け静的Webサイトを作り GitHub Pages で公開する。

**Architecture:** フレームワーク・ビルド不要の素のHTML/CSS/JS。`index.html` に3ビュー（ホーム/運動中/完了）のコンテナを置き、`app.js` の単純な状態オブジェクトと `render()` でビューを切り替える。運動データは `exercises.js`、ストリーク計算は純関数として `streak.js` に分離して単体テスト可能にする。データは localStorage のみ。

**Tech Stack:** HTML5, CSS3（モバイルファースト）, Vanilla JavaScript（ESモジュール）, Node.js組み込み `node:test` ＋ `node:assert`（純関数テスト用、依存追加なし）, GitHub Pages。

---

## File Structure

```
katakori-care/
  index.html         # 3ビューのマークアップ・コンテナ、フッター免責
  style.css          # モバイルファーストのスタイル
  src/
    streak.js        # computeStreak 純関数（テスト対象）
    storage.js       # localStorage 読み書き（try/catchでフォールバック）
    exercises.js     # 運動データ配列＋インラインSVG文字列
    timer.js         # 経過時刻ベースのカウントダウンタイマー
    app.js           # 状態管理・render・イベント結線・初期化
  test/
    streak.test.js   # streak.js の単体テスト（node:test）
  README.md          # 概要・ローカル確認・公開手順
  .gitignore
```

責務:
- `streak.js`: 日付文字列と前回連続日数から新しい連続日数を計算する純関数のみ。DOM・localStorage非依存。
- `storage.js`: アプリ状態（lastCompletedDate, streak）の読み書きを localStorage で行い、使えない環境では安全にフォールバック。
- `exercises.js`: 表示する運動の定義（名称・目的・やり方・目安・秒数・種別・SVG・注意）。
- `timer.js`: 残り秒のカウントダウンを `Date.now()` 差分で算出し、tick / 完了 / 一時停止 / 再開を提供。
- `app.js`: 上記を結線し、ビュー切替と画面描画、ボタン操作を担当。

---

## Task 1: プロジェクト初期化（README / .gitignore）

**Files:**
- Create: `README.md`
- Create: `.gitignore`

- [ ] **Step 1: `.gitignore` を作成**

```
# OS / editor
.DS_Store
Thumbs.db
*.swp

# node (テスト実行のみ。依存は入れない想定だが念のため)
node_modules/
```

- [ ] **Step 2: `README.md` を作成**

```markdown
# かたケア（katakori-care）

五十肩（肩関節周囲炎）の改善を目的とした、毎日続けられるリハビリ運動ガイド。
運動6種をタイマー付きでガイドし、完了すると連続日数（ストリーク）を記録します。

- ビルド不要の静的サイト（HTML/CSS/Vanilla JS）
- データは端末のブラウザ（localStorage）にのみ保存。サーバー送信なし。
- スマホのブラウザで開いて利用。

## ローカルで確認する

`index.html` をブラウザで開くだけでも動作しますが、ESモジュールを使うため
ローカルサーバー経由を推奨します。

```bash
# 例: Python の簡易サーバー
python -m http.server 8000
# ブラウザで http://localhost:8000 を開く
```

## テスト

```bash
node --test
```

## 公開（GitHub Pages）

1. GitHub に `katakori-care` リポジトリを作成し push。
2. Settings → Pages → Deploy from a branch → `main` / `root` を選択。
3. 発行された URL をスマホで開く。

## 免責

本サイトは医療行為ではありません。強い痛み・しびれ・夜間痛がある場合は
整形外科を受診してください。
```

- [ ] **Step 3: Commit**

```bash
git add README.md .gitignore
git commit -m "chore: README と .gitignore を追加"
```

---

## Task 2: ストリーク計算の純関数（TDD）

**Files:**
- Create: `src/streak.js`
- Test: `test/streak.test.js`

- [ ] **Step 1: 失敗するテストを書く**

`test/streak.test.js`:
```javascript
import { test } from "node:test";
import assert from "node:assert/strict";
import { computeStreak } from "../src/streak.js";

test("初回（前回データなし）は streak=1、日付は今日", () => {
  const r = computeStreak(null, 0, "2026-06-13");
  assert.deepEqual(r, { lastCompletedDate: "2026-06-13", streak: 1 });
});

test("昨日完了済みなら streak が +1 される", () => {
  const r = computeStreak("2026-06-12", 3, "2026-06-13");
  assert.deepEqual(r, { lastCompletedDate: "2026-06-13", streak: 4 });
});

test("同じ日に2回完了しても streak は据え置き", () => {
  const r = computeStreak("2026-06-13", 4, "2026-06-13");
  assert.deepEqual(r, { lastCompletedDate: "2026-06-13", streak: 4 });
});

test("2日以上空いたら streak は 1 にリセット", () => {
  const r = computeStreak("2026-06-10", 9, "2026-06-13");
  assert.deepEqual(r, { lastCompletedDate: "2026-06-13", streak: 1 });
});

test("月またぎでも昨日判定が正しい", () => {
  const r = computeStreak("2026-05-31", 2, "2026-06-01");
  assert.deepEqual(r, { lastCompletedDate: "2026-06-01", streak: 3 });
});
```

- [ ] **Step 2: テストを実行して失敗を確認**

Run: `node --test`
Expected: FAIL（`computeStreak` が見つからない／モジュール解決エラー）

- [ ] **Step 3: 最小実装を書く**

`src/streak.js`:
```javascript
// YYYY-MM-DD 文字列を UTC の Date に変換（ローカルタイムゾーンの影響を避ける）
function parseDate(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 連続日数を計算する純関数。
 * @param {string|null} prevDate 前回完了日 "YYYY-MM-DD"（未完了なら null）
 * @param {number} prevStreak 前回までの連続日数
 * @param {string} today 今日 "YYYY-MM-DD"
 * @returns {{lastCompletedDate: string, streak: number}}
 */
export function computeStreak(prevDate, prevStreak, today) {
  if (!prevDate) {
    return { lastCompletedDate: today, streak: 1 };
  }
  if (prevDate === today) {
    return { lastCompletedDate: today, streak: prevStreak };
  }
  const diff = parseDate(today) - parseDate(prevDate);
  if (diff === ONE_DAY_MS) {
    return { lastCompletedDate: today, streak: prevStreak + 1 };
  }
  return { lastCompletedDate: today, streak: 1 };
}
```

- [ ] **Step 4: テストを実行して成功を確認**

Run: `node --test`
Expected: PASS（5 tests passing）

- [ ] **Step 5: Commit**

```bash
git add src/streak.js test/streak.test.js
git commit -m "feat: 連続日数を計算する computeStreak を追加（テスト付き）"
```

---

## Task 3: localStorage ラッパー

**Files:**
- Create: `src/storage.js`

- [ ] **Step 1: `src/storage.js` を実装**

localStorage が無い/使えない環境（プライベートモード等）でも例外を出さず、
読み込みは既定値、書き込みは無視する。

```javascript
const KEY = "katakori-care:v1";
const DEFAULT_STATE = { lastCompletedDate: null, streak: 0 };

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      lastCompletedDate:
        typeof parsed.lastCompletedDate === "string"
          ? parsed.lastCompletedDate
          : null,
      streak: Number.isInteger(parsed.streak) ? parsed.streak : 0,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false; // 保存できなくてもアプリは継続
  }
}

/** 端末ローカル日付を "YYYY-MM-DD" で返す */
export function todayStr(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
```

- [ ] **Step 2: 構文チェック（読み込みエラーが無いこと）**

Run: `node --check src/storage.js`
Expected: 出力なし・終了コード0（構文OK）

- [ ] **Step 3: Commit**

```bash
git add src/storage.js
git commit -m "feat: localStorage ラッパーと todayStr を追加"
```

---

## Task 4: 運動データ（exercises.js）

**Files:**
- Create: `src/exercises.js`

- [ ] **Step 1: `src/exercises.js` を実装**

各運動は `{ id, name, purpose, how, target, seconds, kind, note, svg }`。
`kind` は `"timer"`（カウントダウン）か `"reps"`（回数。`seconds` は目安時間）。
`svg` は外部画像に依存しない軽量なインラインSVG（線画で動作の雰囲気が伝われば十分）。

```javascript
// 簡易な肩・腕の線画。動作ごとに少しだけ差をつける。
function figureSvg(variant) {
  // variant により腕の角度などを少し変える簡易SVG
  const arm = {
    pendulum: "M50 45 L50 80",
    towel: "M50 45 L35 70 M50 45 L70 30",
    wall: "M50 45 L70 20",
    stick: "M30 50 L70 50",
    cross: "M50 45 L80 50",
    blade: "M50 45 L40 60 M50 45 L60 60",
  }[variant] || "M50 45 L50 75";
  return `<svg viewBox="0 0 100 100" width="120" height="120" role="img" aria-hidden="true">
    <circle cx="50" cy="30" r="10" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M50 40 L50 70" stroke="currentColor" stroke-width="3" fill="none"/>
    <path d="${arm}" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M50 70 L40 90 M50 70 L60 90" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export const exercises = [
  {
    id: "pendulum",
    name: "振り子運動（コッドマン体操）",
    purpose: "脱力して肩関節をほぐす",
    how: "前かがみになり、痛い側の腕を脱力してぶら下げ、小さく円を描くように揺らします。",
    target: "各30秒",
    seconds: 30,
    kind: "timer",
    note: "力を入れず、振り子のように自然に揺らしましょう。",
    svg: figureSvg("pendulum"),
  },
  {
    id: "towel",
    name: "タオルストレッチ（背中で上下）",
    purpose: "内旋の可動域を広げる",
    how: "タオルの両端を上下の手で持ち、背中で上下にゆっくり動かします。",
    target: "30秒",
    seconds: 30,
    kind: "timer",
    note: "痛みの出ない範囲で、反動をつけずに行いましょう。",
    svg: figureSvg("towel"),
  },
  {
    id: "wall",
    name: "壁這い運動（ウォールクライム）",
    purpose: "腕を上げる動き（挙上）を取り戻す",
    how: "壁に向かって立ち、指で壁を這うように少しずつ腕を上へ動かします。",
    target: "10回",
    seconds: 40,
    kind: "reps",
    note: "上げられる高さで無理なく。痛みが強ければそこで止めます。",
    svg: figureSvg("wall"),
  },
  {
    id: "stick",
    name: "棒体操（外旋）",
    purpose: "外旋の可動域を広げる",
    how: "傘や棒を両手で持ち、ひじを体につけたまま、痛い側を外側へ開きます。",
    target: "10回",
    seconds: 40,
    kind: "reps",
    note: "ひじが体から離れないように保ちましょう。",
    svg: figureSvg("stick"),
  },
  {
    id: "cross",
    name: "クロスボディストレッチ",
    purpose: "肩の後ろ側を伸ばす",
    how: "痛い側の腕を反対の手で支え、体の前を横切るように引き寄せてキープします。",
    target: "30秒キープ",
    seconds: 30,
    kind: "timer",
    note: "痛気持ちいい程度で。強く引っ張りすぎないこと。",
    svg: figureSvg("cross"),
  },
  {
    id: "blade",
    name: "肩甲骨まわし",
    purpose: "仕上げに肩まわりをほぐす",
    how: "両肩に手を置き、ひじで大きく円を描くように肩甲骨を回します。",
    target: "30秒",
    seconds: 30,
    kind: "timer",
    note: "前回し・後ろ回しを半分ずつ行うとより効果的です。",
    svg: figureSvg("blade"),
  },
];

export const REST_SECONDS = 5; // 種目間のひと休み
```

- [ ] **Step 2: 構文チェック**

Run: `node --check src/exercises.js`
Expected: 出力なし・終了コード0

- [ ] **Step 3: Commit**

```bash
git add src/exercises.js
git commit -m "feat: 運動6種データとインラインSVGを追加"
```

---

## Task 5: カウントダウンタイマー

**Files:**
- Create: `src/timer.js`

- [ ] **Step 1: `src/timer.js` を実装**

`Date.now()` 差分で残り秒を算出（`setInterval` のドリフトを避ける）。
一時停止・再開・残り0での完了コールバックを提供。

```javascript
/**
 * カウントダウンタイマー。
 * @param {number} totalSeconds 合計秒数
 * @param {(remaining:number)=>void} onTick 残り秒（切り上げ整数）を毎フレーム通知
 * @param {()=>void} onComplete 残り0になったら呼ぶ
 */
export function createTimer(totalSeconds, onTick, onComplete) {
  let rafId = null;
  let startMs = null;
  let elapsedBeforePause = 0;
  let finished = false;

  function frame() {
    const now = Date.now();
    const elapsed = elapsedBeforePause + (now - startMs) / 1000;
    const remaining = Math.max(0, Math.ceil(totalSeconds - elapsed));
    onTick(remaining);
    if (elapsed >= totalSeconds) {
      finished = true;
      stop();
      onComplete();
      return;
    }
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (finished || rafId !== null) return;
    startMs = Date.now();
    rafId = requestAnimationFrame(frame);
  }

  function pause() {
    if (rafId === null) return;
    elapsedBeforePause += (Date.now() - startMs) / 1000;
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  function stop() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function isRunning() {
    return rafId !== null;
  }

  return { start, pause, stop, isRunning };
}
```

- [ ] **Step 2: 構文チェック**

Run: `node --check src/timer.js`
Expected: 出力なし・終了コード0

- [ ] **Step 3: Commit**

```bash
git add src/timer.js
git commit -m "feat: 経過時刻ベースのカウントダウンタイマーを追加"
```

---

## Task 6: HTML 骨組みと免責

**Files:**
- Create: `index.html`

- [ ] **Step 1: `index.html` を作成**

3ビュー（home / exercise / done）のコンテナと、常設フッターの免責を含む。
`app.js` を ESモジュールとして読み込む。

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>かたケア｜五十肩リハビリ</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main id="app">
    <!-- ホーム -->
    <section id="view-home" class="view">
      <h1 class="title">かたケア</h1>
      <p class="streak" id="home-streak">🔥 0日連続</p>
      <p class="caution">
        痛みの出ない範囲で、体が温まった状態（入浴後など）で行いましょう。
      </p>
      <div class="summary">今日のメニュー・全<span id="ex-count">6</span>種・約6分</div>
      <ol id="home-list" class="ex-list"></ol>
      <button id="btn-start" class="btn btn-primary">はじめる</button>
    </section>

    <!-- 運動中 -->
    <section id="view-exercise" class="view hidden">
      <div class="ex-progress" id="ex-progress">①/6</div>
      <div class="ex-figure" id="ex-figure"></div>
      <h2 class="ex-name" id="ex-name"></h2>
      <p class="ex-how" id="ex-how"></p>
      <p class="ex-target" id="ex-target"></p>
      <div class="timer" id="ex-timer">00:30</div>
      <div class="bar"><div class="bar-fill" id="ex-bar"></div></div>
      <p class="ex-note" id="ex-note"></p>
      <div class="controls">
        <button id="btn-pause" class="btn">一時停止</button>
        <button id="btn-next" class="btn">次へ</button>
        <button id="btn-skip" class="btn btn-ghost">スキップ</button>
      </div>
    </section>

    <!-- 完了 -->
    <section id="view-done" class="view hidden">
      <h2 class="done-title">おつかれさま 🎉</h2>
      <p class="done-msg">今日のメニュー完了！</p>
      <p class="streak" id="done-streak">🔥 1日連続</p>
      <button id="btn-again" class="btn">もう一周</button>
      <button id="btn-home" class="btn btn-primary">ホームへ</button>
    </section>
  </main>

  <footer class="disclaimer">
    本サイトは医療行為ではありません。強い痛み・しびれ・夜間痛がある場合は
    整形外科を受診してください。
  </footer>

  <script type="module" src="src/app.js"></script>
</body>
</html>
```

- [ ] **Step 2: ブラウザで仮表示を確認（任意）**

Run: `python -m http.server 8000`（別ターミナル）→ ブラウザで `http://localhost:8000`
Expected: ホームの見出し・注意書き・免責が表示される（リストやボタン挙動はまだ未配線でOK）

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat: 3ビューのHTML骨組みと免責フッターを追加"
```

---

## Task 7: スタイル（モバイルファースト）

**Files:**
- Create: `style.css`

- [ ] **Step 1: `style.css` を作成**

スマホ縦を基準に、PCでは中央寄せ。

```css
:root {
  --bg: #f5f7fa;
  --card: #ffffff;
  --fg: #1f2a37;
  --muted: #6b7280;
  --primary: #2563eb;
  --accent: #ef4444;
  --line: #e5e7eb;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, -apple-system, "Hiragino Kaku Gothic ProN", "Meiryo", sans-serif;
  background: var(--bg);
  color: var(--fg);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

#app {
  flex: 1;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: 20px 16px;
}

.view.hidden { display: none; }

.title { font-size: 28px; margin: 8px 0 4px; text-align: center; }
.streak { text-align: center; font-size: 18px; color: var(--accent); font-weight: 700; margin: 4px 0 16px; }

.caution {
  background: #fff7ed; border: 1px solid #fed7aa; color: #9a3412;
  padding: 10px 12px; border-radius: 10px; font-size: 14px;
}

.summary { margin: 16px 0 8px; font-weight: 600; }

.ex-list { padding-left: 1.2em; line-height: 1.9; }

.btn {
  display: block; width: 100%; padding: 14px;
  font-size: 16px; border-radius: 12px; border: 1px solid var(--line);
  background: var(--card); color: var(--fg); cursor: pointer; margin-top: 10px;
}
.btn-primary { background: var(--primary); color: #fff; border-color: var(--primary); font-weight: 700; }
.btn-ghost { color: var(--muted); }

.ex-progress { text-align: center; color: var(--muted); font-weight: 600; }
.ex-figure { display: flex; justify-content: center; color: var(--primary); margin: 8px 0; }
.ex-name { text-align: center; font-size: 20px; margin: 4px 0; }
.ex-how { font-size: 15px; line-height: 1.6; }
.ex-target { text-align: center; color: var(--muted); margin: 4px 0; }

.timer { text-align: center; font-size: 56px; font-variant-numeric: tabular-nums; font-weight: 700; margin: 8px 0; }

.bar { height: 10px; background: var(--line); border-radius: 999px; overflow: hidden; }
.bar-fill { height: 100%; width: 100%; background: var(--primary); transition: width 0.2s linear; }

.ex-note {
  background: #fef2f2; border: 1px solid #fecaca; color: #991b1b;
  padding: 8px 12px; border-radius: 10px; font-size: 13px; margin-top: 12px;
}

.controls { margin-top: 16px; }

.done-title { text-align: center; font-size: 26px; }
.done-msg { text-align: center; }

.disclaimer {
  max-width: 480px; margin: 0 auto; padding: 16px;
  font-size: 12px; color: var(--muted); text-align: center; line-height: 1.6;
}
```

- [ ] **Step 2: ブラウザで表示確認**

Run: `python -m http.server 8000` → スマホ幅（DevToolsで375px）で崩れないこと
Expected: カード・ボタン・タイマー表示が整って見える

- [ ] **Step 3: Commit**

```bash
git add style.css
git commit -m "style: モバイルファーストのスタイルを追加"
```

---

## Task 8: アプリ本体（状態管理・配線）

**Files:**
- Create: `src/app.js`

- [ ] **Step 1: `src/app.js` を実装**

ホームのリスト描画、開始、運動中の1種ずつガイド（タイマー/レップ＋休憩）、
完了でストリーク更新・保存・表示までを結線する。

```javascript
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

  $("btn-next").addEventListener("click", () => {
    // 休憩中の「次へ」は休憩を飛ばして次種目へ
    if (state.resting) {
      stopTimer();
      state.resting = false;
      startStep();
    } else {
      advance();
    }
  });

  $("btn-skip").addEventListener("click", () => {
    if (state.resting) {
      stopTimer();
      state.resting = false;
      startStep();
    } else {
      advance();
    }
  });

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
```

- [ ] **Step 2: 通しで動作確認**

Run: `python -m http.server 8000` → ブラウザで操作
Expected:
- ホームで「はじめる」→ ①が表示されカウントダウン開始
- 0または「次へ」で「ひと休み」→ 次の種目へ
- 一時停止/再開・スキップが効く
- 6種終了で完了画面、🔥が1以上で表示される
- 「ホームへ」でホームのストリーク表示が更新される

- [ ] **Step 3: Commit**

```bash
git add src/app.js
git commit -m "feat: アプリ本体（ガイド進行・タイマー配線・ストリーク更新）を追加"
```

---

## Task 9: 回帰確認とドキュメント仕上げ

**Files:**
- Modify: `README.md`（必要なら公開URLを追記）

- [ ] **Step 1: テスト全実行**

Run: `node --test`
Expected: PASS（streak のテスト5件）

- [ ] **Step 2: 構文チェック（全JS）**

Run: `node --check src/streak.js && node --check src/storage.js && node --check src/exercises.js && node --check src/timer.js && node --check src/app.js`
Expected: すべて終了コード0

- [ ] **Step 3: localStorage 不可環境のフォールバック手動確認**

ブラウザのプライベートモード等で開き、エラーなく動作し、ストリークが
壊れず（0または計算値）表示されることを確認。

- [ ] **Step 4: Commit（変更があれば）**

```bash
git add -A
git commit -m "docs: 動作確認結果を反映"
```

---

## Task 10: GitHub Pages へ公開

**Files:** （コード変更なし・公開作業）

- [ ] **Step 1: GitHub リポジトリ作成と push**

```bash
git branch -M main
# 例（gh CLI 利用時）:
gh repo create katakori-care --public --source=. --remote=origin --push
# もしくは手動で origin を追加して push:
# git remote add origin https://github.com/<user>/katakori-care.git
# git push -u origin main
```

- [ ] **Step 2: Pages を有効化**

GitHub → Settings → Pages → "Deploy from a branch" → Branch: `main` / Folder: `/ (root)` → Save。

- [ ] **Step 3: 公開URLをスマホで確認**

数分後に発行される `https://<user>.github.io/katakori-care/` をスマホのブラウザで開き、
1周通して動作することを確認。

- [ ] **Step 4: README に公開URLを追記してコミット**

```bash
git add README.md
git commit -m "docs: 公開URLを追記"
git push
```

---

## Self-Review

**Spec coverage:**
- 目的/中心価値 → Task 6–8（ガイド＋タイマーの通し実施）✅
- 安全・免責（フッター常設・ホーム注意・各種⚠） → Task 6, 4, 7 ✅
- 運動6種（標準セット・配列定義・SVG） → Task 4 ✅
- 3画面と遷移 → Task 6, 8 ✅
- localStorage データモデル＋ストリークロジック → Task 2, 3, 8 ✅
- 技術構成（素のHTML/CSS/JS・ファイル構成） → File Structure / 全タスク ✅
- タイマーは経過時刻ベース → Task 5 ✅
- デプロイ（GitHub Pages） → Task 1(README), 10 ✅
- エラー/エッジ（localStorage不可・次へ連打・日付またぎ・タブ離脱） → Task 3, 8（休憩・stopTimerで二重遷移防止）, 2（月またぎテスト）, 5（pause）✅
- テスト方針（純関数テスト・手動確認） → Task 2, 9 ✅

**Placeholder scan:** TBD/TODO/「適切に処理」等なし。各コード手順に実コードあり。✅

**Type consistency:**
- `computeStreak(prevDate, prevStreak, today) -> {lastCompletedDate, streak}` を Task 2 で定義し Task 8 で同シグネチャ使用 ✅
- `loadState() -> {lastCompletedDate, streak}` / `saveState(state)` / `todayStr()` を Task 3 定義・Task 8 使用 ✅
- `createTimer(totalSeconds, onTick, onComplete) -> {start,pause,stop,isRunning}` を Task 5 定義・Task 8 使用 ✅
- exercises 要素キー `{id,name,purpose,how,target,seconds,kind,note,svg}` と `REST_SECONDS` を Task 4 定義・Task 8 使用 ✅

注記: `kind`（"timer"/"reps"）は v1 では表示分岐に使わず、両者ともカウントダウン進行（reps は目安秒）。将来の拡張余地として保持。仕様の「レップ表示＋目安タイマー」は target 文言（例「10回」）と目安秒で満たす。
