/*
 * @Author: czy0729
 * @Date: 2022-09-09 22:31:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-16 22:23:23
 */
import { _ } from '@stores'

const height = _.device(128, 164)
const width = height * 2 + 16

export const styles = _.create({
  container: {
    height,
    marginRight: _.md
  },
  item: {
    width: _.device(128, 164) * 2 + 16,
    height: _.device(128, 164),
    backgroundColor: '#000',
    borderRadius: _.radiusMd,
    overflow: 'hidden'
  },
  body: {
    width,
    height,
    backgroundColor: '#000'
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
