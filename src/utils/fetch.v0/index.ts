/*
 * @Author: czy0729
 * @Date: 2022-01-30 22:14:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * API v0 接口
 *  - https://bangumi.github.io/api
 */
import { getTimestamp } from '@utils'
import dayjs from '@utils/thirdParty/dayjs'
import { API_V0 } from '@constants/api'
import { HOST } from '@constants/host'
import { syncSystemStore } from '../async'
import { request } from './utils'
import { API_COLLECTION, API_COLLECTIONS, API_EPS_COLLECTION, API_ME, API_USERS } from './ds'

export { request }

import type {
  Subject as BaseSubject,
  CollectionStatusValue,
  SubjectId,
  SubjectType,
  SubjectTypeValue,
  UserId
} from '@types'
import type {
  Collection,
  CollectionItem,
  RequestConfig,
  UserCollection,
  UserCollectionItem,
  Users,
  V0Episodes,
  V0RelationItem,
  V0Subject,
  V0SubjectRelation,
  V0UserProgress
} from './types'

/**
 * 获取条目信息, 测试中的新 API 接口
 * 旧版接口不再返回 NSFW 条目信息, 但是新版也不返回用户相关信息
 * */
export async function fetchSubjectV0(config: { url: string }) {
  const subjectId = Number(config.url.split('/subject/')[1])
  const subject = await request<V0Subject>(`${API_V0}/subjects/${subjectId}`)
  if (!subjectId || hasError(subject) || String(subject?.id) !== String(subjectId)) return {}

  const eps = await request<V0Episodes>(
    `${API_V0}/episodes?subject_id=${subjectId}`
  ).catch<V0Episodes>(() => ({}))
  const complete =
    !hasError(eps) &&
    Array.isArray(eps?.data) &&
    (eps.offset === undefined || eps.offset === 0) &&
    (eps.total === undefined || eps.total === eps.data.length)
  const data = {
    id: subjectId,
    url: `${HOST}/subject/${subjectId}` as const,
    type: subject?.type,
    name: subject?.name,
    name_cn: subject?.name_cn,
    summary: subject?.summary,
    eps: complete ? eps.data : undefined,
    eps_count: subject?.eps,
    air_date: subject?.date,
    // air_weekday: 2,
    rating: subject?.rating,
    rank: subject?.rating?.rank,
    images: subject?.images,
    collection: subject?.collection,

    /** 角色可以从 v0 接口里面获取 */
    crt: [] as V0RelationItem[],

    /** 职员可以从 v0 接口里面获取 */
    staff: [] as V0RelationItem[],

    /** 评论属于用户相关信息, v0 接口不再提供, 需要根据 v0 表示自行从别的地方获取 */
    blog: [],

    /** 讨论版属于用户相关信息, v0 接口不再提供, 需要根据 v0 表示自行从别的地方获取 */
    topic: [],

    /** 使用了兜底接口的标识 */
    v0: true
  }

  try {
    const crt = await request<V0SubjectRelation[]>(`${API_V0}/subjects/${subjectId}/characters`)
    const staff = await request<V0SubjectRelation[]>(`${API_V0}/subjects/${subjectId}/persons`)
    data.crt = (crt || []).map(item => ({
      ...item,
      id: item.id,
      images: item.images,
      name: item.name,
      name_cn: item.name_cn,
      role_name: item.relation
    }))
    data.staff = (staff || []).map(item => ({
      ...item,
      id: item.id,
      images: item.images,
      name: item.name,
      name_cn: item.name_cn,
      role_name: item.relation
    }))
  } catch {}

  return data
}

function hasError(body: unknown) {
  if (!body || typeof body !== 'object') return true
  return (
    ('error' in body && !!body.error) ||
    ('code' in body && Number(body.code) >= 400) ||
    ('status' in body && Number(body.status) >= 400)
  )
}

function mapCollectionItem(item: CollectionItem, type?: CollectionStatusValue): UserCollectionItem {
  try {
    const { subject_id: id, subject_type, subject, ep_status, vol_status } = item
    const status = item.type === undefined ? type : item.type
    if (
      hasError(item) ||
      !/^[1-9]\d*$/.test(String(id)) ||
      String(subject?.id) !== String(id) ||
      !/^[12346]$/.test(String(subject_type)) ||
      (subject.type !== undefined && String(subject.type) !== String(subject_type)) ||
      !/^[1-5]$/.test(String(status)) ||
      (type && String(status) !== String(type)) ||
      !Number.isSafeInteger(ep_status) ||
      ep_status < 0 ||
      !Number.isSafeInteger(vol_status) ||
      vol_status < 0 ||
      typeof item.updated_at !== 'string' ||
      typeof (subject.name_cn || subject.name) !== 'string' ||
      !(subject.name_cn || subject.name)
    ) {
      return null
    }

    const lasttouch = dayjs(item.updated_at).valueOf() / 1000
    if (!Number.isFinite(lasttouch)) return null
    const base: BaseSubject = {
      id,
      url: `//lain.bgm.tv/subject/${id}`,
      type: subject_type,
      name: subject.name,
      name_cn: subject.name_cn,
      summary: '',
      eps: subject.eps,
      eps_count: type ? subject.total_episodes || subject.eps : subject.total_episodes,
      air_date: subject.date,
      air_weekday: dayjs(subject.date).day() || 0,
      images: subject.images,
      collection: subject.collection
    }
    return {
      name: base.name_cn || base.name,
      subject_id: id,
      type: status,
      ep_status,
      vol_status,
      lasttouch,
      subject: base
    }
  } catch {
    return null
  }
}

/** 获取所有类型的在看收藏 */
async function fetchCollectionAll(
  userId: UserId,
  includeTypes: SubjectType[],
  type: CollectionStatusValue,
  config?: RequestConfig
) {
  const all: UserCollectionItem[] = []
  const seen = new Set<string>()
  const failedTypes = new Set<SubjectTypeValue>()
  let ok = false

  const groups = [
    ['anime', '2'],
    ['book', '1'],
    ['real', '6']
  ] as const
  for (const [group, subjectType] of groups) {
    if (!includeTypes.includes(group)) continue
    const pages = group === 'anime' && syncSystemStore().advance ? 3 : 1
    const start = all.length
    let total: number
    for (let page = 1; page <= pages; page += 1) {
      const url = API_COLLECTIONS(userId, subjectType, page, 100, type)
      let body: Collection & { error?: string }
      try {
        body = await request(url, null, config)
      } catch (error) {
        if (error instanceof Error) config?.onError?.(error)
        failedTypes.add(subjectType)
        break
      }
      if (body?.error === 'invalid_token') config?.onError?.(new Error('invalid_token'))
      if (hasError(body) || !Array.isArray(body?.data)) {
        failedTypes.add(subjectType)
        break
      }

      const offset = (page - 1) * 100
      if (page === 1) total = body.total
      if (
        !Number.isSafeInteger(total) ||
        total < 0 ||
        body.total !== total ||
        (body.offset !== undefined && body.offset !== offset) ||
        (body.limit !== undefined && body.limit !== 100) ||
        body.data.length !== Math.min(100, total - offset)
      ) {
        failedTypes.add(subjectType)
      }

      for (const item of body.data) {
        const entry = mapCollectionItem(item, type)
        if (
          !entry ||
          String(entry.subject.type) !== subjectType ||
          seen.has(String(entry.subject_id))
        ) {
          failedTypes.add(subjectType)
          continue
        }
        seen.add(String(entry.subject_id))
        all.push(entry)
      }
      if (!Number.isSafeInteger(total) || total <= page * 100) break
    }

    // 页数受限或中途缺页时, 该类型仅用于增量合并。
    if (all.length - start !== total) failedTypes.add(subjectType)
    if (!failedTypes.has(subjectType) || all.length > start) ok = true
  }

  return { all, ok, failedTypes: Array.from(failedTypes) }
}

/** 获取用户 [在看] 收藏 */
export async function fetchCollectionV0(
  userId: UserId,
  includeTypes: SubjectType[] = ['anime', 'book', 'real'],
  type: CollectionStatusValue = '3',
  config?: RequestConfig
): Promise<UserCollection> {
  const data: UserCollection = {
    list: [],
    pagination: {
      page: 1,
      pageTotal: 1
    },
    // 默认 false, 出现意外抛错时也不会被当成有效响应
    _ok: false,

    // _loaded 语义保持不变 (始终是本次请求时间戳), 「本次响应是否有效」由独立的 _ok 承载
    _loaded: getTimestamp()
  }

  try {
    const { all, ok, failedTypes } = await fetchCollectionAll(userId, includeTypes, type, config)

    // 本次是否拿到有效响应 (空数组也算成功): 用于区分「用户确实没有在看收藏」与「请求失败 / 授权过期」
    // 不能改写 _loaded 来承载这个信息, 它同时是缓存新鲜度, 被持久化后会影响 6 天全量刷新的判定
    data._ok = ok

    // 部分类型失败时列表残缺, 交给上层与本地缓存合并
    data._failedTypes = failedTypes

    data.list = all
  } catch {}

  return data
}

/** 获取用户单个条目收藏信息 */
export async function fetchCollectionSingleV0(
  userId: UserId,
  subjectId: SubjectId
): Promise<UserCollectionItem> {
  try {
    const cItem = await request<CollectionItem>(API_COLLECTION(userId, subjectId))
    if (String(cItem?.subject_id) !== String(subjectId)) return null
    return mapCollectionItem(cItem)
  } catch {
    return null
  }
}

/** 获取用户信息 (需登录) */
export async function fetchMeV0() {
  try {
    return request<Users>(API_ME())
  } catch {
    return null
  }
}

/** 获取用户条目章节收藏状态 (需登录) */
export async function fetchUserProgressV0(subjectId: SubjectId): Promise<V0UserProgress> {
  const data: V0UserProgress['data'] = []
  const seen = new Set<number>()
  const limit = 100
  let total: number
  try {
    do {
      const offset = data.length
      const page = await request<V0UserProgress>(API_EPS_COLLECTION(subjectId, offset, limit))
      if (hasError(page) || !Array.isArray(page?.data)) return null
      if (!offset) total = page.total
      const size = page.limit === undefined ? limit : page.limit
      if (
        !Number.isSafeInteger(total) ||
        total < 0 ||
        page.total !== total ||
        page.offset !== offset ||
        !Number.isSafeInteger(size) ||
        size <= 0 ||
        size > limit ||
        page.data.length !== Math.min(size, total - offset)
      ) {
        return null
      }

      for (const item of page.data) {
        const ep = item?.episode
        if (
          !Number.isSafeInteger(ep?.id) ||
          ep.id <= 0 ||
          seen.has(ep.id) ||
          (ep.subject_id !== undefined && String(ep.subject_id) !== String(subjectId)) ||
          ![0, 1, 2, 3].includes(item.type)
        ) {
          return null
        }
        seen.add(ep.id)
        data.push(item)
      }
    } while (data.length < total)
    return { data, total, offset: 0 }
  } catch {
    return null
  }
}

/** 获取用户信息 */
export async function fetchUsersV0(userId: UserId, config?: RequestConfig) {
  try {
    return request<Users>(API_USERS(userId), null, config)
  } catch {
    return null
  }
}
