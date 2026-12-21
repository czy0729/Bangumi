/*
 * @Author: czy0729
 * @Date: 2024-03-08 15:57:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 圣殿网格列表
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, LinearGradient, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { formatNumber, getTimestamp, HTMLDecode, lastDate, tinygrailOSS } from '@utils'
import TinygrailAvatar from '@tinygrail/_/avatar'
import TempleFrame from '@tinygrail/_/item-temple/cover/frame'
import Progress from '@tinygrail/_/progress'
import { EVENT } from '../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'
import { FRAME } from '@tinygrail/ui'

const INITIAL_SIZE = 9
const PAGE_SIZE = 9

function List() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const [width, setWidth] = useState(0)
  const [visibleCount, setVisibleCount] = useState(INITIAL_SIZE)
  const column = Math.floor((width - styles.temples.columnGap * 2) / 3)
  const { templesSort, unique } = $.state
  const lastActiveMap = $.users.list.reduce<Record<string, string>>(
    (acc, user) => {
      acc[user.name] = user.lastActiveDate
      return acc
    },
    {}
  )
  let list = $.charaTemple.list.slice().sort((a, b) => {
    if (templesSort === '精炼') return b.refine - a.refine
    if (templesSort === '剩余资产') return b.assets - a.assets
    if (templesSort === '星之力') return b.userStarForces - a.userStarForces
    if (templesSort === '损耗量') return b.sacrifices - b.assets - (a.sacrifices - a.assets)
    if (templesSort === '最近活跃') {
      return (lastActiveMap[b.name] || b.lastActive || '').localeCompare(
        lastActiveMap[a.name] || a.lastActive || ''
      )
    }
    return b.sacrifices - a.sacrifices
  })
  if (unique) {
    const uniqueCovers = new Set<string>()
    list = list.filter(item => {
      if (uniqueCovers.has(item.cover)) return false
      uniqueCovers.add(item.cover)
      return true
    })
  }
  if (!list.some(item => item.name === $.hash)) {
    const myTemple = $.charaTemple.list.find(item => item.name === $.hash)
    if (myTemple) list.unshift(myTemple)
  }
  const visibleList = list.slice(0, visibleCount)
  const remain = list.length - visibleList.length
  const visible = column > FRAME * 2 ? visibleList : []
  return (
    <>
      <View style={styles.temples} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {visible.map(item => {
          const lastActive = lastActiveMap[item.name] || item.lastActive || ''
          const owner = HTMLDecode(item.nickname || item.name)
          const cover = item.cover || $.icon
          const inset = FRAME * 2
          let extra = ''
          if (templesSort === '损耗量') {
            extra = `损耗 ${formatNumber(item.sacrifices - item.assets, 0)}`
          } else if (templesSort === '最近活跃') {
            extra = lastActive ? lastDate(getTimestamp(lastActive)) : '暂无记录'
          } else if (templesSort === '星之力') {
            extra = `星之力 ${formatNumber(item.userStarForces || 0, 0)}`
          }
          return (
            <View key={item.name || item.nickname} style={{ width: column }}>
              <View style={styles.portrait}>
                <TempleFrame level={item.level} refine={item.refine}>
                  {!!cover && (
                    <Image
                      style={styles.image}
                      size={column - inset}
                      height={(column * 4) / 3 - inset}
                      radius={0}
                      src={tinygrailOSS(cover, 480)}
                      resizeMode='cover'
                      imageViewer
                      skeletonType='tinygrail'
                      event={EVENT}
                    />
                  )}
                  <LinearGradient
                    style={styles.shade}
                    colors={['#101b3200', '#101b32dc']}
                    pointerEvents='none'
                    hue={false}
                  />
                  <View style={styles.owner} pointerEvents='box-none'>
                    {!!item.avatar && (
                      <TinygrailAvatar
                        navigation={navigation}
                        src={item.avatar}
                        size={20}
                        userId={item.name}
                        name={owner}
                        last={lastActive}
                        event={EVENT}
                      />
                    )}
                    <Text style={styles.name} size={11} lineHeight={16} bold numberOfLines={1}>
                      {owner}
                    </Text>
                  </View>
                </TempleFrame>
              </View>
              <Progress
                style={styles.progress}
                assets={item.assets}
                sacrifices={item.sacrifices}
                refine={item.refine}
                size='sm'
                star={item.userStarForces >= 10000 && templesSort !== '星之力'}
              />
              {!!extra && (
                <Text
                  style={styles.extra}
                  size={11}
                  align='center'
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {extra}
                </Text>
              )}
            </View>
          )
        })}
      </View>
      {remain > 0 && (
        <Touchable
          style={styles.link}
          accessibilityRole='button'
          accessibilityLabel={`展示更多圣殿，剩余 ${remain} 座`}
          onPress={() => setVisibleCount(count => Math.min(list.length, count + PAGE_SIZE))}
        >
          <Text style={styles.secondary} size={12} lineHeight={18} bold>
            展示更多（剩余 {remain} 座）
          </Text>
        </Touchable>
      )}
    </>
  )
}

export default observer(List)