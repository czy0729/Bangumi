/*
 * @Author: czy0729
 * @Date: 2026-12-30 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 00:00:00
 *
 * 锚点布局与定位取消
 */
import { renderHook } from '@testing-library/react-native'
import { feedback } from '@utils'
import { t } from '@utils/fetch'
import { useBlockAnchor } from '../component/block-anchor/hooks'
import { useSubjectPage } from '../hooks'

import type { ViewInstance } from '@types'

jest.mock('../store', () => ({}))
jest.mock('../component/header-component/ds', () => ({
  blockCount: (name: string) => (name === '角色' ? 3 : 4)
}))
jest.mock('@constants', () => ({ IOS: true, WEB: false }))
jest.mock('@styles', () => ({ HEADER_HEIGHT: 50 }))
jest.mock('@utils', () => ({ feedback: jest.fn() }))
jest.mock('@utils/dom', () => ({}))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('@utils/hooks', () => ({
  useStableFn: jest.requireActual('@utils/hooks/useStableFn').default,
  useTimerBag: () => jest.requireActual('@utils/throttle/timer').createTimerBag(),
  usePageLifecycle: jest.fn()
}))
jest.mock('@stores', () => ({
  useInitStore: () => ({
    $: {
      subjectId: 1,
      state: { focused: true, deferredCount: 1 },
      setState: jest.fn(),
      showComment: [true, true],
      ensureComments: jest.fn()
    }
  })
}))

function setup() {
  const { result } = renderHook(() => {
    const page = useSubjectPage(null)
    return { ...page, anchor: useBlockAnchor('角色', page.handleBlockRef) }
  })
  const page = result.current
  const scrollToOffset = jest.fn()
  page.handleForwardRef({ scrollToOffset })
  page.handleBlockRef({ measure: fn => fn(0, 0, 0, 100, 0, 0) } as ViewInstance, '头部')
  return { page, scrollToOffset }
}

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
})
afterEach(() => {
  jest.useRealTimers()
})

describe('useSubjectPage', () => {
  it('首次布局立即滚动，同一锚点再次选择无需新布局', () => {
    const { page, scrollToOffset } = setup()
    page.handleScrollTo('角色')
    expect(page.$.setState).toHaveBeenCalledWith({ deferredCount: 3 })
    page.anchor.ref({ measure: fn => fn(0, 300, 0, 0, 0, 0) } as ViewInstance)
    expect(scrollToOffset).not.toHaveBeenCalled()
    page.anchor.onLayout()
    expect(scrollToOffset).toHaveBeenCalledWith({ animated: true, offset: 350 })
    page.handleScrollTo('角色')
    expect(scrollToOffset).toHaveBeenCalledTimes(2)
    expect(jest.getTimerCount()).toBe(0)
  })

  it('改选后旧测量返回不再滚动或上报', () => {
    const { page, scrollToOffset } = setup()
    const measure = jest.fn()
    page.handleBlockRef({ measure } as unknown as ViewInstance, '角色')
    page.handleScrollTo('角色')
    page.handleScrollTo('吐槽 (42+)')
    measure.mock.calls[0][0](0, 100)
    expect(scrollToOffset).not.toHaveBeenCalled()
    page.handleBlockRef({ measure: fn => fn(0, 600, 0, 0, 0, 0) } as ViewInstance, '吐槽')
    expect(page.$.ensureComments).toHaveBeenCalledTimes(1)
    expect(scrollToOffset).toHaveBeenCalledTimes(1)
    expect(t).toHaveBeenCalledTimes(1)
    expect(feedback).toHaveBeenCalledTimes(1)
  })

  it.each(['拖动', '回顶', '超时', '注销'])('%s 后丢弃迟到的测量', action => {
    const { page, scrollToOffset } = setup()
    const measure = jest.fn()
    page.handleBlockRef({ measure } as unknown as ViewInstance, '角色')
    page.handleScrollTo('角色')
    if (action === '拖动') page.cancelScroll()
    if (action === '回顶') page.handleScrollToTop()
    if (action === '超时') jest.advanceTimersByTime(2300)
    if (action === '注销') page.handleBlockRef(null, '角色')
    measure.mock.calls[0][0](0, 300)
    expect(scrollToOffset).toHaveBeenCalledTimes(action === '回顶' ? 1 : 0)
    expect(t).not.toHaveBeenCalled()
  })
})
