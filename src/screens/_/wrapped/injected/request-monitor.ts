/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 注入脚本请求监控: 采集页面内 fetch/XHR 与资源加载
 */
export function getRequestMonitorScript() {
  return `  var REQUEST_BATCH_MAX = 200;
  var REQUEST_BODY_MAX = 4000;
  var REQUEST_TEXT_MAX = 512 * 1024;
  var REQUEST_PAYLOAD_MIN = 5 * 1024;
  var REQUEST_RESOURCE_MAX = 1000;
  var requestQueue = [];
  var requestTimer = null;
  var seenResources = Object.create(null);
  var seenResourceKeys = [];

  /* 记录资源去重键, 超出上限时回收最早的键 */
  function markResourceSeen(key) {
    if (seenResources[key]) return false;
    seenResources[key] = 1;
    seenResourceKeys.push(key);
    if (seenResourceKeys.length > REQUEST_RESOURCE_MAX) {
      var oldest = seenResourceKeys.shift();
      if (oldest !== undefined) delete seenResources[oldest];
    }
    return true;
  }

  /* 计算文本的 UTF-8 字节数 */
  function utf8Length(text) {
    var bytes = 0;
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xd800 && code <= 0xdbff) { bytes += 4; i += 1; }
      else bytes += 3;
    }
    return bytes;
  }

  /* 截断过长的文本响应体 */
  function cutResponseBody(text) {
    return text.length > REQUEST_BODY_MAX ? text.slice(0, REQUEST_BODY_MAX) + "\\n...(truncated)" : text;
  }

  /* 延迟合并上报请求 */
  function scheduleRequestFlush() {
    if (requestTimer) return;
    requestTimer = setTimeout(function () {
      requestTimer = null;
      flushRequests();
    }, 500);
  }

  /* 发送当前队列中的请求批次 */
  function flushRequests() {
    if (!requestQueue.length) return;
    if (requestTimer) {
      clearTimeout(requestTimer);
      requestTimer = null;
    }
    var batch = requestQueue.splice(0, REQUEST_BATCH_MAX);
    post("requests", { requests: batch });
    if (requestQueue.length) scheduleRequestFlush();
  }

  /* 加入请求队列并按批量阈值触发上报 */
  function queueRequest(record) {
    if (!record || !record.url) return;
    if (typeof record.url === "string" && record.url.indexOf("data:") === 0) return;
    requestQueue.push(record);
    if (requestQueue.length >= 50) flushRequests();
    else scheduleRequestFlush();
  }

  /* 将资源加载起始时间转换为 Unix 毫秒时间戳 */
  function resourceTime(entry) {
    var origin = typeof performance.timeOrigin === "number" ? performance.timeOrigin : Date.now() - performance.now();
    return Math.round(origin + entry.startTime);
  }

  /* 将资源加载条目转换为请求记录 (跳过 fetch/XHR, 由下方拦截处理) */
  function pushResourceEntry(entry) {
    if (!entry || !entry.name) return;
    var type = String(entry.initiatorType || "other");
    if (type === "fetch" || type === "xmlhttprequest") return;

    var key = entry.name + "|" + Math.round(entry.startTime || 0);
    if (!markResourceSeen(key)) return;

    var status = 0;
    try { status = Number(entry.responseStatus) || 0; } catch (err) {}
    if (!status && entry.duration > 0) status = 200;

    var size = Number(entry.transferSize) || Number(entry.encodedBodySize) || 0;
    var decoded = Number(entry.decodedBodySize) || 0;
    queueRequest({
      time: resourceTime(entry),
      method: "GET",
      url: String(entry.name),
      status: status,
      duration: Math.max(0, Math.round(entry.duration || 0)),
      type: type === "link" ? "css" : type,
      size: Math.round(size),
      decoded: Math.round(decoded)
    });
  }

  /* 补扫已经加载完成的资源条目 (performance 缓冲区有固定容量, 全量扫描并依赖 seenResources 去重) */
  function scanResources() {
    try {
      if (typeof performance === "undefined" || !performance.getEntriesByType) return;
      var entries = performance.getEntriesByType("resource");
      for (var i = 0; i < entries.length; i++) pushResourceEntry(entries[i]);
    } catch (err) {}
  }

  /* 监听新产生的资源加载条目 */
  var resourceObserver = null;
  try {
    if (typeof PerformanceObserver !== "undefined") {
      var observer = new PerformanceObserver(function (list) {
        var entries = list.getEntries();
        for (var i = 0; i < entries.length; i++) pushResourceEntry(entries[i]);
      });
      observer.observe({ entryTypes: ["resource"] });
      resourceObserver = observer;
    }
  } catch (err) {
    resourceObserver = null;
  }

  /* 拦截页面 fetch 请求并记录状态、耗时与文本响应体 */
  if (typeof window.fetch === "function") {
    var nativeFetch = window.fetch;
    window.fetch = function (input, init) {
      var rawUrl = typeof input === "string" ? input : input && input.url ? input.url : String(input);
      var url = absoluteUrl(String(rawUrl)) || String(rawUrl);
      var method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
      var start = performance.now();
      return nativeFetch.apply(this, arguments).then(function (response) {
        var duration = Math.max(0, Math.round(performance.now() - start));
        var record = {
          time: Date.now() - duration,
          method: method,
          url: url,
          status: response.status,
          duration: duration,
          type: "fetch",
          size: 0,
          decoded: 0
        };
        try {
          var headers = response.headers;
          var length = Number(headers && headers.get("content-length")) || 0;
          if (length) record.size = length;
          record.encoding = (headers && headers.get("content-encoding")) || undefined;
          var contentType = (headers && headers.get("content-type")) || "";
          if (/json|text|javascript|xml|graphql/i.test(contentType) && (!length || length <= REQUEST_TEXT_MAX)) {
            response.clone().text().then(function (text) {
              if (text.length <= REQUEST_TEXT_MAX) {
                record.decoded = utf8Length(text);
                if (!record.size) record.size = record.decoded;
                record.body = cutResponseBody(text);
                if (text.length >= REQUEST_PAYLOAD_MIN && text.length <= REQUEST_TEXT_MAX) {
                  record.payload = text;
                }
              }
              queueRequest(record);
            }).catch(function () {
              queueRequest(record);
            });
            return response;
          }
        } catch (err) {}
        queueRequest(record);
        return response;
      }, function (error) {
        var duration = Math.max(0, Math.round(performance.now() - start));
        queueRequest({
          time: Date.now() - duration,
          method: method,
          url: url,
          status: 0,
          duration: duration,
          type: "fetch",
          size: 0,
          decoded: 0,
          error: String(error)
        });
        throw error;
      });
    };
  }

  /* 拦截页面 XMLHttpRequest 请求并记录状态、耗时与文本响应体 */
  if (typeof window.XMLHttpRequest !== "undefined" && window.XMLHttpRequest.prototype) {
    var xhrProto = window.XMLHttpRequest.prototype;
    var nativeOpen = xhrProto.open;
    var nativeSend = xhrProto.send;
    xhrProto.open = function (method, url) {
      try {
        this.__wrappedRequest = {
          method: String(method || "GET").toUpperCase(),
          url: absoluteUrl(String(url)) || String(url)
        };
        this.__wrappedTiming = null;
      } catch (err) {}
      return nativeOpen.apply(this, arguments);
    };
    xhrProto.send = function () {
      var meta = this.__wrappedRequest;
      if (!meta) return nativeSend.apply(this, arguments);
      var start = performance.now();
      this.__wrappedTiming = { meta: meta, start: start };
      if (!this.__wrappedListenerBound) {
        this.__wrappedListenerBound = true;
        this.addEventListener("loadend", function () {
          var timing = this.__wrappedTiming;
          if (!timing) return;
          this.__wrappedTiming = null;
          var meta = timing.meta;
          var start = timing.start;
          var duration = Math.max(0, Math.round(performance.now() - start));
          var record = {
            time: Date.now() - duration,
            method: meta.method,
            url: meta.url,
            status: this.status || 0,
            duration: duration,
            type: "xhr",
            size: 0,
            decoded: 0
          };
          try {
            var length = Number(this.getResponseHeader("content-length")) || 0;
            if (length) record.size = length;
            record.encoding = this.getResponseHeader("content-encoding") || undefined;
            var responseType = this.responseType;
            if ((!responseType || responseType === "text") && (!length || length <= REQUEST_TEXT_MAX)) {
              var text = this.responseText || "";
              if (text.length <= REQUEST_TEXT_MAX) {
                record.decoded = utf8Length(text);
                if (!record.size) record.size = record.decoded;
                record.body = cutResponseBody(text);
                if (text.length >= REQUEST_PAYLOAD_MIN && text.length <= REQUEST_TEXT_MAX) {
                  record.payload = text;
                }
              }
            }
          } catch (err) {}
          if (!this.status) record.error = "failed";
          queueRequest(record);
        });
      }
      return nativeSend.apply(this, arguments);
    };
  }

  /* 启动资源扫描与页面生命周期监听 */
  scanResources();
  if (!resourceObserver) setInterval(scanResources, 1500);
  window.addEventListener("load", function () {
    scanResources();
    scheduleRequestFlush();
  });
  window.addEventListener("pagehide", function () {
    scanResources();
    flushRequests();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      scanResources();
      flushRequests();
    }
  });`
}
