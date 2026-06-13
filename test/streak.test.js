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
