/*
 * @Author: czy0729
 * @Date: 2023-04-04 06:22:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-06-17 19:43:12
 */
import { computed } from 'mobx'
import { fixedHD } from '@components/avatar/utils'
import { _, collectionStore, systemStore, usersStore, userStore } from '@stores'
import { getBlurRadius, getPinYinFilterValue, HTMLDecode, t2s, x18 } from '@utils'
import { computedFn } from '@utils/computed-fn'
import { resolveImageUri } from '@utils/image'
import { fixedRemote } from '@utils/user-setting'
import { MODEL_COLLECTION_STATUS, MODEL_COLLECTIONS_ORDERBY, MODEL_SUBJECT_TYPE } from '@constants'
import { H_HEADER, TABS } from '../ds'
import State from './state'
import { EXCLUDE_STATE, NAMESPACE } from './ds'

import type {
  CollectionsOrderCn,
  CollectionStatus,
  CollectionStatusCn,
  SubjectActions,
  SubjectType,
  SubjectTypeCn
} from '@types'

export default class Computed extends State {
  save = () => {
    return this.saveStorage(NAMESPACE, EXCLUDE_STATE)
  }

  /** 我的用户 Id */
  @computed get myUserId() {
    return userStore.myUserId
  }

  /** * 用户原始 userId (数字) */
  @computed get userId() {
    return this.params.userId || this.myUserId
  }

  /** 用户自定义唯一 userId */
  @computed get username() {
    return this.usersInfo.username || this.userId
  }

  /** 是否自己 */
  @computed get isMe() {
    const { userId } = this.params
    return !userId || (userId && userId === userStore.myId)
  }

  /** 用户信息 */
  @computed get usersInfo() {
    return userStore.usersInfo(this.userId)
  }

  /** 用户签名, 用户获取自定义数据 */
  @computed get sign() {
    return usersStore.users(this.userId)?.sign || ''
  }

  /** 自定义头像 */
  @computed get avatar() {
    const avatars = this.sign.match(/\[avatar\](.+?)\[\/avatar\]/)
    const src = avatars ? String(avatars[1]).trim() : ''
    return fixedRemote(HTMLDecode(src), true)
  }

  /** 自定义背景 */
  @computed get bg() {
    const bgs = this.sign.match(/\[bg\](.+?)\[\/bg\]/)
    return fixedRemote(HTMLDecode(bgs ? String(bgs[1]).trim() : ''))
  }

  /** 当前类型 key */
  @computed get type() {
    return MODEL_COLLECTION_STATUS.getValue<CollectionStatus>(TABS[this.state.page].title)
  }

  /** 当前类型 label */
  @computed get label() {
    return TABS[this.state.page].title
  }

  /** 条目动作 */
  @computed get action(): SubjectActions {
    switch (MODEL_SUBJECT_TYPE.getTitle<SubjectTypeCn>(this.state.subjectType)) {
      case '书籍':
        return '读'

      case '音乐':
        return '听'

      case '游戏':
        return '玩'

      default:
        return '看'
    }
  }

  /** 各个 tab 条目计数 */
  @computed get counts() {
    const counts: Record<SubjectTypeCn, Partial<Record<CollectionStatusCn, number>>> = {
      动画: {},
      书籍: {},
      游戏: {},
      音乐: {},
      三次元: {}
    }

    const data = userStore.userCollectionsStatus(this.userId)
    if (data.length) {
      data.forEach(item => {
        item.collects.forEach(i => {
          const type = MODEL_COLLECTION_STATUS.getLabel<CollectionStatusCn>(i.status.type)
          counts[item.name_cn][type] = i.count
        })
      })
    }
    return counts
  }

  /** tab 条目计数 */
  count = computedFn((subjectTypeCn: SubjectTypeCn, collectionStatus: CollectionStatusCn) => {
    return this.counts[subjectTypeCn][collectionStatus]
  })

  /** 顶部背景高度 */
  @computed get fixedHeight() {
    return _.parallaxImageHeight - H_HEADER
  }

  /**
   * 是否当前tab
   * @param {*} subjectType
   * @param {*} type
   * @param {*} isBetween 前后tab也算当前
   * @returns
   */
  isTabActive = computedFn(
    (subjectType: SubjectType, type: CollectionStatus, isBetween: boolean = false) => {
      const { subjectType: _subjectType } = this.state
      if (subjectType !== _subjectType) return false

      const { page } = this.state
      if (isBetween) {
        return (
          TABS[page]?.key === type || TABS[page - 1]?.key === type || TABS[page + 1]?.key === type
        )
      }

      return TABS[page]?.key === type
    }
  )

  /** 是否应用筛选中 */
  isFiltering = computedFn((subjectType: SubjectType, type: CollectionStatus) => {
    if (!this.isTabActive(subjectType, type, false)) return false

    return !!(this.state.showFilter && this.state.filter && this.state.fetching)
  })

  /** 过滤 */
  @computed get filter() {
    return t2s(this.state.filter.toUpperCase())
  }

  /** 用户收藏 */
  userCollections = computedFn((subjectType: SubjectType, type: CollectionStatus) => {
    let {
      list,
      // eslint-disable-next-line prefer-const
      ...other
    } = collectionStore.userCollections(this.username, subjectType, type, this.state.tag)

    // 当前 TAB 激活且存在筛选关键字时，进行过滤
    if (this.isTabActive(subjectType, type, true) && this.filter) {
      const keyword = this.filter.toUpperCase()
      list = list.filter(item => {
        const cn = (item.nameCn || '').toUpperCase()
        const jp = (item.name || '').toUpperCase()

        return (
          cn.includes(keyword) ||
          jp.includes(keyword) ||
          getPinYinFilterValue(cn, keyword) ||
          getPinYinFilterValue(jp, keyword)
        )
      })
    }

    if (userStore.isLimit) list = list.filter(item => !x18(item.id, item.nameCn || item.name))

    return { list, ...other }
  })

  /** 用户收藏概览的标签 (HTML) */
  userCollectionsTags = computedFn((subjectType: SubjectType, type: CollectionStatus) => {
    return collectionStore.userCollectionsTags(this.username, subjectType, type)
  })

  /** 是否根据网站评分排序 */
  @computed get isSortByScore() {
    return MODEL_COLLECTIONS_ORDERBY.getLabel<CollectionsOrderCn>(this.state.order) === '网站评分'
  }

  /** 自定义背景 */
  @computed get imageSource() {
    return {
      uri: resolveImageUri(fixedHD(this.bg || this.avatar || this.usersInfo.avatar?.large))
    }
  }

  /** 背景模糊像素 */
  @computed get blurRadius() {
    return getBlurRadius(this.imageSource.uri, this.bg, this.usersInfo.avatar?.large)
  }

  /** 列表布局 */
  @computed get list() {
    return systemStore.setting.userList
  }

  /** 显示条目年份 */
  @computed get showYear() {
    return systemStore.setting.userShowYear
  }

  /** 长列表列数 */
  @computed get numColumns() {
    return this.list ? undefined : Number(systemStore.setting.userGridNum)
  }

  /** 检查 tabbar 此页是否已经渲染过 */
  loadedPage = computedFn((index: number) => {
    return this.state.loadedPage.includes(index)
  })

  @computed get hm() {
    return [`user/${this.myUserId}?route=user`, 'User'] as const
  }
}
