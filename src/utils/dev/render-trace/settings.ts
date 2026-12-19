/*
 * @Author: czy0729
 * @Date: 2026-12-09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 22:51:11
 *
 * 冷启动设置快照上报, 并按面板命令修改当前设置
 */
import { DevSettings, NativeModules, Platform } from 'react-native'
import { reloadAppAsync } from 'expo'
import { DEBUG_HEADERS, getDeviceInfo, getRenderTraceOrigin, getSession } from './ds'

import type { SettingsAckResult, SettingsCommand } from './types'

/** 设置接口 */
const API = '/api/settings'

/** 长轮询挂起时长 */
const POLL_WAIT = 20000

/** 断线重试初始间隔 */
const RETRY_DELAY = 2000

/** 断线重试最大间隔, 服务不可达时退避到这里 */
const RETRY_MAX_DELAY = 30000

/** 热更新会重跑模块, 用全局标记保证只有一条长轮询 */
const holder = globalThis as { __RS_LISTENING__?: boolean }

/** 上报当前设置并开始接收面板命令 */
export function reportSettings() {
  void post(readSettings())
  startListening()
}

/** 收集设置, 延迟引入 stores 避免与 @utils/dev 形成循环依赖 */
function readSettings(): Record<string, unknown> {
  const { rakuenStore, systemStore, themeStore } = require('@stores') as typeof import('@stores')

  return {
    setting: systemStore.setting,
    rakuen: rakuenStore.setting,
    theme: {
      mode: themeStore.mode,
      fontSizeAdjust: themeStore.fontSizeAdjust,
      letterSpacing: themeStore.letterSpacing,
      tinygrailMode: themeStore.tinygrailMode
    },
    auth: readAuth()
  }
}

/** 登录授权信息: 直接读取全局 store 中的已登录凭证 */
function readAuth(): Record<string, unknown> {
  const { tinygrailStore, userStore } = require('@stores') as typeof import('@stores')
  const userCookie = (userStore.userCookie || {}) as {
    userAgent?: string
    cookie?: string
    tourist?: number | boolean
  }
  const accessToken = (userStore.accessToken || {}) as {
    access_token?: string
    token_type?: string
    refresh_token?: string
    expires_in?: number
    scope?: string | null
    user_id?: number
  }
  const userInfo = (userStore.userInfo || {}) as { id?: number; username?: string }
  const tinygrail = tinygrailStore as unknown as { cookie?: string; hash?: string }

  return {
    userAgent: userCookie.userAgent || '',
    cookie: userCookie.cookie || '',
    setCookie: userStore.setCookie || '',
    formhash: userStore.formhash || '',
    tourist: !!userCookie.tourist,
    isLogin: !!userStore.isLogin,
    isWebLogin: !!userStore.isWebLogin,
    accessToken: accessToken.access_token || '',
    tokenType: accessToken.token_type || '',
    refreshToken: accessToken.refresh_token || '',
    expiresIn: accessToken.expires_in || 0,
    scope: accessToken.scope == null ? '' : String(accessToken.scope),
    userId: accessToken.user_id || 0,
    userInfoId: userInfo.id || 0,
    username: userInfo.username || '',
    tinygrailCookie: tinygrail.cookie || '',
    tinygrailHash: tinygrail.hash || ''
  }
}

function startListening() {
  if (holder.__RS_LISTENING__) return

  holder.__RS_LISTENING__ = true
  void listen()
}

/** 长轮询: 有命令立即执行并回执, 无命令由服务端挂起 */
async function listen() {
  /** 当前重试间隔, 成功后复位为 RETRY_DELAY */
  let retryDelay = RETRY_DELAY

  while (true) {
    try {
      const response = await fetch(
        `${getRenderTraceOrigin()}${API}/pending?session=${getSession()}&wait=${POLL_WAIT}`,
        { headers: DEBUG_HEADERS }
      )
      if (!response.ok) {
        await sleep(retryDelay)
        retryDelay = Math.min(retryDelay * 2, RETRY_MAX_DELAY)
        continue
      }

      // 成功连上后复位退避
      retryDelay = RETRY_DELAY

      const data = (await response.json()) as { data?: SettingsCommand[] }
      const list = Array.isArray(data.data) ? data.data : []
      if (list.length) await ack(list.map(applySafely))

      // 每轮都回传当前设置: 面板看到的是实时值, 命令也能立刻被快照确认
      await post(readSettings())
    } catch {
      await sleep(retryDelay)
      retryDelay = Math.min(retryDelay * 2, RETRY_MAX_DELAY)
    }
  }
}

/** 执行一条命令并返回回执; 失败不影响同批其他命令 */
function applySafely(command: SettingsCommand): SettingsAckResult {
  try {
    applyCommand(command)
    return { id: command.id, ok: true }
  } catch (error) {
    return { id: command.id, ok: false, error: String(error) }
  }
}

/** 执行一条设置命令 */
function applyCommand(command: SettingsCommand) {
  const { rakuenStore, systemStore, themeStore } = require('@stores') as typeof import('@stores')
  const { group, key, value } = command

  if (group === 'debug') {
    if (key !== 'reload') throw new Error(`unknown debug key: ${key}`)

    // 先完成回执/长轮询收尾，再重载，避免命令状态卡在 pending
    setTimeout(() => {
      reloadApp()
    }, 100)
    return
  }

  if (group === 'setting') {
    systemStore.setSetting(key as Parameters<typeof systemStore.setSetting>[0], value)
    return
  }

  if (group === 'rakuen') {
    rakuenStore.setSetting(key as Parameters<typeof rakuenStore.setSetting>[0], value)
    return
  }

  if (group !== 'theme') throw new Error(`unknown group: ${group}`)

  if (key === 'mode') {
    themeStore.toggleMode(value === 'light' ? 'light' : 'dark')
    return
  }

  if (key === 'fontSizeAdjust') {
    themeStore.changeFontSizeAdjust(
      String(value) as Parameters<typeof themeStore.changeFontSizeAdjust>[0]
    )
    return
  }

  if (key === 'letterSpacing') {
    themeStore.changeLetterSpacing(
      String(value) as Parameters<typeof themeStore.changeLetterSpacing>[0]
    )
    return
  }

  if (key === 'tinygrailMode') {
    if (value === 'web') themeStore.toggleTinygrailMode('web')
    else if (value !== themeStore.tinygrailMode) themeStore.toggleTinygrailMode()
    return
  }

  throw new Error(`unknown theme key: ${key}`)
}

function sleep(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms))
}

/** 回执命令执行结果 */
async function ack(results: SettingsAckResult[]) {
  try {
    await fetch(`${getRenderTraceOrigin()}${API}/ack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...DEBUG_HEADERS },
      body: JSON.stringify({ results })
    })
  } catch {}
}

/**
 * 重载 App
 *  - iOS: expo 的 reloadAppAsync
 *  - Android: RN 原生 DevSettings (reloadAppAsync 在安卓下不可用)
 */
function reloadApp() {
  if (Platform.OS === 'ios') {
    void reloadAppAsync().catch(() => {})
    return
  }

  reloadAndroid()
}

/** Android 走 RN 原生 DevSettings */
function reloadAndroid() {
  try {
    const nativeDevSettings = NativeModules.DevSettings as
      | { reloadWithReason?: (reason: string) => void; reload?: () => void }
      | undefined
    if (typeof nativeDevSettings?.reloadWithReason === 'function') {
      nativeDevSettings.reloadWithReason('umami')
      return
    }

    if (typeof nativeDevSettings?.reload === 'function') {
      nativeDevSettings.reload()
      return
    }

    DevSettings.reload('umami')
  } catch {}
}

async function post(settings: Record<string, unknown>) {
  try {
    await fetch(`${getRenderTraceOrigin()}${API}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...DEBUG_HEADERS },
      body: JSON.stringify({
        time: Date.now(),
        session: getSession(),
        device: getDeviceInfo(),
        settings
      })
    })
  } catch {}
}
