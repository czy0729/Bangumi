/*
 * @Author: czy0729
 * @Date: 2022-07-16 07:29:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 10:00:00
 */
import type {
  Collection as BaseCollection,
  CollectionStatusValue,
  Images,
  ListEmpty,
  Rating,
  Subject as BaseSubject,
  SubjectId,
  SubjectTypeValue,
  UserId
} from '@types'

export type { RequestConfig } from '../request/types'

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

export type Collection = {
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
  collection?: Collection
  tags?: {
    name: string
    count: number
    total_count?: number
  }[]
  locked?: boolean
  nsfw?: boolean
}

export type V0Episodes = {
  data?: unknown[]
}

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
  data?: {
    episode: {
      id: number
    }
    type: CollectionStatusValue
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

export type UserCollection = ListEmpty<UserCollectionItem> & {
  /** 本次请求是否拿到有效响应 (空数组也算成功), 用于区分「确实没有在看收藏」与「请求失败 / 授权过期」 */
  _ok?: boolean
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
