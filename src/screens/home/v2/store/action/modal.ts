/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页收藏管理 Modal 显隐
 */
import { t } from '@utils/fetch'
import { EXCLUDE_STATE } from '../ds'
import Base from './base'

import type { SubjectId } from '@types'

export default class Modal extends Base {
  /** 显示收藏管理 Modal */
  showManageModal = (subjectId: SubjectId, modal?: typeof EXCLUDE_STATE.modal) => {
    this.setState({
      visible: true,
      subjectId,
      // 显式带上 action 键: 未传时置空, 由弹窗按条目类型推导, 避免合并时残留上一次的值
      modal: modal ? { ...EXCLUDE_STATE.modal, ...modal } : EXCLUDE_STATE.modal
    })

    t('首页.显示收藏管理', {
      subjectId
    })
  }

  /** 隐藏收藏管理 Modal */
  closeManageModal = () => {
    this.setState({
      visible: false,
      modal: EXCLUDE_STATE.modal
    })
  }
}
