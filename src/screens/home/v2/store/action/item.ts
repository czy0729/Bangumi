/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:39:25
 *
 * 首页条目操作: 展开收起 / 置顶 / 全部展开关闭 / 格子布局选择
 */
import { subjectStore } from '@stores'
import { logger } from '@utils/dev'
import { t } from '@utils/fetch'
import { MODEL_SUBJECT_TYPE } from '@constants'
import { NAMESPACE, STATE } from '../ds'
import Modal from './modal'

import type { SubjectId } from '@types'

export default class Item extends Modal {
  /** 展开或收起 Item */
  itemToggleExpand = (subjectId: SubjectId) => {
    const state = this.itemState(subjectId)
    const { expand } = state
    this.setState({
      item: {
        [subjectId]: {
          ...state,
          expand: !expand
        }
      }
    })
    this.save()

    if (!expand) {
      // 展开是无条件刷新时机: this.fetchSubject 带 6 小时节流闸门, 闸门内新放送的话不会出现,
      // 这里直接请求条目数据保证章节列表与收视进度即时可见
      const generation = this.queueGeneration
      const key = this.getFetchingSubjectKey()
      this.setFetchingSubjectId(key, subjectId, generation)
      subjectStore
        .fetchSubject(subjectId)
        .catch(error => {
          logger.error(NAMESPACE, 'itemToggleExpand', error)
        })
        .finally(() => {
          this.setFetchingSubjectId(key, 0, generation)
        })
      this.fetchUserProgress(subjectId)
    }

    t('首页.展开或收起条目', {
      subjectId
    })
  }

  /** 置顶或取消置顶 Item */
  itemToggleTop = (subjectId: SubjectId, isTop?: boolean) => {
    const { top } = this.state
    const _top = [...top]
    const index = _top.indexOf(subjectId)
    if (index === -1) {
      _top.push(subjectId)
    } else {
      _top.splice(index, 1)

      // 再置顶
      if (isTop) _top.push(subjectId)
    }

    this.setState({
      top: _top
    })
    this.save()

    t('首页.置顶或取消置顶', {
      subjectId,
      isTop
    })
  }

  /** 全部展开 (书籍不展开, 展开就收不回去了) */
  expandAll = () => {
    const item = {}
    this.collection.list.forEach(({ subject_id: subjectId, subject }) => {
      const type = MODEL_SUBJECT_TYPE.getTitle(subject.type)
      if (type !== '书籍') {
        item[subjectId] = {
          expand: true,
          doing: false
        }
      }
    })
    this.setState({
      item
    })
    this.save()

    t('首页.全部展开')
  }

  /** 全部关闭 */
  closeAll = () => {
    this.clearState('item')
    this.save()

    t('首页.全部关闭')
  }

  /** 格子布局条目选择 */
  selectGridSubject = (subjectId: SubjectId, grid?: typeof STATE.grid) => {
    this.setState({
      current: subjectId,
      grid: grid || STATE.grid
    })
    this.fetchSubject(subjectId)
    this.fetchUserProgress(subjectId)
    this.save()

    t('首页.格子布局条目选择', {
      subjectId
    })
  }
}
