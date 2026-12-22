/*
 * @Author: czy0729
 * @Date: 2025-06-25 22:06:40
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { Popover } from '@_'
import { GEMS } from './ds'
import { useStatus } from './hooks'
import { memoStyles } from './styles'

import type { Props } from './types'

function Status({ style, id, showMenu, gems }: Props) {
  const { biding, asksing, auctioning, data, handleSelect } = useStatus(id)
  if (!biding && !asksing && !auctioning) return null

  const styles = memoStyles()

  function renderGem(type: keyof typeof GEMS) {
    const { shape, facet } = GEMS[type]
    return (
      <Svg width={8} height={8} viewBox='0 0 12 12'>
        <Path d={shape} fill={styles[type].backgroundColor} />
        <Path d={facet} fill={styles.facet.color} fillOpacity={styles.facet.opacity} />
      </Svg>
    )
  }

  const elContent = gems ? (
    <Flex style={styles.gems} pointerEvents='none'>
      {biding && renderGem('bid')}
      {asksing && renderGem('asks')}
      {auctioning && renderGem('auction')}
    </Flex>
  ) : (
    <>
      {biding && <View style={[styles.badge, styles.bid]} />}
      {asksing && <View style={[styles.badge, styles.asks]} />}
      {auctioning && <View style={[styles.badge, styles.auction]} />}
    </>
  )

  if (!showMenu) return <Flex style={style}>{elContent}</Flex>

  return (
    <View style={style}>
      <Popover data={data} onSelect={handleSelect}>
        <Flex style={styles.popover}>{elContent}</Flex>
      </Popover>
    </View>
  )
}

export default observer(Status)
