/*
 * @Author: czy0729
 * @Date: 2027-01-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 00:00:00
 */
import { MENU_CLOSE_DELAY } from '@components/popover/ds'
import { deferPopoverSelect } from '@components/popover/utils'
import Action from '../action'

import type { ViewInstance } from '@types'

jest.mock('../computed', () => ({
  __esModule: true,
  default: class {
    state = { popableSubject: { visible: false }, likesGrid: { visible: false } }

    get popableSubject() {
      return this.state.popableSubject
    }

    setState(patch: Partial<typeof this.state>) {
      if (patch.popableSubject) Object.assign(this.state.popableSubject, patch.popableSubject)
      if (patch.likesGrid) Object.assign(this.state.likesGrid, patch.likesGrid)
    }
  }
}))
jest.mock('../../collection', () => ({}))
jest.mock('../../subject', () => ({}))
jest.mock('../../user', () => ({}))
jest.mock('../../rakuen', () => ({ likesList: () => [] }))
jest.mock('@utils/webhooks', () => ({}))
jest.mock('@utils/thirdParty/open-cc', () => ({}))

describe('浮层定位', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('条目和贴贴各自保留触发时的坐标', () => {
    const store = new Action()
    const event = { pageX: 10, pageY: 120 }
    store.showPopableSubject(1, event)
    event.pageY = 480
    store.showLikesGrid({ x: 260, y: 310, anchorHeight: 32 }, 2, 3, '')
    jest.runAllTimers()
    expect(store.popableSubject).toMatchObject({ subjectId: 1, x: 10, y: 120 })
    expect(store.state.likesGrid).toMatchObject({ x: 260, y: 310, anchorHeight: 32 })
  })

  it('快速切换条目后旧的延迟任务不能覆盖最后一次点击', () => {
    const store = new Action()
    store.showPopableSubject(1, { pageX: 1, pageY: 120 })
    jest.runAllTimers()
    store.showPopableSubject(2, { pageX: 2, pageY: 240 })
    store.showPopableSubject(3, { pageX: 3, pageY: 360 })
    jest.runAllTimers()
    expect(store.popableSubject).toMatchObject({ subjectId: 3, x: 3, y: 360, visible: true })
  })

  it('无触点时仍能打开条目缩略框', () => {
    const store = new Action()
    store.showPopableSubject(1, {})
    jest.runAllTimers()
    expect(store.popableSubject).toMatchObject({ visible: true, x: 187.5, y: 406 })
  })

  it('菜单收起期间关闭贴贴，延迟结束后不再测量', () => {
    const store = new Action()
    const measure = jest.fn()
    const ref = { current: { measure } as unknown as ViewInstance }
    deferPopoverSelect<string[]>('贴贴', store.guardLikesGridSelect, MENU_CLOSE_DELAY, () => {
      store.measureLikesGrid(ref, anchor => store.showLikesGrid(anchor, 2, 3, ''))
    })
    jest.advanceTimersByTime(MENU_CLOSE_DELAY - 1)
    store.closeAll()
    jest.runAllTimers()
    expect(measure).not.toHaveBeenCalled()
    expect(store.state.likesGrid.visible).toBe(false)
  })

  it('菜单收起期间只保留最新的贴贴选择，不影响其他菜单项', () => {
    const store = new Action()
    const select = jest.fn()
    const choose = (item: string, id: number) => {
      deferPopoverSelect<string[]>(item, store.guardLikesGridSelect, MENU_CLOSE_DELAY, () => {
        select(id)
      })
    }
    choose('贴贴', 1)
    choose('贴贴', 2)
    choose('回复', 3)
    jest.advanceTimersByTime(MENU_CLOSE_DELAY - 1)
    expect(select).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(select.mock.calls).toEqual([[2], [3]])
  })

  it('关闭、按钮卸载或直接点击后丢弃迟到的菜单测量', () => {
    const store = new Action()
    const measure = jest.fn()
    const ref = { current: { measure } as unknown as ViewInstance }
    const open = jest.fn()
    store.measureLikesGrid(ref, open)
    store.closeAll()
    measure.mock.calls[0][0](0, 0, 36, 36, 100, 200)
    store.measureLikesGrid(ref, open)
    store.showLikesGrid({ x: 10, y: 120, anchorHeight: 0 }, 2, 3, '')
    measure.mock.calls[1][0](0, 0, 36, 36, 100, 200)
    jest.runAllTimers()
    expect(store.state.likesGrid).toMatchObject({ visible: true, x: 10, y: 120 })
    store.measureLikesGrid(ref, open)
    ref.current = null
    measure.mock.calls[2][0](0, 0, 36, 36, 100, 200)
    expect(open).not.toHaveBeenCalled()
  })

  it('连续选择菜单时只接受最后一次测量，并取消之前等待显示的贴贴', () => {
    const store = new Action()
    const measure = jest.fn()
    const ref = { current: { measure } as unknown as ViewInstance }
    const open = jest.fn()
    store.showLikesGrid({ x: 10, y: 120, anchorHeight: 0 }, 2, 3, '')
    store.measureLikesGrid(ref, open)
    store.measureLikesGrid(ref, open)
    jest.runAllTimers()
    expect(store.state.likesGrid.visible).toBe(false)
    measure.mock.calls[0][0](0, 0, 36, 36, 100, 200)
    measure.mock.calls[1][0](0, 0, 36, 36, 100, 320)
    expect(open).toHaveBeenCalledTimes(1)
    expect(open).toHaveBeenCalledWith({ x: 118, y: 320, anchorHeight: 36 })
  })

  it('滚动关闭后不再弹出等待中的浮层', () => {
    const store = new Action()
    store.showPopableSubject(1, { pageX: 10, pageY: 120 })
    store.showLikesGrid({ x: 260, y: 310, anchorHeight: 0 }, 2, 3, '')
    store.closeAll()
    jest.runAllTimers()
    expect(store.popableSubject.visible).toBe(false)
    expect(store.state.likesGrid.visible).toBe(false)
  })
})
