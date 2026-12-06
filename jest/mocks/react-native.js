/*
 * @Author: czy0729
 * @Date: 2026-05-10 17:23:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 00:30:00
 */

// 与 RN StyleSheet.flatten 语义一致: falsy 返回 undefined, 对象原样返回, 数组递归展开后后者覆盖前者
function flattenStyle(style) {
  if (!style) return undefined
  if (!Array.isArray(style)) return style
  const result = {}
  for (let i = 0; i < style.length; ++i) {
    const computedStyle = flattenStyle(style[i])
    if (computedStyle) {
      for (const key in computedStyle) result[key] = computedStyle[key]
    }
  }
  return result
}

module.exports = {
  Platform: {
    OS: 'ios',
    select: obj => obj.ios || obj.default
  },
  Dimensions: {
    get: () => ({ width: 375, height: 812, scale: 3, fontScale: 1 })
  },
  StyleSheet: {
    create: styles => styles,
    flatten: flattenStyle
  },
  PixelRatio: {
    get: () => 3,
    getPixelSizeForLayoutSize: size => size * 3,
    roundToNearestPixel: size => size
  },
  Linking: {
    openURL: jest.fn(),
    canOpenURL: jest.fn(() => Promise.resolve(true)),
    openSettings: jest.fn()
  },
  PermissionsAndroid: {
    // 用 Proxy 对齐真实 RN: 任意权限名都映射为 android.permission.<NAME> 真值,
    // 未列出的权限不再拿到 undefined
    PERMISSIONS: new Proxy({}, { get: (_, key) => `android.permission.${String(key)}` }),
    check: jest.fn(() => Promise.resolve(false)),
    request: jest.fn(() => Promise.resolve('granted'))
  },
  Alert: {
    alert: jest.fn()
  },
  // 部分模块在顶层用 ToastAndroid.SHORT 作为节流间隔
  ToastAndroid: {
    SHORT: 0,
    LONG: 1,
    show: jest.fn(),
    showWithGravity: jest.fn()
  },
  NativeModules: {},
  UIManager: {},
  // 与真实 RN 一致: 返回原生节点句柄, 测试环境给固定值
  findNodeHandle: () => 1,
  NativeEventEmitter: class NativeEventEmitter {
    addListener() {
      return { remove: jest.fn() }
    }
    removeAllListeners() {}
  },
  BackHandler: {
    exitApp: jest.fn()
  },
  InteractionManager: {
    runAfterInteractions: fn => fn()
  }
}
