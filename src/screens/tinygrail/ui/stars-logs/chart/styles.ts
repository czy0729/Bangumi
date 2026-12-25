/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志图表样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '../../theme'
import { CHART_BAR_HEIGHT, CHART_ITEM_WIDTH } from '../ds'

export const memoStyles = _.memoStyles(() => ({
  chart: {
    paddingTop: SPACE.block,
    paddingBottom: SPACE.block
  },
  scroll: {
    paddingHorizontal: SPACE.page
  },
  fadeLeft: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  fadeRight: { position: 'absolute', top: 0, bottom: 0, right: 0 },
  row: {
    ...flexStyle({ align: 'start' }),
    gap: SPACE.inline
  },
  item: {
    ...flexStyle({ direction: 'column' }),
    width: CHART_ITEM_WIDTH
  },
  amount: {
    flexShrink: 0
  },
  bid: {
    color: _.colorBid,
    backgroundColor: _.colorDepthBid
  },
  ask: {
    color: _.colorAsk,
    backgroundColor: _.colorDepthAsk
  },
  track: {
    height: CHART_BAR_HEIGHT,
    marginTop: SPACE.inline,
    marginBottom: SPACE.row
  }
}))
