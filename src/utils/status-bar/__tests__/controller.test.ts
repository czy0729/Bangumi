/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 */
import {
  clearPageStatusBar,
  declarePageStatusBar,
  refreshStatusBarStyle,
  resetStatusBarController,
  setStatusBarTheme,
  syncNavigationState
} from '../controller'

const mockSetStatusBarStyle = jest.fn()
jest.mock('../index', () => ({
  setStatusBarStyle: (...args: unknown[]) => mockSetStatusBarStyle(...args)
}))

describe('状态栏控制器', () => {
  beforeEach(() => {
    resetStatusBarController()
    mockSetStatusBarStyle.mockClear()
  })

  it('栈顶页面退出时立即恢复上一页声明的样式', () => {
    setStatusBarTheme(false)
    declarePageStatusBar('progress', 'auto')
    declarePageStatusBar('subject', 'light')

    syncNavigationState({ index: 1, routes: [{ key: 'progress' }, { key: 'subject' }] })
    expect(mockSetStatusBarStyle).toHaveBeenLastCalledWith('light-content', false)

    // 完整卸载路径: 声明 -> 入栈 -> 清理 -> 出栈同步
    clearPageStatusBar('subject')
    syncNavigationState({ index: 0, routes: [{ key: 'progress' }, { key: 'subject' }] })
    expect(mockSetStatusBarStyle).toHaveBeenLastCalledWith('dark-content', false)
  })

  it('顶层页面卸载但路由未变化时下一帧回退到 auto', () => {
    jest.useFakeTimers()

    setStatusBarTheme(false)
    declarePageStatusBar('subject', 'light')
    syncNavigationState({ index: 0, routes: [{ key: 'subject' }] })
    expect(mockSetStatusBarStyle).toHaveBeenLastCalledWith('light-content', false)

    clearPageStatusBar('subject')
    jest.runAllTimers()
    expect(mockSetStatusBarStyle).toHaveBeenLastCalledWith('dark-content', false)

    jest.useRealTimers()
  })

  it('refreshStatusBarStyle 跳过相同样式缓存强制重设', () => {
    setStatusBarTheme(false)
    declarePageStatusBar('progress', 'auto')
    syncNavigationState({ index: 0, routes: [{ key: 'progress' }] })
    mockSetStatusBarStyle.mockClear()

    refreshStatusBarStyle()
    expect(mockSetStatusBarStyle).toHaveBeenCalledWith('dark-content', false)
  })

  it('上一页声明为 light 时退出后保持白色文字', () => {
    setStatusBarTheme(false)
    declarePageStatusBar('user', 'light')
    declarePageStatusBar('subject', 'light')

    syncNavigationState({ index: 1, routes: [{ key: 'user' }, { key: 'subject' }] })
    syncNavigationState({ index: 0, routes: [{ key: 'user' }, { key: 'subject' }] })
    expect(mockSetStatusBarStyle).toHaveBeenLastCalledWith('light-content', false)
  })

  it('页面声明变化时更新栈顶样式', () => {
    setStatusBarTheme(false)
    declarePageStatusBar('subject', 'light')
    syncNavigationState({ index: 0, routes: [{ key: 'subject' }] })

    declarePageStatusBar('subject', 'auto')
    expect(mockSetStatusBarStyle).toHaveBeenLastCalledWith('dark-content', false)
  })

  it('主题切换只重算当前栈顶', () => {
    declarePageStatusBar('subject', 'light')
    syncNavigationState({ index: 0, routes: [{ key: 'subject' }] })
    setStatusBarTheme(true)
    expect(mockSetStatusBarStyle).toHaveBeenLastCalledWith('light-content', false)

    clearPageStatusBar('subject')
    expect(mockSetStatusBarStyle).toHaveBeenLastCalledWith('light-content', false)

    // 清掉卸载兜底定时器, 避免用例结束后再触发 mock
    resetStatusBarController()
  })
})
