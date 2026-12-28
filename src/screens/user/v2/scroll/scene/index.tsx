/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * iOS 收藏分类列表
 */
import { useContext, useLayoutEffect, useMemo, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _, uiStore, useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import List from '../../component/collection-list/list'
import { ScrollContext } from '../hooks'
import { getTargetOffset } from '../utils'
import SceneLoading from './loading'
import { useSceneScroll } from './hooks'
import { memoStyles } from './styles'

import type { ContentProps, ListProps } from '../../component/collection-list/types'
import type { Ctx } from '../../types'

function Scene(props: ListProps) {
  const { page } = props
  const { headerY, offsets, range, viewport } = useContext(ScrollContext)
  const [contentOffset, setContentOffset] = useState<ContentProps['contentOffset']>(null)

  useLayoutEffect(() => {
    if (contentOffset || !viewport) return
    const y = getTargetOffset(headerY.value, range, offsets.current[page] ?? 0)
    setContentOffset({ x: 0, y })
  }, [contentOffset, headerY, offsets, page, range, viewport])

  if (!contentOffset) return <SceneLoading />
  return <SceneList {...props} contentOffset={contentOffset} />
}

const SceneList = observer((props: ListProps & Pick<ContentProps, 'contentOffset'>) => {
  const { $ } = useStore<Ctx>()
  const { page, numColumns } = props
  const layout = useContext(ScrollContext)
  const { range, spacer, viewport } = layout
  const styles = memoStyles()
  const { onConnect, onContentSizeChange, onScroll } = useSceneScroll(
    page,
    layout,
    props.contentOffset.y
  )
  const header = useMemo(() => <View style={{ height: spacer }} />, [spacer])
  const contentStyle = useMemo(
    () => [numColumns ? styles.grid : styles.list, { minHeight: viewport + range }],
    [numColumns, styles, viewport, range]
  )
  const onScrollBeginDrag = useStableFn(() => {
    if ($.state.page !== page) return
    layout.drag.target.value = -1
    uiStore.closeAll()
  })

  return (
    <List
      {...props}
      numColumns={numColumns && _.isLandscape ? numColumns + 1 : numColumns}
      header={header}
      contentContainerStyle={contentStyle}
      contentInsetAdjustmentBehavior='never'
      progressViewOffset={spacer}
      scrollsToTop={$.state.page === page}
      onConnect={onConnect}
      onContentSizeChange={onContentSizeChange}
      onScrollBeginDrag={onScrollBeginDrag}
      onScroll={onScroll}
    />
  )
})

export default Scene
