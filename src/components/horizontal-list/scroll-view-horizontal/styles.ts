/*
 * @Author: czy0729
 * @Date: 2023-11-08 00:48:42
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-29 06:24:25
 *
 * 横向列表和末端提示样式
 */
import { _ } from '@stores'
import { HINT_WIDTH } from './ds'

export const styles = _.create({
  container: {
    overflow: 'hidden'
  },
  hint: {
    width: HINT_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: _.xs
  },
  tint: {
    position: 'absolute',
    top: 0,
    left: 0
  }
})

export const memoStyles = _.memoStyles(() => ({
  clip: {
    position: 'absolute',
    top: 0,
    right: _.wind,
    bottom: 0,
    justifyContent: 'center',
    overflow: 'hidden'
  },
  contentContainerStyle: {
    paddingVertical: 4,
    paddingHorizontal: _.wind
  }
}))
