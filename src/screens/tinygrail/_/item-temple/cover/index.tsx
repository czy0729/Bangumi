/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:16:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 *
 * 圣殿封面 (转发至 @tinygrail/ui 的 TempleCover)
 */
import { observer } from 'mobx-react'
import { showImageViewer, tinygrailOSS } from '@utils'
import { useStableFn } from '@utils/hooks'
import { TempleCover } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { CoverProps } from './types'

function Cover({ level, cover, name, refine, event, onPress }: CoverProps) {
  const styles = memoStyles()
  const handleLongPress = useStableFn(() => {
    showImageViewer([
      {
        url: tinygrailOSS(cover, 480)
      }
    ])
  })

  const imageEvent = {
    id: event?.id,
    data: {
      name,
      ...event?.data
    }
  }

  return (
    <TempleCover
      cover={cover}
      width={styles.wrap.width}
      height={styles.wrap.height}
      framed
      level={level}
      refine={refine}
      style={styles.wrap}
      imageViewer={!onPress}
      event={imageEvent}
      onPress={onPress}
      onLongPress={onPress ? handleLongPress : undefined}
    />
  )
}

export default observer(Cover)
