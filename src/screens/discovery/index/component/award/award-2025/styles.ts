/*
 * @Author: czy0729
 * @Date: 2026-02-13 15:08:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-16 22:23:07
 */
import { _ } from '@stores'
import { BANNER_RADIUS } from '../styles'

const height = _.device(128, 164)
const width = _.device(128, 164) * 2 + 16

export const styles = _.create({
  container: {
    height,
    marginRight: _.md
  },
  item: {
    width,
    height,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#743c45',
    borderRadius: BANNER_RADIUS,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 6
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    height
  },
  innerBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderColor: '#743c45',
    borderRadius: BANNER_RADIUS - 2
  },
  titlebar: {
    justifyContent: 'center',
    height: 35,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#743c45'
  },
  title: {
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: '#ffe5ec'
  },
  console: {
    flex: 1,
    paddingVertical: 8,
    paddingRight: 16,
    paddingLeft: 10
  },
  consoleBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    height
  },
  line: {
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    letterSpacing: -0.1,
    color: '#ffdbe6'
  },
  muted: {
    color: '#d99aa8'
  },
  success: {
    color: '#ffb5c7'
  },

  fixed: {
    position: 'absolute',
    zIndex: 2,
    top: 8,
    right: 8,
    elevation: 2
  },
  tba: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: _.radiusXs
  },
  tbaText: {
    color: 'rgba(255, 255, 255, 0.4)'
  }
})
