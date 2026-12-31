/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { info } from '@utils'
import { SubmitInterruptedError } from '@utils/fetch/ds'
import { useStableFn, useTimerBag } from '@utils/hooks'
import { flushPendingStorage } from '@utils/storage'
import { getSubmitValue, insertTextAt } from '../../fixed-textarea/utils'
import { backspace, formatText } from '../utils'

import type { TextInputSelectionChangeEvent } from '@types'
import type { Edit, Props, Selection } from '../types'
import type { useLibrary } from './useLibrary'

function onSuccessError() {
  info('已发送，页面更新失败，请刷新查看')
}

export function useEditor(
  { value: external = '', cursorEnd, onChange, onSubmit, source, onClose, targetId }: Props,
  save: ReturnType<typeof useLibrary>['save']
) {
  const timers = useTimerBag()
  const [value, setValue] = useState(external)
  const [selection, setSelection] = useState<Selection>({
    start: external.length,
    end: external.length
  })
  const text = useRef(external)
  const range = useRef({ start: external.length, end: external.length })
  const activeDraft = useRef('')
  const lastCursor = useRef(cursorEnd)
  const revision = useRef(0)
  const targetRevision = useRef(0)
  const pending = useRef(false)
  const [sending, setSending] = useState(false)

  useLayoutEffect(() => {
    targetRevision.current++
  }, [targetId])

  const move = useStableFn((cursor: number) => {
    range.current = { start: cursor, end: cursor }
    setSelection(range.current)
  })
  const draft = useStableFn(() => {
    timers.clear()
    if (!text.current.trim() || activeDraft.current === text.current) return
    save(text.current, false, activeDraft.current)
    activeDraft.current = text.current
  })
  useLayoutEffect(() => {
    const forceEnd = lastCursor.current !== cursorEnd
    lastCursor.current = cursorEnd
    if (external !== text.current) {
      if (timers.has('draft')) draft()
      revision.current++
      activeDraft.current = ''
      text.current = external
      setValue(external)
      move(external.length)
    } else if (forceEnd) move(external.length)
  }, [external, cursorEnd, move, timers, draft])

  const change = useStableFn((next: string) => {
    revision.current++
    if (!next.trim()) {
      timers.clear()
      activeDraft.current = ''
      range.current = { start: next.length, end: next.length }
    } else {
      timers.after(500, draft, 'draft')
      if (!timers.has('checkpoint')) timers.after(3000, draft, 'checkpoint')
    }
    text.current = next
    setValue(next)
    setSelection(undefined)
    onChange?.(next)
  })
  const onSelectionChange = useStableFn((event: TextInputSelectionChangeEvent) => {
    const next = event.nativeEvent.selection
    if (next.end > text.current.length) return
    range.current = next
    if (selection) setSelection(undefined)
  })
  const apply = useStableFn((edit: Edit) => {
    change(edit.value)
    move(edit.cursor)
  })
  const insert = useStableFn((content: string, from?: 'draft' | 'history') => {
    if (from && text.current === content) {
      if (from === 'draft') activeDraft.current = content
      return
    }
    const edit = insertTextAt(text.current, range.current, content)
    if (from && edit.value === content) activeDraft.current = from === 'draft' ? content : ''
    apply(edit)
  })
  const format = useStableFn((tag: string, address: string = '') => {
    apply(formatText(text.current, range.current, tag, address))
  })
  const erase = useStableFn(() => apply(backspace(text.current, range.current)))
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active' && timers.has('draft')) {
        draft()
        void flushPendingStorage()
      }
    })
    return () => {
      mounted.current = false
      subscription.remove()
      draft()
    }
  }, [draft, timers])

  const close = useStableFn(() => {
    draft()
    setSelection(range.current)
    if (!pending.current) onClose?.()
  })
  const submit = useStableFn(async (showSource: boolean) => {
    const body = text.current
    if (pending.current || !body.trim() || !onSubmit) return false
    const version = revision.current
    const targetVersion = targetRevision.current
    const previous = activeDraft.current
    pending.current = true
    setSending(true)
    let result: Awaited<ReturnType<typeof onSubmit>>
    try {
      result = await onSubmit(getSubmitValue(body, !!source, showSource))
    } catch (error) {
      info(
        error instanceof SubmitInterruptedError
          ? '发送结果未知，请先刷新确认，避免重复发送'
          : '发送时发生异常，草稿已保留'
      )
      return false
    } finally {
      pending.current = false
      if (mounted.current) setSending(false)
    }
    if (!result) return false

    // 请求期间可能切换目标或改写正文。
    const unchanged = version === revision.current
    const sameTarget = targetVersion === targetRevision.current
    const current = mounted.current && sameTarget && unchanged
    const submittedDraft = sameTarget ? (unchanged ? activeDraft.current : previous) : ''
    try {
      if (current) {
        change('')
        move(0)
        onClose?.()
      }
      save(body, true, submittedDraft)
      if (typeof result === 'function') {
        Promise.resolve(result(current)).catch(onSuccessError)
      }
    } catch {
      onSuccessError()
    }
    return current
  })
  return {
    value,
    sending,
    selection,
    change,
    onSelectionChange,
    insert,
    format,
    erase,
    close,
    submit
  }
}
