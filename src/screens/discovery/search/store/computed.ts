/*
 * @Author: czy0729
 * @Date: 2024-06-03 11:42:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 15:58:19
 *
 * 搜索页派生: 搜索结果过滤 / 目标网址与类型判断 / 布局与菜单
 */
import { computed } from 'mobx'
import { _, searchStore, userStore } from '@stores'
import { x18 } from '@utils'
import {
  HTML_SEARCH,
  MODEL_SEARCH_CAT,
  TEXT_MENU_GRID,
  TEXT_MENU_LAYOUT,
  TEXT_MENU_LIST,
  withSplit
} from '@constants'
import { getColumnNum } from '../../_/ds'
import State from './state'

import type { SearchCatCn } from '@types'

export default class Computed extends State {
  /** 搜索结果 */
  @computed get search() {
    const { cat, value } = this.state
    const search = searchStore.search(value, cat)
    if (!userStore.isLimit) return search

    return {
      ...search,
      list: search.list.filter(item => !x18(item.id, item.nameCn || item.name))
    }
  }

  /** 搜索具体网址 */
  @computed get url() {
    const { value = '', cat, legacy = '' } = this.state
    const _text = value.replace(/ /g, '+')
    return HTML_SEARCH(encodeURIComponent(_text), cat, 1, legacy)
  }

  /** 当前是否在搜索用户 */
  @computed get isUser() {
    return MODEL_SEARCH_CAT.getLabel<SearchCatCn>(this.state.cat) === '用户'
  }

  /** 当前是否在搜索目录 */
  @computed get isCatalog() {
    return MODEL_SEARCH_CAT.getLabel<SearchCatCn>(this.state.cat) === '目录'
  }

  /** 当前是否在搜索人物 */
  @computed get isMono() {
    return MODEL_SEARCH_CAT.getLabel<SearchCatCn>(this.state.cat) === '人物'
  }

  /** 当前是否在搜索音乐 */
  @computed get isMusic() {
    return MODEL_SEARCH_CAT.getLabel<SearchCatCn>(this.state.cat) === '音乐'
  }

  /** 是否显示推荐词 */
  @computed get showAdvance() {
    if (!this.state.focus || this.isUser || this.isCatalog || this.search.list.length) {
      return false
    }

    return true
  }

  /** 是否列表布局 */
  @computed get isList() {
    return this.state.layout === 'list'
  }

  /** 网格布局列数, 人物为方形头像列数更多 */
  @computed get numColumns() {
    return this.isMono ? _.portrait(5, 8) : getColumnNum()
  }

  /** 布局菜单 */
  @computed get toolBar() {
    return [`${TEXT_MENU_LAYOUT}${withSplit(this.isList ? TEXT_MENU_LIST : TEXT_MENU_GRID)}`]
  }

  /** HM 埋点参数 */
  @computed get hm() {
    return [this.url, 'Search'] as const
  }
}
