/*
 * @Author: czy0729
 * @Date: 2026-11-17 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:58:10
 *
 * 组件形态判定与 props 比较
 */
import { deepEqual } from '../compare'

const FORWARD_REF_TYPE = Symbol.for('react.forward_ref')

/** forwardRef 组件判定 (React 18 / 19 的 $$typeof 取值相同) */
export function isForwardRefComponent(component: any) {
  return !!component && component.$$typeof === FORWARD_REF_TYPE
}

/** class 组件判定 (注意 extends React.Component 写法, 不能用简单的 extends Component 字符串匹配) */
export function isClassComponent(component: any) {
  return typeof component === 'function' && !!component.prototype?.isReactComponent
}

/** memo / lazy 等 $$typeof 非 forwardRef 的不可调用对象 */
export function isExoticComponent(component: any) {
  const type = component.$$typeof
  return !!type && type !== FORWARD_REF_TYPE
}

/** React 元素 / 其他带 $$typeof 的对象 */
function isReactElement(value: unknown) {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as { $$typeof?: unknown }).$$typeof === 'symbol'
  )
}

/**
 * observer 的 memo 比较器
 *
 * 引用一致直接跳过; 否则逐 props 深比较, 值一致同样跳过渲染。
 * 函数按引用比较; React 元素 (children 等) 不深比较, 与浅比较行为保持一致。
 */
export function propsEqual(prev: Record<string, unknown>, next: Record<string, unknown>) {
  if (prev === next) return true

  const keys = Object.keys(prev)
  if (keys.length !== Object.keys(next).length) return false

  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(next, key)) return false

    const a = prev[key]
    const b = next[key]
    if (Object.is(a, b)) continue
    if (isReactElement(a) || isReactElement(b)) return false
    // 缓存数据经过 JSON 序列化会丢掉 undefined 键, 与接口新对象比较时按缺键处理
    if (!deepEqual(a, b, true)) return false
  }

  return true
}
