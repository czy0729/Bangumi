/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 选择出战圣殿弹窗
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { useStableFn } from '@utils/hooks'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import { GrailCheck, Level, SPACE, TempleCard } from '@tinygrail/ui'
import { getDuelNameSize } from '../../utils'
import { memoStyles } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { Props } from './types'

function HeroPicker({ hero, heroes, heroTotal, selectHero, onClose }: Props) {
  const styles = memoStyles()
  const [width, setWidth] = useState(0)
  const onLayout = useStableFn((event: LayoutChangeEvent) => {
    const available = event.nativeEvent.layout.width - SPACE.block * 2
    setWidth(Math.floor((available - SPACE.block) / 2))
  })
  return (
    <TinygrailScrollView style={styles.modalBody}>
      <View style={styles.grid} onLayout={onLayout}>
        {heroTotal > heroes.length && (
          <Text style={styles.tip} type='tinygrailText' size={12} align='center'>
            仅展示前 {heroes.length} 座圣殿
          </Text>
        )}
        {width > 0 &&
          heroes.map(item => (
            <Touchable
              key={item.Id}
              accessibilityRole='button'
              accessibilityState={{ selected: item.Id === hero.id }}
              accessibilityLabel={`${item.Name}，精炼 ${item.Refine}`}
              onPress={() => {
                selectHero(item)
                onClose()
              }}
            >
              <View pointerEvents='none'>
                <TempleCard
                  cover={item.Icon}
                  width={width}
                  level={item.Level}
                  refine={item.Refine}
                  assets={item.Assets}
                  sacrifices={item.Sacrifices}
                  imageViewer={false}
                  title={
                    <Flex style={styles.title} justify='center'>
                      <Level value={item.Level} />
                      <Text
                        style={styles.name}
                        type='tinygrailPlain'
                        bold
                        size={getDuelNameSize(item.Name || '', 13, 11)}
                        numberOfLines={1}
                      >
                        {item.Name}
                      </Text>
                    </Flex>
                  }
                />
                {item.Id === hero.id && <GrailCheck selected style={styles.check} />}
              </View>
            </Touchable>
          ))}
      </View>
    </TinygrailScrollView>
  )
}

export default observer(HeroPicker)
