/*
 * @Author: czy0729
 * @Date: 2024-06-21 05:20:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-23 11:00:00
 *
 * 回复动作: 提交 / 编辑 / 子回复 / 删除
 */
import { rakuenStore } from '@stores'
import { feedback, info, removeHTMLTag } from '@utils'
import { t } from '@utils/fetch'
import { decodeHTMLEntities } from '@utils/thirdParty/html'
import { HOST } from '@constants'
import { isReplySuccess } from '../../../utils'
import Ui from './ui'

import type { Id, TopicId } from '@types'

export default class Reply extends Ui {
  /** 提交回复 */
  doSubmit = async (content: string) => {
    if (!this.blog.formhash) {
      info('获取表单授权码失败')
      return false
    }
    const { replySub, editPostId } = this.state
    const response = editPostId
      ? await this.doEditReply(editPostId, content)
      : replySub
      ? await this.doReplySub(content)
      : await this.doReply(content)
    const success = isReplySuccess(response, !!editPostId)
    if (!success) {
      t('日志.回复失败', { blogId: this.blogId })
      info('回复失败，请重试')
      if (response != null) this.fetchBlog()
      return false
    }
    return async () => {
      feedback()
      await this.fetchBlog()
    }
  }

  /** 回复 */
  doReply = (content: string) => {
    t('日志.回复', {
      blogId: this.blogId,
      sub: false
    })

    const { formhash } = this.blog
    return rakuenStore.doReplyBlog({
      blogId: this.blogId.match(/\d+/g)[0] as TopicId,
      content,
      formhash
    })
  }

  /** 编辑回复 */
  doEditReply = (postId: Id, content: string) => {
    const { formhash } = this.blog
    return rakuenStore.doEditReply({ postId, topicType: 'blog', content, formhash })
  }

  /** 回复子回复 */
  doReplySub = (content: string) => {
    t('日志.回复', {
      blogId: this.blogId,
      sub: true
    })

    const { replyUsername, replySub, message } = this.state
    const { formhash } = this.blog
    const [, blogId, related, , subReplyUid, postUid] = replySub.split(',')
    let _content = content
    if (message) {
      const _message = decodeHTMLEntities(message).replace(
        /<div class="quote"><q>[\s\S]*?<\/q><\/div>/,
        ''
      )
      _content = `[quote][b]${replyUsername}[/b] 说: ${removeHTMLTag(_message)}[/quote]\n${content}`
    }
    return rakuenStore.doReplyBlog({
      content: _content,
      formhash,
      blogId: String(blogId || '').trim() as TopicId,
      related: String(related || '').trim(),
      sub_reply_uid: String(subReplyUid || '').trim(),
      post_uid: String(postUid || '').trim()
    })
  }

  /** 删除回复 */
  doDeleteReply = (url: string) => {
    if (!url) return

    t('日志.删除回复', {
      blogId: this.blogId
    })

    rakuenStore.doDeleteReplyBlog(
      {
        url: `${HOST}/${url}`
      },
      () => {
        feedback()
        info('已删除')
        this.fetchBlog()
      }
    )
  }
}
