/*
 * @Author: czy0729
 * @Date: 2023-04-25 14:48:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 02:23:21
 */
import { appNavigate, getTimestamp, info, matchBgmUrl, navigationReference } from '@utils'
import { logger } from '@utils/dev'
import { t } from '@utils/fetch'
import { createTimerBag } from '@utils/throttle/timer'
import { getPressAnchor, measureOverlayAnchor } from '@utils/ui/anchor'
import { webhookCollection } from '@utils/webhooks'
import { LIKE_TYPE_RAKUEN, MODEL_COLLECTION_STATUS } from '@constants'
import collectionStore from '../collection'
import rakuenStore from '../rakuen'
import subjectStore from '../subject'
import userStore from '../user'
import Computed from './computed'

import type {
  BlogId,
  CollectionStatus,
  Id,
  RatingStatus,
  Ref,
  SubjectActions,
  SubjectId,
  TopicId,
  ViewInstance
} from '@types'
import type { TouchablePressEvent } from '@components/touchable'
import type { OverlayAnchor } from '@utils/ui/anchor'
import type { SubmitManageModalValues } from './types'

export default class Action extends Computed {
  /** ==================== 滚动状态 ==================== */
  /** 全局滚动状态, 用于防止滑动过程中误触 Touchable */
  isScrolling = false

  private readonly scrollOwners = new Set<object>()

  /** 未指定持有者的调用共用旧版滚动锁 */
  setScrolling = (value: boolean, owner: object = this) => {
    if (value) this.scrollOwners.add(owner)
    else this.scrollOwners.delete(owner)
    this.isScrolling = this.scrollOwners.size > 0
  }

  private readonly overlayTimers = createTimerBag()

  /** ==================== popableSubject ==================== */
  /** 显示条目缩略信息弹出层 */
  showPopableSubject = (subjectId: SubjectId, event: TouchablePressEvent) => {
    const { visible, subjectId: previous } = this.popableSubject
    if (visible) {
      this.closePopableSubject()
      if (subjectId === previous) return
    }

    const { x, y } = getPressAnchor(event)
    this.overlayTimers.after(
      visible ? 240 : 80,
      () => {
        this.setState({
          popableSubject: { subjectId, visible: true, x, y }
        })
      },
      'popableSubject'
    )
  }

  /** 关闭条目缩略信息弹出层 */
  closePopableSubject = () => {
    this.overlayTimers.cancel('popableSubject')
    if (!this.state.popableSubject.visible) return

    this.setState({
      popableSubject: {
        visible: false
      }
    })
  }

  /** 因为弹出层使用了 Portal, 所以主动刷新 key 可以使弹出层永远在最顶层 */
  updatePopableSubjectPortalKey = () => {
    this.setState({
      popableSubject: {
        portalKey: getTimestamp() || this.popableSubject.portalKey
      }
    })
  }

  /** ==================== likesGrid ==================== */
  private likesMeasureId = 0

  private beginLikesRequest = () => {
    this.overlayTimers.cancel('likesGrid')
    const id = ++this.likesMeasureId
    return () => id === this.likesMeasureId
  }

  guardLikesGridSelect = (title: string) => {
    if (title === '贴贴') return this.beginLikesRequest()
  }

  measureLikesGrid = (ref: Ref<ViewInstance>, onMeasure: (anchor: OverlayAnchor) => void) => {
    const view = ref.current
    if (!view) return

    const isCurrent = this.beginLikesRequest()
    measureOverlayAnchor(view, anchor => {
      if (isCurrent() && ref.current === view) onMeasure(anchor)
    })
  }

  /** 显示回复表情选择弹出层 */
  showLikesGrid = (
    { x, y, anchorHeight }: OverlayAnchor,

    /** 同 mainId, 主类型唯一编号 */
    topicId: TopicId | BlogId | SubjectId,

    /** 同 realatedId, 贴贴关联唯一编号 */
    floorId: Id,

    /** 授权参数 */
    formhash: string,

    /** 贴贴类型 */
    likeType: string | number = LIKE_TYPE_RAKUEN,

    /** 偏移量 */
    offsets?: {
      recommandPosition?: '' | 'top' | 'bottom'
      x?: number
      y?: number
    }
  ) => {
    this.likesMeasureId += 1
    this.overlayTimers.after(
      80,
      () => {
        const likesList = rakuenStore.likesList(topicId, floorId) || []
        let value: string
        try {
          if (likesList.length) {
            value = likesList.find(item => item.selected === true)?.value || ''
          }
        } catch {}

        this.setState({
          likesGrid: {
            visible: true,
            x,
            y,
            anchorHeight,
            topicId,
            floorId,
            formhash,
            value,
            likeType,
            offsets: {
              recommandPosition: offsets?.recommandPosition || '',
              x: offsets?.x || 0,
              y: offsets?.y || 0
            }
          }
        })
      },
      'likesGrid'
    )
  }

  /** 关闭回复表情选择弹出层 */
  closeLikesGrid = () => {
    this.likesMeasureId += 1
    this.overlayTimers.cancel('likesGrid')
    if (!this.state.likesGrid.visible) return

    this.setState({
      likesGrid: {
        visible: false,
        topicId: '' as TopicId,
        floorId: '',
        formhash: '',
        value: '',
        likeType: '',
        offsets: {
          recommandPosition: '',
          x: 0,
          y: 0
        }
      }
    })
  }

  /** 关闭条目缩略信息和回复表情选择弹出层 */
  closeAll = () => {
    this.closePopableSubject()
    this.closeLikesGrid()
  }

  /** ==================== likesUsers ==================== */
  /** 显示贴贴用户列表弹出层 */
  showLikesUsers = (list: any[], emoji: number) => {
    this.setState({
      likesUsers: {
        list,
        emoji
      }
    })

    setTimeout(() => {
      this.setState({
        likesUsers: {
          show: true
        }
      })
    }, 0)
  }

  /** 关闭贴贴用户列表弹出层 */
  closeLikesUsers = () => {
    this.setState({
      likesUsers: {
        show: false
      }
    })

    setTimeout(() => {
      this.setState({
        likesUsers: {
          list: [],
          emoji: 0
        }
      })
    }, 280)
  }

  /** ==================== manageModal ==================== */
  /** 存放提交全局条目管理后的回调 */
  private _manageModalSubmitCallback: (values?: SubmitManageModalValues) => any

  /** 显示全局条目管理 Modal */
  showManageModal = (
    {
      subjectId,
      title,
      desc = '',
      status,
      action = '看'
    }: {
      subjectId: SubjectId
      title: string
      desc?: string
      status: RatingStatus | CollectionStatus | ''
      action?: SubjectActions
    },
    screen = '',
    submitCallback?: (values?: SubmitManageModalValues) => any
  ) => {
    this.setState({
      manageModal: {
        visible: true,
        subjectId: subjectId || 0,
        title: title || '',
        desc: desc || '',
        status: status || '',
        action: action || '看',
        screen: screen || ''
      }
    })

    this._manageModalSubmitCallback = submitCallback
  }

  /** 关闭全局条目管理 Modal */
  closeManageModal = () => {
    if (!this.state.manageModal.visible) return

    this.setState({
      manageModal: {
        visible: false
      }
    })
    this._manageModalSubmitCallback = null
  }

  /** 暂时禁用提交全局条目管理 Modal */
  disabledManageModal = () => {
    this.setState({
      manageModal: {
        disabled: true
      }
    })
  }

  /** 恢复提交全局条目管理 Modal */
  enabledManageModal = () => {
    this.setState({
      manageModal: {
        disabled: false
      }
    })
  }

  /** 调用提交全局条目管理 Modal 回调 */
  callManageModalCallback = async (values: SubmitManageModalValues) => {
    try {
      if (typeof this._manageModalSubmitCallback === 'function') {
        await this._manageModalSubmitCallback(values)
      }
    } catch {}
  }

  /** 提交全局条目管理 Modal */
  submitManageModal = async (values: SubmitManageModalValues) => {
    const { visible, screen, subjectId, disabled } = this.state.manageModal
    if (!visible || disabled || subjectId !== values.subjectId) return 'failed' as const

    this.disabledManageModal()
    try {
      const result = await collectionStore.doUpdateCollection(values)
      if (result !== 'success') return result
      if (this.state.manageModal.subjectId === subjectId) await this.callManageModalCallback(values)
    } finally {
      this.enabledManageModal()
    }

    t('其他.管理条目', { subjectId, screen })
    this.preFlip(subjectId)
    const report = (error: unknown) => logger.error('UI', 'submitManageModal', error)
    collectionStore.fetchCollectionStatusQueue([subjectId]).catch(report)

    if (values.status !== MODEL_COLLECTION_STATUS.getValue<RatingStatus>('在看')) {
      // 不是在看的话要在进度中删掉对应条目信息
      userStore.removeCollection(values.subjectId)
    } else {
      // 在看的话要在进度中添加对应条目信息
      userStore.addCollection(values.subjectId).catch(report)
    }

    // 虽然 Flip 组件会通过 onAnimated 调用, 但是要保证之后无论如何都关闭动画
    setTimeout(() => {
      this.afterFlip()
    }, 4000)

    this.callWebhookCollection(values)
    return 'success' as const
  }

  /** ==================== flip ==================== */
  /** 设置允许全局开启翻转动画 */
  preFlip = (subjectId: SubjectId) => {
    this.setState({
      flip: {
        animate: true,
        subjectId,
        topicId: 0,
        floorId: 0,
        key: this.state.flip.key + 1
      }
    })
  }

  /** 设置允许全局开启翻转动画 */
  preFlipLikes = (topicId: TopicId | BlogId | SubjectId, floorId: Id) => {
    this.setState({
      flip: {
        animate: true,
        subjectId: 0,
        topicId,
        floorId,
        key: this.state.flip.key + 1
      }
    })
  }

  /** 关闭全局翻转动画 */
  afterFlip = () => {
    this.setState({
      flip: {
        animate: false,
        subjectId: 0,
        topicId: 0,
        floorId: 0
      }
    })
  }

  /** ==================== moreMenu ==================== */
  /** 显示「更多」菜单抽屉 */
  showMoreMenu = (all: boolean = false) => {
    this.setState({
      moreMenu: {
        visible: true,
        all
      }
    })
  }

  /** 隐藏「更多」菜单抽屉 */
  closeMoreMenu = () => {
    this.setState({
      moreMenu: {
        visible: false
      }
    })
  }

  /** ==================== linkModal ==================== */
  /** 显示剪贴板识别弹窗 */
  showLinkModal = (link: string = '') => {
    this.setState({
      linkModal: {
        visible: true,
        link
      }
    })
  }

  /** 隐藏剪贴板识别弹窗 */
  closeLinkModal = () => {
    this.setState({
      linkModal: {
        visible: false
      }
    })
  }

  /** 更新剪贴板识别弹窗输入 */
  setLinkModalText = (link: string) => {
    this.setState({
      linkModal: {
        link
      }
    })
  }

  /** 提交剪贴板识别弹窗 */
  submitLinkModal = () => {
    let { link } = this.linkModal
    if (!link.length) {
      info('请输入链接')
      return
    }

    if (link.includes('替换')) {
      info('请把链接中的[替换ID]覆盖为指定的用户ID')
      return
    }

    if (!(link.includes('http://') || link.includes('https://'))) {
      link = `https://${link}`
    }

    const urls = matchBgmUrl(link, true) || []
    const url = urls[0]
    if (!url) {
      info('链接不符合格式')
      return
    }

    this.setState({
      linkModal: {
        visible: false,
        link: ''
      }
    })
    setTimeout(() => {
      appNavigate(url, navigationReference())
    }, 800)

    t('发现.剪贴板', {
      link
    })
  }

  /** ==================== webhook ==================== */
  /** 更新收藏时间线的 webhook */
  callWebhookCollection = (values: SubmitManageModalValues) => {
    setTimeout(async () => {
      let subject = subjectStore.subject(values.subjectId)
      if (!subject._loaded) await subjectStore.fetchSubject(values.subjectId)

      subject = subjectStore.subject(values.subjectId)
      if (!subject._loaded) return false

      webhookCollection(values, subject, userStore.userInfo)
    }, 0)
  }
}
