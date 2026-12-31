/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { _ } from '@stores'
import { EDITOR_GAP, FIELD_PADDING, LINE_HEIGHT, TARGET_HEIGHT, TOOL_INSET } from './ds'

export const memoStyles = _.memoStyles(() => ({
  dock: {
    position: 'absolute',
    zIndex: 1001,
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.colorBorder
  },
  plain: { backgroundColor: _.select(_.colorPlain, _._colorDarkModeLevel1) },
  blur: { backgroundColor: _.select('rgba(255,255,255,0.78)', 'rgba(24,24,24,0.72)') },
  entry: {
    minHeight: 48,
    paddingHorizontal: _.wind,
    flexDirection: 'row',
    alignItems: 'center'
  },
  draft: { marginRight: _.sm },
  dot: {
    position: 'absolute',
    top: 8,
    left: '53%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: _.colorMain
  },
  content: { paddingLeft: _.wind, paddingRight: _.wind - TOOL_INSET },
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', height: 44 },
  target: {
    height: TARGET_HEIGHT,
    paddingRight: _.md - _.xs - (_.wind - TOOL_INSET),
    justifyContent: 'center'
  },
  targetBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: _.sm,
    paddingVertical: _.sm,
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel2),
    borderRadius: _.radiusSm
  },
  targetFloor: { marginRight: _.sm },
  targetClose: {
    width: 24,
    height: 36,
    marginLeft: 5,
    alignItems: 'center',
    justifyContent: 'center'
  },
  editor: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: EDITOR_GAP
  },
  field: {
    flex: 1,
    paddingVertical: FIELD_PADDING,
    paddingHorizontal: 0,
    fontFamily: _.fontBoldFamily,
    fontSize: 14 + _.fontSizeAdjust,
    lineHeight: LINE_HEIGHT + _.fontSizeAdjust,
    color: _.colorDesc,
    textAlignVertical: 'top',
    includeFontPadding: false
  },
  address: {
    flex: 1,
    paddingHorizontal: _.sm,
    paddingVertical: 0,
    height: 36,
    color: _.colorTitle,
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel2),
    borderRadius: _.radiusSm
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    marginLeft: -TOOL_INSET
  },
  tools: { flex: 1, height: 44 },
  count: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  hidden: { display: 'none' },
  action: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  mark: { height: 44, minWidth: 44, paddingRight: _.sm, justifyContent: 'center' },
  badge: {
    minHeight: 24,
    paddingHorizontal: _.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel2),
    borderRadius: _.radiusSm
  }
}))
