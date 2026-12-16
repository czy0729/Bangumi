/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 注入脚本链接点击拦截
 */
export function getNavigationScript() {
  return `  /* 提取点击节点及其下一个兄弟节点的 HTML, 供原生解析条目信息与图片 */
  function anchorPayload(anchor, href) {
    var innerHTML = "";
    var nextInnerHTML = "";
    try {
      innerHTML = anchor.innerHTML || "";
      nextInnerHTML = anchor.nextElementSibling ? anchor.nextElementSibling.innerHTML || "" : "";
    } catch (err) {}
    return { href: href, innerHTML: innerHTML, nextInnerHTML: nextInnerHTML };
  }

  /* 拦截点击: bgm 站内外链交给原生路由, 同源链接交给原生重新加载 HTML */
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
  }, true);`
}
