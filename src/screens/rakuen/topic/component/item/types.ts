/*
 * @Author: czy0729
 * @Date: 2025-10-15 04:59:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import type { CommentsItemWithSub } from '@stores/rakuen/types'
import type { RenderItem } from '@types'
import type { Ctx, HandleShowFixedTextarea } from '../../types'

export type Props = RenderItem<
  CommentsItemWithSub,
  {
    /** 跳转事件 */
    event: {
      id: '帖子.跳转'
      data: { topicId: Ctx['$']['topicId'] }
    }

    /** 提醒定位的楼层 id */
    postId: Ctx['$']['postId']

    /** 楼主 id */
    authorId: Ctx['$']['topic']['userId']

    /** 显示底部输入框 */
    onShowFixedTextarea: HandleShowFixedTextarea
  }
>
