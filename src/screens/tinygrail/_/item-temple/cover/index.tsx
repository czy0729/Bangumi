/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:16:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 圣殿封面
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image } from '@components'
import { showImageViewer, stl, tinygrailOSS } from '@utils'
import { useStableFn } from '@utils/hooks'
import { FRAME } from '@tinygrail/ui'
import TempleFrame from './frame'
import { memoStyles } from './styles'

import type { CoverProps } from './types'

function Cover({ level, cover, name, refine, event, onPress }: CoverProps) {
  const styles = memoStyles()
  const src = tinygrailOSS(cover, 480)
  const imageEvent = {
    id: event?.id,
    data: {
      name,
      ...event.data
    }
  }
  const handleLongPress = useStableFn(() => {
    showImageViewer([
      {
        url: src
      }
    ])
  })

  const isFromBgm = src.includes('lain.bgm.tv')
  const inset = FRAME * 2
  const width = styles.wrap.width - inset
  const height = styles.wrap.height - inset
  const imageWidth = isFromBgm ? Math.floor(width * 1.2) : width
  const imageHeight = isFromBgm ? Math.floor(height * 1.2) : height
  return (
    <View style={styles.wrap}>
      <TempleFrame level={level} refine={refine}>
        <Image
          key={src}
          style={stl(
            styles.image,
            isFromBgm && {
              marginTop: (height - imageHeight) / 3,
              marginLeft: (width - imageWidth) / 2,
              backgroundColor: '#fff'
            }
          )}
          size={imageWidth}
          height={imageHeight}
          radius={0}
          src={src}
          imageViewer={!onPress}
          resizeMode={isFromBgm ? 'contain' : 'cover'}
          skeletonType='tinygrail'
          event={imageEvent}
          onPress={onPress}
          onLongPress={onPress ? handleLongPress : undefined}
        />
      </TempleFrame>
    </View>
  )
}

export default observer(Cover)
