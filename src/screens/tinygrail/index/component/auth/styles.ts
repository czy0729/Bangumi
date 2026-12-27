/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:06:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 10:00:00
 */
import { _ } from '@stores'
import { SPACE, heroStyles } from '@tinygrail/ui'

const PORTRAIT_SIZE = 76
const SEAL_TOP = 106

export const memoStyles = _.memoStyles(() => ({
  ...heroStyles(),
  profile: { alignItems: 'center' },
  portrait: {
    width: PORTRAIT_SIZE,
    height: PORTRAIT_SIZE,
    marginTop: SEAL_TOP - PORTRAIT_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center'
  },
  seal: {
    position: 'absolute',
    top: -102,
    left: -102,
    alignItems: 'center',
    justifyContent: 'center'
  },
  ring: { position: 'absolute' },
  // 旋转图层止于圆心下方 36，留出昵称区域。
  geometry: {
    position: 'absolute',
    top: 32,
    left: 32,
    width: 216,
    height: 144,
    overflow: 'hidden'
  },
  controls: { position: 'absolute', top: 0, left: -SPACE.row, right: -SPACE.row },
  back: { marginRight: SPACE.inline },
  name: { color: _.isDark ? '#ffffff' : _.colorTinygrailPlain, maxWidth: '100%', marginTop: SPACE.inline },
  meta: { gap: SPACE.row, minHeight: SPACE.wide }
}))
