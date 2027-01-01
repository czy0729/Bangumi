/*
 * @Author: czy0729
 * @Date: 2023-03-31 12:57:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:13:50
 */
import { observer } from 'mobx-react'
import { Component, PopoverContent, Portal } from '@components'
import { _, rakuenStore, systemStore } from '@stores'
import { stl } from '@utils'
import { useSafeAreaFrame, useSafeAreaInsets } from '@utils/thirdParty/safe-area'
import { getOverlayPosition } from '@utils/ui/anchor'
import { LIKE_TYPE_TIMELINE } from '@constants'
import { BlurView } from '../blur-view'
import Grid from './grid'
import { DATA, DATA_TIMELINE } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

/** 贴贴浮出选择框 */
export const LikesGrid = observer(
  ({
    visible,
    portalKey,
    x,
    y,
    anchorHeight,
    value,
    topicId,
    floorId,
    formhash,
    likeType,
    offsets
  }: Props) => {
    const frame = useSafeAreaFrame()
    const insets = useSafeAreaInsets()
    if (!rakuenStore.setting.likes) return null

    const styles = memoStyles()
    const data = likeType == LIKE_TYPE_TIMELINE ? DATA_TIMELINE : DATA
    const height = Math.ceil(data.length / 4) * styles.container.width * 0.25
    const { top, showAbove } = getOverlayPosition(
      y + (offsets?.y || 0),
      height,
      insets.top,
      frame.height - insets.bottom,
      { anchorHeight, preferAbove: offsets?.recommandPosition === 'top' }
    )
    const position =
      x >= _.window.width / 2
        ? { top, right: _._wind + _.sm - 2 }
        : { top, left: _._wind + (offsets?.x || 0) }

    return (
      <Component id='base-likes-grid'>
        <Portal key={String(portalKey)}>
          <PopoverContent
            style={stl(styles.subject, position)}
            position={showAbove ? 'top' : 'bottom'}
            visible={visible}
          >
            {!!topicId && (
              <BlurView
                style={stl(styles.container, { height })}
                intensity={_.select(64, 80)}
                enabled={systemStore.blurModal}
              >
                <Grid
                  data={data}
                  value={value}
                  topicId={topicId}
                  floorId={floorId}
                  formhash={formhash}
                  likeType={likeType}
                />
              </BlurView>
            )}
          </PopoverContent>
        </Portal>
      </Component>
    )
  }
)

export default LikesGrid
