/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:21:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => {
  const { width } = _.grid(3)
  const imageHeight = Math.floor(width * 1.28)
  const imageResizeWidth = Math.floor(width * 1.2)
  const imageResizeHeight = Math.floor(imageHeight * 1.2)
  const platinumBorder = 2.5
  const platinumWidth = width - platinumBorder * 2
  const platinumHeight = imageHeight - platinumBorder * 2
  const imageResizePlatinumWidth = Math.floor(platinumWidth * 1.2)
  const imageResizePlatinumHeight = Math.floor(platinumHeight * 1.2)

  return {
    wrap: {
      width,
      height: imageHeight,
      borderRadius: _.radiusXs,
      overflow: 'hidden'
    },
    platinum: {
      flex: 1,
      padding: platinumBorder
    },
    inset: {
      flex: 1,
      borderRadius: Math.max(0, _.radiusXs - 2),
      overflow: 'hidden'
    },
    image: {
      position: 'absolute',
      zIndex: 2,
      top: 0,
      left: 0,
      width,
      height: imageHeight
    },
    imagePlatinum: {
      width: platinumWidth,
      height: platinumHeight
    },
    imageResize: {
      width: imageResizeWidth,
      height: imageResizeHeight,
      marginTop: -(imageResizeHeight - imageHeight) / 3,
      marginLeft: -(imageResizeWidth - width) / 2,
      backgroundColor: '#fff'
    },
    imageResizePlatinum: {
      width: imageResizePlatinumWidth,
      height: imageResizePlatinumHeight,
      marginTop: -(imageResizePlatinumHeight - platinumHeight) / 3,
      marginLeft: -(imageResizePlatinumWidth - platinumWidth) / 2
    },
    refine: {
      position: 'absolute',
      zIndex: 2,
      top: -0.5,
      left: -0.5,
      minWidth: 28,
      padding: 2,
      paddingBottom: 4,
      borderBottomRightRadius: _.radiusXs,
      overflow: 'hidden'
    }
  }
})
