/*
 * @Author: czy0729
 * @Date: 2026-05-24 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 07:30:00
 *
 * 外部站点游戏截图横滑列表 (VNDB / DLsite / Getchu / Steam)
 */
import { useCallback, useRef, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ScrollView } from '@components'
import { _, systemStore, useStore, userStore } from '@stores'
import { open, showImageViewer } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import SourceSegment from '../externalThumbsSegment'
import Thumb from '../externalThumbsThumb'
import { buildGalleryImageMap, getGalleryView } from './utils'
import { GALLERY_INFO_MESSAGE } from './ds'

import type { Ctx } from '../../../types'
import type { GallerySource } from '../ds'
import type { GalleryImage } from './types'

function ExternalThumbs() {
  const { $, navigation } = useStore<Ctx>()

  const isAdvance = systemStore.isAdvance(userStore.myUserId, userStore.myId)
  const { subjectId, nsfw } = $

  const [selectedSource, setSelectedSource] = useState<GallerySource | ''>('')
  const [scrolled, setScrolled] = useState(false)

  const imageMap = buildGalleryImageMap($.state.externalScreenshots, nsfw)
  const { availableSources, activeSource, images, sourceIndex, segmentData, previews } =
    getGalleryView(imageMap, selectedSource, isAdvance)

  const handleScroll = useCallback(() => {
    setScrolled(true)
  }, [])
  const handleSelect = useStableFn((_: string, index: number) => {
    const name = availableSources[index]
    if (!name) return

    setSelectedSource(name)
    setScrolled(false)
  })
  const handlePressImage = useStableFn((item: GalleryImage) => {
    if (activeSource === 'vndb') {
      open(item.fullUrl)
    } else if (item.nsfw && !isAdvance) {
      open(item.fullUrl)
    } else {
      if (!previews.length) return

      const index = previews.findIndex(preview => preview.url === item.fullUrl)
      showImageViewer(previews, index >= 0 ? index : 0)
    }

    t('条目.游戏截图', { subjectId })
  })
  const imageHandlersRef = useRef(new Map<string, () => void>())
  const getImageHandler = useStableFn((item: GalleryImage) => {
    const key = `${activeSource}:${item.nsfw ? 1 : 0}:${item.url}`
    const handlers = imageHandlersRef.current
    let handler = handlers.get(key)
    if (!handler) {
      handler = () => handlePressImage(item)
      handlers.set(key, handler)
    }
    return handler
  })
  const handleInfo = useStableFn(() => {
    navigation.push('Information', {
      title: '游戏预览截图',
      message: GALLERY_INFO_MESSAGE
    })
  })

  if (!availableSources.length || !images.length) return null

  return (
    <View style={_.mt.sm}>
      <SourceSegment
        data={segmentData}
        selectedIndex={sourceIndex}
        onSelect={handleSelect}
        onInfo={handleInfo}
      />

      <ScrollView
        key={String(activeSource)}
        style={_.mt.sm}
        contentContainerStyle={_.container.wind}
        horizontal
        onScroll={scrolled ? undefined : handleScroll}
      >
        {images
          .filter((_item, index) => index <= (scrolled ? 24 : 4))
          .map((item, index) => (
            <Thumb
              key={item.url + index}
              item={item}
              index={index}
              isAdvance={isAdvance}
              onPress={getImageHandler(item)}
            />
          ))}
      </ScrollView>
    </View>
  )
}

export default observer(ExternalThumbs)
