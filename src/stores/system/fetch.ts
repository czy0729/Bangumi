/*
 * @Author: czy0729
 * @Date: 2023-04-23 15:15:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 19:30:00
 */
import Constants from 'expo-constants'
import { getTimestamp, info } from '@utils'
import { axios } from '@utils/thirdParty'
import {
  API_MK_STATUS_HOST,
  D3,
  GITHUB_RELEASE_REPOS,
  IOS,
  VERSION_GITHUB_RELEASE
} from '@constants'
import advanceJSON from '@assets/json/advance.json'
import userStore from '../user'
import Computed from './computed'
import { getData } from './utils'

import type { ResponseGHReleases } from '@types'
import type { Advance, ServerStatus } from './types'

let userAgent = ''

export default class Fetch extends Computed {
  /** 检查新版本 */
  fetchRelease = async () => {
    const STATE_KEY = 'release'

    try {
      const response = await fetch(GITHUB_RELEASE_REPOS)
      const data = (await response.json()) as ResponseGHReleases
      const { name, assets = [] } = data
      const currentVersion = this.state.release.name || VERSION_GITHUB_RELEASE
      if (name !== currentVersion) {
        const lastLoaded = this.state.release._loaded || 0

        const now = getTimestamp()
        this.setState({
          [STATE_KEY]: {
            name,
            downloadUrl: assets?.[0]?.browser_download_url,
            _loaded: now
          }
        })
        this.save(STATE_KEY)

        // iOS 不允许提示更新
        if (!IOS && now - lastLoaded >= D3) {
          setTimeout(() => {
            info('有新版本, 可到设置里查看')
          }, 1600)
        }
      }
    } catch (error) {
      this.error('fetchRelease', error)
    }
  }

  /** 判断是否高级用户 */
  fetchAdvance = async () => {
    this.log('fetchAdvance')
    if (this.advance) return true

    const { myId, myUserId } = userStore
    if (!myId && !myUserId) return false

    try {
      let flag = false
      if (advanceJSON[myId] || advanceJSON[myUserId]) {
        flag = true
      } else {
        const data = await getData()
        if (data[myId] || data[myUserId]) flag = true
      }

      if (flag) {
        const key = 'advance'
        this.setState({
          [key]: true
        })
        this.save(key)

        return true
      }
    } catch (error) {
      this.error('fetchAdvance', error)
    }

    return false
  }

  /** 请求自己的打赏信息 */
  fetchAdvanceDetail = async (): Promise<Advance | false | 0> => {
    const { myId, myUserId } = userStore
    if (!myId && !myUserId) return false

    this.log('fetchAdvanceDetail')

    const STATE_KEY = 'advanceDetail'

    try {
      const data = await getData()
      const value: Record<string, Advance> & { _loaded: number } = {
        ...advanceJSON,
        ...data,
        _loaded: getTimestamp()
      }

      this.setState({
        [STATE_KEY]: value
      })
      this.save(STATE_KEY)

      return value[myId] || value[myUserId] || 0
    } catch (error) {
      this.error('fetchAdvanceDetail', error)
    }

    return 0
  }

  /** 获取最新服务状态 */
  fetchServerStatus = async () => {
    const STATE_KEY = 'serverStatus'

    if (!userAgent) {
      try {
        userAgent = await Constants.getWebViewUserAgentAsync()
      } catch (error) {
        // 取不到 UA 不阻断调用方, 下次调用再试; 包在 try 里避免周期性 unhandled rejection
        this.error('fetchServerStatus', error)
      }
    }

    // 服务端按 UA 区分端, 空 UA 的请求没有意义, 还会周期性刷错误日志
    if (!userAgent) return

    try {
      const response = await axios({
        method: 'get',
        url: `${API_MK_STATUS_HOST}/api/mini`,
        headers: {
          'User-Agent': userAgent
        }
      })

      const data = response?.data as
        | { status?: ServerStatus['status']; message?: string; updated_at?: string }
        | undefined
      if (data?.status && data?.updated_at) {
        const current = this[STATE_KEY]
        // 轮询每 180s 一次, 状态没变时不要写 observable, 否则所有读 serverStatus 的组件都会重渲染
        if (current?.status === data.status && current?.message === (data.message || '')) {
          return current
        }

        this.setState({
          [STATE_KEY]: {
            status: data.status,
            message: data.message || '',
            _loaded: getTimestamp()
          }
        })
        this.log('fetchServerStatus', data)
      }
    } catch (error) {
      this.error('fetchServerStatus', error)
    }

    return this[STATE_KEY]
  }
}
