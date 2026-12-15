/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */

/** 图表主体高度 */
export const CHART_HEIGHT = 152

/** 图表顶部留白 (峰值标签) */
export const CHART_TOP = 20

/** 图表底部留白 (折线/面积不贴底) */
export const CHART_BOTTOM = 10

/** 折线线宽 */
export const LINE_WIDTH = 1.5

/** 峰值圆点尺寸 */
export const PEAK_DOT_SIZE = 7

/** 公开在线状态绿色圆点 (与头像在线标识一致) */
export const PUBLIC_ONLINE_SUCCESS_COLOR = 'rgb(9, 241, 117)'

/** 节点提示框宽度 */
export const TOOLTIP_WIDTH = 120

/** 图表主题色板 */
export const CHART_COLORS = {
  light: {
    background: '#ffffff',
    area: 'rgba(60, 190, 145, 0.16)',
    line: 'rgb(42, 170, 126)',
    peak: 'rgb(254, 138, 149)',
    grid: 'rgba(0, 0, 0, 0.08)',
    active: 'rgba(0, 0, 0, 0.28)',
    axis: 'rgba(0, 0, 0, 0.52)',
    tooltipBg: '#ffffff',
    tooltipBorder: 'rgba(0, 0, 0, 0.12)',
    tooltipText: 'rgba(0, 0, 0, 0.8)'
  },
  dark: {
    background: 'rgb(21, 25, 23)',
    area: 'rgba(102, 208, 168, 0.2)',
    line: 'rgb(102, 208, 168)',
    peak: 'rgb(240, 148, 140)',
    grid: 'rgba(255, 255, 255, 0.08)',
    active: 'rgba(255, 255, 255, 0.32)',
    axis: 'rgba(255, 255, 255, 0.56)',
    tooltipBg: 'rgba(18, 22, 20, 0.96)',
    tooltipBorder: 'rgba(255, 255, 255, 0.14)',
    tooltipText: 'rgba(255, 255, 255, 0.9)'
  }
} as const
