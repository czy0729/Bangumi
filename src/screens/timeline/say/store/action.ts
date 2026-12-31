/*
 * @Author: czy0729
 * @Date: 2024-08-23 10:43:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-30 19:08:04
 *
 * 吐槽页业务逻辑
 */
import { timelineStore, userStore } from '@stores'
import { feedback, info, sleep, updateVisibleBottom } from '@utils'
import { t } from '@utils/fetch'
import { webhookSay } from '@utils/webhooks'
import { IOS } from '@constants'
import i18n from '@constants/i18n'
import Fetch from './fetch'
import { parseStatus } from './utils'
import { DELAY_FETCH_TIMELINE, DELAY_SCROLL } from './ds'

import type { Navigation, UserId } from '@types'

export default class Action extends Fetch {
  /** 滚动到底 */
  scrollToBottom = (animated = false) => {
    const scrollView = this.scrollViewRef
    if (scrollView?.scrollToOffset) {
      setTimeout(() => {
        try {
          scrollView.scrollToOffset({
            animated,
            offset: 0
          })
        } catch {}
      }, DELAY_SCROLL)
    }
  }

  /** 滚动到顶 */
  scrollToTop = (animated = false) => {
    const scrollView = this.scrollViewRef
    if (scrollView?.scrollToEnd) {
      setTimeout(() => {
        try {
          scrollView.scrollToEnd({
            animated
          })
        } catch {}
      }, DELAY_SCROLL)
    }
  }

  /** 收起评论框 */
  closeFixedTextarea = () => {
    t('吐槽.显示评论框')
  }

  /** 输入框变化 */
  onChange = (value: string) => {
    this.setState({
      value
    })
  }

  /** 长按 at 某人 */
  at = (id: UserId) => {
    this.setState({
      value: `${this.state.value} @${id} `,
      cursorEnd: this.state.cursorEnd + 1
    })

    t('吐槽.at', {
      id
    })
  }

  /** 提交 */
  doSubmit = async (content: string, navigation: Navigation) => {
    const { formhash, isNew } = this
    if (!formhash) {
      info(`获取表单授权码失败，请检查${i18n.login()}状态`)
      return false
    }

    t(isNew ? '吐槽.新吐槽' : '吐槽.回复吐槽')
    const response = isNew
      ? await timelineStore.doSay({ content, formhash })
      : await timelineStore.doReply({ id: String(this.id).split('#')[0], content, formhash })
    if (response == null || (IOS && parseStatus(response) !== 'ok')) {
      info('操作失败，或登录状态已过期')
      t('吐槽.回复失败')
      return false
    }

    if (isNew) return (current: boolean) => this.onSaySuccess(navigation, current)
    return async () => {
      await this.fetchSay()
      feedback()
    }
  }

  /** 新吐槽成功 */
  private onSaySuccess = async (navigation: Navigation, current: boolean) => {
    const { onNavigationCallback } = this.params
    feedback()
    info('吐槽成功')
    if (current) navigation.goBack()

    await Promise.all([onNavigationCallback?.(true), this.notifySay()])
  }

  private notifySay = async () => {
    await sleep(DELAY_FETCH_TIMELINE)
    const data = await this.fetchTimeline()
    const item = data?.list?.[0]
    if (item?.clearHref) {
      webhookSay(
        {
          content: item?.reply?.content,
          url: item?.reply?.url
        },
        userStore.userInfo
      )
    }
  }

  /** 更新可视范围底部 y */
  onScroll = updateVisibleBottom.bind(this)
}
