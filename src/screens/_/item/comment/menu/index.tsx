/*
 * @Author: czy0729
 * @Date: 2025-01-26 13:38:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-17 23:57:56
 */
import { useCallback, useRef } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont } from '@components'
import { _, uiStore } from '@stores'
import { Popover } from '../../../base'
import { styles } from './styles'

import type { OverlayAnchor } from '@utils/ui/anchor'
import type { ViewInstance } from '@types'
import type { Props } from './types'

function Menu({ data, avatar, userId, userName, comment, relatedId, onSelect }: Props) {
  const viewRef = useRef<ViewInstance>(null)

  const handleSelect = useCallback(
    (title: string) => {
      const callback = (anchor?: OverlayAnchor) => {
        onSelect(title, { avatar, userId, userName }, comment, relatedId, anchor)
      }

      if (title === '贴贴') {
        uiStore.measureLikesGrid(viewRef, callback)
        return
      }

      callback()
    },
    [avatar, comment, onSelect, relatedId, userId, userName]
  )

  return (
    <View ref={viewRef} style={styles.touch} collapsable={false}>
      <Popover data={data} getSelectGuard={uiStore.guardLikesGridSelect} onSelect={handleSelect}>
        <Flex style={styles.icon} justify='center'>
          <Iconfont style={_.ml.md} name='md-more-vert' size={18} />
        </Flex>
      </Popover>
    </View>
  )
}

export default observer(Menu)
