/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * wrapped 通用 HTML 处理与注入脚本
 */
import { WRAPPED_PROXY_PREFIX } from './ds'
import { getWrappedImageUrl, getWrappedProxyContext } from './utils'

import type { WrappedProxyContext } from './types'

/** 图片地址正则 (与 parseImageUrl 域名及路径白名单保持一致) */
const WRAPPED_IMAGE_RE =
  /(?:https?:)?\/\/(?:lain\.(?:bgm\.tv|bangumi\.tv)\/(?:r\/[A-Za-z0-9]+\/)?pic\/[^\s"'<>)\\&,]+|(?:bgm\.tv|www\.bgm\.tv|bangumi\.tv|chii\.in)\/img\/[^\s"'<>)\\&,]+)/gi

/** HTML 标签正则 */
const HTML_TAG_RE = /<([A-Za-z][A-Za-z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g

/** 重写图片标签中的图片地址 */
function rewriteImageTags(html: string, context: WrappedProxyContext) {
  return html.replace(HTML_TAG_RE, (tag: string, tagName: string, attrs: string) => {
    if (!/^(?:img|source|video|audio|track)$/i.test(tagName)) return tag

    const nextAttrs = attrs.replace(WRAPPED_IMAGE_RE, url => getWrappedImageUrl(url, context))
    return nextAttrs === attrs ? tag : `<${tagName}${nextAttrs}>`
  })
}

/** 重写 CSS url() 中的图片地址 */
function rewriteCssUrls(css: string, context: WrappedProxyContext) {
  return css.replace(
    /url\(\s*(["']?)([^)'"]+)\1\s*\)/gi,
    (match: string, quote: string, url: string) => {
      const next = getWrappedImageUrl(url, context)
      return next === url ? match : `url(${quote}${next}${quote})`
    }
  )
}

/** 重写图片标签、JSON 数据与样式中的图片地址, 不触碰普通脚本、注释与文本 */
function rewriteWrappedImages(html: string, context: WrappedProxyContext) {
  const blockRe = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>|<!--[\s\S]*?-->/gi
  let result = ''
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = blockRe.exec(html))) {
    result += rewriteImageTags(html.slice(lastIndex, match.index), context)

    const raw = match[0]
    if (raw.indexOf('<!--') === 0) {
      result += raw
    } else if (match[1].toLowerCase() === 'script') {
      const attrs = match[2]
      const body = match[3]
      if (/\btype\s*=\s*["']?application\/json["']?/i.test(attrs)) {
        const nextBody = body.replace(WRAPPED_IMAGE_RE, url => getWrappedImageUrl(url, context))
        result += nextBody === body ? raw : `<script${attrs}>${nextBody}</script>`
      } else {
        result += raw
      }
    } else {
      const attrs = match[2]
      const body = match[3]
      const nextBody = rewriteCssUrls(body, context)
      result += nextBody === body ? raw : `<style${attrs}>${nextBody}</style>`
    }
    lastIndex = match.index + raw.length
  }

  result += rewriteImageTags(html.slice(lastIndex), context)
  return result
}

/** 生成 wrapped 注入脚本 */
export function getWrappedInjectedJavaScript(context?: WrappedProxyContext) {
  const proxy = context === undefined ? getWrappedProxyContext() : context
  const proxyEnabled = proxy ? 'true' : 'false'

  return `(function () {
  var enabled = ${proxyEnabled};
  var TRANSPARENT = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  var pending = [];

  function ready() {
    return !!(window.ReactNativeWebView && window.ReactNativeWebView.postMessage);
  }

  function post(type, data) {
    var message = JSON.stringify({ type: type, data: data });
    if (ready()) {
      window.ReactNativeWebView.postMessage(message);
      return;
    }
    pending.push(message);
  }

  function flush() {
    if (!ready()) return;
    while (pending.length) window.ReactNativeWebView.postMessage(pending.shift());
  }

  function closestAnchor(node) {
    while (node && node !== document) {
      if (node.tagName === "A") return node;
      node = node.parentNode;
    }
    return null;
  }

  function absoluteUrl(href) {
    try {
      return new URL(href, location.href).href;
    } catch (e) {
      return "";
    }
  }

  function hostOf(url) {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch (e) {
      return "";
    }
  }

  function anchorPayload(anchor, href) {
    var innerHTML = "";
    var nextInnerHTML = "";
    try {
      innerHTML = anchor.innerHTML || "";
      nextInnerHTML = anchor.nextElementSibling ? anchor.nextElementSibling.innerHTML || "" : "";
    } catch (err) {}
    return { href: href, innerHTML: innerHTML, nextInnerHTML: nextInnerHTML };
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented) return;
    var anchor = closestAnchor(e.target);
    if (!anchor) return;
    var raw = anchor.getAttribute("href");
    if (!raw || raw.charAt(0) === "#" || raw.indexOf("javascript:") === 0) return;

    var href = absoluteUrl(raw);
    if (!href) return;

    var host = hostOf(href);
    if (host === "bgm.tv" || host === "www.bgm.tv" || host === "bangumi.tv" || host === "chii.in") {
      e.preventDefault();
      post("onclick", anchorPayload(anchor, href));
      return;
    }

    if (host === location.hostname.toLowerCase()) {
      e.preventDefault();
      post("navigate", { url: href });
      return;
    }

    e.preventDefault();
    post("onclick", anchorPayload(anchor, href));
  }, true);

  function hasSelectedFile(form) {
    try {
      var inputs = form.querySelectorAll('input[type="file"]');
      for (var i = 0; i < inputs.length; i++) {
        if (inputs[i].files && inputs[i].files.length) return true;
      }
    } catch (err) {}
    return false;
  }

  function readFormData(form) {
    var data = {};
    try {
      new FormData(form).forEach(function (value, key) {
        if (typeof value !== "string") return;
        if (Object.prototype.hasOwnProperty.call(data, key)) {
          if (Object.prototype.toString.call(data[key]) === "[object Array]") {
            data[key].push(value);
          } else {
            data[key] = [data[key], value];
          }
        } else {
          data[key] = value;
        }
      });
    } catch (err) {}
    return data;
  }

  function notifyNativeForm(url, method) {
    post("nativeForm", { url: url.href, method: String(method || "GET").toUpperCase() });
  }

  function submitForm(form, e) {
    if (!form || form.tagName !== "FORM") return false;

    var method = (form.getAttribute("method") || "get").toLowerCase();
    var action = form.getAttribute("action") || location.href;
    var url;
    try {
      url = new URL(action, location.href);
    } catch (err) {
      return false;
    }

    var supportedMethod = method === "get" || method === "post";
    var sameHost = url.hostname.toLowerCase() === location.hostname.toLowerCase();
    var hasFile = hasSelectedFile(form);

    if (!supportedMethod || !sameHost || hasFile) {
      /* 交给原生 WebView 提交, 并告知原生放行后在加载完成时补注入脚本 */
      notifyNativeForm(url, method);
      return false;
    }

    var payload;
    try {
      if (method === "get") {
        var params = new FormData(form);
        params.forEach(function (value, key) {
          if (typeof value !== "string") return;
          url.searchParams.append(key, value);
        });
        payload = { url: url.href };
      } else {
        payload = { url: url.href, method: "POST", data: readFormData(form) };
      }
    } catch (err) {
      return false;
    }

    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (method === "get") {
      post("navigate", payload);
    } else {
      post("submit", payload);
    }
    return true;
  }

  document.addEventListener("submit", function (e) {
    submitForm(e.target, e);
  }, true);

  /* 拦截脚本直接调用 form.submit(), 不额外触发页面 submit 监听 */
  if (window.HTMLFormElement && HTMLFormElement.prototype && HTMLFormElement.prototype.submit) {
    var nativeSubmit = HTMLFormElement.prototype.submit;
    HTMLFormElement.prototype.submit = function () {
      if (!submitForm(this, null)) nativeSubmit.call(this);
    };
  }

  function isSafeChars(str) {
    if (!str) return false;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      var ok = (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 46 || c === 95 || c === 126 || c === 45 || c === 47;
      if (!ok) return false;
    }
    return true;
  }

  function isAllowedPicPath(path) {
    if (path.indexOf("/pic/") === 0) return isSafeChars(path.slice(5));
    if (path.indexOf("/r/") !== 0) return false;
    var rest = path.slice(3);
    var idx = rest.indexOf("/pic/");
    if (idx <= 0) return false;
    var id = rest.slice(0, idx);
    return /^[A-Za-z0-9]+$/.test(id) && isSafeChars(rest.slice(idx + 5));
  }

  function isAllowedBgmPath(path) {
    if (path.indexOf("/img/") !== 0 || !isSafeChars(path)) return false;
    var dot = path.lastIndexOf(".");
    if (dot === -1) return false;
    var ext = path.slice(dot + 1).toLowerCase();
    return ext === "gif" || ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp" || ext === "svg";
  }

  function isProxySrc(src) {
    if (typeof src !== "string" || src.indexOf("%") !== -1) return false;
    var clean = src.split("?")[0].split("#")[0];
    var hostEnd = clean.indexOf("//");
    if (hostEnd === -1) return false;
    var hostStart = hostEnd + 2;
    var slash = clean.indexOf("/", hostStart);
    if (slash === -1) return false;
    var host = clean.slice(hostStart, slash).toLowerCase();
    var path = clean.slice(slash);
    if (path.indexOf("..") !== -1 || path.indexOf("//") !== -1 || path.charAt(path.length - 1) === "/") {
      return false;
    }
    if (host === "lain.bgm.tv" || host === "lain.bangumi.tv") return isAllowedPicPath(path);
    if (host === "bgm.tv" || host === "www.bgm.tv" || host === "bangumi.tv" || host === "chii.in") {
      return isAllowedBgmPath(path);
    }
    return false;
  }
  window.__wrappedSetImage = function (original, resolved) {
    if (!original || !resolved) return;
    var imgs = document.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute("data-wrapped-src") === original) {
        imgs[i].setAttribute("src", resolved);
      }
    }
  };

  function fixImage(img) {
    if (!enabled || !img || !img.getAttribute) return;
    if (img.getAttribute("data-wrapped-src")) return;
    var src = img.getAttribute("src");
    if (!isProxySrc(src)) return;

    img.setAttribute("data-wrapped-src", src);
    img.removeAttribute("data-fallback");
    img.setAttribute("src", TRANSPARENT);
    post("image", { src: src });
  }

  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === "IMG") fixImage(node);
    if (!node.querySelectorAll) return;
    var imgs = node.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) fixImage(imgs[i]);
  }

  function observe() {
    scan(document.documentElement);
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var mutation = mutations[i];
        if (mutation.type === "childList") {
          for (var j = 0; j < mutation.addedNodes.length; j++) scan(mutation.addedNodes[j]);
        } else if (mutation.type === "attributes" && mutation.target && mutation.target.tagName === "IMG") {
          fixImage(mutation.target);
        }
      }
    });
    observer.observe(document.documentElement || document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"]
    });
  }

  var lastThemeKey = null;
  var themeScheduled = false;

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

  function scheduleTheme() {
    if (themeScheduled) return;
    themeScheduled = true;
    if (window.requestAnimationFrame) requestAnimationFrame(checkTheme);
    else setTimeout(checkTheme, 50);
  }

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
  document.addEventListener("scroll", scheduleTheme, true);
  window.addEventListener("resize", scheduleTheme);
  document.addEventListener("transitionend", scheduleTheme, true);

  function waitBridge() {
    flush();
    if (ready()) {
      if (enabled) observe();
      scheduleTheme();
      return;
    }
    setTimeout(waitBridge, 50);
  }

  waitBridge();
}());`
}

/** 处理 wrapped HTML */
export function transformWrappedHTML(rawHtml: string) {
  const context = getWrappedProxyContext()
  let html = context ? rewriteWrappedImages(rawHtml, context) : rawHtml
  if (context) {
    html = html.replace(/<img\b[^>]*>/gi, tag =>
      tag.includes(`${context.base}${WRAPPED_PROXY_PREFIX}/`)
        ? tag.replace(/\sdata-fallback="[^"]*"/i, '')
        : tag
    )
  }
  const script = `<script>${getWrappedInjectedJavaScript(context)}</script>`
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, () => `${script}</body>`)
  return `${html}${script}`
}
