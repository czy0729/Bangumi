/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 注入脚本主题背景色检测
 */
export function getThemeScript() {
  return `  var lastThemeKey = null;
  var themeScheduled = false;

  /* 解析 #hex / rgb() / rgba() 颜色为 RGB 三元组 */
  function parseRgb(color) {
    if (!color) return null;
    color = String(color).trim().toLowerCase();
    if (color.charAt(0) === "#") {
      var hex = color.slice(1);
      if (hex.length === 3) {
        hex = hex.charAt(0) + hex.charAt(0) + hex.charAt(1) + hex.charAt(1) + hex.charAt(2) + hex.charAt(2);
      }
      if (hex.length !== 6) return null;
      var value = parseInt(hex, 16);
      if (isNaN(value)) return null;
      return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
    }
    var match = color.match(/rgba?\\(([^)]+)\\)/);
    if (!match) return null;
    var parts = match[1].split(",");
    if (parts.length < 3) return null;
    var r = parseFloat(parts[0]);
    var g = parseFloat(parts[1]);
    var b = parseFloat(parts[2]);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
    if (parts.length >= 4) {
      var alpha = parseFloat(parts[3]);
      if (!isNaN(alpha) && alpha <= 0.05) return null;
    }
    return [r, g, b];
  }

  /* 读取当前页面主要背景色 (.story 或当前视口内的 .slide) */
  function getThemeColor() {
    var story = document.querySelector(".story");
    if (story) {
      var storyRgb = parseRgb(getComputedStyle(story).getPropertyValue("--bg"));
      if (storyRgb) return storyRgb;
      var storyBgRgb = parseRgb(getComputedStyle(story).backgroundColor);
      if (storyBgRgb) return storyBgRgb;
    }
    var slides = document.querySelectorAll(".slide");
    for (var i = 0; i < slides.length; i++) {
      var rect = slides[i].getBoundingClientRect();
      if (rect.top <= 72 && rect.bottom > 72) {
        var slideRgb = parseRgb(getComputedStyle(slides[i]).backgroundColor);
        if (slideRgb) return slideRgb;
      }
    }
    return parseRgb(getComputedStyle(document.body).backgroundColor);
  }

  /* 计算深浅主题并上报原生 */
  function checkTheme() {
    themeScheduled = false;
    try {
      var rgb = getThemeColor();
      if (!rgb) return;
      var luminance = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
      var dark = luminance < 145;
      var color =
        "rgb(" + Math.round(rgb[0]) + ", " + Math.round(rgb[1]) + ", " + Math.round(rgb[2]) + ")";
      var themeKey = dark + "|" + color;
      if (themeKey === lastThemeKey) return;
      lastThemeKey = themeKey;
      post("theme", { dark: dark, color: color });
    } catch (err) {}
  }

  /* 用 requestAnimationFrame 节流调度主题检测 */
  function scheduleTheme() {
    if (themeScheduled) return;
    themeScheduled = true;
    if (window.requestAnimationFrame) requestAnimationFrame(checkTheme);
    else setTimeout(checkTheme, 50);
  }

  /* 监听页面根元素与 body 的属性变化 */
  if (typeof MutationObserver !== "undefined") {
    var themeRoot = document.querySelector(".story") || document.body;
    if (themeRoot) {
      new MutationObserver(scheduleTheme).observe(themeRoot, {
        attributes: true,
        attributeFilter: ["data-palette", "class", "style"]
      });
    }
    if (document.body && document.body !== themeRoot) {
      new MutationObserver(scheduleTheme).observe(document.body, {
        attributes: true,
        attributeFilter: ["class", "style"]
      });
    }
  }

  /* 监听滚动 / 缩放 / 过渡结束触发的主题变化 */
  document.addEventListener("scroll", scheduleTheme, true);
  window.addEventListener("resize", scheduleTheme);
  document.addEventListener("transitionend", scheduleTheme, true);

  /* 桥就绪后立即同步一次主题 */
  onBridgeReady(scheduleTheme);`
}
