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
