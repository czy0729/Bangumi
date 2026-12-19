/*
 * @Author: czy0729
 * @Date: 2024-12-29 11:16:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 23:49:59
 */
import { systemStore, tinygrailStore } from '@stores'
import {
  alert,
  confirm,
  date,
  feedback,
  formatNumber,
  getFormhash,
  getTimestamp,
  info,
  toFixed,
  urlStringify
} from '@utils'
import { queue, t } from '@utils/fetch'
import { collect, update } from '@utils/kv'
import {
  addWorkerLog,
  axiosWithProxy,
  createSupporterSwitch,
  getProxyStrategy,
  getRedirectFromBody,
  getRedirectFromHeaders,
  hasNativeNoRedirect,
  nativeNoRedirectRequest,
  parseOAuthCode,
  parseSetCookieItems
} from '@utils/proxy'
import { axios } from '@utils/thirdParty'
import {
  ANDROID,
  API_TINYGRAIL_LOGOUT,
  HOST,
  IOS,
  M,
  TINYGRAIL_APP_ID,
  TINYGRAIL_URL_OAUTH_REDIRECT
} from '@constants'
import i18n from '@constants/i18n'
import Fetch from './fetch'
import { MAX_ERROR_COUNT, TINYGRAIL_SESSION_COOKIE } from './ds'

import type { ProxyAxiosResponse, SetCookieItem } from '@utils/proxy'

const TINYGRAIL_OAUTH_URL = `${HOST}/oauth/authorize?client_id=${TINYGRAIL_APP_ID}&response_type=code&redirect_uri=${TINYGRAIL_URL_OAUTH_REDIRECT}`

export default class Action extends Fetch {
  /** 小圣杯授权表单码 */
  private _formhash = ''

  /** 已授权时从授权页 302 直接拿到的回调地址 */
  private _oauthRedirect = ''

  /** 小圣杯服务器异常次数 */
  private _errorCount = 0

  /** 小圣杯授权失败次数 */
  private _doAuthFailCount = 0

  /** 本次授权是否已记录会话 cookie 缺失 */
  private _callbackCookieLogged = false

  /** 加载账号资产与用户标识 */
  loadAccount = async () => {
    await queue<unknown>([tinygrailStore.fetchAssets, tinygrailStore.fetchHash])
    if (this.hash) await this.fetchCharaAssets()
  }

  /** 刷新资产数据 */
  refresh = async () => {
    const results = await Promise.all([tinygrailStore.fetchAssets(), this.fetchCharaAssets()])
    this.calculateChange()

    setTimeout(() => {
      this.fetchCount()
    }, 400)

    return results
  }

  /** 小圣杯授权 */
  doAuth = async () => {
    let res: any
    if (!this._doAuthFailCount) {
      this._errorCount = 0
      this._callbackCookieLogged = false
    }
    this.setState({
      loading: true
    })

    const supporter = IOS && !hasNativeNoRedirect() ? createSupporterSwitch() : null
    try {
      if (supporter?.apply()) {
        try {
          await this.oauth()
          res = await this.authorize()
        } finally {
          supporter.restore()
        }
      } else {
        await this.oauth()
        res = await this.authorize()
      }

      if (!res) {
        throw new Error('Authorize returned empty or failed')
      }

      t('小圣杯.授权成功')

      this._doAuthFailCount = 0

      info('已更新授权')
      this.setState({
        loading: false,
        _loaded: getTimestamp()
      })
      this.save()
    } catch (error) {
      t('小圣杯.授权失败')

      if (this._doAuthFailCount < 5) {
        this._doAuthFailCount += 1
        info(`重试授权 [${this._doAuthFailCount}]`)
        return this.doAuth()
      }

      this._doAuthFailCount = 0
      info(`授权失败请重试，或检查${i18n.login()}状态`)
      this.setState({
        loading: false
      })
    }

    if (res) await this.loadAccount()
    return res
  }

  /** 预测股息 */
  doTest = async () => {
    if (!tinygrailStore.cookie) {
      info('请先授权')
      return
    }

    t('小圣杯.预测股息')

    try {
      await tinygrailStore.fetchTest()

      const { Total, Temples, Share, Tax, Daily } = tinygrailStore.test
      const AfterTax = Share - Tax
      let _Total: string
      let _Share: string
      let _Tax: string
      let _AfterTax: string
      if (this.short) {
        _Total = Total > M ? `${toFixed(Total / M, 1)}万` : formatNumber(Total, 2)
        _Share = Share > M ? `${toFixed(Share / M, 1)}万` : formatNumber(Share, 2)
        _Tax = Tax > M ? `${toFixed(Tax / M, 1)}万` : formatNumber(Tax, 2)
        _AfterTax = AfterTax > M ? `${toFixed(AfterTax / M, 1)}万` : formatNumber(AfterTax, 2)
      } else {
        _Total = formatNumber(Total, 0)
        _Share = formatNumber(Share, 2)
        _Tax = formatNumber(Tax, 2)
        _AfterTax = formatNumber(AfterTax, 2)
      }

      let message = `本期计息共${_Total}股，圣殿${Temples}座，预期股息${_Share}`
      if (Tax)
        message += `，个人所得税${_Tax}，税后${_AfterTax}（${((AfterTax / Share) * 100).toFixed(
          1
        )}%）`
      if (Daily) message += `，签到奖励${Daily}`

      alert(message, '股息预测')
    } catch (error) {
      info('获取股息预测失败')
    }
  }

  /** 刮刮乐 */
  doLottery = async (
    /** 是否幻想乡 */
    isBonus2: boolean = false
  ) => {
    if (!tinygrailStore.cookie) {
      info('请先授权')
      return
    }

    try {
      this.setState({
        loadingBonus: true
      })

      const { State, Value, Message } = await tinygrailStore.doLottery(isBonus2)
      this.setState({
        loadingBonus: false
      })
      feedback()

      if (State === 0) {
        if (isBonus2) {
          t('小圣杯.幻想乡刮刮乐', {
            nextPrice: this.nextPrice
          })
        } else {
          t('小圣杯.刮刮乐')
        }

        this.setState({
          bonus: Value,
          isBonus2
        })
        this.onShowModal()
        await this.checkCount()
        this.pushLotteryLog()
      } else {
        info(Message)
      }
    } catch (error) {
      this.setState({
        loadingBonus: false
      })
      info('操作失败，或授权状态已过期')
    }
  }

  /** 每周分红 */
  doGetBonusWeek = async () => {
    if (!tinygrailStore.cookie) {
      info('请先授权')
      return
    }

    t('小圣杯.每周分红')

    try {
      this.setState({
        loadingBonus: true
      })
      const { State, Value, Message } = await tinygrailStore.doBonus()
      this.setState({
        loadingBonus: false
      })
      feedback()

      if (State === 0) {
        info(Value)
        await tinygrailStore.fetchAssets()
        this.calculateChange()
      } else {
        info(Message)
      }
    } catch (error) {
      this.setState({
        loadingBonus: false
      })
      info('操作失败，或授权状态已过期')
    }
  }

  /** 每日签到 */
  doGetBonusDaily = async () => {
    if (!tinygrailStore.cookie) {
      info('请先授权')
      return
    }

    t('小圣杯.每日签到')

    try {
      this.setState({
        loadingBonus: true
      })
      const { State, Value, Message } = await tinygrailStore.doBonusDaily()
      this.setState({
        loadingBonus: false
      })
      feedback()

      if (State === 0) {
        info(Value)
        await tinygrailStore.fetchAssets()
        this.calculateChange()
      } else {
        info(Message)
      }
    } catch (error) {
      this.setState({
        loadingBonus: false
      })
      info('操作失败，或授权状态已过期')
    }
  }

  /** 节日福利 */
  doGetBonusHoliday = async () => {
    if (!tinygrailStore.cookie) {
      info('请先授权')
      return
    }

    t('小圣杯.节日福利')

    try {
      this.setState({
        loadingBonus: true
      })
      const { State, Value, Message } = await tinygrailStore.doBonusHoliday()
      this.setState({
        loadingBonus: false
      })
      feedback()

      if (State === 0) {
        info(Value)
        await tinygrailStore.fetchAssets()
        this.calculateChange()
      } else {
        info(Message)
      }
    } catch (error) {
      this.setState({
        loadingBonus: false
      })
      info('操作失败，或授权状态已过期')
    }
  }

  /** 给作者发送 10000cc */
  doSend = () => {
    confirm(
      '是否给作者发送10000cc?',
      async () => {
        const { State, Value, Message } = await tinygrailStore.doSend()
        feedback()

        if (State === 0) {
          info(Value)
          await tinygrailStore.fetchAssets()
          this.calculateChange()
        } else {
          info(Message)
        }
      },
      '小圣杯助手'
    )
  }

  /** 登出 */
  logout = async () => {
    return axios({
      method: 'post',
      url: API_TINYGRAIL_LOGOUT()
    })
  }

  /** 获取当前平台的不跟随跳转方式 */
  private getNoRedirectMode = () => {
    const strategy = getProxyStrategy()

    // 节点式 (自建 Worker / 支持者节点): 节点拦截 302 并返回 location
    if (strategy.enabled && strategy.rewriteHeaders && strategy.host) return 'true'

    // 安卓 OkHttp 拦截器; iOS 原生模块只能直连, 配置普通反代时仍走 XHR 跟随
    if (ANDROID) return 'native'
    if (IOS && hasNativeNoRedirect() && !(strategy.enabled && strategy.host)) return 'native'

    return ''
  }

  /** bgm 授权请求头 */
  private getOauthHeaders = (extra?: Record<string, string>) => {
    const { cookie, userAgent } = this.userCookie
    return {
      Cookie: `chii_cookietime=2592000; ${cookie}`,
      'User-Agent': userAgent,
      ...extra
    }
  }

  /** 发送 bgm 授权请求 (仅 bgm 域名走代理) */
  private sendOauthRequest = async (config: {
    method: string
    url: string
    headers?: Record<string, string>
    data?: string
  }): Promise<ProxyAxiosResponse<string>> => {
    const mode = this.getNoRedirectMode()
    const headers = {
      ...config.headers,
      ...(mode ? { 'x-no-redirect': mode } : {})
    }

    if (IOS && mode === 'native') {
      return nativeNoRedirectRequest({ ...config, headers })
    }

    return axiosWithProxy<ProxyAxiosResponse<string>>(
      axios,
      {
        ...config,
        headers,
        responseType: 'text',
        validateStatus: () => true
      },
      true
    )
  }

  /** 获取授权表单码 (已授权时直接拿到带 code 的回调地址) */
  oauth = async () => {
    this._oauthRedirect = ''

    const response = await this.sendOauthRequest({
      method: 'get',
      url: TINYGRAIL_OAUTH_URL,
      headers: this.getOauthHeaders()
    })

    const redirect = getRedirectFromBody(response.data) || getRedirectFromHeaders(response.headers)
    if (parseOAuthCode(redirect)) {
      this._oauthRedirect = redirect
      return response
    }

    const html = response.data || ((response.request?._response as string | undefined) ?? '')
    this._formhash = getFormhash(html)
    return response
  }

  /** 授权 */
  authorize = async () => {
    const { userAgent } = this.userCookie
    let response: ProxyAxiosResponse<string> | undefined
    let redirectUrl = this._oauthRedirect

    if (!redirectUrl) {
      response = await this.sendOauthRequest({
        method: 'post',
        url: TINYGRAIL_OAUTH_URL,
        headers: this.getOauthHeaders({
          'Content-Type': 'application/x-www-form-urlencoded'
        }),
        data: urlStringify({
          formhash: this._formhash,
          redirect_uri: '',
          client_id: TINYGRAIL_APP_ID,
          submit: '授权'
        })
      })
      redirectUrl =
        getRedirectFromBody(response.data) ||
        getRedirectFromHeaders(response.headers) ||
        response?.request?.responseURL ||
        ''
    }

    // tinygrail 服务器那边获取 access_token 也会失败, 需要重试
    if (!redirectUrl?.includes('code=')) {
      this._errorCount += 1

      if (this._errorCount < MAX_ERROR_COUNT) {
        return this.authorize()
      }
      return false
    }

    let callbackResponse: ProxyAxiosResponse | undefined = response
    let sessionCookies = isCallbackVisited(response) ? getSessionCookies(response) : []
    if (!sessionCookies.length) {
      callbackResponse = await this.requestCallback(redirectUrl, userAgent)
      sessionCookies = getSessionCookies(callbackResponse)
    }

    if (!sessionCookies.length) {
      if (!this._callbackCookieLogged) {
        this._callbackCookieLogged = true
        addWorkerLog(
          'warn',
          `callback 未下发会话 cookie (status=${callbackResponse?.status}, headers=${Object.keys(
            callbackResponse?.headers || {}
          ).join(',')})`,
          'host'
        )
      }
      return false
    }

    this._oauthRedirect = ''
    tinygrailStore.updateCookie(
      sessionCookies.map(({ key, value }) => `${key}=${value}`).join('; ')
    )
    feedback()
    return true
  }

  /** 请求小圣杯 callback (tinygrail 直连, 原生端同步回收 Set-Cookie) */
  private requestCallback = async (url: string, userAgent: string): Promise<ProxyAxiosResponse> => {
    const headers: Record<string, string> = {
      'User-Agent': userAgent
    }

    if (IOS && hasNativeNoRedirect()) {
      return nativeNoRedirectRequest({ url, method: 'get', headers })
    }

    // 安卓 OkHttp 拦截 x-no-redirect: native, 将 Set-Cookie 汇总到 x-set-cookie
    if (ANDROID) headers['x-no-redirect'] = 'native'

    return axios({
      method: 'get',
      url,
      responseType: 'text',
      validateStatus: () => true,
      headers
    } as never)
  }

  /** 资产金额 UI 变动 */
  calculateChange = () => {
    const { currentBalance, currentTotal } = this.state
    const { balance } = this.assets

    this.setState({
      currentBalance: balance,
      currentTotal: this.total,
      lastBalance: currentBalance,
      lastTotal: currentTotal
    })
    this.save()
  }

  /** 开启 / 关闭缩略资金 */
  toogleShort = () => {
    systemStore.switchSetting('xsbShort')
    t('小圣杯.缩略资金', {
      short: this.short
    })
  }

  /** 显示刮奖弹窗 */
  onShowModal = () => {
    this.setState({
      visible: true
    })
  }

  /** 收起刮奖弹窗 */
  onCloseModal = () => {
    this.setState({
      visible: false
    })

    setTimeout(() => {
      this.setState({
        bonus: []
      })
    }, 400)
  }

  /** 检测今天刮刮乐刮了多少次 */
  checkCount = async () => {
    if (!tinygrailStore.cookie) return

    const { State, Value } = await tinygrailStore.doCheckDaily()
    if (State === 0) {
      this.setState({
        count: Value
      })
    }
  }

  /** 参加每日刮刮乐排行榜 */
  pushLotteryLog = async () => {
    if (!tinygrailStore.cookie) return false

    try {
      const { bonus } = this.state
      const { username, nickname, avatar } = this.userInfo

      const now = getTimestamp()
      const userId = `tinygrail_lottery_${date('ymd', now)}`
      const detailId = `${userId}_${username}_${date('His', now)}`
      await update(detailId, {
        price: this.currentPrice,
        total: bonus.reduce((total, item) => total + item.Amount * item.CurrentPrice, 0),
        list: bonus.map(item => [
          item.Id,
          item.Cover,
          item.Name,
          item.Level,
          item.CurrentPrice,
          item.Amount
        ]),
        user: {
          username,
          nickname,
          avatar: avatar?.large || ''
        }
      })
      await collect(userId, detailId, true)

      return true
    } catch {}

    return false
  }

  /** 显示 / 收起星之力侧窗 */
  onToggleLogs = () => {
    this.setState({
      show: !this.state.show
    })
  }
}

/** 从 callback 响应中取出小圣杯会话 cookie */
function getSessionCookies(response: ProxyAxiosResponse | undefined): SetCookieItem[] {
  return parseSetCookieItems(response?.headers).filter(
    ({ key }) => key === TINYGRAIL_SESSION_COOKIE
  )
}

/** 是否为小圣杯 callback 地址 (精确匹配 origin + pathname, 排除 authorize 的 redirect_uri 查询参数) */
function isTinygrailCallbackUrl(url?: string) {
  if (!url) return false

  const match = url.match(/^(https?:\/\/[^/?#]+)([^?#]*)/i)
  if (!match) return false

  return (
    `${match[1].toLowerCase()}${(match[2] || '/').toLowerCase()}` ===
    TINYGRAIL_URL_OAUTH_REDIRECT.toLowerCase()
  )
}

/** callback 是否已被 XHR 跟随访问过 (非拦截模式下 302 会自动跳到 callback) */
function isCallbackVisited(response: ProxyAxiosResponse | undefined) {
  if (isTinygrailCallbackUrl(response?.request?.responseURL)) return true

  const data = response?.data
  if (typeof data === 'string' && data.includes('State')) {
    try {
      return Object.prototype.hasOwnProperty.call(JSON.parse(data), 'State')
    } catch {}
  }

  return !!data && typeof data === 'object' && 'State' in data
}
