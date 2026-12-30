/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { act, renderHook } from '@testing-library/react-native'
import { REFRESH_STATE } from '../../list-view/ds'
import { usePagination } from '../../../screens/_/base/pagination-list/hooks'
import { useRefreshState } from '../hooks/useRefreshState'

jest.mock('@utils', () => ({ getTimestamp: () => 1 }))
jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))
jest.mock('@utils/hooks', () => ({
  useLatest: jest.requireActual('@utils/hooks/useLatest').default,
  useStableFn: jest.requireActual('@utils/hooks/useStableFn').default
}))
jest.mock('@utils/dev', () => ({ logger: {} }))

const DATA = [1, 2, 3, 4]

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

function useTest(onFooterRefresh?: () => Promise<void>) {
  const pagination = usePagination<number>({
    data: DATA,
    limit: 2,
    onFooterRefresh
  })
  const refresh = useRefreshState<number>({
    data: pagination.list,
    onFooterRefresh: pagination.onFooterRefresh
  })
  return { pagination, refresh }
}

it('纯本地分页先显示加载页脚，640ms 后再追加下一页', async () => {
  const { result } = renderHook(() => useTest())
  act(() => {
    void result.current.refresh.loadMore()
  })
  expect(result.current.refresh.state).toBe(REFRESH_STATE.FooterRefreshing)
  expect(result.current.pagination.list.list).toEqual([1, 2])
  await act(async () => {
    jest.advanceTimersByTime(640)
  })
  expect(result.current.pagination.list.list).toEqual(DATA)
  expect(result.current.refresh.state).toBe(REFRESH_STATE.NoMoreData)
})

it('PaginationList 本地翻到末页后网络失败仍显示重试并可恢复', async () => {
  const request = jest
    .fn()
    .mockRejectedValueOnce(new Error('fail'))
    .mockResolvedValueOnce(undefined)
  const { result } = renderHook(() => useTest(request))
  await act(async () => {})
  expect(result.current.pagination.list.pagination).toEqual({ page: 1, pageTotal: 2 })
  expect(result.current.refresh.state).toBe(REFRESH_STATE.Idle)

  await act(async () => {
    const pending = result.current.refresh.loadMore()
    jest.advanceTimersByTime(640)
    await pending
  })
  expect(result.current.pagination.list.pagination).toEqual({ page: 2, pageTotal: 2 })
  expect(request).toHaveBeenCalledTimes(1)
  expect(result.current.refresh.state).toBe(REFRESH_STATE.Failure)

  await act(async () => {
    await result.current.refresh.retry()
  })
  expect(request).toHaveBeenCalledTimes(2)
  expect(result.current.refresh.state).toBe(REFRESH_STATE.NoMoreData)
})
