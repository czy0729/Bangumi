/*
 * @Author: czy0729
 * @Date: 2026-12-18 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 06:17:00
 *
 * 注入脚本图片保存桥接: Web Share 不可用时接管 navigator.canShare / navigator.share,
 * 把页面要分享的图片文件回传原生保存 (安卓 WebView 没有 Web Share API, a[download] 也不会触发下载)
 */
export function getShareScript() {
  return `  /* 读取 File 为 base64 Data URL */
  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.onerror = function () { reject(reader.error || new Error("read failed")); };
      reader.readAsDataURL(file);
    });
  }

  /* 是否是可以回传保存的单个图片文件 (原生一次只处理一个文件) */
  function isShareableFile(files) {
    if (!files || files.length !== 1) return false;
    var file = files[0];
    return !!file && String(file.type || "").indexOf("image/") === 0;
  }

  /* 原生支持文件分享时保持原样, 否则接管并回传原生保存 */
  function installShareBridge() {
    if (typeof navigator === "undefined") return;
    if (typeof navigator.share === "function" && typeof navigator.canShare === "function") return;

    try {
      Object.defineProperty(navigator, "canShare", {
        configurable: true,
        value: function (data) {
          return !!(data && isShareableFile(data.files));
        }
      });

      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: function (data) {
          return new Promise(function (resolve, reject) {
            var files = data && data.files;
            if (!isShareableFile(files)) {
              var unsupported = new Error("share is not supported");
              unsupported.name = "NotSupportedError";
              reject(unsupported);
              return;
            }

            var file = files[0];
            readFileAsDataUrl(file).then(function (dataUrl) {
              post("share", {
                dataUrl: dataUrl,
                name: String(file.name || ""),
                title: String((data && data.title) || "")
              });
              resolve();
            }, function () {
              var failed = new Error("share failed");
              failed.name = "AbortError";
              reject(failed);
            });
          });
        }
      });
    } catch (err) {}
  }

  installShareBridge();`
}
