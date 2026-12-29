/*
 * @Author: czy0729
 * @Date: 2019-09-04 21:58:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:45:14
 *
 * 小圣杯首页头像、光环与用户信息
 */
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import MaskedViewBase from '@react-native-masked-view/masked-view'
import { Avatar, Flex, LinearGradient, Text, Touchable } from '@components'
import { IconBack, IconTouchable } from '@_'
import { _, systemStore, useStore } from '@stores'
import { HTMLDecode, stl, tinygrailOSS } from '@utils'
import Btns, { Authorize } from '../btns'
import { heroAccent } from '../scroll/styles'
import Gem from './gem'
import { memoStyles } from './styles'

import type { ComponentType, PropsWithChildren, ReactElement } from 'react'
import type { ViewProps } from 'react-native'
import type { Ctx } from '../../types'
import type { Props } from './types'

const MaskedView = MaskedViewBase as unknown as ComponentType<
  PropsWithChildren<ViewProps & { maskElement: ReactElement }>
>

const ORBIT = { width: 216, height: 216, viewBox: '-108 -108 216 216' }
const SPARK = 'M0 -6L1.4 -1.4 5 0 1.4 1.4 0 6 -1.4 1.4 -5 0 -1.4 -1.4Z'
const RAYS = Array.from({ length: 8 }, (_, i) => i * 45)

const Seal = observer(function Seal({ ring }: Props) {
  const styles = memoStyles()
  const color = heroAccent()
  const stroke = { fill: 'none', stroke: color, strokeWidth: _.select(1, 0.8) }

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
          <G fill={color}>
            <Path d='M-94 -0.9L-76 0 -94 0.9Z M94 -0.9L76 0 94 0.9Z' />
            <Circle cx={-94} r={1.5} />
            <Circle cx={94} r={1.5} />
          </G>
        </Svg>
      </Animated.View>
      <MaskedView
        style={styles.geometry}
        maskElement={
          <LinearGradient
            style={styles.mask}
            colors={['#000000', '#000000', '#00000000']}
            locations={[0, 0.58, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            hue={false}
          />
        }
      >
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
                  <Path d='M0 -68L2 -57 0 -53 -2 -57Z' fill={color} stroke='none' opacity={0.5} />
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
                  <Path d={SPARK} fill={color} opacity={0.72} />
                </G>
              </G>
            ))}
          </Svg>
          <Animated.View style={stl(styles.ring, light)}>
            <Svg {...ORBIT}>
              {[0, 180].map(angle => (
                <G key={angle} rotation={angle} fill={color}>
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
      </MaskedView>
    </View>
  )
})

function Auth({ ring, gemClock }: Props) {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { nickname, avatar } = $.userInfo
  const { _loaded, lastIndex } = $.assets
  const src = tinygrailOSS(avatar?.large)
  const pending = $.state.checkingAccount || $.state.loading
  const status = _loaded ? (lastIndex ? `排名 #${lastIndex}` : '') : pending ? '加载中' : '暂无数据'

  return (
    <View style={styles.profile}>
      <View style={stl(styles.portrait, gemClock && styles.gemPortrait)}>
        {gemClock ? <Gem gemClock={gemClock} /> : <Seal ring={ring} />}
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
        {!!status && (
          <Text style={styles.silver} size={12}>
            ·　{status}
          </Text>
        )}
        <Authorize />
      </Flex>
    </View>
  )
}

export default observer(Auth)
