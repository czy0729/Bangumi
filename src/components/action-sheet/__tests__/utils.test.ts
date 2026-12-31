/*
 * @Author: czy0729
 * @Date: 2026-08-12 07:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:15:00
 *
 * 面板交接、松手与收起时长
 */
import {
  getAutoHeight,
  getCloseDuration,
  getHandleOffset,
  getSheetHeight,
  getSheetOffset,
  shouldCloseOnDragEnd
} from '../utils'

describe('getSheetOffset', () => {
  it('从偏移 100 回顶，列表位移不参与关闭', () => {
    const offset = getSheetOffset(0, 100, 100, 480)
    expect(offset).toBe(0)
    expect(shouldCloseOnDragEnd(offset, 1800, 480, true)).toBe(false)
  })

  it('仅消费超过顶部的位移，上推时先恢复面板', () => {
    const offset = getSheetOffset(0, 110, 100, 480)
    expect(offset).toBe(10)
    expect(shouldCloseOnDragEnd(offset, 1500, 480, true)).toBe(false)
    expect(getSheetOffset(offset, -6, 0, 480)).toBe(4)
    expect(getSheetOffset(offset, -30, 0, 480)).toBe(0)
  })

  it('列表负偏移不增加下拉距离，面板不超过底边', () => {
    expect(getSheetOffset(0, 12, -16, 480)).toBe(12)
    expect(getSheetOffset(400, 140, 0, 480)).toBe(480)
  })
})

describe('getHandleOffset', () => {
  it('向上拖动有阻力和上限，向下跟手', () => {
    expect(getHandleOffset(-40, 480)).toBe(-8)
    expect(getHandleOffset(-200, 480)).toBe(-16)
    expect(getHandleOffset(125, 480)).toBe(125)
    expect(getHandleOffset(600, 480)).toBe(480)
  })
})

describe('shouldCloseOnDragEnd', () => {
  it('慢拖达到实际高度的四分之一才关闭', () => {
    expect(shouldCloseOnDragEnd(119, 0, 480, true)).toBe(false)
    expect(shouldCloseOnDragEnd(120, 0, 480, true)).toBe(true)
    expect(shouldCloseOnDragEnd(120, 0, 640, true)).toBe(false)
  })

  it('短甩同时要求最低位移和速度', () => {
    expect(shouldCloseOnDragEnd(19, 900, 480, true)).toBe(false)
    expect(shouldCloseOnDragEnd(20, 900, 480, true)).toBe(true)
    expect(shouldCloseOnDragEnd(60, 899, 480, true)).toBe(false)
  })

  it('明显上甩或手势取消时即使越过阈值也恢复', () => {
    expect(shouldCloseOnDragEnd(200, -500, 480, true)).toBe(false)
    expect(shouldCloseOnDragEnd(200, 1200, 480, false)).toBe(false)
  })
})

describe('getCloseDuration', () => {
  it('剩余距离越短、下甩越快，收起耗时越短', () => {
    expect(getCloseDuration(480, 480, 0)).toBe(240)
    expect(getCloseDuration(240, 480, 0)).toBe(120)
    expect(getCloseDuration(240, 480, 1000)).toBeLessThan(120)
    expect(getCloseDuration(1, 480, 3000)).toBe(80)
  })
})

describe('getSheetHeight', () => {
  it('按窗口高度与规格返回上限', () => {
    expect(getSheetHeight('auto', 800)).toBe(640)
    expect(getSheetHeight('medium', 800)).toBe(480)
    expect(getSheetHeight('large', 800)).toBe(640)
    expect(getSheetHeight('large', 932)).toBe(745)
  })
})

describe('getAutoHeight', () => {
  it('排除原生延伸区并限制最大高度', () => {
    expect(getAutoHeight(0, 640, 16)).toBe(0)
    expect(getAutoHeight(216, 640, 16)).toBe(200)
    expect(getAutoHeight(900, 640, 16)).toBe(640)
    expect(getAutoHeight(300, 640, 0)).toBe(300)
  })
})
