/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
jest.mock('../../list-view', () => ({ __esModule: true, default: jest.fn() }))
jest.mock('../../list-view/footer', () => ({}))
jest.mock('../index', () => ({ __esModule: true, default: jest.fn() }))

it.each([true, false])('LIST_VIEW_V2=%s 时普通和懒加载入口使用同一实现', enabled => {
  jest.isolateModules(() => {
    jest.doMock('../enabled', () => ({ LIST_VIEW_V2: enabled }))
    const entry = jest.requireActual<typeof import('../active')>('../active')
    const expected = enabled
      ? jest.requireMock<typeof import('../index')>('../index')
      : jest.requireMock<typeof import('../../list-view')>('../../list-view')
    expect(entry.ListView).toBe(expected.default)
    expect(entry.default).toBe(entry.ListView)
  })
})
