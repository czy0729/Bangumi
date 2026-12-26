/*
 * @Author: czy0729
 * @Date: 2024-12-26 01:08:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-19 22:25:52
 */
import { tinygrailStore } from '@stores'
import { alert, feedback, info, toFixed } from '@utils'
import { t } from '@utils/fetch'
import { ITEMS_TYPE } from '@tinygrail/_/characters-modal'
import Fetch from './fetch'

import type { FnParams, Override } from '@types'
import type { ItemsType, ItemUseParams } from '../types'
export default class Action extends Fetch {
  /** 打开道具模态框 */
  onShowModal = (title: string) => {
    return this.setState({
      title,
      visible: true
    })
  }

  /** 关闭道具模态框 */
  onCloseModal = () => {
    return this.setState({
      visible: false
    })
  }

  /** 记忆上一次道具使用方式 */
  memoItemUsed = (
    params: Override<
      ItemUseParams,
      {
        type: ItemsType
        leftItem?: any
        rightItem?: any
      }
    >
  ) => {
    const { type, leftItem, rightItem, ...other } = params
    this.setState({
      memoItemUsed: {
        ...this.memoItemUsed,
        [type]: {
          ...other,
          monoName: leftItem?.name || '',
          monoAvatar: leftItem?.cover || leftItem?.icon || '',
          monoLv: leftItem?.cLevel || leftItem?.level || 0,
          toMonoName: rightItem?.name || '',
          toMonoAvatar: rightItem?.cover || rightItem?.icon || '',
          toMonoLv: rightItem?.cLevel || rightItem?.level || 0
        }
      }
    })
    this.save()
  }

  /** 使用道具 */
  doUse = async (
    params: Override<
      ItemUseParams,
      {
        leftItem?: any
        rightItem?: any
      }
    >,
    memo = true
  ) => {
    try {
      const { title, monoId, toMonoId, amount, isTemple, isDownSacrifices } = params
      const type = ITEMS_TYPE[title]
      if (!type) return false

      if (memo) {
        setTimeout(() => {
          this.memoItemUsed({
            ...params,
            type
          })
        }, 0)
      }

      const data: FnParams<typeof tinygrailStore.doMagic> = {
        monoId,
        type
      }
      if (toMonoId) data.toMonoId = toMonoId
      if (amount !== undefined) data.amount = amount
      if (isTemple !== undefined) data.isTemple = isTemple
      if (isDownSacrifices !== undefined) data.isDownSacrifices = isDownSacrifices

      const result = await tinygrailStore.doMagic(data)
      feedback()
      t('我的道具.使用', {
        type: title,
        monoId,
        toMonoId
      })
      if (!result) {
        info('操作失败，或授权状态已过期')
        return false
      }
      const { State, Value, Message } = result

      if (State === 0) {
        alert(
          typeof Value === 'string'
            ? Value
            : `获得${Value.Name}x${Value.Amount}，当前价${toFixed(
                Value.CurrentPrice,
                2
              )}，价值${toFixed(Value.Amount * Value.CurrentPrice, 2)}`,
          '小圣杯助手'
        )
        // if (title === '混沌魔方') this.pushLotteryLog(Value, leftItem)

        tinygrailStore.fetchUserLogs(monoId)
        await tinygrailStore.batchUpdateTemplesByIds(
          title === '星光碎片' ? [monoId, toMonoId].filter(Boolean) : [monoId]
        )

        return tinygrailStore.batchUpdateMyCharaAssetsByIds(
          [monoId, toMonoId].filter(item => !!item)
        )
      }

      info(Message)
      return false
    } catch (error) {
      info('操作失败，或授权状态已过期')
      return false
    }
  }

  // pushLotteryLog = async (item, leftItem) => {
  //   if (!tinygrailStore.cookie) return false

  //   try {
  //     const { username, nickname, avatar } = this.userInfo

  //     const now = getTimestamp()
  //     const userId = `tinygrail_lottery_${date('ymd', now)}`
  //     const detailId = `${userId}_${username}_${date('His', now)}`
  //     await update(detailId, {
  //       price: item.currentPrice,
  //       total: item.Amount * item.CurrentPrice,
  //       list: [[item.Id, item.Cover, item.Name, item.Level, item.CurrentPrice, item.Amount]],
  //       user: {
  //         username,
  //         nickname,
  //         avatar: avatar?.large || ''
  //       }
  //     })
  //     await collect(userId, detailId, true)

  //     return true
  //   } catch {}

  //   return false
  // }
}
