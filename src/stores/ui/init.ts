/*
 * @Author: czy0729
 * @Date: 2023-03-20 04:47:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-27 05:19:42
 */
import type {
  BlogId,
  CollectionStatus,
  Id,
  RatingStatus,
  SubjectActions,
  SubjectId,
  TopicId
} from '@types'

/** 命名空间 */
export const NAMESPACE = 'UI'

export const STATE = {
  /** 存放带监听组件的页面上面, 最近一次点击的 x, y 坐标 */
  tapXY: {
    x: 0,
    y: 0
  },

  /** 条目缩略信息弹出层 */
  popableSubject: {
    subjectId: 0,
    visible: false,
    portalKey: 0,
    x: 0,
    y: 0
  },

  /** 回复表情选择弹出层 */
  likesGrid: {
    visible: false,
    portalKey: 0,
    x: 0,
    y: 0,
    topicId: '' as Id,
    floorId: '' as Id,
    formhash: '',
    value: '',
    likeType: '' as string | number,
    offsets: {
      recommandPosition: '' as '' | 'top' | 'bottom',
      x: 0,
      y: 0
    }
  },

  /** 贴贴具体用户 */
  likesUsers: {
    list: [],
    emoji: 0,
    show: false
  },

  /** 全局条目管理 Modal */
  manageModal: {
    visible: false,
    subjectId: 0 as SubjectId,
    title: '',
    desc: '',
    status: '' as RatingStatus | CollectionStatus | '',
    action: '看' as SubjectActions,
    screen: '',
    disabled: false
  },

  /** 全局翻转动画管理 */
  flip: {
    animate: false,
    subjectId: 0 as SubjectId | 0,
    topicId: 0 as TopicId | BlogId | SubjectId | 0,
    floorId: 0 as Id | 0,
    key: 0
  },

  /** 全局「更多」菜单抽屉 */
  moreMenu: {
    visible: false,

    /** 是否显示全部功能 (false 只显示隐藏项) */
    all: false
  },

  /** 全局剪贴板识别弹窗 */
  linkModal: {
    visible: false,
    link: ''
  }
}
