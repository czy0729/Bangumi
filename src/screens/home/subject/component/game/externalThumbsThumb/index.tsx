/*
 * @Author: czy0729
 * @Date: 2026-12-18 07:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 07:30:00
 *
 * 游戏截图缩略图 (含 R18 遮罩)
 */
import { observer } from 'mobx-react'
import { Flex, Image, Text, Touchable } from '@components'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Thumb({ item, index, isAdvance, onPress }: Props) {
  const styles = memoStyles()
  const blurred = !isAdvance && item.nsfw

  return (
    <Touchable style={stl(styles.image, !index && styles.side)} onPress={onPress}>
      <Image
        src={item.url}
        size={styles.image.width}
        height={styles.image.height}
        blurRadius={blurred ? 16 : undefined}
        errorToHide
      />
      {item.nsfw && (
        <Flex style={styles.mask} direction='column' justify='center'>
          <Text style={styles.label} type='__plain__' bold shadow>
            {index + 1}
          </Text>
          <Text style={styles.sub} type='__plain__' size={10} bold shadow>
            NSFW
          </Text>
        </Flex>
      )}
    </Touchable>
  )
}

export default observer(Thumb)
