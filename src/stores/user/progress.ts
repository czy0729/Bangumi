/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 在看收藏与章节进度同步
 */
import { toJS } from 'mobx'
import { getTimestamp, sleep } from '@utils'
import fetch from '@utils/fetch'
import { fetchCollectionSingleV0, fetchCollectionV0, fetchUserProgressV0 } from '@utils/fetch.v0'
import { DEFAULT_TIMEOUT } from '@utils/request'
import { API_EP_STATUS, API_SUBJECT_UPDATE_WATCHED, API_USER_PROGRESS } from '@constants'
import Computed from './computed'

import type { EpId, EpStatus, ResponseUserProgress, SubjectId, UserId } from '@types'
import type { UserProgress } from './types'

const STATUS = ['想看', '看过', '抛弃'] as const

function isId(id: unknown) {
  return (typeof id === 'number' || typeof id === 'string') && /^[1-9]\d*$/.test(String(id))
}

function parseProgress(data: ResponseUserProgress, subjectId?: SubjectId) {
  if (!data || (!subjectId && !Array.isArray(data))) return
  const rows = Array.isArray(data) ? data : [data]
  if (subjectId && rows.length !== 1) return
  const merged: Record<string, UserProgress> = {}
  const loaded = getTimestamp()
  for (const row of rows) {
    const id = row?.subject_id
    if (!isId(id) || merged[id] || !Array.isArray(row.eps)) return
    if (subjectId && String(id) !== String(subjectId)) return
    const next: UserProgress = { _loaded: loaded }
    for (const ep of row.eps) {
      const label = ep?.status?.cn_name
      if (!isId(ep?.id) || next[ep.id] || !STATUS.some(value => value === label)) return
      next[ep.id] = label
    }
    merged[id] = next
  }
  return merged
}

/** v0 type 0 表示未标记，分页不完整时不能替换整部进度 */
async function readEpisodes(subjectId: SubjectId) {
  const result = await fetchUserProgressV0(subjectId)
  if (!Array.isArray(result?.data)) return
  const { data } = result
  const total = 'total' in result ? result.total : undefined
  if (total !== data.length || ('offset' in result && result.offset !== 0)) return
  const next: UserProgress = { _loaded: getTimestamp() }
  const seen = new Set<number>()
  for (const item of data) {
    const id = item?.episode?.id
    if (!isId(id) || seen.has(id) || !/^[0-3]$/.test(String(item.type))) return
    seen.add(id)
    if (Number(item.type)) next[id] = STATUS[Number(item.type) - 1]
  }
  return next
}

export default class Progress extends Computed {
  protected expiredToken = ''
  private collectionRevision = 0
  private collectionRequests = new Map<string, number>()
  private pendingAdds = new Map<string, number>()
  private progressRevision = 0
  private fullProgress = 0
  private progressRequests = new Map<string, number>()
  private runningFull = new Set<number>()
  private activeSingles = new Set<number>()

  private pruneProgressRequests = () => {
    for (const [key, revision] of this.progressRequests) {
      if (this.activeSingles.has(revision)) continue
      let blocked = false
      for (const full of this.runningFull) {
        if (full < revision) {
          blocked = true
          break
        }
      }
      if (!blocked) this.progressRequests.delete(key)
    }
  }

  get tokenExpired() {
    return !!this.expiredToken && this.expiredToken === this.accessToken.access_token
  }

  setOutdate = (outdate: boolean = true) => {
    this.expiredToken = outdate ? this.accessToken.access_token : ''
    this.setState({ outdate })
  }

  protected currentSession = () => {
    const token = this.accessToken.access_token
    const id = this.myUserId
    return () =>
      !!token &&
      token === this.accessToken.access_token &&
      id === this.myUserId &&
      (!this.accessToken.user_id || String(this.accessToken.user_id) === String(id))
  }

  /** 获取在看收藏 */
  fetchCollection = async (userId: UserId = this.myId) => {
    const current = this.currentSession()
    if (!current() || !userId) return null
    const revision = ++this.collectionRevision
    let unauthorized = false
    const collection = await fetchCollectionV0(userId, undefined, undefined, {
      auth: true,
      timeout: DEFAULT_TIMEOUT,
      onError: error => {
        const { response } = error as Error & {
          response?: { status?: number; data?: { error?: string } }
        }
        if (
          response?.status === 401 ||
          response?.data?.error === 'invalid_token' ||
          error.message === 'invalid_token'
        ) {
          unauthorized = true
        }
      }
    })
    await this.init('collection')
    if (!current() || revision !== this.collectionRevision) return null
    if (unauthorized) this.setOutdate()
    if (this.tokenExpired || !collection._ok) return null

    if (collection._failedTypes?.length) {
      const failed = new Set(collection._failedTypes.map(String))
      const ids = new Set(collection.list.map(item => String(item.subject_id)))
      for (const item of toJS(this.collection).list) {
        const type = item.subject?.type
        if (!ids.has(String(item.subject_id)) && (!type || failed.has(String(type)))) {
          collection.list.push(item)
        }
      }
      collection._loaded = this.collection._loaded || 0
    }
    this.collectionRequests.clear()
    this.setState({ collection })
    this.save('collection')
    return collection
  }

  removeCollection = (subjectId: SubjectId) => {
    const key = String(subjectId)
    this.collectionRevision++
    this.pendingAdds.delete(key)
    this.collectionRequests.delete(key)
    const collection = toJS(this.collection)
    const list = collection.list.filter(item => String(item.subject_id) !== key)
    if (list.length === collection.list.length) return false
    this.setState({ collection: { ...collection, list } })
    this.save('collection')
    return true
  }

  /** 主动新增仅由同条目的下一次提交或会话变化作废 */
  addCollection = async (subjectId: SubjectId) => {
    const current = this.currentSession()
    const userId = this.myId
    if (!current() || !userId || !isId(subjectId)) return false
    const key = String(subjectId)
    const revision = ++this.collectionRevision
    this.collectionRequests.delete(key)
    this.pendingAdds.set(key, revision)
    const active = () => current() && this.pendingAdds.get(key) === revision
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (attempt) {
          await sleep(600)
          if (!active()) return false
        }
        const data = await fetchCollectionSingleV0(userId, subjectId)
        if (!active()) return false
        if (String(data?.subject_id) !== key || String(data?.type) !== '3') {
          if (attempt) this.error('addCollection', subjectId, data?.type ?? '无有效收藏响应')
          continue
        }

        await this.init('collection')
        if (!active()) return false
        if (this.collection.list.some(item => String(item.subject_id) === key)) return true
        const collection = toJS(this.collection)
        collection.list.unshift(data)
        this.collectionRevision++
        this.setState({ collection })
        this.save('collection')
        return true
      }
      return false
    } finally {
      if (this.pendingAdds.get(key) === revision) this.pendingAdds.delete(key)
    }
  }

  fetchCollectionSingle = async (subjectId: SubjectId, userId: UserId = this.myId) => {
    const current = this.currentSession()
    const key = String(subjectId)
    const revision = ++this.collectionRevision
    this.collectionRequests.set(key, revision)
    const data = await fetchCollectionSingleV0(userId, subjectId)
    await this.init('collection')
    if (!current() || revision !== this.collectionRequests.get(key)) return false
    this.collectionRequests.delete(key)
    if (String(data?.subject_id) !== key || String(data?.type) !== '3') return false
    const collection = toJS(this.collection)
    const index = collection.list.findIndex(item => String(item.subject_id) === key)
    if (index === -1) return false
    collection.list[index] = data
    this.collectionRevision++
    this.setState({ collection })
    this.save('collection')
    return true
  }

  /** 全量请求只更新开始后未被单条请求接管的条目 */
  fetchUserProgress = async (subjectId?: SubjectId, userId: UserId = this.myUserId) => {
    const current = this.currentSession()
    if (!current() || !userId || (subjectId !== undefined && !isId(subjectId))) return
    const revision = ++this.progressRevision
    if (subjectId) {
      this.progressRequests.set(String(subjectId), revision)
      this.activeSingles.add(revision)
    } else {
      this.fullProgress = revision
      this.runningFull.add(revision)
    }
    const stale = () =>
      !current() ||
      (subjectId
        ? this.fullProgress > revision || this.progressRequests.get(String(subjectId)) !== revision
        : this.fullProgress !== revision)
    try {
      const args = {
        url: API_USER_PROGRESS(userId),
        data: subjectId ? { subject_id: subjectId } : {},
        info: '收视进度',
        preserveNull: true
      }
      const data = (await fetch({
        ...args,
        retryCb: () => (stale() ? undefined : fetch(args))
      })) as ResponseUserProgress
      await this.init('userProgress')
      if (stale()) return
      const result = data === null && subjectId ? { subject_id: subjectId, eps: [] } : data
      const merged = parseProgress(result, subjectId)
      if (!merged) return
      for (const id of Object.keys(merged)) {
        if ((this.progressRequests.get(id) || 0) > revision) {
          delete merged[id]
          continue
        }
        const previous = this.userProgress(id as SubjectId)
        const missing = Object.keys(previous).filter(key => isId(key) && !merged[id][key])
        if (missing.length) {
          // 全量接口可能只返回部分章节，撤销以单条回查为准。
          if (!subjectId) {
            merged[id] = { ...previous, ...merged[id] }
          } else {
            const verified = await readEpisodes(subjectId)
            if (stale() || !verified || missing.some(key => verified[key])) return
            if (Object.keys(verified).some(key => isId(key) && !merged[id][key])) return
          }
        }
      }
      if (Object.keys(merged).length) {
        this.setState({ userProgress: merged })
        this.save('userProgress')
      }
      return result
    } catch (error) {
      this.error('fetchUserProgress', error)
      return undefined
    } finally {
      if (subjectId) this.activeSingles.delete(revision)
      else this.runningFull.delete(revision)
      this.pruneProgressRequests()
    }
  }

  fetchUserProgressV0 = async (subjectId: SubjectId) => {
    const current = this.currentSession()
    const revision = ++this.progressRevision
    this.progressRequests.set(String(subjectId), revision)
    this.activeSingles.add(revision)
    try {
      const progress = await readEpisodes(subjectId)
      await this.init('userProgress')
      if (
        !progress ||
        !current() ||
        this.fullProgress > revision ||
        this.progressRequests.get(String(subjectId)) !== revision
      )
        return
      this.setState({ userProgress: { [subjectId]: progress } })
      this.save('userProgress')
      return progress
    } finally {
      this.activeSingles.delete(revision)
      this.pruneProgressRequests()
    }
  }

  doUpdateEpStatus = async ({ id, status }: { id: EpId; status: EpStatus }) => {
    if (!isId(id) || !status) return false
    return this.submitProgress(API_EP_STATUS(id, status))
  }

  doUpdateSubjectWatched = async ({ subjectId, sort }: { subjectId: SubjectId; sort: number }) => {
    if (!isId(subjectId) || !Number.isSafeInteger(sort) || sort <= 0) return false
    return this.submitProgress(API_SUBJECT_UPDATE_WATCHED(subjectId), { watched_eps: sort })
  }

  private submitProgress = async (url: string, data?: { watched_eps: number }) => {
    const current = this.currentSession()
    if (!current() || this.tokenExpired) return false
    try {
      const result = (await fetch({ url, method: 'POST', data })) as {
        code?: number
        error?: string
      }
      return current() && !result?.error && Number(result?.code) === 200
    } catch (error) {
      this.error('submitProgress', error)
      return false
    }
  }
}
