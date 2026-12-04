/*
 * @Author: czy0729
 * @Date: 2021-08-09 01:49:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 00:54:54
 */
import { createLogger } from '@utils/dev'
import { deepEqual } from '@utils/thirdParty/compare'

const TAG = '@utils/decorators/memo'

const { log: logInfo } = createLogger(TAG, 'info')

/** 封装通用 React.memo 的第二参数, 注意返回 true 代表不更新, false 代表强制更新 */
export function memoCompare<P extends object>(
  prevProps: P | boolean,
  nextProps: P | boolean,
  propsOrKeys: readonly (keyof P)[],
  dev?: boolean,
  devRerenderKey?: string
): boolean
export function memoCompare<P extends object>(
  prevProps: P | boolean,
  nextProps: P | boolean,
  propsOrKeys: P,
  dev?: boolean,
  devRerenderKey?: string
): boolean
export function memoCompare<P extends object>(
  prevProps: P | boolean,
  nextProps: P | boolean,
  propsOrKeys: P | readonly (keyof P)[],
  dev?: boolean,
  devRerenderKey?: string
) {
  /** 正常情况不会是 false, 这是留给强制更新的一个参数配合 */
  if (typeof prevProps === 'boolean' || typeof nextProps === 'boolean') {
    return !!(prevProps || nextProps)
  }

  const checkEqualPrevProps = (propsOrKeys ? {} : prevProps) as P
  const checkEqualNextProps = (propsOrKeys ? {} : nextProps) as P
  if (propsOrKeys) {
    const checkEqualKeys: readonly (keyof P)[] = Array.isArray(propsOrKeys)
      ? propsOrKeys
      : (Object.keys(propsOrKeys) as (keyof P)[])
    checkEqualKeys.forEach(key => {
      mapKey(checkEqualPrevProps, key, prevProps[key])
      mapKey(checkEqualNextProps, key, nextProps[key])
    })
  }

  const notUpdate = deepEqual(checkEqualPrevProps, checkEqualNextProps)
  if (dev && !notUpdate) log(checkEqualPrevProps, checkEqualNextProps, devRerenderKey)

  return notUpdate
}

/** 对比先后 props, 并打印是为什么更新了 */
function log<P extends object>(prev: P, next: P, devRerenderKey?: string) {
  const unsameKeys: string[] = []
  Object.keys(prev).forEach(key => {
    if (typeof prev[key] === 'object') {
      if (deepEqual(prev[key], next[key])) return
    } else if (prev[key] === next[key]) return

    unsameKeys.push(key)
  })

  if (unsameKeys.length) {
    if (prev[unsameKeys[0]] === 'object') {
      log(
        prev[unsameKeys[0]] as Record<string, unknown>,
        next[unsameKeys[0]] as Record<string, unknown>,
        devRerenderKey
      )
      return
    }

    // 不打印 styles, 没意义
    if (unsameKeys[0]) {
      if (unsameKeys[0] === 'styles') {
        logInfo('update', unsameKeys[0])
        return
      }

      logInfo(
        'update',
        devRerenderKey,
        `${unsameKeys[0]}:`,
        JSON.stringify(prev[unsameKeys[0]]),
        '=>',
        JSON.stringify(next[unsameKeys[0]])
      )
    }
  }
}

/**
 * APP 内部分 key 并不需要参与是否更新的比较应, 会改变 target 对象
 *  - navigation
 *  - _loaded
 *  - typeof function
 *  - React.useRef
 *  - 第一层 object._loaded
 * */
function mapKey<P extends object>(target: P, key: keyof P, value: P[keyof P]): void {
  if (
    key === 'navigation' ||
    key === '_loaded' ||
    typeof value === 'function' ||
    (value && typeof value === 'object' && 'current' in value)
  ) {
    return
  }

  /**
   * 在 APP 中每次请求后, 不管数据源有没有变化, _loaded 都会变化;
   * 只额外过滤第一层对象里面的 _loaded, 避免影响是否更新判断
   */
  if (value && typeof value === 'object' && '_loaded' in value) {
    const { _loaded, ...other } = value
    target[key] = other as P[keyof P]
    return
  }

  target[key] = value
}
