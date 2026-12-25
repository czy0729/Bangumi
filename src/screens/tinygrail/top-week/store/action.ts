/*
 * @Author: czy0729
 * @Date: 2025-07-26 21:40:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:00:00
 */
import { tinygrailStore } from '@stores'
import { feedback } from '@utils'
import { COVER_BATCH_SIZE, MAX_PREV } from '../ds'
import { pickTempleCover } from '../utils'
import Fetch from './fetch'

export default class Action extends Fetch {
  loadSeq = 0

  /** 正在补取塔图的角色 -> 发起请求时的 seq */
  coverPending = new Map<number, number>()

  /** 已请求过且确认无塔图的角色, 避免重复补取 */
  coverChecked = new Set<number>()

  /** 补取接口未附带塔图的角色圣殿封面 */
  loadMissingCovers = async (prev: number, seq: number) => {
    if (seq !== this.loadSeq) return

    const source = prev ? this.topWeekHistory : this.topWeek
    const covers = this.state.covers
    const ids = (source?.list || [])
      .filter(
        item =>
          !item.cover &&
          !covers[item.id] &&
          !this.coverChecked.has(item.id) &&
          this.coverPending.get(item.id) !== seq
      )
      .map(item => item.id)
    if (!ids.length) return

    ids.forEach(id => this.coverPending.set(id, seq))
    try {
      for (let i = 0; i < ids.length; i += COVER_BATCH_SIZE) {
        if (seq !== this.loadSeq) return

        const batch = ids.slice(i, i + COVER_BATCH_SIZE)
        const results = await Promise.all(
          batch.map(async id => {
            const data = await tinygrailStore.fetchCharaTemple(id)
            return {
              id,
              cover: pickTempleCover(data?.list),
              resolved: !!data?._loaded || !!data?.list?.length
            }
          })
        )
        if (seq !== this.loadSeq) return

        const nextCovers = { ...this.state.covers }
        results.forEach(({ id, cover, resolved }) => {
          if (cover) nextCovers[id] = cover
          if (resolved) this.coverChecked.add(id)
        })
        this.setState({ covers: nextCovers })
      }
    } finally {
      ids.forEach(id => {
        if (this.coverPending.get(id) === seq) this.coverPending.delete(id)
      })
    }
  }

  /** 加载当前选中周次 */
  loadList = async () => {
    const seq = ++this.loadSeq
    const { prev } = this.state

    if (prev === 0) {
      await this.fetchTopWeek()
    } else {
      await this.fetchTopWeekHistory()
    }

    if (seq !== this.loadSeq) return

    void this.loadMissingCovers(prev, seq)
  }

  onSubtractDay = (step: 1 | -1) => {
    const prev = Math.min(MAX_PREV, Math.max(this.state.prev + step, 0))
    if (prev !== this.state.prev) {
      this.setState({ prev })
      this.loadList()
    }
    feedback(true)
  }
}