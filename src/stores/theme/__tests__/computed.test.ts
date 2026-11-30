/*
 * @Author: czy0729
 * @Date: 2026-11-30 09:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-30 09:30:00
 *
 * 主题派生逻辑: 桥接不变量、明暗选择、字体样式、小圣杯主题、深黑门控
 */
import { StyleSheet } from 'react-native'
import _ from '@styles'
import systemStore from '../../system'
import Computed from '../computed'
import { computedValue, getMemoStyles } from '../utils'

// 按相对路径注册 (virtual mock 按 specifier 字面量记, 拦不到生产代码 '../system'):
// 真实 system store 会连带拉起 stores/user 全链, 测试只需 setting 派生源
jest.mock('../../system', () => ({
  __esModule: true,
  default: {
    setting: {
      customFontFamily: false,
      deepDark: true,
      autoColorScheme: false
    }
  }
}))

/** 测试环境 (@constants mock): IOS:false / WEB:false / WSA:undefined */
const setting = systemStore.setting

describe('结构不变量', () => {
  const store = new Computed()

  it('@styles 快照的所有 key 通过 deprecated 桥接在实例上可访问', () => {
    const missing = Object.keys(_).filter(key => !(key in store))
    expect(missing).toEqual([])
  })

  it('readonly 直通字段与 @styles 同源', () => {
    expect(store.isPad).toBe(_.isPad)
    expect(store.sm).toBe(_.sm)
    expect(store.lg).toBe(_.lg)
    expect(store.tabBarHeight).toBe(_.tabBarHeight)
    expect(store.tabsHeight).toBe(_.tabsHeight)
    expect(store.lineHeightRatio).toBe(_.lineHeightRatio)
    expect(store.colorDark).toBe(_.colorDark)
    expect(store.colorMainLight).toBe(_.colorMainLight)
    expect(store.mt).toBe(_.mt)
    expect(store.shadow).toBe(_.shadow)
    expect(store.short).toBe(_.short)
  })

  it('absoluteFill 为实例自带定义, 结构一致', () => {
    expect(store.absoluteFill).toEqual({
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0
    })
  })

  it('create/flatten 直通 StyleSheet', () => {
    expect(store.create).toBe(StyleSheet.create)
    expect(store.flatten).toBe(StyleSheet.flatten)
  })
})

describe('select 与 isDark', () => {
  const store = new Computed()

  afterEach(() => {
    store.state.mode = 'light'
  })

  it('默认浅色 (WEB:false), select 取亮值', () => {
    expect(store.mode).toBe('light')
    expect(store.isDark).toBe(false)
    expect(store.select('亮', '暗')).toBe('亮')
  })

  it('mode 为 dark 时 isDark 与 select 切换', () => {
    store.state.mode = 'dark'
    expect(store.isDark).toBe(true)
    expect(store.select('亮', '暗')).toBe('暗')
    expect(store.isTinygrailDark).toBe(true)
  })
})

describe('字体', () => {
  const store = new Computed()
  const original = setting.customFontFamily

  afterEach(() => {
    setting.customFontFamily = original
  })

  it('默认使用内嵌字体', () => {
    expect(setting.customFontFamily).toBe(false)
    expect(store.fontFamily).toBe('rhrm')
    expect(store.fontBoldFamily).toBe('rhrb')
    expect(store.fontStyle).toEqual({ fontFamily: 'rhrm', fontWeight: 'normal' })
    expect(store.fontBoldStyle).toEqual({ fontFamily: 'rhrb', fontWeight: 'normal' })
  })

  it('关闭内嵌字体后走系统字重分支 (非 iOS)', () => {
    setting.customFontFamily = true
    expect(store.fontFamily).toBeUndefined()
    expect(store.fontStyle).toStrictEqual({ fontFamily: undefined, fontWeight: 'normal' })
    expect(store.fontBoldStyle).toStrictEqual({ fontFamily: undefined, fontWeight: 'bold' })
  })
})

describe('小圣杯', () => {
  const store = new Computed()

  afterEach(() => {
    store.state.mode = 'light'
    store.state.tinygrailMode = 'green'
  })

  it('默认绿色模式, 买入取亮色', () => {
    expect(store.isGreen).toBe(true)
    expect(store.isWeb).toBe(false)
    expect(store.colorBid).toBe(_.colorBid)
  })

  it('黑暗模式下买入取暗色', () => {
    store.state.mode = 'dark'
    expect(store.colorBid).toBe(_._colorBid)
  })

  it('网页模式买入取网页色', () => {
    store.state.tinygrailMode = 'web'
    expect(store.isWeb).toBe(true)
    expect(store.colorBid).toBe(_.colorBidWeb)
  })

  it('tinygrailThemeMode 暂与 mode 同步 (原实现已注释)', () => {
    store.state.mode = 'dark'
    expect(store.tinygrailThemeMode).toBe('dark')
  })
})

describe('深黑门控', () => {
  const store = new Computed()
  const original = setting.deepDark

  afterEach(() => {
    setting.deepDark = original
  })

  it('非纯黑取常规暗色表', () => {
    setting.deepDark = false
    expect(store._colorPlain).toBe(_._colorPlain)
    expect(store._colorBg).toBe(_._colorBg)
    expect(store._colorDarkModeLevel1).toBe(_._colorDarkModeLevel1)
  })

  it('纯黑取深黑色表', () => {
    setting.deepDark = true
    expect(store._colorPlain).toBe(_._colorThemeDeepDark.colorPlain)
    expect(store._colorBg).toBe(_._colorThemeDeepDark.colorBg)
    expect(store._colorDarkModeLevel1).toBe(_._colorThemeDeepDark.colorDarkModeLevel1)
  })
})

describe('WSA 门控', () => {
  const store = new Computed()

  it('非 WSA 环境恒返回 0, 不透传 state 计数', () => {
    store.state.wsaLayoutChanged = 5
    expect(store.wsaLayoutChanged).toBe(0)
  })
})

describe('utils', () => {
  it('getMemoStyles 初始形状且 _id 自增', () => {
    const first = getMemoStyles()
    expect(first._styles).toBe('')
    expect(first._mode).toBe('')
    expect(first._deepDark).toBe(false)
    expect(first._orientation).toBe('')
    expect(first._customFontFamily).toBe(false)
    expect(first._wsaLayoutChanged).toBe(-1)

    const second = getMemoStyles()
    expect(second._id).toBe(first._id + 1)
  })

  it('computedValue 恒等返回', () => {
    expect(computedValue('a')).toBe('a')
    expect(computedValue(1)).toBe(1)
  })
})
