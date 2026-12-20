/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:03
 *
 * 奖励明细样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    marginTop: 10,
    padding: 12,
    borderRadius: _.radiusSm,
    borderWidth: _.hairlineWidth,
    borderColor: _.colorTinygrailBorder,
    backgroundColor: _.colorTinygrailBg
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44
  },
  icon: {
    marginRight: 8
  },
  info: {
    flex: 1,
    minWidth: 0
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  name: {
    lineHeight: 16,
    flexShrink: 1
  },
  level: {
    marginLeft: _.xs,
    lineHeight: 16,
    flexShrink: 0
  },
  summary: {
    paddingTop: 8,
    marginTop: 8,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.colorTinygrailBorder
  },
  summaryLine: {
    height: 15
  }
}))
