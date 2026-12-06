/*
 * @Author: czy0729
 * @Date: 2024-05-16 19:56:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 12:00:00
 *
 * 超展开页业务逻辑
 */
import { rakuenStore, userStore } from '@stores'
import { confirm, confirmDanger, feedback, info, updateVisibleBottom } from '@utils'
import { getBucketId } from '@utils/bucket'
import { logger } from '@utils/dev'
import { t } from '@utils/fetch'
import {
  LIMIT_TOPIC_PUSH,
  MODEL_RAKUEN_TYPE_ALL,
  MODEL_RAKUEN_TYPE_EP,
  MODEL_RAKUEN_TYPE_GROUP,
  MODEL_RAKUEN_TYPE_MONO,
  MODEL_RAKUEN_TYPE_SUBJECT,
  TEXT_MENU_BLOCK,
  TEXT_MENU_IGNORE
} from '@constants'
import { parseReplies } from '@screens/rakuen/utils'
import { PREFETCH_COUNT, TEXT_PREFIX_BLOCK, TEXT_PREFIX_ENTER } from '../ds'
import Fetch from './fetch'
import { getDataSourceKey, isMyReplyType } from './utils'
import { INIT_PREFETCH_STATE, VIEW_OFFSET_TOP } from './ds'

import type { ScrollToIndex } from '@components'
import type { RakuenItem } from '@stores/rakuen/types'
import type {
  MonoId,
  Navigation,
  RakuenTypeAll,
  RakuenTypeAllCn,
  RakuenTypeEp,
  RakuenTypeEpCn,
  RakuenTypeGroup,
  RakuenTypeGroupCn,
  RakuenTypeMono,
  RakuenTypeMonoCn,
  RakuenTypeSubject,
  RakuenTypeSubjectCn,
  TopicId,
  UserId
} from '@types'

export default class Action extends Fetch {
  private retriedKey = ''

  /** 标签页切换 */
  onChange = (page: number, triggerFetch: boolean = true) => {
    t('超展开.标签页切换', {
      page
    })

    this.setState({
      page
    })
    if (triggerFetch) void this.shouldFetchRakuen(page)
  }

  /** 超展开列表 */
  shouldFetchRakuen = async (page: number) => {
    const type = this.type(page)
    const key = getDataSourceKey(type)
    if (key) {
      const needsAccount = isMyReplyType(type)
      if (needsAccount && !userStore.myId) {
        this.save()
        return
      }

      const { _loaded, _userId, _source, _error } = this.state.wataame
      const accountMismatch = needsAccount && _userId !== userStore.myId
      const shouldRetry = _error && this.retriedKey !== key
      if (!_loaded || shouldRetry || accountMismatch || _source !== key) {
        if (shouldRetry) this.retriedKey = key
        await this.fetchRakuen()
      }
      this.save()
      return
    }

    const { _loaded, list } = this.rakuen(type)
    if (!_loaded || list.length === 0) await this.fetchRakuen()
    this.save()
  }

  /** 全部菜单点击 */
  onAllMenuPress = (title: RakuenTypeAllCn) => {
    t('超展开.全部菜单点击', {
      title
    })

    this.setState({
      all: MODEL_RAKUEN_TYPE_ALL.getValue<RakuenTypeAll>(title)
    })
    this.fetchRakuen()
    this.save()
  }

  /** 小组菜单点击 */
  onGroupMenuPress = (title: RakuenTypeGroupCn) => {
    t('超展开.小组菜单点击', {
      title
    })

    this.setState({
      group: MODEL_RAKUEN_TYPE_GROUP.getValue<RakuenTypeGroup>(title)
    })
    this.fetchRakuen()
    this.save()
  }

  /** 条目菜单点击 */
  onSubjectMenuPress = (title: RakuenTypeSubjectCn) => {
    t('超展开.条目菜单点击', {
      title
    })

    this.setState({
      subject: MODEL_RAKUEN_TYPE_SUBJECT.getValue<RakuenTypeSubject>(title)
    })
    this.fetchRakuen()
    this.save()
  }

  /** 章节菜单点击 */
  onEpMenuPress = (title: RakuenTypeEpCn) => {
    t('超展开.章节菜单点击', {
      title
    })

    this.setState({
      ep: MODEL_RAKUEN_TYPE_EP.getValue<RakuenTypeEp>(title)
    })
    this.fetchRakuen()
    this.save()
  }

  /** 人物菜单点击 */
  onMonoMenuPress = (title: RakuenTypeMonoCn) => {
    t('超展开.人物菜单点击', {
      title
    })

    this.setState({
      mono: MODEL_RAKUEN_TYPE_MONO.getValue<RakuenTypeMono>(title)
    })
    this.fetchRakuen()
    this.save()
  }

  /** 项额外点击 */
  onExtraSelect = (
    title: string,
    values: {
      groupHref?: string
      groupCn?: string
      topicId?: string
      userName?: string
      userId?: UserId
      href?: string
    },
    navigation: Navigation
  ) => {
    const eventId = '超展开.项额外点击'
    let subjectId: string
    let groupId: string
    let monoId: MonoId

    switch (title) {
      case `${TEXT_PREFIX_ENTER}小组`:
        groupId = values.groupHref.replace('/group/', '')
        t(eventId, {
          title,
          groupId
        })

        navigation.push('Group', {
          groupId,
          _title: values.groupCn
        })
        break

      case `${TEXT_PREFIX_ENTER}条目`:
        subjectId = values.groupHref?.replace('/subject/', '')
        if (!subjectId) break

        t(eventId, {
          title,
          subjectId
        })

        navigation.push('Subject', {
          subjectId
        })
        break

      case `${TEXT_PREFIX_ENTER}人物`:
        monoId = values.topicId.replace('prsn/', 'person/').replace('crt/', 'character/') as MonoId
        t(eventId, {
          title,
          monoId
        })

        navigation.push('Mono', {
          monoId
        })
        break

      case `${TEXT_PREFIX_BLOCK}小组`:
      case `${TEXT_PREFIX_BLOCK}条目`:
      case `${TEXT_PREFIX_BLOCK}人物`:
        confirmDanger(`确定${title}？`, () => {
          t(eventId, {
            title,
            groupCn: values.groupCn
          })

          rakuenStore.addBlockGroup(values.groupCn)
          info(`已屏蔽 ${values.groupCn}`)
        })
        break

      case TEXT_MENU_BLOCK:
        confirmDanger(
          `屏蔽来自 ${values?.userName}@${values?.userId} 的包括条目评论、时间胶囊、超展开相关信息，确定？`,
          () => {
            t(eventId, {
              title,
              userName: values.userName
            })

            rakuenStore.addBlockUser(`${values.userName}@${values.userId}`)
            info(`已屏蔽 ${values.userName}`)
          }
        )
        break

      case TEXT_MENU_IGNORE:
        confirmDanger(
          `与 ${values.userName} 绝交（不再看到用户的所有话题、评论、日志、私信、提醒）？`,
          async () => {
            if (!rakuenStore.formhash) await rakuenStore.fetchPrivacy()

            rakuenStore.doBlockUser(
              {
                keyword: String(values.userId)
              },
              async () => {
                t('空间.绝交')

                info('已添加绝交')
                feedback()
                rakuenStore.fetchPrivacy()
              },
              () => {
                info('添加失败，或登录状态已过期')
              }
            )
          }
        )
        break

      default:
        break
    }
  }

  /** 获取未读帖子的id, 数据来自网页解析, 逐条防御脏数据 */
  getUnreadTopicIds = async (list: RakuenItem[] = []) => {
    const ids: TopicId[] = []
    for (const item of list) {
      try {
        // 需要检查回复数是否小于LIMIT_TOPIC_PUSH
        // replies: (+1)
        const count = parseReplies(item.replies)
        if (count !== undefined && count <= LIMIT_TOPIC_PUSH) {
          const id = String(item.href).replace('/rakuen/topic/', '') as TopicId
          // 桶可能尚未读回, 先同步 init 再判, 避免已缓存帖子被误判未读
          await rakuenStore.init(`topic${getBucketId(id)}`)
          if (!rakuenStore.topic(id)._loaded) {
            ids.push(id)
          }
        }
      } catch (error) {
        // do nothing
      }
    }
    return ids
  }

  /** 预读取未读帖子内容 */
  prefetchConfirm = async () => {
    const { page } = this.state
    const type = this.type(page)
    const { list } = this.rakuen(type)
    const ids = await this.getUnreadTopicIds(list)

    if (!ids.length) {
      info('当前没有未读取数据的帖子')
      return
    }

    confirm(
      `当前 ${ids.length} 个未读帖子，1次操作最多缓存前 ${PREFETCH_COUNT} 个，建议在WIFI下进行，确定？`,
      () => this.prefetch(ids),
      '缓存未读帖子'
    )
  }

  /** 预读取帖子内容 */
  prefetch = async (ids: TopicId[] = []) => {
    if (!ids.length) return

    t('超展开.预读取', {
      length: ids.length
    })

    const _ids = ids.slice(0, PREFETCH_COUNT)
    let prefetchCurrent = 0
    this.setState({
      prefetching: true,
      prefetchTotal: _ids.length,
      prefetchCurrent
    })

    try {
      for (const topicId of _ids) {
        const { prefetching } = this.state

        // 这里需要能中断, 所以就不用 queue 了
        if (prefetching) {
          info(`缓存中... ${prefetchCurrent}`)

          try {
            await rakuenStore.fetchTopic({
              topicId
            })
          } catch {
            /** 单个帖子失败不中断余下缓存 */
          }

          prefetchCurrent += 1
          this.setState({
            prefetchCurrent
          })
        }
      }
    } finally {
      this.setState({
        ...INIT_PREFETCH_STATE
      })
    }
    info('缓存完毕')
  }

  /** 取消预读取 */
  cancelPrefetch = () => {
    t('超展开.取消预读取')

    this.setState({
      ...INIT_PREFETCH_STATE
    })
  }

  scrollToIndex: Record<number, ScrollToIndex> = {}

  /** 底部 TabBar 再次点击滚动到顶并刷新数据 */
  connectRef = (ref: { scrollToIndex: ScrollToIndex }, index: number) => {
    this.scrollToIndex[index] = ref?.scrollToIndex
  }

  /** 刷新到顶 */
  onRefreshThenScrollTop = async () => {
    try {
      const { page } = this.state
      if (typeof this.scrollToIndex[page] === 'function') {
        t('其他.刷新到顶', {
          screen: 'Rakuen'
        })

        this.scrollToIndex[page]({
          animated: true,
          index: 0,
          viewOffset: VIEW_OFFSET_TOP
        })

        await this.onHeaderRefresh()
        feedback()
      }
    } catch (error) {
      logger.error('Rakuen', 'onRefreshThenScrollTop', error)
    }
  }

  /** 上滑加载更多, 仅 wataame 数据源有分页 */
  onFooterRefresh = () => {
    const type = this.type(this.state.page)
    const key = getDataSourceKey(type)
    if (!key) return Promise.resolve(this.state.wataame)

    return this.fetchWataameMore(key)
  }

  /** 更新可视范围底部 y */
  onScroll = updateVisibleBottom.bind(this)
}
