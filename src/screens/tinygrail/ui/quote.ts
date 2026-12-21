/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 涨跌幅标签配色
 */
import { _ } from '@stores'

/** 涨跌幅标签使用盘口深度底色，网页配色继续沿用实心标签。 */
export function quoteStyles() {
  const tinted = _.isDark && !_.isWeb
  return {
    danger: {
      color: tinted ? _.colorAsk : _.colorTinygrailTradeInk,
      backgroundColor: tinted ? _.colorDepthAsk : _.colorAsk
    },
    success: {
      color: tinted ? _.colorBid : _.colorTinygrailTradeInk,
      backgroundColor: tinted ? _.colorDepthBid : _.colorBid
    },
    plain: {
      color: tinted ? _.colorTinygrailText : _.__colorPlain__,
      backgroundColor: tinted ? _.colorTinygrailBorder : _.colorTinygrailIcon
    }
  }
}
