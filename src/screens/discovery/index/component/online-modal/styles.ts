/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 03:16:13
 */
import { _ } from '@stores'
import { CHART_COLORS, CHART_HEIGHT, PUBLIC_ONLINE_SUCCESS_COLOR, TOOLTIP_WIDTH } from './ds'

export const memoStyles = _.memoStyles(() => ({
  content: {
    width: _.windowSm.width - 2 * _.windSm,
    maxWidth: 400,
    paddingTop: _.sm,
    marginBottom: Math.floor(_.windowSm.height * 0.12)
  },
  head: {
    marginBottom: _.sm
  },
  status: {
    padding: 4,
    marginRight: -4
  },
  count: {
    marginTop: _.sm,
    letterSpacing: -1
  },
  chartWrap: {
    paddingTop: _.sm,
    paddingRight: _.sm,
    paddingBottom: _.xs,
    marginTop: _.sm,
    backgroundColor: _.select(
      CHART_COLORS.light.background,
      CHART_COLORS.dark.background
    ),
    borderWidth: _.select(1, 0),
    borderColor: _.colorBorder,
    borderRadius: _.radiusMd
  },
  chartRow: {
    flexDirection: 'row'
  },
  axisY: {
    width: 46,
    height: CHART_HEIGHT,
    position: 'relative'
  },
  axisLabel: {
    color: _.select(CHART_COLORS.light.axis, CHART_COLORS.dark.axis)
  },
  axisYText: {
    position: 'absolute',
    right: 8
  },
  plot: {
    flex: 1,
    height: CHART_HEIGHT,
    position: 'relative'
  },
  peakLabel: {
    position: 'absolute',
    width: 96,
    alignItems: 'center'
  },
  tooltip: {
    position: 'absolute',
    width: TOOLTIP_WIDTH,
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 5,
    paddingHorizontal: 8,
    backgroundColor: _.select(
      CHART_COLORS.light.tooltipBg,
      CHART_COLORS.dark.tooltipBg
    ),
    borderWidth: 1,
    borderColor: _.select(CHART_COLORS.light.tooltipBorder, CHART_COLORS.dark.tooltipBorder),
    borderRadius: _.radiusXs
  },
  tooltipText: {
    color: _.select(CHART_COLORS.light.tooltipText, CHART_COLORS.dark.tooltipText)
  },
  axisX: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
    marginLeft: 46,
    paddingRight: _.xs
  },
  caption: {
    marginTop: _.sm
  },
  sectionTitle: {
    marginTop: _.md + 4
  },
  badgeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: _.xs
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 4,
    paddingRight: 9,
    paddingBottom: 5,
    paddingLeft: 9,
    marginTop: _.xs,
    marginRight: _.sm,
    backgroundColor: _.select(_.colorBg, _.colorDarkModeLevel1),
    borderRadius: _.radiusSm
  },
  dot: {
    width: 8,
    height: 8,
    marginRight: _.xs,
    borderRadius: 8
  },
  dotSuccess: {
    backgroundColor: PUBLIC_ONLINE_SUCCESS_COLOR
  },
  dotWarning: {
    backgroundColor: _.colorWarning
  },
  badgeLabel: {
    marginRight: _.xs
  },
  loading: {
    height: CHART_HEIGHT,
    justifyContent: 'center'
  }
}))
