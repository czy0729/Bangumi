/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 注入脚本公共桥接: 消息队列、URL 解析与就绪回调
 */
export function getCommonScript(enabled: boolean, proxyBase: string = '') {
  const enabledValue = enabled ? 'true' : 'false'
  const proxyBaseValue = JSON.stringify(proxyBase)

  return `  var enabled = ${enabledValue};
  var proxyBase = ${proxyBaseValue};
  var TRANSPARENT = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  var pending = [];
  var readyCallbacks = [];

  /* 是否已暴露原生消息桥 */
  function ready() {
    return !!(window.ReactNativeWebView && window.ReactNativeWebView.postMessage);
  }

  /* 发送消息给原生, 桥未就绪时先入队 */
  function post(type, data) {
    var message = JSON.stringify({ type: type, data: data });
    if (ready()) {
      window.ReactNativeWebView.postMessage(message);
      return;
    }
    pending.push(message);
  }

  /* 冲刷桥未就绪期间积压的消息 */
  function flush() {
    if (!ready()) return;
    while (pending.length) window.ReactNativeWebView.postMessage(pending.shift());
  }

  /* 注册桥就绪后的初始化回调 */
  function onBridgeReady(callback) {
    readyCallbacks.push(callback);
  }

  /* 等待原生消息桥就绪后执行初始化回调 */
  function waitBridge() {
    flush();
    if (ready()) {
      for (var i = 0; i < readyCallbacks.length; i++) readyCallbacks[i]();
      return;
    }
    setTimeout(waitBridge, 50);
  }

  /* 查找点击目标最近的 A 标签 */
  function closestAnchor(node) {
    while (node && node !== document) {
      if (node.tagName === "A") return node;
      node = node.parentNode;
    }
    return null;
  }

  /* 转为基于当前地址的绝对 URL */
  function absoluteUrl(href) {
    try {
      return new URL(href, location.href).href;
    } catch (e) {
      return "";
    }
  }

  /* 提取 URL 域名 (不含端口) */
  function hostOf(url) {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch (e) {
      return "";
    }
  }`
}
