/*
 * @Author: czy0729
 * @Date: 2022-07-16 07:29:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * 旧版 v0 接口的响应类型 (从 @utils/fetch.v0/types 迁出, 只有类型依赖)
 */
import type { CollectionStatusValue, SubjectTypeValue } from '@constants/model/types'
import type { ListEmpty } from './app'
import type {
  Collection as BaseCollection,
  Images,
  Rating,
  Subject as BaseSubject,
  SubjectId,
  UserId
} from './bangumi'
import type { ResponseV0Episodes } from './response'

type Subject = {
  date: string
  platform: string
  images: Images
  summary: string
  name: string
  name_cn: string
  rank: number
  score: number
  tags: {
    name: string
    count: number
  }[]
  infobox: unknown[]
  rating: Rating
  total_episodes: number
  collection: BaseCollection
  id: SubjectId
  eps: number
  volumes: number
  locked: boolean
  nsfw: boolean
  type: SubjectTypeValue
}

export type CollectionItem = {
  updated_at: string
  comment: string
  tags: string[]
  subject_id: SubjectId
  ep_status: number
  vol_status: number
  subject_type: SubjectTypeValue
  type: CollectionStatusValue
  rate: number
  private: boolean
  subject: Subject
}

/** v0 收藏列表响应 (避免与 @types 已有的 Collection 计数类型重名) */
export type V0Collection = {
  data: CollectionItem[]
  total: number
  limit: number
  offset: number
}

/** v0 条目详情响应的最小类型 (仅声明用到的字段, 全部可选: 请求失败时响应体为空对象) */
export type V0Subject = {
  id?: SubjectId
  type?: SubjectTypeValue
  name?: string
  name_cn?: string
  summary?: string
  eps?: number
  volumes?: number
  date?: string
  rating?: Rating
  images?: Images
  collection?: V0Collection
  tags?: {
    name: string
    count: number
    total_count?: number
  }[]
  locked?: boolean
  nsfw?: boolean
}

export type V0Episodes = Partial<
  ResponseV0Episodes & Pick<V0Collection, 'total' | 'limit' | 'offset'>
>

/** v0 单个条目的收藏 (只声明消费到的字段) */
export type V0UserSubjectCollection = {
  updated_at?: string
  comment?: string
  rate?: number
  type?: CollectionStatusValue
  private?: boolean
  tags?: string[]
  ep_status?: number
  vol_status?: number
}

/** v0 条目章节收藏状态 */
export type V0UserProgress = {
  total: number
  offset: number
  limit?: number
  data: {
    episode: {
      id: number
      subject_id?: SubjectId
    }
    type: 0 | 1 | 2 | 3
  }[]
}

/** v0 条目角色 / 职员响应元素的最小类型 */
export type V0SubjectRelation = {
  id?: SubjectId
  images?: Images
  name?: string
  name_cn?: string
  relation?: string
}

export type V0RelationItem = {
  id?: SubjectId
  images?: Images
  name?: string
  name_cn?: string
  role_name?: string
}

export type UserCollectionItem = {
  name: string
  subject_id: SubjectId
  type: CollectionStatusValue
  ep_status: number
  vol_status: number
  lasttouch: number
  subject: BaseSubject
}

export type V0UserCollection = ListEmpty<UserCollectionItem> & {
  /** 本次请求是否拿到有效收藏项或确认某类型收藏为零 */
  _ok?: boolean

  /** 未拿到完整有效响应的 subject_type, 非空时上层需与本地缓存合并 */
  _failedTypes?: SubjectTypeValue[]
}

export type Users = {
  avatar: {
    large: string
    medium: string
    small: string
  }
  id: number
  nickname: string
  sign: string
  url: string
  user_group: number
  username: UserId
}
