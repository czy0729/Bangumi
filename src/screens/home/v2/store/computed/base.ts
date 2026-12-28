/*
 * @Author: czy0729
 * @Date: 2026-08-27 02:35:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 04:34:01
 *
 * 首页基础派生: 登录态 / 标签页配置 / 集合数据源
 */
import { computed } from 'mobx'
import { collectionStore, userStore } from '@stores'
import { clamp, desc, freeze, t2s } from '@utils'
import { computedFn } from '@utils/computed-fn'
import { IOS, MODEL_COLLECTION_STATUS, MODEL_SUBJECT_TYPE, WEB } from '@constants'
import State from '../state'
import { INIT_ITEM } from '../ds'
import { getCollection, getTabs, getTopMap, matchFilter } from '../utils'

import type { UserCollections, UserCollectionsItem } from '@stores/collection/types'
import type { UserCollectionItem, CollectionStatus, SubjectId, SubjectType } from '@types'
import type { TabsLabel } from '../../types'

export default class Base extends State {
  /** 刷新进度是否进行中 (原始值, 供图标单独订阅) */
  @computed get progressFetching() {
    return this.state.progress.fetching
  }

  /** 刷新进度展示值: 收敛到 5% 档, current 逐条写入但档位不变时引用视为同值 */
  @computed get progressPercent(): number | undefined {
    const { current, total } = this.state.progress
    if (current <= 0 || total <= 0) return undefined
    return Math.round(((current / total) * 100) / 5) * 5
  }

  /** 置顶的映射 */
  @computed get topMap() {
    return getTopMap(this.state.top)
  }

  /** 标签页配置 */
  @computed get tabs() {
    return freeze(getTabs())
  }

  /** 标签页 keys (引用稳定, 供 Tab 组件作为 useMemo 依赖) */
  @computed get tabKeys() {
    return freeze(this.tabs.map(item => item.key))
  }

  /** 标签页导航状态 */
  @computed get navigationState() {
    const { tabs } = this
    return freeze({
      index: clamp(this.state.page, 0, tabs.length - 1),
      routes: tabs
    })
  }

  /** 自己用户 ID */
  @computed get userId() {
    return userStore.userInfo.username || userStore.myUserId
  }

  /** 自己用户信息 */
  @computed get usersInfo() {
    return freeze(userStore.usersInfo(userStore.myUserId))
  }

  /** 当前标签页类型 */
  @computed get tabsLabel() {
    return this.tabs[this.state.page]?.title
  }

  /** 跳转到搜索页面后默认选择类型 */
  @computed get searchType() {
    return this.tabsLabel !== '全部' && this.tabs.length >= 2 ? this.tabsLabel : ''
  }

  /** 收藏项状态 */
  itemState = computedFn((subjectId: SubjectId) => this.state.item[subjectId] || INIT_ITEM)

  /** 收藏项是否展开 (原始类型结算, 避免 item 状态对象替换导致重渲染) */
  isItemExpanded = computedFn((subjectId: SubjectId): boolean => this.itemState(subjectId).expand)

  /** 收藏项进度是否在加载 (原始类型结算, 避免全局 id 变化触发全部 Loading 重渲染) */
  isItemFetching = computedFn((subjectId: SubjectId): boolean => {
    const { progress } = this.state

    return progress.fetchingSubjectId1 === subjectId || progress.fetchingSubjectId2 === subjectId
  })

  /** 是否登录 (API) */
  @computed get isLogin() {
    return WEB ? userStore.isStorybookLogin : userStore.isLogin
  }

  /** 在看的用户收藏 */
  @computed get collection() {
    return getCollection()
  }

  /** 单条新增可能先于首次全量刷新完成 */
  @computed get collectionReady() {
    return !!(this.collection._loaded || this.collection.list.length)
  }

  /** 收藏项映射 (subjectId → item) */
  @computed get collectionMap() {
    const { list } = this.collection
    const map: Record<SubjectId, UserCollectionItem> = {}
    list.forEach(item => {
      map[item.subject_id] = item
    })
    return freeze(map)
  }

  /** 过滤条件文字 (转大写和简体) */
  @computed get filter() {
    return t2s(this.state.filter.toUpperCase())
  }

  /** 实际过滤框的值 */
  filterValue = computedFn((title: TabsLabel) => {
    const { filterPage } = this.state
    if (filterPage >= 0 && filterPage < this.tabs.length) {
      if (title === this.tabs[filterPage]?.title) return this.state.filter
    }
    return ''
  })

  /** 当前列表有过滤 */
  isFilter = computedFn((title: TabsLabel) => {
    const { filterPage } = this.state
    if (filterPage >= 0 && filterPage < this.tabs.length) {
      return this.tabs[filterPage]?.title === title && !!this.state.filter
    }

    return false
  })

  /** 原始游戏数据 */
  @computed get rawGames() {
    return collectionStore.userCollections(
      this.usersInfo.username || this.userId,
      MODEL_SUBJECT_TYPE.getLabel<SubjectType>('游戏'),
      MODEL_COLLECTION_STATUS.getValue<CollectionStatus>('在看')
    )
  }

  /** 过滤后的游戏数据 */
  @computed get filteredGames() {
    if (!this.filter.length) return this.rawGames.list

    return this.rawGames.list.filter(item => {
      const cn = (item.nameCn || item.name || '').toUpperCase()
      return matchFilter(cn, this.filter)
    })
  }

  /** 在玩的游戏（排序后） */
  @computed get games() {
    const topMap = this.topMap

    return freeze({
      ...this.rawGames,
      list: this.filteredGames
        .slice()
        .map(item => [item, topMap[item.id] || 0] as [UserCollectionsItem, number])
        .sort(([, a], [, b]) => desc(a, b))
        .map(([item]) => item)
    }) as UserCollections
  }

  /** 是否渲染 Item */
  showItem = computedFn((title: TabsLabel) => {
    if (!IOS || this.tabs.length <= 1) return true

    const index = this.tabs.findIndex(item => item.title === title)

    // 当前展示页始终渲染, 避免页码越界或 renderedTabsIndex 未记录时整页空白
    if (index === this.navigationState.index) return true

    return this.state.renderedTabsIndex.includes(index)
  })

  /** HM 埋点参数 */
  @computed get hm() {
    return (
      this.isLogin ? [`?id=${this.userId}`, 'Home'] : [`?id=${this.userId}&login=0`, 'Home']
    ) as [string, string]
  }
}
