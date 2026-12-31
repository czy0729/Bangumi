/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 *
 * 提交记录沿用本机共享历史，草稿按账号和场景保存。
 */
import { useMemo, useSyncExternalStore } from 'react'
import { feedback, getStorage, setStorage } from '@utils'
import { useStableFn } from '@utils/hooks'
import {
  BGM_EMOJIS_GROUP_DATA,
  MAX_BGM_HISTORY_COUNT,
  MAX_HISTORY_COUNT,
  NAMESPACE
} from '../../fixed-textarea/ds'
import { upsertHistory, upsertReplyHistory } from '../../fixed-textarea/utils'
import { DEFAULT_PREFERENCES, EMPTY_LIBRARY } from '../ds'
import { recordDraft } from '../utils'

import type { Library, Preference } from '../types'

function createStore<T>(initial: T, read: () => Promise<T>, write: (data: T) => void) {
  let data = initial
  let ready = false
  let loading = false
  const listeners = new Set<() => void>()
  const pending: ((prev: T) => T)[] = []
  const notify = () => listeners.forEach(listener => listener())
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    if (!loading) {
      loading = true
      read()
        .catch(() => initial)
        .then(saved => {
          data = pending.reduce((prev, update) => update(prev), saved || initial)
          ready = true
          if (pending.length) write(data)
          pending.length = 0
          notify()
        })
    }
    return () => {
      listeners.delete(listener)
    }
  }
  const update = (apply: (prev: T) => T) => {
    data = apply(data)
    if (ready) write(data)
    else pending.push(apply)
    notify()
  }
  return { subscribe, snapshot: () => data, update }
}

const preferences = createStore(
  DEFAULT_PREFERENCES,
  async () => {
    const [source, text, group, recent] = await Promise.all([
      getStorage<boolean>(`${NAMESPACE}|showSource`),
      getStorage<boolean>(`${NAMESPACE}|showSourceText`),
      getStorage<number>(`${NAMESPACE}|emojisGroupSelectedIndex`),
      getStorage<string>(NAMESPACE)
    ])
    return {
      showSource: source === true,
      showSourceText: text !== false,
      emojisGroupSelectedIndex: BGM_EMOJIS_GROUP_DATA[group] ? group : 0,
      history: (recent || '38')
        .split(',')
        .map(Number)
        .filter(Boolean)
        .slice(0, MAX_BGM_HISTORY_COUNT)
    }
  },
  data => {
    const { history, ...flags } = data
    setStorage(NAMESPACE, history.join())
    Object.entries(flags).forEach(([key, value]) => setStorage(`${NAMESPACE}|${key}`, value))
  }
)

const historyKey = `${NAMESPACE}|replyHistory`
const pinnedKey = `${NAMESPACE}|lockHistory`
const history = createStore(
  { recent: EMPTY_LIBRARY.recent, pinned: '' },
  async () => {
    const [items, pinned] = await Promise.all([
      getStorage<string[]>(historyKey),
      getStorage<string>(pinnedKey)
    ])
    const recent = Array.isArray(items)
      ? items.filter(item => typeof item === 'string' && item.trim())
      : []
    return {
      recent: [...new Set(recent)],
      pinned: typeof pinned === 'string' ? pinned : ''
    }
  },
  data => {
    setStorage(historyKey, data.recent)
    setStorage(pinnedKey, data.pinned)
  }
)

function createDrafts(key: string) {
  return createStore(
    EMPTY_LIBRARY.drafts,
    async () => {
      const data = await getStorage<Library>(key)
      return Array.isArray(data?.drafts) ? data.drafts : []
    },
    drafts => setStorage(key, { drafts })
  )
}

const draftsByKey = new Map<string, ReturnType<typeof createDrafts>>()

function draftsFor(key: string) {
  if (!draftsByKey.has(key)) draftsByKey.set(key, createDrafts(key))
  return draftsByKey.get(key)
}

export function useLibrary(key: string) {
  const store = useMemo(() => draftsFor(key), [key])
  const drafts = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot)
  const { recent, pinned } = useSyncExternalStore(
    history.subscribe,
    history.snapshot,
    history.snapshot
  )
  const prefs = useSyncExternalStore(
    preferences.subscribe,
    preferences.snapshot,
    preferences.snapshot
  )
  const configure = useStableFn((patch: Partial<Preference>) => {
    preferences.update(prev => ({ ...prev, ...patch }))
  })
  const rememberEmoji = useStableFn((id: number) => {
    preferences.update(prev => ({
      ...prev,
      history: upsertHistory(prev.history, id, MAX_BGM_HISTORY_COUNT)
    }))
  })
  const save = useStableFn((text: string, submitted: boolean, previous: string) => {
    if (!submitted) {
      store.update(prev => recordDraft(prev, text, previous))
      return
    }
    if (previous) store.update(prev => prev.filter(item => item !== previous))
    history.update(prev => ({
      ...prev,
      recent: upsertReplyHistory(prev.recent, text, prev.pinned, MAX_HISTORY_COUNT)
    }))
  })
  const remove = useStableFn((text: string, draft: boolean) => {
    if (draft) store.update(prev => prev.filter(item => item !== text))
    else {
      history.update(prev => ({
        recent: prev.recent.filter(item => item !== text),
        pinned: prev.pinned === text ? '' : prev.pinned
      }))
    }
  })
  const pin = useStableFn((text: string) => {
    feedback(true)
    history.update(prev => ({ ...prev, pinned: prev.pinned === text ? '' : text }))
  })
  return { drafts, recent, pinned, prefs, configure, rememberEmoji, save, pin, remove }
}
