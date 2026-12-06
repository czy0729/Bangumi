/*
 * @Author: czy0729
 * @Date: 2025-06-09 14:51:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 13:00:00
 *
 * 图集数据请求
 */
import { monoStore } from '@stores'
import { getTimestamp, info, throttle } from '@utils'
import { get, update } from '@utils/kv'
import { D7 } from '@constants'
import { TEXT_FETCHING_ABORT, TEXT_FETCHING_WAIT } from '../ds'
import { encodeKey, processImages, src, tag } from '../utils'
import Computed from './computed'

import type { Id } from '@types'
import type { ResultData } from '@utils/kv/type'
import type { List, Srcs } from '../types'

/** 此功能必须完成一次完整的请求流程, 才允许进行下一次流程 */
let globalFetching = false

export default class Fetch extends Computed {
  checkGlobalFetching = () => {
    return globalFetching
  }

  updateProgress = throttle((percent: string) => {
    this.setState({
      percent
    })
  }, 800)

  /** 获取列表数据 */
  fetchList = async (forceRefresh: boolean = false) => {
    if (!forceRefresh && this.list.length) {
      if (this.list.every(item => !!item.tags)) return true
    }

    if (this.state.fetching) {
      info(TEXT_FETCHING_WAIT)
      return false
    }

    if (globalFetching) {
      info(TEXT_FETCHING_ABORT)
      return false
    }

    const { page } = this.state
    const key = `pic_error_${this.keyword}` as const
    if (!forceRefresh) {
      const check = await get<ResultData>(encodeKey(key))
      if (check?.ts && Number(check.ts) && getTimestamp() - Number(check.ts) <= D7) {
        this.setState({
          empty: true
        })
        if (page === 1) monoStore.updatePicTotal(this.keyword, 0)
        return false
      }
    }

    this.setState({
      fetching: true,
      percent: ''
    })

    globalFetching = true

    let result: Awaited<ReturnType<typeof tag>>
    try {
      result = await tag(
        this.keyword,
        page,
        this.onListProgress,
        this.onSrcsProgress,
        forceRefresh
      )
    } catch {
      this.setState({
        fetching: false,
        percent: ''
      })
      return false
    } finally {
      globalFetching = false
    }

    if (!result) {
      this.setState({
        fetching: false,
        percent: '',
        empty: true
      })

      // 只有解析确认无结果 (null) 才写 7 天缓存, 请求失败 (false) 下次仍会重试
      if (page === 1 && result === null) {
        update(encodeKey(key), {
          ts: getTimestamp()
        })
        monoStore.updatePicTotal(this.keyword, 0)
      }
      return false
    }

    const { list, pagination } = result
    this.setState({
      list: {
        [page]: processImages(list),
        _loaded: getTimestamp()
      },
      pageTotal: pagination.pageTotal,
      percent: '',
      fetching: false
    })
    this.save()
  }

  /** 获取实际地址 */
  fetchSrcs = async (ids?: Id[]) => {
    const fetchIds = ids || this.list.filter(item => !this.image(item.id)).map(item => item.id)
    if (!fetchIds.length) return true

    if (this.state.fetching) {
      info(TEXT_FETCHING_WAIT)
      return false
    }

    if (globalFetching) {
      info(TEXT_FETCHING_ABORT)
      return false
    }

    this.setState({
      fetching: true,
      percent: ''
    })

    globalFetching = true

    try {
      const srcs = await src(fetchIds, this.onSrcsProgress)
      this.setState({
        srcs
      })
      this.save()
    } finally {
      globalFetching = false
      this.setState({
        fetching: false,
        percent: ''
      })
    }
  }

  /** 提前更新列表数据 */
  onListProgress = (data: List, percent: string) => {
    this.setState({
      list: {
        [this.state.page]: processImages(data),
        _loaded: getTimestamp()
      }
    })

    if (percent) this.updateProgress(percent)
  }

  /** 提前更新实际地址数据 */
  onSrcsProgress = (data: Srcs, percent: string) => {
    this.setState({
      srcs: data
    })

    // percent 为空表示这一批请求结束, 才需要落盘
    if (percent) {
      this.updateProgress(percent)
      return
    }

    this.save()
  }
}
