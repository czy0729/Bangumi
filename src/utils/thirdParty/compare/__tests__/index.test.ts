/*
 * @Author: czy0729
 * @Date: 2026-11-30 08:25:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:58:04
 *
 * compare — store 层依赖的深比较与纯数据克隆语义
 */
import { deepEqual, hasOwn, isPlainObject, plainClone } from '../index'

describe('isPlainObject', () => {
  it('普通对象与 null 原型为真', () => {
    expect(isPlainObject({})).toBe(true)
    expect(isPlainObject(Object.create(null))).toBe(true)
  })

  it('数组 / Date / 类实例 / 原始值 / null 为假', () => {
    expect(isPlainObject([])).toBe(false)
    expect(isPlainObject(new Date())).toBe(false)
    expect(isPlainObject(new (class Foo {})())).toBe(false)
    expect(isPlainObject(null)).toBe(false)
    expect(isPlainObject(1)).toBe(false)
    expect(isPlainObject('a')).toBe(false)
  })
})

describe('hasOwn', () => {
  it('只认自身可枚举属性', () => {
    const obj = Object.create({ inherited: 1 }) as Record<string, unknown>
    obj.own = 2
    expect(hasOwn.call(obj, 'own')).toBe(true)
    expect(hasOwn.call(obj, 'inherited')).toBe(false)
    expect(hasOwn.call(obj, 'missing')).toBe(false)
  })
})

describe('deepEqual', () => {
  it('原始值 SameValueZero: NaN 与 NaN 相等', () => {
    expect(deepEqual(1, 1)).toBe(true)
    expect(deepEqual('a', 'a')).toBe(true)
    expect(deepEqual(1, '1')).toBe(false)
    expect(deepEqual(NaN, NaN)).toBe(true)
    expect(deepEqual(0, -0)).toBe(true)
  })

  it('null 与 undefined 互不相等, 各自自等', () => {
    expect(deepEqual(null, null)).toBe(true)
    expect(deepEqual(undefined, undefined)).toBe(true)
    expect(deepEqual(null, undefined)).toBe(false)
    expect(deepEqual(null, 0)).toBe(false)
  })

  it('数组逐项深比较, 长度不对称为假, 数组与对象不等', () => {
    expect(deepEqual([1, { a: 2 }], [1, { a: 2 }])).toBe(true)
    expect(deepEqual([1, 2], [1, 2, 3])).toBe(false)
    expect(deepEqual([1, 2, 3], [1, 2])).toBe(false)
    expect(deepEqual([1], { 0: 1 })).toBe(false)
  })

  it('对象键数不对称返回 false, undefined 值也占键位', () => {
    expect(deepEqual({ a: 1, b: 2 }, { a: 1, b: 2 })).toBe(true)
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false)
    expect(deepEqual({ a: undefined }, {})).toBe(false)
  })

  it('ignoreUndefined 时 undefined 键按不存在处理', () => {
    expect(deepEqual({ a: undefined }, {}, true)).toBe(true)
    expect(deepEqual({ a: 1, b: undefined }, { a: 1 }, true)).toBe(true)
    expect(deepEqual({ a: undefined }, { a: 1 }, true)).toBe(false)
    expect(deepEqual({ a: { b: undefined } }, { a: {} }, true)).toBe(true)
  })

  it('Date 按时间值比较, 无效日期互等', () => {
    expect(deepEqual(new Date('2024-01-01'), new Date('2024-01-01'))).toBe(true)
    expect(deepEqual(new Date('2024-01-01'), new Date('2024-06-01'))).toBe(false)
    expect(deepEqual(new Date('x'), new Date('y'))).toBe(true)
  })

  it('RegExp 按源与标志比较', () => {
    expect(deepEqual(/a/g, /a/g)).toBe(true)
    expect(deepEqual(/a/g, /a/i)).toBe(false)
    expect(deepEqual(/a/g, /b/g)).toBe(false)
  })

  it('Map / Set / 类实例回退引用比较', () => {
    const map = new Map()
    expect(deepEqual(map, map)).toBe(true)
    expect(deepEqual(new Map(), new Map())).toBe(false)
    const instance = new (class Foo {
      x = 1
    })()
    expect(deepEqual(instance, instance)).toBe(true)
    expect(
      deepEqual(
        instance,
        new (class Foo {
          x = 1
        })()
      )
    ).toBe(false)
  })

  it('循环引用按祖先栈互指视为相等', () => {
    const a: Record<string, unknown> = { name: 'x' }
    a.self = a
    const b: Record<string, unknown> = { name: 'x' }
    b.self = b
    expect(deepEqual(a, b)).toBe(true)

    const c: Record<string, unknown> = { name: 'x' }
    c.self = c
    const d: Record<string, unknown> = { name: 'x', extra: 1 }
    d.self = d
    expect(deepEqual(c, d)).toBe(false)
  })
})

describe('plainClone', () => {
  it('嵌套结构返回独立副本', () => {
    const source = { a: 1, list: [1, 2, { b: 'x' }] }
    const clone = plainClone(source)
    expect(deepEqual(clone, source)).toBe(true)
    expect(clone).not.toBe(source)
    expect((clone.list as unknown[])[2]).not.toBe(source.list[2])
    ;(clone.list as unknown[])[2] = null
    expect((source.list as { b: string }[])[2].b).toBe('x')
  })

  it('原始值直接返回', () => {
    expect(plainClone(1)).toBe(1)
    expect(plainClone('a')).toBe('a')
    expect(plainClone(null)).toBe(null)
  })

  it('Date 等特殊引用原样返回同一引用', () => {
    const date = new Date('2024-01-01')
    expect(plainClone(date)).toBe(date)
    const instance = new (class Foo {
      x = 1
    })()
    expect(plainClone(instance)).toBe(instance)
  })

  it('自定义原型对象非普通对象, 按引用原样返回', () => {
    const obj = Object.create({ inherited: 1 })
    obj.own = 2
    expect(isPlainObject(obj)).toBe(false)
    expect(plainClone(obj)).toBe(obj)
  })
})
