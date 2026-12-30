/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 首页场景背景层
 */
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, G, LinearGradient as Sky, Path, Rect, Stop } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { memoStyles as scrollStyles } from '../styles'
import AfterSchool from '../after-school'
import Aurora from '../aurora'
import Cosmonaut from '../cosmonaut'
import GoldRipples from '../gold-ripples'
import Hanaikada from '../hanaikada'
import Meadow from '../meadow'
import Prayer from '../prayer'
import Ribbons from '../ribbons'
import Sakura from '../sakura'
import { DaySky } from '../soft-dust'
import Starfield from '../starfield'
import Summer from '../summer'
import Sunflower from '../sunflower/index'
import Tsukuyomi from '../tsukuyomi'
import Wheat from '../wheat'
import Windmill from '../windmill'
import { memoStyles } from './styles'

import type { Props } from './types'

function Backdrop(props: Props) {
  const { scene, seed, allowed, clock, wind, target, release, launch, visit, meteors } = props
  const styles = memoStyles()
  const shared = scrollStyles()
  const dark = _.isDark
  if (scene === 'white' || scene === 'ink') {
    return (
      <View style={styles.backdrop} pointerEvents='none' accessible={false}>
        <Svg width='100%' height='100%' viewBox='0 0 432 400' preserveAspectRatio='none'>
          <Defs>
            <Sky id='minimalSky' x1='0' y1='0' x2='0' y2='100%'>
              <Stop offset='0' stopColor={dark ? '#0a1220' : '#fbfcfe'} />
              <Stop offset='0.46' stopColor={dark ? '#111e30' : '#f1f5fa'} />
              <Stop offset='1' stopColor={styles.sand.backgroundColor} />
            </Sky>
          </Defs>
          <Rect width={432} height={400} fill='url(#minimalSky)' />
        </Svg>
        <Ribbons clock={clock} />
      </View>
    )
  }
  if (scene === 'afterSchool') {
    return (
      <View style={styles.backdrop} pointerEvents='none' accessible={false}>
        <AfterSchool clock={clock} wind={wind} />
      </View>
    )
  }
  if (scene === 'hanaikada') {
    return (
      <View style={styles.backdrop} pointerEvents='none' accessible={false}>
        <Hanaikada clock={clock} />
      </View>
    )
  }
  if (scene === 'meadow' || scene === 'sunflower' || scene === 'tsukuyomi') {
    const Landscape = { meadow: Meadow, sunflower: Sunflower, tsukuyomi: Tsukuyomi }[scene]
    return (
      <View
        key={allowed ? 'live' : 'still'}
        style={styles.backdrop}
        pointerEvents='none'
        accessible={false}
      >
        <Landscape clock={clock} wind={wind} seed={seed} />
      </View>
    )
  }
  if (scene === 'cosmonaut') {
    return (
      <View style={styles.backdrop} pointerEvents='none' accessible={false}>
        <Cosmonaut clock={clock} allowed={allowed} release={launch} />
      </View>
    )
  }
  if (scene === 'prayer') {
    return <Prayer clock={clock} release={release} visit={visit} />
  }
  if (scene === 'rain') return null
  if (scene === 'aurora' || scene === 'summer') {
    return (
      <View style={styles.backdrop} pointerEvents='none' accessible={false}>
        {scene === 'aurora' ? (
          <Aurora clock={clock} still={!allowed} wind={wind} target={target} />
        ) : (
          <Summer clock={clock} still={!allowed} wind={wind} />
        )}
      </View>
    )
  }

  return (
    <View style={styles.backdrop} pointerEvents='none' accessible={false}>
      <View style={stl(styles.backdrop, styles.sand)}>
        <Svg width='100%' height='100%'>
          <Defs>
            <Sky id='grailSky' x1='0%' y1='0%' x2='0%' y2='100%'>
              {[
                { offset: '0%', color: styles.space.backgroundColor },
                { offset: dark ? '52%' : '72%', color: shared.sky.backgroundColor },
                ...(dark ? [{ offset: '76%', color: styles.dusk.backgroundColor }] : []),
                { offset: '100%', color: styles.sand.backgroundColor }
              ].map(({ offset, color }) => (
                <Stop key={offset} offset={offset} stopColor={color} />
              ))}
            </Sky>
          </Defs>
          <Rect width='100%' height='100%' fill='url(#grailSky)' />
        </Svg>
        {dark ? (
          <>
            <Starfield clock={clock} />
            <GoldRipples clock={clock} />
          </>
        ) : scene === 'sakura' ? (
          <Sakura />
        ) : scene === 'windmill' ? (
          <Windmill clock={clock} wind={wind} />
        ) : scene === 'wheat' ? (
          <Wheat clock={clock} wind={wind} />
        ) : (
          <DaySky clock={clock} />
        )}
      </View>
      {dark &&
        allowed &&
        meteors.map((meteor, index) => (
          <Animated.View
            key={index ? 'companion' : 'meteor'}
            style={stl(styles.meteor, meteor)}
            renderToHardwareTextureAndroid
          >
            <Svg width={128} height={12} viewBox='-64 -6 128 12' pointerEvents='none'>
              <G fill={styles.trail.color}>
                <Path d='M0 -1L64 0 0 1Z' opacity={0.4} />
                <Path d='M0 -0.8L32 0 0 0.8Z' />
                <Circle r={5} opacity={0.15} />
                <Circle r={2} />
                <Circle r={1} fill='#fff' />
              </G>
            </Svg>
          </Animated.View>
        ))}
    </View>
  )
}

export default observer(Backdrop)
