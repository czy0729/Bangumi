/*
 * @Author: czy0729
 * @Date: 2024-08-13 11:42:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:47:30
 */
import { useCallback, useMemo, useState } from 'react'
import { observer } from 'mobx-react'
import { Image, ScrollView, Squircle } from '@components'
import { _, useStore } from '@stores'
import { showImageViewer } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { getThumbs } from './utils'
import { THUMB_HEIGHT, THUMB_WIDTH } from './ds'
import { styles } from './styles'

import type { Ctx } from '../../../types'

function Thumbs() {
  const { $ } = useStore<Ctx>()

  const [scrolled, setScrolled] = useState(false)

  const handleScroll = useCallback(() => {
    if (!scrolled) setScrolled(true)
  }, [scrolled])

  const thumbs = getThumbs($.subjectId, $.gameInfo?.isADV)
  const handlePress = useStableFn((index: number) => {
    const previews = getThumbs($.subjectId, $.gameInfo?.isADV, false).map(item => ({
      url: item
    }))
    if (!previews.length) return

    showImageViewer(previews, index)

    t('条目.游戏截图', {
      subjectId: $.subjectId
    })
  })
  const pressHandlers = useMemo(
    () => Array.from({ length: thumbs?.length || 0 }, (_, index) => () => handlePress(index)),
    [handlePress, thumbs?.length]
  )
  if (!thumbs?.length) return null

  return (
    <ScrollView
      style={_.mt.md}
      contentContainerStyle={_.container.wind}
      horizontal
      onScroll={handleScroll}
    >
      {thumbs
        .filter((_item, index) => index <= (scrolled ? 12 : 4))
        .map((item, index) => (
          <Squircle
            key={item}
            style={index ? styles.image : styles.side}
            width={THUMB_WIDTH}
            height={THUMB_HEIGHT}
            radius={_.radiusSm}
          >
            <Image
              src={item}
              size={THUMB_WIDTH}
              height={THUMB_HEIGHT}
              radius={0}
              errorToHide
              onPress={pressHandlers[index]}
            />
          </Squircle>
        ))}
    </ScrollView>
  )
}

export default observer(Thumbs)
