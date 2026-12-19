/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 06:57:19
 *
 * 注入脚本: 接管 requestAnimationFrame, 支持暂停与恢复页面帧调度
 */
export function getPauseScript() {
  return `  /* 接管 requestAnimationFrame: 暂停时取消待执行帧并把回调留在队列, 恢复时统一调度 */
  var wrappedPaused = false;
  var wrappedRafSeed = 1;
  var wrappedRafPending = {};
  var wrappedNativeFrame = 0;
  var wrappedFrameIsTimeout = false;
  var nativeRequestAnimationFrame = window.requestAnimationFrame
    ? window.requestAnimationFrame.bind(window)
    : null;
  var nativeCancelAnimationFrame = window.cancelAnimationFrame
    ? window.cancelAnimationFrame.bind(window)
    : null;

  function wrappedScheduleFrame() {
    if (wrappedPaused || wrappedNativeFrame) return;
    if (nativeRequestAnimationFrame) {
      wrappedFrameIsTimeout = false;
      wrappedNativeFrame = nativeRequestAnimationFrame(wrappedTick);
      return;
    }
    wrappedFrameIsTimeout = true;
    wrappedNativeFrame = window.setTimeout(function () {
      wrappedTick(Date.now());
    }, 16);
  }

  function wrappedCancelFrame() {
    if (!wrappedNativeFrame) return;
    if (wrappedFrameIsTimeout) {
      window.clearTimeout(wrappedNativeFrame);
    } else if (nativeCancelAnimationFrame) {
      nativeCancelAnimationFrame(wrappedNativeFrame);
    }
    wrappedNativeFrame = 0;
  }

  function wrappedTick(timestamp) {
    wrappedNativeFrame = 0;
    if (wrappedPaused) return;
    var batch = wrappedRafPending;
    wrappedRafPending = {};
    for (var id in batch) {
      if (!Object.prototype.hasOwnProperty.call(batch, id)) continue;
      try {
        batch[id](timestamp);
      } catch (err) {
        (function (error) {
          window.setTimeout(function () {
            throw error;
          }, 0);
        })(err);
      }
    }
  }

  window.requestAnimationFrame = function (callback) {
    if (typeof callback !== "function") return 0;
    var id = wrappedRafSeed++;
    wrappedRafPending[id] = callback;
    if (!wrappedPaused) wrappedScheduleFrame();
    return id;
  };

  window.cancelAnimationFrame = function (id) {
    delete wrappedRafPending[id];
  };

  window.__wrappedSetPaused = function (paused) {
    var next = !!paused;
    wrappedPaused = next;
    if (wrappedPaused) {
      // 暂停时取消已排队的下一帧
      wrappedCancelFrame();
    } else {
      wrappedScheduleFrame();
    }
    post("paused", { paused: wrappedPaused });
  };`
}
