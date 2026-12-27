/*
 * @Author: czy0729
 * @Date: 2019-09-04 21:58:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-23 06:57:18
 */
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Avatar, Flex, Text, Touchable } from '@components'
import { IconBack, IconTouchable } from '@_'
import { _, systemStore, useStore } from '@stores'
import { HTMLDecode, stl, tinygrailOSS } from '@utils'
import Btns, { Authorize } from '../btns'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

const ORBIT = { width: 216, height: 216, viewBox: '-108 -108 216 216' }
const SPARK = 'M0 -6L1.4 -1.4 5 0 1.4 1.4 0 6 -1.4 1.4 -5 0 -1.4 -1.4Z'
const RAYS = Array.from({ length: 8 }, (_, i) => i * 45)

const Seal = observer(function Seal({ ring }: Props) {
  const styles = memoStyles()
  const gold = styles.gold.color
  const stroke = { fill: 'none', stroke: gold, strokeWidth: 0.8 }

  if (!ring) {
    return (
      <View style={styles.seal} pointerEvents='none' accessible={false}>
        <Svg width={280} height={280} viewBox='-140 -140 280 280'>
          <G {...stroke}>
            <G opacity={0.16}>
              <Path d='M-88 48A100 100 0 1 1 88 48' />
              <Path d='M-84 40A93 93 0 1 1 84 40' strokeDasharray='2 6' />
              <Path d='M-55 35A65 65 0 1 1 55 35' />
              <Path d='M-70 36L-106 0 0 -106 106 0 70 36V-70H-70Z' />
              <Path d='M-140 0H140 M0 -100V0 M-70 -70L40 40 M70 -70L-40 40' />
            </G>
            <G opacity={0.6}>
              <Circle r={34} />
              <Circle r={38} strokeDasharray='1 4' />
              <Path
                fill={gold}
                stroke='none'
                d='M-65 -7L-63 -2 -56 0 -63 2 -65 7 -67 2 -74 0 -67 -2Z M65 -7L67 -2 74 0 67 2 65 7 63 2 56 0 63 -2Z'
              />
            </G>
          </G>
        </Svg>
      </View>
    )
  }

  const { outer, inner, orbit, light, glow } = ring
  return (
    <View style={styles.seal} pointerEvents='none' accessible={false}>
      <Svg width={280} height={280} viewBox='-140 -140 280 280'>
        <G {...stroke}>
          <Path d='M-140 0H-88 M88 0H140 M-76 0H-34 M34 0H76' opacity={0.16} />
          <Circle r={34} opacity={0.6} />
          <Circle r={38} strokeDasharray='1 4' opacity={0.48} />
        </G>
      </Svg>
      <Animated.View style={stl(styles.ring, glow)}>
        <Svg width={200} height={8} viewBox='-100 -4 200 8'>
          <G fill={gold}>
            <Path d='M-94 -0.9L-76 0 -94 0.9Z M94 -0.9L76 0 94 0.9Z' />
            <Circle cx={-94} r={1.5} />
            <Circle cx={94} r={1.5} />
          </G>
        </Svg>
      </Animated.View>
      <View style={styles.geometry}>
        <Animated.View style={stl(styles.ring, outer)}>
          <Svg {...ORBIT}>
            <G {...stroke}>
              <Circle r={94} opacity={0.26} />
              <Circle r={99} strokeDasharray='1 7' opacity={0.34} />
              {RAYS.map(angle => (
                <Path key={angle} rotation={angle} d='M0 -104L3 -94 0 -89 -3 -94Z' opacity={0.52} />
              ))}
            </G>
          </Svg>
        </Animated.View>
        <Animated.View style={stl(styles.ring, inner)}>
          <Svg {...ORBIT}>
            <G {...stroke}>
              <Circle r={47} opacity={0.26} />
              {RAYS.map(angle => (
                <G key={angle} rotation={angle}>
                  <Path d='M-33.23 -33.23L0 -74 33.23 -33.23' opacity={0.32} />
                  <Path d='M0 -68L2 -57 0 -53 -2 -57Z' fill={gold} stroke='none' opacity={0.5} />
                </G>
              ))}
            </G>
          </Svg>
        </Animated.View>
        <Animated.View style={stl(styles.ring, orbit)}>
          <Svg {...ORBIT}>
            <Circle {...stroke} r={82} opacity={0.32} />
            {[-90, -45, 0, 45, 90].map(angle => (
              <G key={angle} rotation={angle}>
                <G y={-82}>
                  <Circle {...stroke} r={6} opacity={0.48} />
                  <Path d={SPARK} fill={gold} opacity={0.72} />
                </G>
              </G>
            ))}
          </Svg>
          <Animated.View style={stl(styles.ring, light)}>
            <Svg {...ORBIT}>
              {[0, 180].map(angle => (
                <G key={angle} rotation={angle} fill={gold}>
                  <G {...stroke} strokeLinecap='round'>
                    <Path d='M-41 -71.01A82 82 0 0 1 0 -82' opacity={0.35} />
                    <Path d='M-22.6 -78.82A82 82 0 0 1 0 -82' strokeWidth={1.5} opacity={0.55} />
                    <Path d='M-9.99 -81.39A82 82 0 0 1 0 -82' strokeWidth={2} />
                  </G>
                  <G y={-82}>
                    <Circle r={9} opacity={0.09} />
                    <Circle r={5} opacity={0.24} />
                    <Path scale={1.45} d={SPARK} />
                    <Circle r={1.6} fill='#fff' />
                  </G>
                </G>
              ))}
            </Svg>
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  )
})

function Auth({ ring }: Props) {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { nickname, avatar } = $.userInfo
  const { _loaded, lastIndex } = $.assets
  const src = tinygrailOSS(avatar?.large)
  const pending = $.state.checkingAccount || $.state.loading
  const status = _loaded ? (lastIndex ? `排名 #${lastIndex}` : '') : pending ? '加载中' : '暂无数据'

  return (
    <View style={styles.profile}>
      <View style={styles.portrait}>
        <Seal ring={ring} />
        <Avatar
          key={src}
          src={src}
          size={60}
          name={nickname}
          round={systemStore.setting.tinygrailAvatarRound !== false}
          borderColor='transparent'
          skeletonType='tinygrail'
        />
      </View>
      <Flex style={styles.controls} justify='between' pointerEvents='box-none'>
        <Flex>
          {!$.params.fromBottomTab && (
            <IconBack style={styles.back} navigation={navigation} color={styles.value.color} />
          )}
          <IconTouchable
            name={_.select('md-brightness-5', 'md-brightness-2')}
            color={styles.value.color}
            size={18}
            onPress={() => setTimeout(() => _.toggleMode(), 40)}
          />
        </Flex>
        <Flex>
          <Btns />
        </Flex>
      </Flex>
      <Text style={styles.name} size={19} lineHeight={22} bold numberOfLines={1} align='center'>
        {HTMLDecode(nickname) || '小圣杯'}
      </Text>
      <Flex style={styles.meta} justify='center'>
        <Touchable onPress={() => navigation.push('Qiafan')}>
          <Text style={systemStore.advance ? styles.gold : styles.silver} size={12}>
            {systemStore.advance ? '高级会员' : '普通会员'}
          </Text>
        </Touchable>
        {!!status && <Text style={styles.silver} size={12}>·　{status}</Text>}
        <Authorize />
      </Flex>
    </View>
  )
}

export default observer(Auth)
