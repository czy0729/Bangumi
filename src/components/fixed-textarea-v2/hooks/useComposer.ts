/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AppState, BackHandler, Keyboard, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { _ } from '@stores'
import { useActive, useStableFn } from '@utils/hooks'
import { IOS } from '@constants'
import { configureLayoutAnimation, getKeyboardSpace } from '../../keyboard-spacer/utils'
import { getEditorLayout, getKeyboardInset, getScrollStep } from '../utils'

import type { KeyboardEvent } from 'react-native'
import type { TextInputInstance } from '@types'
import type { Mode, Props } from '../types'

export function useComposer(
  onClose: () => void,
  target: boolean,
  hasText: boolean,
  onEditingHeightChange: Props['onEditingHeightChange']
) {
  const active = useActive()
  const { height, width } = useWindowDimensions()
  const { top, bottom } = useSafeAreaInsets()
  const input = useRef<TextInputInstance>(null)
  const address = useRef<TextInputInstance>(null)
  const [mode, setMode] = useState<Mode>('closed')
  const [expanded, setExpanded] = useState(false)
  const [keyboard, setKeyboard] = useState(0)
  const [lastHeight, setLastHeight] = useState(0)
  const [handoff, setHandoff] = useState(false)
  const [contentHeight, setContentHeight] = useState(0)
  const editing = mode !== 'closed'
  const resting = mode === 'rest'
  const panel = mode === 'emoji' || mode === 'history'
  const url = mode === 'link' || mode === 'image'
  const scroll = useRef({ offset: 0, distance: 0 })
  const closing = useRef(false)
  const keepingOpen = useRef(false)
  const onListScroll = useStableFn((offset: number, begin: boolean = false) => {
    if (!editing || !active) return
    const state = scroll.current
    if (begin) {
      state.offset = offset
      state.distance = 0
      return
    }
    const step = getScrollStep(state.distance, offset - state.offset)
    state.offset = offset
    state.distance = step.distance
    if (step.compact) setExpanded(false)
    if (step.dismiss) {
      keepingOpen.current = true
      setMode('rest')
      setHandoff(false)
      setKeyboard(0)
      input.current?.blur()
      address.current?.blur()
    }
  })
  const switchMode = useStableFn((next: Mode) => {
    const nextPanel = next === 'emoji' || next === 'history'
    if (panel || nextPanel) setHandoff(panel && !nextPanel)
    closing.current = false
    if (next !== 'rest') keepingOpen.current = false
    setMode(next)
  })
  const focus = useStableFn(() => {
    switchMode('input')
    input.current?.focus()
  })
  const toggle = useStableFn((next: Mode) => switchMode(mode === next ? 'input' : next))
  const collapse = useStableFn(() => {
    closing.current = true
    keepingOpen.current = false
    input.current?.blur()
    address.current?.blur()
    setMode('closed')
    setExpanded(false)
    setHandoff(false)
    setKeyboard(0)
    setContentHeight(0)
  })
  const close = useStableFn(() => {
    onClose()
    collapse()
  })
  const back = useStableFn(() => {
    close()
    return true
  })
  const resize = useStableFn((event: KeyboardEvent) => {
    if (panel || mode === 'rest' || !editing || !active) return
    const space = Math.max(0, getKeyboardSpace(event.endCoordinates, 0))
    if (!space) return
    if (IOS && event.duration && !handoff) configureLayoutAnimation(event)
    setKeyboard(space)
    setLastHeight(space)
    setHandoff(false)
  })
  const hide = useStableFn(() => {
    setKeyboard(0)
    if (IOS || panel || !editing || mode === 'rest' || closing.current || keepingOpen.current)
      return
    if (AppState.currentState && AppState.currentState !== 'active') return
    // 键盘收起只折叠输入框，保留回复目标。
    collapse()
  })
  useEffect(() => {
    setLastHeight(0)
  }, [width])
  useEffect(() => {
    if (!handoff) return
    // 外接键盘可能不触发软键盘显示事件。
    const timer = setTimeout(() => setHandoff(false), 500)
    return () => clearTimeout(timer)
  }, [handoff])
  useLayoutEffect(() => {
    if (!editing || !active) return
    const show = Keyboard.addListener(IOS ? 'keyboardWillShow' : 'keyboardDidShow', resize)
    const change = IOS && Keyboard.addListener('keyboardWillChangeFrame', resize)
    const hidden = Keyboard.addListener(IOS ? 'keyboardWillHide' : 'keyboardDidHide', hide)
    const handler = BackHandler.addEventListener('hardwareBackPress', back)
    return () => {
      show.remove()
      if (change) change.remove()
      hidden.remove()
      handler.remove()
    }
  }, [active, editing, resize, hide, back])
  useLayoutEffect(() => {
    if (!active || !editing) return
    if (panel || mode === 'rest') {
      input.current?.blur()
      address.current?.blur()
      return
    }
    const metrics = Keyboard.metrics?.()
    if (metrics) {
      const space = Math.max(0, getKeyboardSpace(metrics, 0))
      if (space) {
        setKeyboard(space)
        setLastHeight(space)
      }
    }
    const field = url ? address : input
    field.current?.focus()
    // 首次挂载时原生输入框可能尚未就绪。
    const timer = setTimeout(() => {
      if (!field.current?.isFocused()) field.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [active, editing, mode, panel, url])

  const available = height - top - 8
  const panelHeight = lastHeight
    ? getKeyboardInset(lastHeight, bottom, top, IOS)
    : Math.min(288, Math.max(100, available - 196))

  const inset = panel || handoff ? panelHeight : getKeyboardInset(keyboard, bottom, top, IOS)
  const { editorHeight, editingHeight } = getEditorLayout(
    available,
    inset,
    target,
    expanded,
    hasText ? contentHeight : 0,
    _.fontSizeAdjust,
    resting
  )
  useLayoutEffect(() => {
    onEditingHeightChange?.(editing ? editingHeight : 0)
  }, [editing, editingHeight, onEditingHeightChange])
  useLayoutEffect(() => () => onEditingHeightChange?.(0), [onEditingHeightChange])
  return {
    onListScroll,
    input,
    address,
    mode,
    editing,
    panel,
    url,
    expanded,
    setExpanded,
    setContentHeight,
    inset,
    bottom,
    editorHeight,
    focus,
    toggle,
    collapse,
    close
  }
}
