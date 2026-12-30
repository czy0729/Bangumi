/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31
 *
 * Android 章节分行挂载与占位尺寸
 */
import NormalButtons from '../normal-buttons'

import type { Ep } from '@stores/subject/types'
import type { PassProps } from '../types'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), View: 'View' }))
jest.mock('mobx-react', () => ({ observer: (component: unknown) => component }))
jest.mock('@components', () => ({ Flex: 'Flex' }))
jest.mock('@constants', () => ({ ANDROID: true, WSA: false }))
jest.mock('@stores', () => ({
  _: { memoStyles: jest.fn() },
  systemStore: { setting: { heatMap: true } },
  subjectStore: { epStatus: jest.fn() }
}))
jest.mock('../button', () => 'Button')
jest.mock('../sp-buttons', () => 'SpButtons')
jest.mock('../timeline-avatars', () => 'TimelineAvatars')

const eps = Array.from({ length: 24 }, (_, id) => ({ id, type: 0 }) as Ep)
const props = { numbersOfLine: 8, width: 32, margin: 8 } as PassProps
const { act, create } = jest.requireActual('react-test-renderer')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const originalFrame = global.requestAnimationFrame
const originalCancel = global.cancelAnimationFrame
let renderer: any

function render(progressive: boolean) {
  act(() => {
    renderer = create(<NormalButtons props={props} eps={eps} progressive={progressive} />)
  })
  return renderer.root
}

beforeEach(() => {
  global.requestAnimationFrame = jest.fn(() => 1)
  global.cancelAnimationFrame = jest.fn()
})

afterEach(() => {
  act(() => renderer.unmount())
  global.requestAnimationFrame = originalFrame
  global.cancelAnimationFrame = originalCancel
})

describe('NormalButtons', () => {
  it('首帧只挂载一行，保留热力条和行末间距，随后逐帧补齐', () => {
    const root = render(true)
    const count = () => root.findAllByType('Button').length
    expect(count()).toBe(8)
    expect(root.findAllByType('View')[15].props.style).toEqual([
      { marginRight: 0, marginBottom: 10 },
      { width: 32, height: 37 }
    ])
    const frames = (global.requestAnimationFrame as jest.Mock).mock.calls
    act(() => frames[0][0](16))
    expect(count()).toBe(16)
    act(() => frames[1][0](32))
    expect(count()).toBe(24)
    expect(frames).toHaveLength(2)
  })

  it('卸载取消待执行帧，非渐进模式直接挂载全部章节', () => {
    render(true)
    act(() => renderer.unmount())
    expect(global.cancelAnimationFrame).toHaveBeenCalledWith(1)
    expect(render(false).findAllByType('Button')).toHaveLength(24)
    expect(global.requestAnimationFrame).toHaveBeenCalledTimes(1)
  })
})
