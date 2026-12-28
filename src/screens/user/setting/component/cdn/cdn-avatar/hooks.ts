/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 头像加速的权限检查与请求生命周期
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { autorun } from 'mobx'
import { systemStore, userStore } from '@stores'
import { info } from '@utils'
import { t } from '@utils/fetch'
import { useNavigation, useTimerBag } from '@utils/hooks'
import useStableFn from '@utils/hooks/useStableFn'
import { useAsyncSwitchSetting } from '../../../hooks'
import { checkAdvance } from './utils'

const KEY = 'cdnAvatarV2'
const TIMEOUT = 15000

export function useCDNAvatar() {
  const { value, handleSwitch } = useAsyncSwitchSetting(KEY)
  const navigation = useNavigation()
  const timers = useTimerBag()
  const [status, setStatus] = useState<'idle' | 'checking' | 'error'>('idle')
  const pending = useRef<(() => void) | null>(null)
  const mounted = useRef(false)

  useLayoutEffect(() => {
    mounted.current = true
    const cancel = () => pending.current?.()
    const offBlur = navigation?.addListener?.('blur', cancel)
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') cancel()
    })
    return () => {
      mounted.current = false
      cancel()
      offBlur?.()
      subscription.remove()
    }
  }, [navigation])

  const handleChange = useStableFn(async (next: boolean) => {
    const active = () =>
      mounted.current &&
      navigation?.isFocused?.() !== false &&
      (!AppState.currentState || AppState.currentState === 'active')
    if (!active() || pending.current || next === value || systemStore.setting[KEY] !== value) return

    const { myId, myUserId } = userStore
    const { advance } = systemStore
    const unchanged = () =>
      myId === userStore.myId &&
      myUserId === userStore.myUserId &&
      advance === systemStore.advance &&
      value === systemStore.setting[KEY]

    // fetchAdvanceDetail 不支持中止, 取消时结束本地等待并丢弃迟到的结果。
    let stop: () => void
    let dispose: (() => void) | undefined
    const cancelled = new Promise<void>(resolve => {
      stop = resolve
    })
    const finish = (failed = false) => {
      if (pending.current !== finish) return
      pending.current = null
      stop()
      dispose?.()
      timers.cancel(KEY)
      if (mounted.current) setStatus(failed ? 'error' : 'idle')
    }

    pending.current = finish
    setStatus('checking')
    // 身份或设置即使在同一帧内改回原值, 原请求也已失效。
    dispose = autorun(() => {
      if (!unchanged()) finish()
    })
    if (pending.current !== finish) dispose()
    timers.after(TIMEOUT, () => finish(true), KEY)

    try {
      const result = await Promise.race([checkAdvance(), cancelled])
      if (!result || pending.current !== finish || !active() || !unchanged()) return

      info(result.message)
      if (result.allowed && handleSwitch(next)) t('设置.切换', { title: '头像加速', checked: next })
    } catch {
      finish(active() && unchanged())
    } finally {
      finish()
    }
  })

  return {
    value,
    busy: status === 'checking',
    error: status === 'error' ? '检查失败，请重试' : '',
    handleChange
  }
}
