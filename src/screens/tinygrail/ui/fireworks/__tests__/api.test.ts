/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import { Portal } from '@components/portal'
import { systemStore } from '@stores'
import { playFireworks, stopFireworks } from '../api'
import SvgFireworks from '../svg'

import type { ReactElement } from 'react'
import type { Props } from '../types'

jest.mock('@components/portal', () => ({
  Portal: { add: jest.fn(), remove: jest.fn() }
}))
jest.mock('@stores', () => ({ systemStore: { setting: {} } }))
jest.mock('../svg', () => () => null)
const mockLoadParticles = jest.fn()
const mockParticleFireworks = () => null
jest.mock('../fireworks', () => {
  mockLoadParticles()
  return { __esModule: true, default: mockParticleFireworks }
})

describe('playFireworks', () => {
  afterEach(() => {
    stopFireworks()
    systemStore.setting.tinygrailFireworksMode = 'svg'
    jest.clearAllMocks()
  })

  it('旧配置默认使用 SVG，切换效果不打断播放，下一场使用粒子版', () => {
    const add = jest.mocked(Portal.add).mockReturnValueOnce(4).mockReturnValueOnce(5)
    playFireworks()
    const first = add.mock.calls[0][0] as ReactElement<Props>
    expect(first.type).toBe(SvgFireworks)
    systemStore.setting.tinygrailFireworksMode = 'webview'
    playFireworks()
    expect(add).toHaveBeenCalledTimes(1)
    expect(mockLoadParticles).not.toHaveBeenCalled()
    first.props.onFinish()
    playFireworks()
    const second = add.mock.calls[1][0] as ReactElement<Props>
    expect(second.type).toBe(mockParticleFireworks)
    expect(second.props.show.bursts.length).toBeGreaterThan(0)
    second.props.onFinish()
    systemStore.setting.tinygrailFireworksMode = 'svg'
    add.mockReturnValueOnce(6)
    playFireworks()
    const third = add.mock.calls[2][0] as ReactElement<Props>
    expect(third.type).toBe(SvgFireworks)
  })

  it('粒子版播放中不叠加，结束后可再次播放', () => {
    systemStore.setting.tinygrailFireworksMode = 'webview'
    const add = jest.mocked(Portal.add).mockReturnValueOnce(0).mockReturnValueOnce(1)
    playFireworks()
    playFireworks()
    expect(add).toHaveBeenCalledTimes(1)
    const first = add.mock.calls[0][0] as ReactElement<Props>
    first.props.onFinish()
    expect(Portal.remove).toHaveBeenCalledWith(0)
    playFireworks()
    expect(add).toHaveBeenCalledTimes(2)
    const second = add.mock.calls[1][0] as ReactElement<Props>
    second.props.show.sequence.forEach((part, i) => {
      expect(part).not.toBe(first.props.show.sequence[i])
    })
  })

  it('关闭后旧动画的回调不能移除新烟花', () => {
    const add = jest.mocked(Portal.add).mockReturnValueOnce(2).mockReturnValueOnce(3)
    playFireworks()
    const first = add.mock.calls[0][0] as ReactElement<Props>
    stopFireworks()
    playFireworks()
    first.props.onFinish()
    expect(Portal.remove).toHaveBeenCalledTimes(1)
    expect(Portal.remove).toHaveBeenCalledWith(2)
  })
})
