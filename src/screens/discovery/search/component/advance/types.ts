/*
 * @Author: czy0729
 * @Date: 2025-12-31 19:45:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import type { JSONMono } from '@assets/json/types'
import type { Navigation, Ref, SubjectId } from '@types'

export type SubjectTitle = string

type SubItem = {
  id: SubjectId
  norm: string
}

export type SubStrings = Record<SubjectTitle, SubItem>

export type RawSubStrings = Record<string, SubjectId>

/** 索引构建完成后预计算的排序 key 与标题→id 映射 */
export type IndexMeta = {
  /** 按键长升序的标题 */
  sortedKeys: SubjectTitle[]

  /** 标题→条目 Id */
  idMap: Record<SubjectTitle, SubjectId>
}

type BaseProps = {
  /** 搜索关键字 */
  value: string

  /** 导航对象 */
  navigation: Navigation

  /** 填入搜索框并提交 */
  onSubmit: (text: string) => void
}

export type MonoProps = BaseProps & {
  /** 人物联想结果 */
  result: JSONMono
}

export type SubjectProps = BaseProps & {
  /** 条目联想结果 */
  result: SubjectTitle[]

  /** 词条 → 条目 Id 映射 */
  substrings: Ref<Record<SubjectTitle, SubjectId>>
}
