/*
 * @Author: czy0729
 * @Date: 2023-04-26 14:40:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 */
import { toJS } from 'mobx'
import {
  alert,
  arrayBufferToBase64,
  decimal,
  feedback,
  getTimestamp,
  info,
  lastDate,
  loading
} from '@utils'
import { xhrCustom } from '@utils/fetch'
import { md5 } from '@utils/thirdParty/crypto'
import {
  API_CHARA_TEMPLE_COVER,
  API_TINYGRAIL_ASK,
  API_TINYGRAIL_AUCTION,
  API_TINYGRAIL_AUCTION_CANCEL,
  API_TINYGRAIL_BID,
  API_TINYGRAIL_BONUS,
  API_TINYGRAIL_BONUS_DAILY,
  API_TINYGRAIL_BONUS_HOLIDAY,
  API_TINYGRAIL_CANCEL_ASK,
  API_TINYGRAIL_CANCEL_BID,
  API_TINYGRAIL_CHARA_STAR,
  API_TINYGRAIL_DUEL_ACTION,
  API_TINYGRAIL_DUEL_CLAIM,
  API_TINYGRAIL_DUEL_HISTORY,
  API_TINYGRAIL_DUEL_LOBBY,
  API_TINYGRAIL_DUEL_PREVIEW,
  API_TINYGRAIL_DUEL_RANKING,
  API_TINYGRAIL_DUEL_START,
  API_TINYGRAIL_INIT,
  API_TINYGRAIL_JOIN,
  API_TINYGRAIL_LINK,
  API_TINYGRAIL_MAGIC,
  API_TINYGRAIL_OSS_SIGNATURE,
  API_TINYGRAIL_REFINE_V2,
  API_TINYGRAIL_SACRIFICE,
  API_TINYGRAIL_SEARCH,
  API_TINYGRAIL_SEARCH_CHARACTER,
  API_TINYGRAIL_SEND_RED_PACKET,
  LIST_EMPTY,
  SDK
} from '@constants'
import systemStore from '../system'
import Fetch from './fetch'
import { isRefinePanel, parseRefineJSON } from './utils'
import { TEXT_TINYGRAIL_WARNING } from './ds'

import type {
  DuelLobby,
  DuelOnlineRecord,
  DuelRankingResult,
  DuelResponse,
  DuelState,
  DuelTurnRaw,
  Id,
  MonoId,
  RefineHistoryRow,
  RefinePanel,
  RefinePayload,
  RefineRequest,
  TinygrailCharacterSearchItem,
  TinygrailMagicType,
  TinygrailMagicValue,
  TinygrailOssSignature,
  TinygrailResponse,
  TinygrailSearchItem,
  UserId
} from '@types'
import type { RefineRequestError, RefineResponse } from './types'

const DUEL_READ_TIMEOUT = 15000
const DUEL_WRITE_TIMEOUT = 40000

export default class Action extends Fetch {
  fetchRefineV2 = (monoId: Id, before: RefineHistoryRow['Id'] = 0) =>
    this.requestRefineV2(API_TINYGRAIL_REFINE_V2(monoId, before))

  doRefineV2 = (monoId: Id, body: RefineRequest) =>
    this.requestRefineV2(API_TINYGRAIL_REFINE_V2(monoId), body)

  private refineError = (message: string, needsRefresh: boolean) => {
    const error = new Error(message) as RefineRequestError
    error.needsRefresh = needsRefresh
    return error
  }

  private parseRefinePayload = (response?: RefineResponse): RefinePayload | undefined => {
    const raw =
      typeof response?.data === 'string'
        ? response.data
        : typeof response?.request?._response === 'string'
        ? response.request._response
        : typeof response?.request?.responseText === 'string'
        ? response.request.responseText
        : ''
    if (raw) {
      try {
        const payload = parseRefineJSON(raw)
        if (payload && typeof payload === 'object') return payload as RefinePayload
      } catch {}
      return undefined
    }
    return response?.data && typeof response.data === 'object' ? response.data : undefined
  }

  private requestRefineV2 = async (url: string, body?: RefineRequest): Promise<RefinePanel> => {
    const response = (await this.request(
      url,
      !!body,
      body,
      false,
      body ? { 'Content-Type': 'application/json' } : { 'Cache-Control': 'no-cache, no-store' },
      body ? 20000 : undefined,
      'text'
    )) as RefineResponse | undefined
    const payload = this.parseRefinePayload(response)
    if (!payload) {
      throw this.refineError(body ? '未能确认结算结果' : '无法读取精炼记录', true)
    }
    if (payload.State !== 0) {
      throw this.refineError(payload.Message || (body ? '精炼失败' : '无法读取精炼记录'), false)
    }
    if (!isRefinePanel(payload.Value)) {
      throw this.refineError('精炼面板数据不完整', true)
    }
    return payload.Value
  }

  updateCookie = (cookie: string) => {
    this._fantasyLoaded = false
    this._fantasyRequest = null
    this._fantasySeq += 1
    this.clearState('fantasy', LIST_EMPTY)
    this.setState({
      cookie
    })
    this.save('cookie')
  }

  checkAuth = () => {
    if (!systemStore.advance) {
      alert(TEXT_TINYGRAIL_WARNING)
      return false
    }

    return true
  }

  /** @deprecated */
  updateWebViewShow = (show: boolean) => {
    if (SDK >= 36) {
      this.setState({
        _webview: true
      })
      return
    }

    this.setState({
      _webview: show
    })
  }

  /** 更新献祭少于 500 未成塔的数据 */
  updateMyTemples = (id: Id, sacrifices = 0) => {
    if (!this.hash || sacrifices > 500) {
      return
    }

    const key = 'temple'
    const temple = toJS(this[key]())
    const index = temple.list.findIndex(item => item.id == id)
    if (index === -1) {
      return
    }

    // 少于 0 删除项
    if (sacrifices === 0) {
      const { name } = temple.list[index]
      info(`${name} 已耗尽`)

      temple.list.splice(index, 1)
    } else {
      temple.list[index].sacrifices = sacrifices
    }

    temple._loaded = getTimestamp()
    this.setState({
      [key]: {
        [this.hash]: temple
      }
    })
    this.save(key)
  }

  /** 更新我的持仓角色 */
  updateMyCharaAssets = (id: Id, state: number, sacrifices: number) => {
    // 只有这里能检测到未献祭满 500 角色的圣殿资产变化, 需要联动圣殿资产里面的对应项
    this.updateMyTemples(id, sacrifices)

    const key = 'myCharaAssets'
    const { chara = {} } = this[key] as any
    const { list = [] } = chara
    const index = list.findIndex((item: { monoId: number }) => item.monoId === Number(id))
    if (index !== -1) {
      const newList = toJS(list)

      // 没有活股需要删除项
      if (state <= 0) {
        newList.splice(index, 1)
      } else {
        newList[index].state = state
        newList[index].sacrifices = sacrifices
      }

      this.setState({
        [key]: {
          ...this[key],
          chara: {
            ...this[key].chara,
            list: newList
          }
        }
      })
      this.save(key)
      return true
    }

    return false
  }

  /** 批量根据角色 ID 更新我的持仓角色 */
  batchUpdateMyCharaAssetsByIds = async (ids: Id[]) => {
    for (const id of ids) {
      const { amount, sacrifices } = (await this.fetchUserLogs(id)) as any
      this.updateMyCharaAssets(id, amount, sacrifices)
    }
  }

  /** 批量根据角色 ID 更新我的圣殿资产 */
  batchUpdateTemplesByIds = async (ids: Id[]) => {
    if (!this.hash) return

    const key = 'temple'
    const temple = toJS(this[key]())
    let flag: boolean

    for (const id of ids) {
      const { list } = await this.fetchCharaTemple(id)
      const find = list.find(item => item.name == this.hash)
      if (find?.id) {
        const index = temple.list.findIndex(item => item.id == find.id)
        if (index !== -1) {
          flag = true

          // 若 sacrifices 为 0 需要删除项
          // @notice 其实这里不可能找到 sacrifices 为 0 的圣殿, 只能通过 updateMyCharaAssets 信息找到
          if (find.sacrifices === 0) {
            const { name } = temple.list[index]
            info(`${name} 已耗尽`)

            temple.list.splice(index, 1)
          } else {
            temple.list[index].cover = find.cover
            temple.list[index].assets = find.assets
            temple.list[index].sacrifices = find.sacrifices
          }
        }
      }
    }

    if (flag) {
      this.setState({
        [key]: {
          [this.hash]: temple
        }
      })
      this.save(key)
    }
  }

  /** 切换是否显示角色股价预览 */
  toggleStockPreview = () => {
    return

    const { _stockPreview } = this.state
    this.setState({
      _stockPreview: !_stockPreview
    })
  }

  /** 切换收藏 */
  toggleCollect = (monoId: MonoId) => {
    const { collected } = this.state

    const _collected = {
      ...collected
    }

    if (_collected[monoId]) {
      _collected[monoId] = 0
    } else {
      _collected[monoId] = getTimestamp()
    }
    this.setState({
      collected: _collected
    })

    this.save('collected')
  }

  /** 获取并提示用户简略资产信息 */
  alertUserAssets = async (userId: UserId, name?: string, last?: string) => {
    if (!userId) return false

    try {
      const data = await this.fetchUserAssets(userId)
      if (!data?.balance) {
        feedback(true)
        info('没有游玩')
        return false
      }

      feedback()
      alert(
        [
          `${name ? `${name}：` : ''}@${userId}`,
          data.lastIndex ? `排名：#${data.lastIndex}` : '',
          `现金：${decimal(data.balance)}`,
          `固定资产：${decimal(data.assets)}`,
          last ? `最后操作：${lastDate(getTimestamp(last.replace('T', ' ')))}` : ''
        ]
          .filter(Boolean)
          .join('\n'),
        '资产信息'
      )
    } catch {}
  }

  /** 设置为谁设置塔图数据 */
  setLastPic = (monoId: MonoId, name: string) => {
    this.setState({
      pic: {
        monoId,
        name
      }
    })
  }

  // -------------------- action --------------------
  /** 买入 */
  doBid = async ({ monoId, price, amount, isIce }): Promise<boolean> => {
    const result = await this.request(API_TINYGRAIL_BID(monoId, price, amount, isIce), true)
    if (result?.data?.State === 0) {
      return true
    }
    return false
  }

  /** 卖出 */
  doAsk = async ({ monoId, price, amount, isIce }): Promise<boolean> => {
    const result = await this.request(API_TINYGRAIL_ASK(monoId, price, amount, isIce), true)
    if (result?.data?.State === 0) return true
    return false
  }

  /** 取消买入 */
  doCancelBid = async ({ id }): Promise<boolean> => {
    const result = await this.request(API_TINYGRAIL_CANCEL_BID(id), true)
    if (result?.data?.State === 0) {
      return true
    }
    return false
  }

  /** 取消卖出 */
  doCancelAsk = async ({ id }): Promise<boolean> => {
    const result = await this.request(API_TINYGRAIL_CANCEL_ASK(id), true)
    if (result?.data?.State === 0) {
      return true
    }
    return false
  }

  /** 参与 ICO */
  doJoin = async ({ id, amount }): Promise<boolean> => {
    const result = await this.request(API_TINYGRAIL_JOIN(id, amount), true)
    if (result?.data?.State === 0) {
      return true
    }
    return false
  }

  /** 资产重组 */
  doSacrifice = async ({
    monoId,
    amount,
    isSale
  }): Promise<TinygrailResponse<unknown> | undefined> => {
    const result = await this.request(API_TINYGRAIL_SACRIFICE(monoId, amount, isSale), true)
    return result?.data
  }

  /** 拍卖 */
  doAuction = async ({
    monoId,
    price,
    amount
  }): Promise<TinygrailResponse<unknown> | undefined> => {
    const result = await this.request(API_TINYGRAIL_AUCTION(monoId, price, amount), true)
    return result?.data
  }

  /** 取消拍卖 */
  doAuctionCancel = async ({ id }): Promise<TinygrailResponse<unknown> | undefined> => {
    const result = await this.request(API_TINYGRAIL_AUCTION_CANCEL(id), true)
    return result?.data
  }

  /** 圣殿对战大厅 */
  fetchDuelLobby = async (): Promise<DuelResponse<DuelLobby> | undefined> => {
    const res = await this.request<DuelLobby>(
      API_TINYGRAIL_DUEL_LOBBY(),
      false,
      undefined,
      false,
      {},
      DUEL_READ_TIMEOUT
    )
    return res?.data
  }

  /** 圣殿对战开始 */
  doDuelStart = async ({
    hero,
    auto,
    units,
    revision,
    requestId,
    owner
  }: {
    hero: number
    auto: boolean
    units: number
    revision: number
    requestId: string
    owner: number
  }): Promise<DuelResponse<{ state: DuelState }> | undefined> => {
    const res = await this.request<{ state: DuelState }>(
      API_TINYGRAIL_DUEL_START(),
      true,
      { hero, auto, units, revision, requestId, owner },
      false,
      {},
      DUEL_WRITE_TIMEOUT
    )
    return res?.data
  }

  /** 圣殿对战出牌 */
  doDuelAction = async ({
    auto,
    boost,
    change,
    revision,
    requestId,
    owner
  }: {
    auto: boolean
    boost: boolean
    change: boolean
    revision: number
    requestId: string
    owner: number
  }): Promise<DuelResponse<{ state: DuelState; turn?: DuelTurnRaw }> | undefined> => {
    const res = await this.request<{ state: DuelState; turn?: DuelTurnRaw }>(
      API_TINYGRAIL_DUEL_ACTION(),
      true,
      { auto, boost, change, revision, requestId, owner },
      false,
      {},
      DUEL_WRITE_TIMEOUT
    )
    return res?.data
  }

  /** 圣殿对战领奖预览 */
  doDuelPreview = async ({
    keep,
    revision,
    requestId,
    owner
  }: {
    keep: number[]
    revision: number
    requestId: string
    owner: number
  }): Promise<
    | DuelResponse<{
        hash?: string
        quote?: { rows?: { card?: { Id?: number } }[] }
      }>
    | undefined
  > => {
    const res = await this.request<{
      hash?: string
      quote?: { rows?: { card?: { Id?: number } }[] }
    }>(
      API_TINYGRAIL_DUEL_PREVIEW(),
      true,
      { keep, revision, requestId, owner },
      false,
      {},
      DUEL_WRITE_TIMEOUT
    )
    return res?.data
  }

  /** 圣殿对战领奖 */
  doDuelClaim = async ({
    keep,
    quote,
    revision,
    requestId,
    owner
  }: {
    keep: number[]
    quote: string
    revision: number
    requestId: string
    owner: number
  }): Promise<DuelResponse<{ state: DuelState }> | undefined> => {
    const res = await this.request<{ state: DuelState }>(
      API_TINYGRAIL_DUEL_CLAIM(),
      true,
      { keep, quote, revision, requestId, owner },
      false,
      {},
      DUEL_WRITE_TIMEOUT
    )
    return res?.data
  }

  /** 圣殿对战全服胜率榜 */
  fetchDuelRanking = async ({
    days = 7,
    players = false,
    page = 0,
    mode = ''
  }: {
    days?: number
    players?: boolean
    page?: number
    mode?: string
  } = {}): Promise<DuelResponse<DuelRankingResult> | undefined> => {
    const res = await this.request<DuelRankingResult>(
      API_TINYGRAIL_DUEL_RANKING(days, players, page, mode),
      false,
      undefined,
      false,
      {},
      DUEL_READ_TIMEOUT
    )
    return res?.data
  }

  /** 圣殿对战账号对局记录 */
  fetchDuelHistory = async (): Promise<
    DuelResponse<DuelOnlineRecord[] | { matches?: DuelOnlineRecord[] }> | undefined
  > => {
    const res = await this.request<DuelOnlineRecord[] | { matches?: DuelOnlineRecord[] }>(
      API_TINYGRAIL_DUEL_HISTORY(),
      false,
      undefined,
      false,
      {},
      DUEL_READ_TIMEOUT
    )
    return res?.data
  }

  /** 每周分红 */
  doBonus = async (): Promise<TinygrailResponse<string> | undefined> => {
    const result = await this.request<string>(API_TINYGRAIL_BONUS(), true)
    return result?.data
  }

  /** 每日签到 */
  doBonusDaily = async (): Promise<TinygrailResponse<string> | undefined> => {
    const result = await this.request<string>(API_TINYGRAIL_BONUS_DAILY(), true)
    return result?.data
  }

  /** 节日福利 */
  doBonusHoliday = async (): Promise<TinygrailResponse<string> | undefined> => {
    const result = await this.request<string>(API_TINYGRAIL_BONUS_HOLIDAY(), true)
    return result?.data
  }

  /** 发红包 */
  doSendRedPacket = async (
    userId: UserId,
    amount: number = 10000,
    message: string = ''
  ): Promise<TinygrailResponse<string> | undefined> => {
    const result = await this.request<string>(
      API_TINYGRAIL_SEND_RED_PACKET(userId, amount, message),
      true
    )
    return result?.data
  }

  /** 使用道具 */
  doMagic = async ({
    monoId,
    type,
    toMonoId,
    amount,
    isTemple,
    isDownSacrifices
  }: {
    monoId?: Id
    type?: TinygrailMagicType
    toMonoId?: Id
    amount?: number
    isTemple?: boolean
    isDownSacrifices?: boolean
  }): Promise<TinygrailResponse<TinygrailMagicValue> | undefined> => {
    const result = await this.request<TinygrailMagicValue>(
      API_TINYGRAIL_MAGIC(monoId, type, toMonoId, amount, isTemple, isDownSacrifices),
      true
    )
    return result?.data
  }

  /** 查询 */
  doSearch = ({
    keyword
  }): Promise<{ data: TinygrailResponse<TinygrailSearchItem[]> } | undefined> =>
    this.request(API_TINYGRAIL_SEARCH(keyword), true)

  /** 搜索角色 */
  doSearchCharacter = ({
    keyword
  }): Promise<{ data: TinygrailResponse<TinygrailCharacterSearchItem[]> } | undefined> =>
    this.request(API_TINYGRAIL_SEARCH_CHARACTER(keyword))

  /** Link */
  doLink = async ({ monoId, toMonoId }): Promise<TinygrailResponse<unknown> | undefined> => {
    const result = await this.request(API_TINYGRAIL_LINK(monoId, toMonoId), true)
    return result?.data
  }

  /** 启动 ICO */
  doICO = async ({ monoId }): Promise<TinygrailResponse<unknown> | undefined> => {
    const result = await this.request(API_TINYGRAIL_INIT(monoId), true)
    return result?.data
  }

  /** 灌注星之力 */
  doStarForces = async ({
    monoId,
    amount
  }): Promise<TinygrailResponse<unknown> | undefined> => {
    const result = await this.request(API_TINYGRAIL_CHARA_STAR(monoId, amount), true)
    return result?.data
  }

  /** 改变圣殿塔图 */
  doChangeCover = async (imageUrl: string, monoId: Id) => {
    let hide: () => void
    try {
      hide = loading()

      const imageResponse = await fetch(imageUrl)
      const blob = await imageResponse.blob()
      const arrayBuffer = await new Response(blob).arrayBuffer()
      const imageBase64 = `data:image/jpg;base64,${arrayBufferToBase64(arrayBuffer)}`
      const hash = md5(imageBase64)

      const signatureResponse = await this.request<TinygrailOssSignature>(
        API_TINYGRAIL_OSS_SIGNATURE(hash),
        true
      )
      if (!signatureResponse?.data || signatureResponse.data.State !== 0) {
        if (hide) hide()
        info('获取 OSS 签名失败')
        return false
      }
      const { Value } = signatureResponse.data

      const ossUrl = `https://tinygrail.oss-cn-hangzhou.aliyuncs.com/cover/${hash}.jpg`
      const uploadResponse = await fetch(ossUrl, {
        method: 'PUT',
        headers: {
          Authorization: `OSS ${Value.Key}:${Value.Sign}`,
          'Content-Type': 'image/jpeg',
          'x-oss-date': Value.Date
        },
        body: blob
      })

      if (!uploadResponse.ok) {
        if (hide) hide()
        info('上传到 OSS 失败')
        return false
      }

      const { _response } = await xhrCustom({
        method: 'POST',
        url: API_CHARA_TEMPLE_COVER(monoId),
        headers: {
          'Content-Type': 'application/json',
          Cookie: this.cookie
        },
        data: ossUrl
      })
      const result = JSON.parse(_response)
      if (result.State !== 0) {
        if (hide) hide()
        info(result.Message || '')
        return false
      }

      if (hide) hide()
      info('更换封面成功')
      feedback()
      return this.batchUpdateTemplesByIds([monoId])
    } catch (error) {
      if (hide) hide()
      info('更换封面失败')
      return false
    }
  }
}
