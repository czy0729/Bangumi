/*
 * @Author: czy0729
 * @Date: 2023-04-22 16:38:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-05 04:43:28
 */
import { getFormhash, getTimestamp, info, loading, urlStringify } from '@utils'
import { xhr } from '@utils/fetch'
import { createCooldown } from '@utils/throttle'
import { axiosWithProxy, axiosWithProxyRedirect, parseOAuthCode } from '@utils/proxy'
import { axios } from '@utils/thirdParty'
import {
  APP_ID,
  APP_SECRET,
  DEV,
  FROZEN_FN,
  H6,
  HOST,
  HTML_ACTION_ERASE_COLLECTION,
  HTML_PM_CREATE,
  HTML_USER_SETTING,
  M1,
  URL_OAUTH_REDIRECT
} from '@constants'
import { APP_PARAMS } from '../ds'
import RakuenStore from '../rakuen'
import Fetch from './fetch'
import { INIT_ACCESS_TOKEN, INIT_USER_COOKIE, INIT_USER_INFO } from './init'

import type { ProxyAxiosResponse } from '@utils/proxy/types'
import type { SubjectId } from '@types'
import type { STATE } from './init'
import type { AccessToken, PMParams } from './types'

export default class Action extends Fetch {
  /** 登出 */
  logout = () => {
    setTimeout(() => {
      this.setState({
        accessToken: INIT_ACCESS_TOKEN,
        userCookie: INIT_USER_COOKIE,
        setCookie: '',
        userInfo: INIT_USER_INFO,
        outdate: false
      })
      this.save('accessToken')
      this.save('userCookie')
      this.save('setCookie')
      this.save('userInfo')
    }, 0)
  }

  /** 更新 accessToken */
  updateAccessToken = (accessToken: AccessToken = INIT_ACCESS_TOKEN) => {
    this.expiredToken = ''
    this.clearState('accessToken', {})
    this.setState({
      accessToken: {
        access_token: accessToken.access_token,
        expires_in: accessToken.expires_in,
        token_type: accessToken.token_type,
        scope: accessToken.scope,
        user_id: accessToken.user_id,
        refresh_token: accessToken.refresh_token
      },
      outdate: false
    })
    this.save('accessToken')
  }

  /** 更新用户 cookie */
  updateUserCookie = (userCookie = INIT_USER_COOKIE) => {
    this.setState({
      userCookie,
      outdate: false
    })
    this.save('userCookie')
  }

  /** @deprecated */
  updateHmCookie = (hmCookie: string) => {
    this.setState({
      hmCookie
    })
    this.save('hmCookie')
  }

  /** 手动更新登录用户信息 */
  updateUserInfo = (userInfo: (typeof STATE)['userInfo']) => {
    this.setState({
      userInfo
    })
    this.save('userInfo')
  }

  /** 打印游客登录 sercet */
  logTourist = FROZEN_FN

  /** 设置主站 502 提示 */
  setWebsiteError = () => {
    this.setState({
      websiteError: true
    })
  }

  /**
   * 检测 cookie 有没有过期
   *  - 访问任意个人中心的页面就可以判断, 顺便记录 formhash 用于登出
   *  - setCookie 是 html 中后续在请求头中获取的更新 cookie 的标志
   */
  doCheckCookie = async () => {
    const cookie = this.userCookie.cookie
    const token = this.accessToken.access_token
    const data = await RakuenStore.fetchNotify()
    if (cookie !== this.userCookie.cookie || token !== this.accessToken.access_token) return
    const { setCookie = '', html } = data
    if (html.includes('抱歉，当前操作需要您') && !DEV) this.setState({ outdate: true })

    const matchLogout = html.match(/logout\/([A-Za-z0-9]+)/)
    if (matchLogout) {
      const formhash = matchLogout[1]
      if (DEV) this.log('doCheckCookie', { formhash })

      this.setState({
        formhash
      })
      this.save('formhash')
    }

    if (setCookie) {
      this.setState({
        setCookie
      })
      this.save('setCookie')
    }

    const responseHtml = String(data?.html || '')
    if (
      responseHtml.includes('Can not connect to MySQL server') ||
      /<title>bgm\.tv \| 5\d{2}:.*<\/title>/.test(responseHtml)
    ) {
      this.setWebsiteError()
    }

    return data
  }

  /** 删除收藏 */
  doEraseCollection = async (
    config: {
      subjectId: SubjectId
      formhash: string
    },
    success?: (responseText?: string, request?: XMLHttpRequest) => unknown,
    fail?: () => void
  ) => {
    const { subjectId, formhash } = config || {}

    return xhr(
      {
        url: HTML_ACTION_ERASE_COLLECTION(subjectId, formhash)
      },
      success,
      fail
    )
  }

  /** 发短信 */
  doPM = async (
    data: PMParams,
    success?: (responseText?: string, request?: XMLHttpRequest) => unknown,
    fail?: () => void
  ) => {
    return xhr(
      {
        url: HTML_PM_CREATE(),
        data
      },
      success,
      fail
    )
  }

  /** 更新个人设置 */
  doUpdateUserSetting = async (
    data: {
      formhash: string
      nickname: string
      sign_input: string
      newbio: string
      timeoffsetnew: string
      show_nsfw_subject: boolean | number
    },
    success?: (responseText?: string, request?: XMLHttpRequest) => unknown,
    fail?: () => void
  ) => {
    return xhr(
      {
        url: HTML_USER_SETTING(),
        data: {
          ...data,
          submit: '保存修改'
        }
      },
      success,
      fail
    )
  }

  private oauthTask: Promise<boolean> | null = null
  private oauthCooldown = createCooldown('user.reOauth', { ttl: M1 })

  reOauth = () => {
    if (this.oauthTask) return this.oauthTask
    this.oauthTask = this.refreshAuthorization().finally(() => {
      this.oauthTask = null
    })
    return this.oauthTask
  }

  private refreshAuthorization = async () => {
    const current = this.currentSession()
    const userId = this.myUserId
    const cookie = this.userCookie.cookie
    if (!cookie || (await this.oauthCooldown.cooling(userId)) || !current()) return false
    const hide = loading('正在重新授权...')
    try {
      const { data } = await axiosWithProxy<ProxyAxiosResponse<string>>(
        axios,
        {
          method: 'get',
          url: `${HOST}/oauth/authorize?client_id=${APP_ID}&response_type=code&redirect_uri=${URL_OAUTH_REDIRECT}`,
          headers: {
            'User-Agent': this.userCookie.userAgent,
            Cookie: this.userCookie.cookie
          }
        },
        true
      )
      if (!current() || cookie !== this.userCookie.cookie) return false
      const formhash = getFormhash(data)
      if (!formhash) throw new TypeError('401')
      const code = await this.authorize(formhash)
      if (!current() || cookie !== this.userCookie.cookie) return false
      if (!code) throw new TypeError('401')
      const token = await this.getAccessToken(code)
      if (!current() || cookie !== this.userCookie.cookie) return false
      if (String(token.user_id) !== String(userId)) throw new TypeError('401')
      this.updateAccessToken(token)
      await this.oauthCooldown.mark(userId)
      return true
    } catch (error) {
      if (!current()) return false

      // 响应状态码失败 (如 cookie 失效后 bgm 返回 4xx), 提示重新登录, 保留现有登录信息不清除
      const status = Number((error as TypeError)?.message)
      if (Number.isFinite(status) && status >= 400) {
        info('重新授权失败，请尝试重新登录，也可能是官方接口出错')
        return false
      }

      info('重新授权失败，请检查网络后重试，也可能是官方接口出错')
      return false
    } finally {
      hide?.()
    }
  }

  /** 授权获取 code */
  authorize = async (formhash: string) => {
    const { redirectUrl } = await axiosWithProxyRedirect(
      axios,
      {
        method: 'post',
        maxRedirects: 0,
        validateStatus: null,
        url: `${HOST}/oauth/authorize?client_id=${APP_ID}&response_type=code&redirect_uri=${URL_OAUTH_REDIRECT}`,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': this.userCookie.userAgent,
          Cookie: this.userCookie.cookie
        },
        data: urlStringify({
          formhash,
          redirect_uri: '',
          client_id: APP_ID,
          submit: '授权'
        })
      },
      true
    )

    return parseOAuthCode(redirectUrl)
  }

  /** code 获取 access_token */
  getAccessToken = async (code: string) => {
    const { status, data } = await axiosWithProxy<ProxyAxiosResponse<AccessToken>>(
      axios,
      {
        method: 'post',
        maxRedirects: 0,
        validateStatus: null,
        url: `${HOST}/oauth/access_token`,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': this.userCookie.userAgent
        },
        data: urlStringify({
          grant_type: 'authorization_code',
          client_id: APP_ID,
          client_secret: APP_SECRET,
          code,
          redirect_uri: URL_OAUTH_REDIRECT,
          state: getTimestamp()
        })
      },
      true
    )

    if (
      status !== 200 ||
      typeof data?.access_token !== 'string' ||
      !data.access_token.trim() ||
      !data.token_type ||
      !data.user_id
    ) {
      throw new TypeError(String(status))
    }
    return data
  }

  /** 检查登录状态 */
  checkLogin = () => {
    if (this.isWebLogin) {
      // 检查登录状态是否过期
      if (!APP_PARAMS.lastBoot || getTimestamp() - APP_PARAMS.lastBoot > M1) {
        setTimeout(() => {
          try {
            this.doCheckCookie()
          } catch {}
        }, 8000)
      }

      // 刷新用户信息
      const { _loaded } = this.userInfo
      if (!_loaded || getTimestamp() - _loaded > H6) {
        this.fetchUserInfo()
        this.fetchUsersInfo()
      }

      // 刷新至少一次用户设置
      if (this.userSetting._v !== 2) {
        this.fetchUserSetting()
      }
    }
  }
}
