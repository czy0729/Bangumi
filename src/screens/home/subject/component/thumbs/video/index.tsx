/*
 * @Author: czy0729
 * @Date: 2022-06-21 20:51:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 05:10:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Image, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { getVisualLength, HTMLDecode, openVideo } from '@utils'
import { useStableFn } from '@utils/hooks'
import { THUMB_HEIGHT, THUMB_WIDTH } from '../ds'
import { styles } from './styles'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Video({ item, epsThumbsHeader, showTitle = true }: Props) {
  const { $ } = useStore<Ctx>()

  const handlePress = useStableFn(() => openVideo(item.src || item.href))

  if (!$.showThumbs[0]) return null

  const title = HTMLDecode(item.title)
  const visualLength = getVisualLength(title)
  const size = visualLength >= 32 ? 9 : visualLength >= 24 ? 10 : 11

  return (
    <View style={styles.video}>
      <Touchable withoutFeedback onPress={handlePress}>
        <Image
          src={item.cover}
          size={THUMB_WIDTH}
          height={THUMB_HEIGHT}
          headers={epsThumbsHeader}
          skeleton={false}
          radius={_.radiusSm}
          retryLimit={0}
        />
        <View style={styles.play}>
          <View style={styles.touch}>
            <Flex style={styles.touch} justify='center'>
              <Text style={styles.icon} type='__plain__'>
                {'\u25B6\uFE0E'}
              </Text>
            </Flex>
          </View>
        </View>
        {showTitle && !!title && (
          <Text
            style={styles.title}
            size={size}
            lineHeight={13}
            bold
            numberOfLines={2}
            align='center'
            ellipsizeMode='middle'
          >
            {title}
          </Text>
        )}
      </Touchable>
    </View>
  )
}

export default observer(Video)
