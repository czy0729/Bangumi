/*
 * @Author: czy0729
 * @Date: 2026-12-22 09:23:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 *
 * 小圣杯条目点击路由: 各入口的目标页面与参数
 */
import { stripCharacterPrefix, toCharacterId } from '@utils/app/tinygrail'
import { t } from '@utils/fetch'

import type { EventKeys, Id, Navigation, Paths } from '@types'

/** 路由跳转复写 */
export function getOnPress(
  charaId: Id,
  go: string,
  navigation: Navigation,
  eventId?: EventKeys,
  eventData?: Record<string, any>,
  props?: Record<string, any>
) {
  return () => {
    let to: Paths
    let params: Record<string, any>
    switch (go) {
      case 'K线':
        to = 'TinygrailTrade'
        break

      case '买入':
        to = 'TinygrailDeal'
        params = {
          type: 'bid'
        }
        break

      case '卖出':
        to = 'TinygrailDeal'
        params = {
          type: 'asks'
        }
        break

      case '资产重组':
        to = 'TinygrailSacrifice'
        break

      default:
        return
    }

    if (eventId) {
      t(eventId, {
        to,
        monoId: stripCharacterPrefix(charaId),
        ...eventData
      })
    }

    navigation.push(to, {
      monoId: `character/${toCharacterId(charaId)}`,
      ...params,
      _props: props
    })
  }
}
