/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { AppState } from 'react-native'
import { act, renderHook } from '@testing-library/react-native'
import { getStorage, info, setStorage } from '@utils'
import { SubmitInterruptedError } from '@utils/fetch/ds'
import { useComposer } from '../hooks/useComposer'
import { useEditor } from '../hooks/useEditor'
import { useLibrary } from '../hooks/useLibrary'

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  AppState: { addEventListener: jest.fn(() => ({ remove: jest.fn() })) },
  BackHandler: { addEventListener: () => ({ remove: jest.fn() }) },
  Keyboard: { addListener: () => ({ remove: jest.fn() }) },
  useWindowDimensions: () => ({ height: 800, width: 390 })
}))

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34 })
}))

jest.mock('@utils/hooks', () => ({
  useActive: () => true,
  useStableFn: jest.requireActual('@utils/hooks/useStableFn').default,
  useTimerBag: jest.requireActual('@utils/hooks/useTimerBag').default
}))

jest.mock('@utils/storage', () => ({ flushPendingStorage: jest.fn() }))

jest.mock('../../keyboard-spacer/utils', () => ({ getKeyboardSpace: () => 300 }))

jest.mock('@stores', () => ({ _: { fontSizeAdjust: 0 } }))

describe('useComposer', () => {
  it.each(['input', 'emoji', 'history'] as const)('从 %s 上下滑动收起，保留正文高度', mode => {
    const close = jest.fn()
    const { result, rerender } = renderHook(
      (hasText: boolean) => useComposer(close, false, hasText, undefined),
      { initialProps: true }
    )
    for (const direction of [1, -1]) {
      act(() => {
        result.current.toggle(mode)
        result.current.setContentHeight(86)
        result.current.setExpanded(true)
      })
      act(() => {
        result.current.onListScroll(200, true)
        result.current.onListScroll(200 + direction * 60)
      })
      expect(result.current.expanded).toBe(false)
      expect(result.current.mode).toBe(mode)
      act(() => result.current.onListScroll(200 + direction * 120))
      expect(result.current.mode).toBe('rest')
      expect(result.current.inset).toBe(34)
      expect(result.current.editorHeight).toBe(86)
      expect(close).not.toHaveBeenCalled()
    }
    rerender(false)
    expect(result.current.editorHeight).toBe(44)
  })
})

describe('useEditor', () => {
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('吐槽停笔后保存，退后台立即覆盖同一份草稿，发送成功后不再补存', async () => {
    jest.useFakeTimers()
    const listen = jest.spyOn(AppState, 'addEventListener')
    const save = jest.fn()
    const { result } = renderHook(() =>
      useEditor({ simple: true, onSubmit: async () => true }, save)
    )
    act(() => {
      result.current.change('甲')
      jest.advanceTimersByTime(400)
      result.current.change('甲乙')
      jest.advanceTimersByTime(499)
    })
    expect(save).not.toHaveBeenCalled()
    act(() => {
      jest.advanceTimersByTime(1)
      result.current.change('甲乙丙')
      listen.mock.calls[0][1]('background')
    })
    expect(save.mock.calls).toEqual([
      ['甲乙', false, ''],
      ['甲乙丙', false, '甲乙']
    ])
    await act(async () => {
      await result.current.submit(false)
    })
    act(() => {
      jest.advanceTimersByTime(3000)
    })
    expect(save).toHaveBeenLastCalledWith('甲乙丙', true, '甲乙丙')
  })

  it('收起保留正文并释放目标，清空后另写不替换旧草稿', () => {
    const save = jest.fn()
    const onClose = jest.fn()
    const { result } = renderHook(() => useEditor({ source: true, onClose }, save))
    act(() => {
      result.current.change('甲')
      result.current.close()
    })
    expect(result.current.value).toBe('甲')
    expect(onClose).toHaveBeenCalledTimes(1)
    act(() => {
      result.current.change('')
      result.current.change('乙')
      result.current.close()
    })
    expect(save).toHaveBeenLastCalledWith('乙', false, '')
  })

  it('从草稿恢复后续写，失败可重试，成功才清稿', async () => {
    const save = jest.fn()
    const onClose = jest.fn()
    const onSubmit = jest.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true)
    const { result } = renderHook(() => useEditor({ onSubmit, onClose }, save))
    act(() => {
      result.current.insert('原稿', 'draft')
      result.current.change('原稿续写')
    })
    await act(async () => {
      await result.current.submit(false)
    })
    expect(result.current.value).toBe('原稿续写')
    expect(save).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    await act(async () => {
      await result.current.submit(false)
    })
    expect(save).toHaveBeenCalledWith('原稿续写', true, '原稿')
    expect(result.current.value).toBe('')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it.each([true, false])('发送中收起不释放目标，成功才清稿，成功=%s', async success => {
    const save = jest.fn()
    const onClose = jest.fn()
    const onSubmit = jest.fn().mockResolvedValue(success)
    const { result } = renderHook(() =>
      useEditor({ value: '正文', targetId: '甲', onSubmit, onClose }, save)
    )
    await act(async () => {
      const sent = result.current.submit(false)
      result.current.close()
      expect(onClose).not.toHaveBeenCalled()
      await sent
    })
    expect(result.current.value).toBe(success ? '' : '正文')
    expect(onClose).toHaveBeenCalledTimes(success ? 1 : 0)
    expect(save).toHaveBeenCalledWith('正文', false, '')
    if (success) expect(save).toHaveBeenLastCalledWith('正文', true, '正文')
  })

  it('发送结果未知时提示先确认，保留正文和回复目标', async () => {
    const onClose = jest.fn()
    const onSubmit = jest.fn().mockRejectedValue(new SubmitInterruptedError())
    const { result } = renderHook(() =>
      useEditor({ value: '正文', targetId: '甲', onSubmit, onClose }, jest.fn())
    )
    await act(async () => {
      const sent = result.current.submit(false)
      result.current.close()
      expect(await sent).toBe(false)
    })
    expect(info).toHaveBeenCalledWith(expect.stringContaining('先刷新确认'))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(result.current.sending).toBe(false)
    expect(result.current.value).toBe('正文')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('普通异常不提示传输中断', async () => {
    jest.mocked(info).mockClear()
    const onSubmit = jest.fn().mockRejectedValue(new Error('xhrSubmit: unknown result'))
    const { result } = renderHook(() => useEditor({ value: '正文', onSubmit }, jest.fn()))
    await act(async () => {
      expect(await result.current.submit(false)).toBe(false)
    })
    expect(info).toHaveBeenCalledWith('发送时发生异常，草稿已保留')
    expect(info).toHaveBeenCalledTimes(1)
    expect(result.current.value).toBe('正文')
  })

  it('成功后的跳转抛错仍清空已发送正文并记录历史', async () => {
    jest.mocked(info).mockClear()
    const save = jest.fn()
    const afterSubmit = jest.fn(() => {
      throw new Error('navigation')
    })
    const onSubmit = jest.fn().mockResolvedValue(afterSubmit)
    const { result } = renderHook(() => useEditor({ value: '正文', onSubmit }, save))
    await act(async () => {
      expect(await result.current.submit(false)).toBe(true)
    })
    expect(afterSubmit).toHaveBeenCalledWith(true)
    expect(result.current.value).toBe('')
    expect(save).toHaveBeenCalledWith('正文', true, '')
    expect(info).toHaveBeenCalledWith('已发送，页面更新失败，请刷新查看')
    expect(info).toHaveBeenCalledTimes(1)
  })

  it('成功后的异步回调失败不恢复已发送正文', async () => {
    jest.mocked(info).mockClear()
    const onSubmit = jest.fn().mockResolvedValue(jest.fn().mockRejectedValue(new Error('refresh')))
    const { result } = renderHook(() => useEditor({ value: '正文', onSubmit }, jest.fn()))
    await act(async () => {
      expect(await result.current.submit(false)).toBe(true)
    })
    expect(result.current.value).toBe('')
    expect(info).toHaveBeenCalledWith('已发送，页面更新失败，请刷新查看')
    expect(info).toHaveBeenCalledTimes(1)
  })

  it('发送中改写正文并收起，成功回包保留新稿', async () => {
    const save = jest.fn()
    const onClose = jest.fn()
    const afterSubmit = jest.fn()
    const onSubmit = jest.fn().mockResolvedValue(afterSubmit)
    const { result } = renderHook(() =>
      useEditor({ value: '正文', targetId: '甲', onSubmit, onClose }, save)
    )
    await act(async () => {
      const sent = result.current.submit(false)
      result.current.change('新稿')
      result.current.close()
      await sent
    })
    expect(afterSubmit).toHaveBeenCalledWith(false)
    expect(result.current.value).toBe('新稿')
    expect(save).toHaveBeenLastCalledWith('正文', true, '')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('发送中切换目标，成功回包不删除原草稿', async () => {
    const save = jest.fn()
    const onClose = jest.fn()
    let resolve!: (value: boolean) => void
    const onSubmit = jest.fn(
      () =>
        new Promise<boolean>(done => {
          resolve = done
        })
    )
    const { result, rerender } = renderHook(
      (targetId: string) => useEditor({ value: '原稿', targetId, onSubmit, onClose }, save),
      { initialProps: '甲' }
    )
    act(() => {
      result.current.insert('原稿', 'draft')
    })
    let sent: Promise<boolean>
    act(() => {
      sent = result.current.submit(false)
    })
    rerender('乙')
    await act(async () => {
      resolve(true)
      await sent
    })
    expect(save).toHaveBeenCalledWith('原稿', true, '')
    expect(result.current.value).toBe('原稿')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('发送中卸载页面，成功后清理卸载时保存的草稿', async () => {
    const save = jest.fn()
    let resolve!: (value: boolean) => void
    const onSubmit = jest.fn(
      () =>
        new Promise<boolean>(done => {
          resolve = done
        })
    )
    const { result, unmount } = renderHook(() => useEditor({ targetId: '甲', onSubmit }, save))
    act(() => {
      result.current.change('正文')
    })
    expect(save).not.toHaveBeenCalled()
    let sent: Promise<boolean>
    act(() => {
      sent = result.current.submit(false)
    })
    act(() => {
      unmount()
    })
    expect(save).toHaveBeenCalledWith('正文', false, '')
    await act(async () => {
      resolve(true)
      await sent
    })
    expect(save.mock.calls).toEqual([
      ['正文', false, ''],
      ['正文', true, '正文']
    ])
  })

  it('提交期间禁止重复发送，旧响应不清空新目标', async () => {
    const onSubmit = jest.fn().mockResolvedValue(true)
    const onClose = jest.fn()
    const save = jest.fn()
    const { result, rerender } = renderHook(
      (targetId: string) => useEditor({ value: '正文', targetId, onSubmit, onClose }, save),
      { initialProps: '甲' }
    )
    let sent: Promise<boolean>
    act(() => {
      sent = result.current.submit(false)
      void result.current.submit(false)
    })
    rerender('乙')
    await act(async () => {
      await sent
    })
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(result.current.value).toBe('正文')
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('useLibrary', () => {
  it('提交与置顶沿用旧键，草稿按场景隔离', async () => {
    jest.mocked(getStorage).mockImplementation(async key => {
      if (key.endsWith('|replyHistory')) return ['正文', '正文']
      if (key.endsWith('|lockHistory')) return '置顶'
      return null
    })
    const { result, rerender } = renderHook((key: string) => useLibrary(key), {
      initialProps: '公开'
    })
    await act(async () => {})
    expect(result.current.recent).toEqual(['正文'])
    expect(result.current.pinned).toBe('置顶')
    act(() => result.current.save('待发送', false, ''))
    expect(result.current.drafts).toEqual(['待发送'])
    rerender('私信')
    await act(async () => {})
    expect(result.current.drafts).toEqual([])
    act(() => result.current.save('新回复', true, ''))
    expect(setStorage).toHaveBeenCalledWith('c-fixed-textarea|replyHistory', [
      '置顶',
      '新回复',
      '正文'
    ])
    rerender('公开')
    expect(result.current.recent).toContain('新回复')
    act(() => result.current.save('待发送', true, '待发送'))
    expect(result.current.drafts).toEqual([])
    act(() => result.current.remove('置顶', false))
    expect(setStorage).toHaveBeenCalledWith('c-fixed-textarea|lockHistory', '')
  })
})
