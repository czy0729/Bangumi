/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { _ } from '@stores'
import { TOOL_INSET } from '../ds'

export const memoStyles = _.memoStyles(() => ({
  content: { paddingVertical: _.sm },
  fill: { flex: 1 },
  topMask: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 },
  bottomMask: { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1 },
  caption: { paddingHorizontal: _.wind },
  sectionTitle: { paddingHorizontal: _.wind, paddingTop: _.sm, paddingBottom: _.xs },
  group: { marginTop: _.sm },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: _.sm,
    paddingHorizontal: _.wind - _._wind + 1
  },
  emoji: {
    width: _.isLandscape ? '7.14%' : '14.28%',
    paddingVertical: _.md,
    alignItems: 'center',
    justifyContent: 'center'
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingLeft: _.wind,
    paddingRight: _.wind - TOOL_INSET
  },
  segmented: {
    width: 208,
    height: 24,
    opacity: 0.8
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: _.wind,
    borderBottomColor: _.colorBorder,
    borderBottomWidth: _.hairlineWidth
  },
  text: { flex: 1, minHeight: 48, justifyContent: 'center', paddingVertical: _.sm },
  record: { paddingRight: _.wind - TOOL_INSET },
  action: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  empty: { marginTop: _.lg, paddingHorizontal: _.wind }
}))
