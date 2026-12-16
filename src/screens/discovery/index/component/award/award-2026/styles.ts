/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 01:57:12
 */
import { Platform } from 'react-native'
import { _ } from '@stores'

/** 双端系统字体 */
const FONT_FAMILY = Platform.select({
  ios: 'PingFang SC',
  android: 'sans-serif',
  default: 'sans-serif'
})

export const CARD_HEIGHT = _.device(128, 164)
export const CARD_WIDTH = CARD_HEIGHT * 2 + 16
export const CARD_PADDING = _.device(14, 18)
export const TITLE_LEFT = _.device(18, 20)
export const TITLE_WIDTH = Math.floor(CARD_WIDTH * 0.25)
export const LOGO_WIDTH = Math.floor(CARD_WIDTH * 0.58)
export const LOGO_HEIGHT = LOGO_WIDTH / 4.048
export const LOGO_LEFT = CARD_WIDTH - CARD_PADDING - LOGO_WIDTH
export const SIGNAL_STROKE = Math.max(1.8, LOGO_WIDTH * 0.0094)

const YEAR_FONT = _.device(22, 28)
const YEAR_LINE = _.device(27, 34)
const TITLE_FONT = _.device(15, 19)
const TITLE_LINE = _.device(20, 25)
const TITLE_MARGIN = _.device(0, 1)
const TITLE_BLOCK_HEIGHT = YEAR_LINE + TITLE_LINE + TITLE_MARGIN
const LOGO_CENTER_Y = Math.round(CARD_HEIGHT * 0.54)

export const LOGO_TOP = Math.round(LOGO_CENTER_Y - LOGO_HEIGHT / 2)

/** 信号弧线中心点 (对应网页 86.7% / 17.8%) */
export const SIGNAL_CENTER_X = LOGO_LEFT + LOGO_WIDTH * 0.867
export const SIGNAL_CENTER_Y = LOGO_TOP + LOGO_HEIGHT * 0.178

export const styles = _.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    marginRight: _.md,
    borderRadius: _.radiusMd,
    backgroundColor: '#17131f',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 4
    },
    elevation: 6
  },
  item: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: _.radiusMd,
    overflow: 'hidden',
    backgroundColor: '#17131f',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)'
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CARD_WIDTH,
    height: CARD_HEIGHT
  },
  content: {
    flex: 1
  },
  signals: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CARD_WIDTH,
    height: CARD_HEIGHT
  },
  signal: {
    position: 'absolute'
  },
  titleBlock: {
    position: 'absolute',
    left: TITLE_LEFT,
    top: Math.round((CARD_HEIGHT - TITLE_BLOCK_HEIGHT) / 2),
    width: TITLE_WIDTH
  },
  year: {
    color: '#f09199',
    fontFamily: FONT_FAMILY,
    fontSize: YEAR_FONT,
    lineHeight: YEAR_LINE,
    fontWeight: '700',
    letterSpacing: -0.4
  },
  title: {
    marginTop: TITLE_MARGIN,
    color: '#f8fafc',
    fontFamily: FONT_FAMILY,
    fontSize: TITLE_FONT,
    lineHeight: TITLE_LINE,
    fontWeight: '700',
    letterSpacing: 0
  },
  mark: {
    position: 'absolute',
    left: LOGO_LEFT,
    top: LOGO_TOP,
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT
  }
})
