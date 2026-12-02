/*
 * @Author: czy0729
 * @Date: 2021-08-05 16:43:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-03 18:00:00
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Carousel as CarouselComp, Flex, Popover, Text } from '@components'
import { FROZEN_ARRAY } from '@constants'
import NormalButtons from '../normal-buttons'
import { memoStyles } from './styles'

import type { Ep } from '@stores/subject/types'
import type { Props } from './types'

/** 首屏最多渲染的页数 (每页 8 x 4 个按钮) */
const MAX_PAGES = 5

function Carousel({ props, epsGroup = FROZEN_ARRAY }: Props) {
  const styles = memoStyles()
  const { filterEps, filterEpsData, onFilterEps } = props

  const shownPages = useMemo(() => epsGroup.slice(0, MAX_PAGES), [epsGroup])
  const lastShownEp = useMemo<Ep | undefined>(() => {
    if (!shownPages.length) return undefined

    return shownPages[shownPages.length - 1].slice(-1)[0]
  }, [shownPages])

  /** 选择起点时记录的锚点, 筛选数据到达后定位到含该集的页 */
  const pendingAnchorRef = useRef<{ ep: Ep; group: Props['epsGroup'] } | undefined>(undefined)

  // 定位依赖整页重建轮播 (按钮区全部重新挂载): 同一 selectedIndex 值再次设置不会触发滚动
  const [anchor, setAnchor] = useState({ index: 0, tick: 0 })

  useEffect(() => {
    const pending = pendingAnchorRef.current
    if (!pending || pending.group === epsGroup) return

    pendingAnchorRef.current = undefined
    setAnchor(prev => ({
      index: Math.max(
        epsGroup.findIndex(page => page.some(item => item.id === pending.ep.id)),
        0
      ),
      tick: prev.tick + 1
    }))
  }, [epsGroup])

  const handleFilterEps = useCallback(
    (label: string) => {
      const next = onFilterEps(label)

      // 起点未变时数据不会更新, 不记录锚点
      if (lastShownEp && typeof next === 'number' && next !== filterEps) {
        pendingAnchorRef.current = { ep: lastShownEp, group: epsGroup }
      }
    },
    [epsGroup, filterEps, lastShownEp, onFilterEps]
  )

  const children = useMemo(() => {
    const elPages = shownPages.map((eps, index) => (
      <View key={index}>
        <NormalButtons props={props} eps={eps} />
      </View>
    ))

    if (epsGroup.length > MAX_PAGES) {
      const restEps = epsGroup.slice(MAX_PAGES)
      const rest = restEps.reduce((sum, eps) => sum + eps.length, 0)

      // 文案与选项同取百位口径; SP 的 sort 为 0, 跳过
      const sorts = restEps.flat().map(ep => Number(ep.sort) || 0)
      const firstSort = sorts.find(sort => sort > 0) || 0
      const lastSort = [...sorts].reverse().find(sort => sort > 0) || 0
      const isDesc = firstSort > 0 && lastSort > 0 && firstSort > lastSort

      elPages.push(
        <View key='more'>
          <Flex style={styles.more} direction='column' justify='center'>
            <Text type='sub' size={13}>
              还有 {rest} 集未显示
            </Text>
            {firstSort > 0 && !isDesc && !!filterEpsData?.length && (
              <Popover data={filterEpsData} onSelect={handleFilterEps}>
                <View style={styles.moreBtn}>
                  <Text type='sub' size={13} bold>
                    选择起始集数
                  </Text>
                </View>
              </Popover>
            )}
          </Flex>
        </View>
      )
    }

    return elPages
  }, [shownPages, epsGroup, props, filterEpsData, handleFilterEps, styles])

  return (
    <CarouselComp
      key={anchor.tick}
      style={styles.carousel}
      dotStyle={styles.dot}
      dotActiveStyle={styles.dotActive}
      selectedIndex={anchor.index}
      infinite={false}
    >
      {children}
    </CarouselComp>
  )
}

export default observer(Carousel)
