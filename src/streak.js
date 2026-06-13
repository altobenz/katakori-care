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
