/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 *
 * 设置开关的目标值、权限校验与请求失效
 */
import { Appearance, AppState } from 'react-native'
import { runInAction } from 'mobx'
import { act, render, renderHook } from '@testing-library/react-native'
import { _, systemStore, userStore } from '@stores'
import { feedback, info } from '@utils'
import { t } from '@utils/fetch'
import { useAsyncSwitchSetting } from '../hooks'
import CDNAvatar from '../component/cdn/cdn-avatar'
import { checkAdvanceCDN } from '../component/cdn/utils'
import Status from '../component/status'
import HtmlExpand from '../component/subject/html-expand'
import AutoColorScheme from '../component/theme/auto-color-scheme'

import type { ReactNode } from 'react'

jest.mock('react-native', () => ({
  ...jest.requireActual<typeof import('react-native')>('react-native'),
  Appearance: { getColorScheme: jest.fn() },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() }))
  }
}))
jest.mock('@stores', () => {
  const { action, observable } = jest.requireActual<typeof import('mobx')>('mobx')
  const setting = observable({
    cdnAvatarV2: false,
    subjectHtmlExpand: false,
    serverStatusBreathing: false,
    autoColorScheme: false
  })
  return {
    _: { mode: 'light', toggleMode: jest.fn(), ml: {} },
    systemStore: observable({
      setting,
      advance: true,
      serverStatus: {},
      setSetting: jest.fn(
        action((key: keyof typeof setting, value: boolean) => {
          setting[key] = value
        })
      ),
      fetchAdvanceDetail: jest.fn()
    }),
    userStore: observable({ myId: 'one', myUserId: 1 })
  }
})
jest.mock('@assets/json/advance.json', () => ({ old: 1 }))
jest.mock('@constants', () => ({
  APP_ADVANCE_CDN: 10,
  SETTING_SERVER_STATUS: [],
  MODEL_SETTING_SERVER_STATUS: { getLabel: jest.fn() },
  SETTING_SUBJECT_SPLIT_STYLES: [],
  MODEL_SETTING_SUBJECT_SPLIT_STYLES: { getLabel: jest.fn() }
}))
jest.mock('@constants/i18n', () => ({ initial: jest.fn() }))
jest.mock('@utils/cdn', () => ({}))
jest.mock('@utils/hooks', () => ({
  useBoolean: () => ({ state: true }),
  useMount: jest.fn(),
  useNavigation: () => mockNavigation,
  useTimerBag: jest.requireActual<typeof import('@utils/hooks/useTimerBag')>(
    '@utils/hooks/useTimerBag'
  ).default
}))
jest.mock('../component/status/styles', () => ({ styles: {} }))
jest.mock('../component/icons', () => ({
  IconActivity: 'Icon',
  IconBellRing: 'Icon',
  IconExternalLink: 'Icon',
  IconRipple: 'Icon',
  IconSmartphone: 'Icon',
  IconUser: 'Icon'
}))
jest.mock('@components', () => ({
  Switch: 'Switch',
  ActionSheet: 'ActionSheet',
  Flex: 'Flex',
  Heatmap: 'Heatmap',
  Touchable: 'Touchable',
  Text: 'Text'
}))
jest.mock('@_', () => ({
  BreathingLight: 'BreathingLight',
  ItemSettingSegmented: 'ItemSettingSegmented',
  SettingText: 'Text',
  ItemSetting: ({ ft, ...props }: { ft: ReactNode }) =>
    jest.requireActual<typeof import('react')>('react').createElement('View', props, ft)
}))

const mockNavigation = {
  addListener: jest.fn<() => void, [string, () => void]>(() => jest.fn()),
  isFocused: jest.fn()
}
const fetchDetail = jest.mocked(systemStore.fetchAdvanceDetail)

function pendingCheck() {
  let resolve: (result: number) => void
  const promise = new Promise<number>(done => {
    resolve = done
  })
  fetchDetail.mockReturnValueOnce(promise)
  return (result: number) => act(async () => resolve(result))
}

function renderAvatar() {
  const { getByTestId, unmount } = render(<CDNAvatar filter='' />)
  const control = () => getByTestId('cdnAvatarV2')
  return {
    control,
    unmount,
    press: (next = true) => {
      act(() => {
        control().props.onChange(next)
      })
    }
  }
}

beforeEach(() => {
  jest.clearAllMocks()
  fetchDetail.mockReset()
  mockNavigation.isFocused.mockReturnValue(true)
  jest.mocked(Appearance.getColorScheme).mockReturnValue('dark')
  Object.assign(systemStore.setting, {
    cdnAvatarV2: false,
    subjectHtmlExpand: false,
    serverStatusBreathing: false,
    autoColorScheme: false
  })
  Object.assign(systemStore, { advance: true })
  Object.assign(userStore, { myId: 'one', myUserId: 1 })
})

describe('useAsyncSwitchSetting', () => {
  it('快速反向和跨字段操作按目标立即写入，旧无参调用不反转外部更新', () => {
    const { result, rerender, unmount } = renderHook(() => useAsyncSwitchSetting('autoColorScheme'))
    const { handleSwitch } = result.current
    expect(handleSwitch(true)).toBe(true)
    expect(handleSwitch(true)).toBe(false)
    systemStore.setting.serverStatusBreathing = true
    expect(handleSwitch(false)).toBe(true)
    systemStore.setting.autoColorScheme = true
    expect(handleSwitch()).toBe(false)
    rerender(undefined)
    expect(result.current.value).toBe(true)
    expect(result.current.handleSwitch()).toBe(true)
    unmount()
    expect(systemStore.setting.serverStatusBreathing).toBe(true)
    expect(systemStore.setting.autoColorScheme).toBe(false)
    expect(systemStore.setSetting).toHaveBeenCalledTimes(3)
    expect(feedback).toHaveBeenCalledTimes(3)
  })
})

describe('ItemSettingSwitch', () => {
  it('简介详情保留筛选和预览，双向反转存储值，埋点跟随显示值', () => {
    const { getByTestId } = render(<HtmlExpand filter='简介' />)
    const control = () => getByTestId('subjectHtmlExpand')
    const row = control().parent!.props
    expect(row.switchRow).toBe(true)
    expect(row.filter).toBe('简介')
    expect(row.thumb[0].url).toContain('https://')
    expect(control().props.accessibilityLabel).toBe(row.hd)
    expect(control().props.checked).toBe(true)
    for (const next of [false, true]) {
      act(() => {
        control().props.onChange(next)
        control().props.onChange(next)
      })
      expect(systemStore.setSetting).toHaveBeenLastCalledWith('subjectHtmlExpand', !next)
      expect(control().props.checked).toBe(next)
      expect(t).toHaveBeenLastCalledWith('设置.切换', { title: row.hd, checked: next })
    }
    act(() => {
      runInAction(() => {
        systemStore.setting.subjectHtmlExpand = true
      })
    })
    expect(control().props.checked).toBe(false)
    expect(systemStore.setSetting).toHaveBeenCalledTimes(2)
    expect(feedback).toHaveBeenCalledTimes(2)
    expect(t).toHaveBeenCalledTimes(2)
  })

  it('跟随系统仅在开启时应用不同的有效系统主题', () => {
    const { getByTestId } = render(<AutoColorScheme filter='' />)
    const change = getByTestId('autoColorScheme').props.onChange
    act(() => change(true))
    expect(_.toggleMode).toHaveBeenCalledWith('dark')
    act(() => change(false))
    jest.mocked(Appearance.getColorScheme).mockReturnValue('light')
    act(() => change(true))
    expect(_.toggleMode).toHaveBeenCalledTimes(1)
    expect(getByTestId('autoColorScheme').props.checked).toBe(true)
  })

  it('呼吸灯直接写入目标值，不进入权限检查', () => {
    const { getByTestId } = render(<Status />)
    const control = () => getByTestId('serverStatusBreathing')
    act(() => control().props.onChange(true))
    expect(control().props.checked).toBe(true)
    expect(control().props.busy).toBeFalsy()
    expect(fetchDetail).not.toHaveBeenCalled()
    expect(systemStore.setSetting).toHaveBeenCalledWith('serverStatusBreathing', true)
    expect(t).toHaveBeenCalledWith('设置.切换', { title: '呼吸灯效果', checked: true })
  })
})

describe('CDNAvatar', () => {
  it('同步互斥，校验中保留原值，通过后只提交一次', async () => {
    const resolve = pendingCheck()
    const { control, press } = renderAvatar()
    press()
    press()
    expect(control().props.busy).toBe(true)
    expect(control().props.checked).toBe(false)
    expect(control().parent!.props.switchStatus).toContain('检查')
    expect(fetchDetail).toHaveBeenCalledTimes(1)
    expect(systemStore.setSetting).not.toHaveBeenCalled()
    await resolve(1)
    expect(control().props.busy).toBe(false)
    expect(control().props.checked).toBe(true)
    expect(systemStore.setSetting).toHaveBeenCalledTimes(1)
    expect(feedback).toHaveBeenCalledTimes(1)
    expect(info).toHaveBeenCalledTimes(1)
    expect(t).toHaveBeenCalledWith('设置.切换', { title: '头像加速', checked: true })
  })

  it('关闭也检查权限，拒绝时只提示一次，不触发成功反馈', async () => {
    systemStore.setting.cdnAvatarV2 = true
    const resolve = pendingCheck()
    const { control, press } = renderAvatar()
    press(false)
    await resolve(0)
    expect(control().props.busy).toBe(false)
    expect(control().props.checked).toBe(true)
    expect(info).toHaveBeenCalledTimes(1)
    expect(t).not.toHaveBeenCalled()
    expect(feedback).not.toHaveBeenCalled()
    expect(systemStore.setSetting).not.toHaveBeenCalled()
  })

  it('没有高级权限不请求记录，旧用户本地命中仍需通过前置检查', async () => {
    Object.assign(systemStore, { advance: false })
    Object.assign(userStore, { myId: 'old' })
    const { control } = renderAvatar()
    await act(async () => control().props.onChange(true))
    expect(info).toHaveBeenCalledWith('此为高级用户功能')
    expect(systemStore.setSetting).not.toHaveBeenCalled()
    Object.assign(systemStore, { advance: true })
    await act(async () => control().props.onChange(true))
    expect(systemStore.setSetting).toHaveBeenCalledWith('cdnAvatarV2', true)
    expect(fetchDetail).not.toHaveBeenCalled()
  })

  it('校验抛错显示行内错误，重试可恢复', async () => {
    fetchDetail.mockRejectedValueOnce(new Error('检查失败')).mockResolvedValueOnce('0|10')
    const { control } = renderAvatar()
    await act(async () => control().props.onChange(true))
    expect(control().props.busy).toBe(false)
    expect(control().parent!.props.switchError).toContain('重试')
    expect(info).not.toHaveBeenCalled()
    expect(systemStore.setSetting).not.toHaveBeenCalled()
    await act(async () => control().props.onChange(true))
    expect(control().parent!.props.switchError).toBe('')
    expect(control().props.checked).toBe(true)
  })

  it.each(['账号', '权限', '设置', '失焦', '后台', '卸载'])('%s变化使旧请求和提示失效', async event => {
    const resolve = pendingCheck()
    const { press, control, unmount } = renderAvatar()
    press()
    if (event === '卸载') unmount()
    else {
      act(() => {
        if (event === '账号') {
          runInAction(() => Object.assign(userStore, { myUserId: 2 }))
          runInAction(() => Object.assign(userStore, { myUserId: 1 }))
        }
        runInAction(() => {
          if (event === '权限') Object.assign(systemStore, { advance: false })
          if (event === '设置') systemStore.setting.cdnAvatarV2 = true
        })
        if (event === '失焦') mockNavigation.addListener.mock.calls[0][1]()
        if (event === '后台') jest.mocked(AppState.addEventListener).mock.calls[0][1]('background')
      })
      expect(control().props.busy).toBe(false)
    }
    await resolve(1)
    expect(systemStore.setSetting).not.toHaveBeenCalled()
    expect(info).not.toHaveBeenCalled()
    expect(feedback).not.toHaveBeenCalled()
    expect(t).not.toHaveBeenCalled()
  })

  it('超时解除忙碌，旧结果不提示也不释放新锁', async () => {
    jest.useFakeTimers()
    try {
      const first = pendingCheck()
      const second = pendingCheck()
      const { press, control } = renderAvatar()
      press()
      act(() => {
        jest.advanceTimersByTime(30000)
      })
      expect(control().props.busy).toBe(false)
      expect(control().parent!.props.switchError).toContain('重试')
      press()
      await first(1)
      expect(info).not.toHaveBeenCalled()
      expect(control().props.busy).toBe(true)
      expect(systemStore.setSetting).not.toHaveBeenCalled()
      await second(1)
      expect(systemStore.setSetting).toHaveBeenCalledTimes(1)
    } finally {
      jest.useRealTimers()
    }
  })

  it('封面加速仍返回布尔值并自行提示', async () => {
    fetchDetail.mockResolvedValueOnce(1)
    await expect(checkAdvanceCDN('封面加速')).resolves.toBe(true)
    expect(info).toHaveBeenCalledWith('封面加速')
  })
})
