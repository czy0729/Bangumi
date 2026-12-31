/*
 * @Author: czy0729
 * @Date: 2026-10-30 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-19 22:14:06
 *
 * 帖子回复相关动作
 */
import { rakuenStore } from '@stores'
import { decodeHTMLEntities, feedback, info, removeHTMLTag } from '@utils'
import { t } from '@utils/fetch'
import { HOST } from '@constants'
import i18n from '@constants/i18n'
import { isReplySuccess } from '../../utils'
import Fetch from './fetch'

import type { Id, TopicType } from '@types'
import type { RakuenReplyType } from '@constants/html/types'

export default class Reply extends Fetch {
  /** 显示评论框 */
  showFixedTextarea = (
    username: string,
    replySub: string,
    message: string,
    msg: string = '',
    replyFloor: string = ''
  ) => {
    t('帖子.显示评论框', {
      topicId: this.topicId
    })

    // 预览可展示 msg，但只有子楼层的 message 参与提交引用。
    const body = message || msg
    let placeholder = '回复'
    if (username) placeholder += ` ${username}`
    if (body) {
      const _message = decodeHTMLEntities(body).replace(
        /<div class="quote"><q>[\s\S]*?<\/q><\/div>/,
        ''
      )
      let comment = decodeHTMLEntities(removeHTMLTag(_message, false))
      if (comment.length >= 64) comment = `${comment.slice(0, 64)}...`
      if (comment) placeholder += ` 说：${comment}`
    }

    this.editRequest++
    this.setState({
      editPostId: '',
      placeholder,
      replyUsername: username,
      replyFloor,
      replySub,
      message
    })
  }

  private editRequest = 0

  /** 收起评论框 */
  closeFixedTextarea = () => {
    this.editRequest++
    this.setState({
      placeholder: '',
      replyUsername: '',
      replyFloor: '',
      replySub: '',
      message: '',
      editPostId: ''
    })
  }

  /** 显示编辑评论框 */
  showFixedTextareaEdit = async (postId: Id, showFixedTextareCallback: () => void) => {
    const request = ++this.editRequest
    const value = await rakuenStore.fetchTopicEdit(
      postId,
      String(this.topicId).split('/')?.[0] as TopicType
    )
    if (request !== this.editRequest) return
    if (value === true) {
      info('此楼层不再允许修改，可能已被回复过')
      return
    }

    if (!value) {
      info('未能获取到回复内容，请重试')
      return
    }

    this.setState({
      placeholder: '',
      replyUsername: '',
      replyFloor: '',
      replySub: '',
      message: '',
      editPostId: postId,
      value
    })
    showFixedTextareCallback()
  }

  /** 输入框变化 */
  onChange = (value: string) => {
    this.setState({
      value
    })
  }

  /** 提交回复 */
  doSubmit = async (content: string) => {
    if (!this.topic.formhash) {
      info(`表单验证码为空，${i18n.login()}可能过期了`)
      return false
    }
    let type: RakuenReplyType
    if (this.topicId.includes('group/')) {
      type = 'group/topic'
    } else if (this.topicId.includes('subject/')) {
      type = 'subject/topic'
    } else if (this.topicId.includes('ep/')) {
      type = 'subject/ep'
    } else if (this.topicId.includes('crt/')) {
      type = 'character'
    } else if (this.topicId.includes('prsn/')) {
      type = 'person'
    } else {
      return false
    }

    const { replySub, editPostId } = this.state
    const response = editPostId
      ? await this.doEditReply(editPostId, content)
      : replySub
      ? await this.doReplySub(content, type)
      : await this.doReply(content, type)
    const success = isReplySuccess(response, !!editPostId)
    if (!success) {
      t('帖子.回复失败', { topicId: this.topicId })
      info('回复失败，或登录状态已过期')
      if (response != null) this.fetchTopic()
      return false
    }
    return async () => {
      feedback()
      await this.fetchTopic()
    }
  }

  /** 编辑回复 */
  doEditReply = (postId: Id, content: string) => {
    t('帖子.编辑回复', {
      topicId: this.topicId,
      postId
    })

    return rakuenStore.doEditReply({
      postId,
      topicType: String(this.topicId).split('/')?.[0] as TopicType,
      content,
      formhash: this.topic.formhash
    })
  }

  /** 回复 */
  doReply = (content: string, type: RakuenReplyType) => {
    t('帖子.回复', {
      topicId: this.topicId,
      sub: false
    })

    return rakuenStore.doReply({
      type,
      topicId: this.topicId.match(/\d+/g)[0],
      content,
      formhash: this.topic.formhash
    })
  }

  /** 回复子回复 */
  doReplySub = (content: string, type: RakuenReplyType) => {
    const { formhash } = this.topic

    t('帖子.回复', {
      topicId: this.topicId,
      sub: true
    })

    const { replyUsername, replySub, message } = this.state
    const [, topicId, related, , subReplyUid, postUid] = replySub.split(',')
    let _content = content
    if (message) {
      const _message = decodeHTMLEntities(message).replace(
        /<div class="quote"><q>[\s\S]*?<\/q><\/div>/,
        ''
      )
      _content = `[quote][b]${replyUsername}[/b] 说: ${removeHTMLTag(
        _message,
        false
      )}[/quote]\n${content}`
    }

    return rakuenStore.doReply({
      type,
      content: _content,
      formhash,
      topicId: String(topicId || '').trim(),
      related: String(related || '').trim(),
      sub_reply_uid: String(subReplyUid || '').trim(),
      post_uid: String(postUid || '').trim()
    })
  }

  /** 删除回复 */
  doDeleteReply = (url: string) => {
    if (!url) return

    t('帖子.删除回复', {
      topicId: this.topicId
    })

    rakuenStore.doDeleteReply(
      {
        url: `${HOST}/${url}`
      },
      () => {
        feedback()
        info('已删除')
        this.fetchTopic()
      }
    )
  }
}
