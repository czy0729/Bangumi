/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 注入脚本动态图片代理接管
 */
export function getImagesScript() {
  return `  /* 路径安全字符校验 (与 native 白名单保持一致) */
  function isSafeChars(str) {
    if (!str) return false;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      var ok = (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 46 || c === 95 || c === 126 || c === 45 || c === 47;
      if (!ok) return false;
    }
    return true;
  }

  /* lain 图片路径白名单校验 */
  function isAllowedPicPath(path) {
    if (path.indexOf("/pic/") === 0) return isSafeChars(path.slice(5));
    if (path.indexOf("/r/") !== 0) return false;
    var rest = path.slice(3);
    var idx = rest.indexOf("/pic/");
    if (idx <= 0) return false;
    var id = rest.slice(0, idx);
    return /^[A-Za-z0-9]+$/.test(id) && isSafeChars(rest.slice(idx + 5));
  }

  /* bgm.tv/img 图片路径白名单校验 */
  function isAllowedBgmPath(path) {
    if (path.indexOf("/img/") !== 0 || !isSafeChars(path)) return false;
    var dot = path.lastIndexOf(".");
    if (dot === -1) return false;
    var ext = path.slice(dot + 1).toLowerCase();
    return ext === "gif" || ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp" || ext === "svg";
  }

  /* 判断原始图片地址是否需要走代理改写 */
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

  /* 判断地址是否已是代理节点地址 */
  function isWrappedProxyUrl(src) {
    if (!proxyBase || typeof src !== "string") return false;
    return src.indexOf(proxyBase + "/wrapped/") === 0;
  }

  /* 懒加载监听器: 图片接近视口时才触发加载 */
  var imageObserver = null;
  if (typeof IntersectionObserver !== "undefined") {
    imageObserver = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) continue;
        var target = entries[i].target;
        if (!loadLazyImage(target)) requestImage(target);
      }
    }, { rootMargin: "300px 0px" });
  }

  /* 加载静态代理地址并移除占位状态 */
  function loadLazyImage(img) {
    if (!img || !img.getAttribute) return false;
    var lazySrc = img.getAttribute("data-wrapped-lazy");
    if (!lazySrc) return false;

    img.removeAttribute("data-wrapped-lazy");
    var lazySrcset = img.getAttribute("data-wrapped-lazy-srcset");
    if (lazySrcset) {
      img.removeAttribute("data-wrapped-lazy-srcset");
      img.setAttribute("srcset", lazySrcset);
    }
    img.setAttribute("data-wrapped-loaded", lazySrc);
    img.setAttribute("src", lazySrc);
    if (imageObserver) {
      try { imageObserver.unobserve(img); } catch (err) {}
    }
    return true;
  }

  /* 对动态图片发起代理请求, 已请求过的同一地址不重复请求 */
  function requestImage(img) {
    if (!img || !img.getAttribute) return;
    var src = img.getAttribute("data-wrapped-src");
    if (!src) return;
    if (img.getAttribute("data-wrapped-requested") === src) return;

    img.setAttribute("data-wrapped-requested", src);
    if (imageObserver) {
      try { imageObserver.unobserve(img); } catch (err) {}
    }
    post("image", { src: src });
  }

  /* 将图片加入懒加载监听, 不支持 IntersectionObserver 时立即加载 */
  function observeImage(img) {
    if (!imageObserver) {
      if (!loadLazyImage(img)) requestImage(img);
      return;
    }
    try {
      imageObserver.observe(img);
    } catch (err) {
      if (!loadLazyImage(img)) requestImage(img);
    }
  }

  /* 原生返回代理地址后更新匹配的图片 src */
  window.__wrappedSetImage = function (original, resolved) {
    if (!original || !resolved) return;
    var imgs = document.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute("data-wrapped-src") === original) {
        imgs[i].setAttribute("data-wrapped-loaded", resolved);
        imgs[i].setAttribute("src", resolved);
      }
    }
  };

  /* 接管图片: 先替换为透明占位, 接近视口再加载或请求代理地址 */
  function fixImage(img) {
    if (!img || !img.getAttribute) return;
    if (img.getAttribute("data-wrapped-lazy")) {
      if (enabled && img.getAttribute("src") !== TRANSPARENT) {
        img.setAttribute("src", TRANSPARENT);
      }
      observeImage(img);
      return;
    }
    if (!enabled) return;

    var src = img.getAttribute("src");
    if (!src) return;
    if (img.getAttribute("data-wrapped-loaded") === src) return;

    if (isWrappedProxyUrl(src)) {
      img.setAttribute("data-wrapped-lazy", src);
      img.removeAttribute("data-wrapped-loaded");
      img.removeAttribute("data-wrapped-src");
      img.removeAttribute("data-wrapped-requested");
      img.removeAttribute("data-fallback");
      img.setAttribute("src", TRANSPARENT);
      observeImage(img);
      return;
    }

    if (!isProxySrc(src)) return;

    var handled = img.getAttribute("data-wrapped-src");
    if (handled === src) {
      if (img.getAttribute("data-wrapped-requested") !== src) observeImage(img);
      return;
    }

    img.setAttribute("data-wrapped-src", src);
    img.removeAttribute("data-fallback");
    img.removeAttribute("data-wrapped-requested");
    img.removeAttribute("data-wrapped-loaded");
    img.setAttribute("src", TRANSPARENT);
    observeImage(img);
  }

  /* 扫描节点及其子树中的图片 */
  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === "IMG") fixImage(node);
    if (!node.querySelectorAll) return;
    var imgs = node.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) fixImage(imgs[i]);
  }

  /* 启动图片监听; 直连模式只处理初始页面的懒加载占位 */
  function observe() {
    scan(document.documentElement);
    if (!enabled) return;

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

  observe();`
}
