/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:16:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 */
import { useCallback, useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Image, LinearGradient, Text } from '@components'
import { _ } from '@stores'
import { showImageViewer, stl, tinygrailOSS } from '@utils'
import { memoStyles } from './styles'

import type { ColorValue } from '@types'
import type { CoverProps } from './types'

function Cover({ level, cover, coverSize = 150, name, refine, event, onPress }: CoverProps) {
  const src = tinygrailOSS(cover, coverSize)
  const imageViewerSrc = tinygrailOSS(cover, 480)
  const imageEvent = useMemo(
    () => ({
      id: event?.id,
      data: {
        name,
        ...event.data
      }
    }),
    [event.data, event?.id, name]
  )
  const handleLongPress = useCallback(() => {
    showImageViewer([
      {
        url: imageViewerSrc
      }
    ])
  }, [imageViewerSrc])

  const styles = memoStyles()

  let colorLevel: ColorValue
  if (level >= 3) {
    colorLevel = '#b169ff'
  } else if (level === 2) {
    colorLevel = '#ffc107'
  } else if (level === 1) {
    colorLevel = '#c0c0c0'
  } else if (level === 0) {
    colorLevel = _.colorTinygrailText
  }

  const isFromBgm = src.includes('lain.bgm.tv')
  const platinum = refine >= 25
  const imageStyle = isFromBgm
    ? stl(styles.image, styles.imageResize, platinum && styles.imageResizePlatinum)
    : stl(styles.image, platinum && styles.imagePlatinum)
  const imageWidth = isFromBgm
    ? platinum
      ? styles.imageResizePlatinum.width
      : styles.imageResize.width
    : platinum
    ? styles.imagePlatinum.width
    : styles.image.width
  const imageHeight = isFromBgm
    ? platinum
      ? styles.imageResizePlatinum.height
      : styles.imageResize.height
    : platinum
    ? styles.imagePlatinum.height
    : styles.image.height
  const image = (
    <Image
      key={src}
      style={imageStyle}
      size={imageWidth}
      height={imageHeight}
      src={src}
      imageViewer={!onPress}
      imageViewerSrc={imageViewerSrc}
      resizeMode={isFromBgm ? 'contain' : 'cover'}
      skeletonType='tinygrail'
      event={imageEvent}
      onPress={onPress}
      onLongPress={onPress ? handleLongPress : undefined}
    />
  )
  const badge = !!refine && (
    <Flex
      style={stl(styles.refine, {
        backgroundColor: platinum ? '#525f82' : colorLevel || _.colorBg
      })}
      justify='center'
    >
      <Text type='__plain__' size={12} bold shadow>
        +{refine}
      </Text>
    </Flex>
  )

  if (platinum) {
    return (
      <View style={styles.wrap}>
        <LinearGradient
          style={styles.platinum}
          colors={['#bfefff', '#fffdf2', '#c4abff', '#ffceda', '#fff6c0', '#92e9ef']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          hue={false}
        >
          <View style={styles.inset}>{image}</View>
        </LinearGradient>
        {badge}
      </View>
    )
  }

  return (
    <View
      style={stl(styles.wrap, {
        borderColor: colorLevel,
        borderWidth: colorLevel ? _.select(1.5, 2) : 0
      })}
    >
      {image}
      {badge}
    </View>
  )
}

export default observer(Cover)
