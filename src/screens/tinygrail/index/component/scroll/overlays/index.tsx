/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页场景滚动叠加层
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { SnowGutters } from '../aurora'
import { GoldEdge } from '../gold-ripples'
import BlackCat from '../prayer/cat'
import { RainEdge } from '../rain'
import { Petals } from '../sakura'
import Shore from '../shore'
import Snowfall from '../snowfall'
import { Grains } from '../wheat'
import Dandelions from '../windmill/dandelions'
import { memoStyles } from './styles'

import type { Props } from './types'

function Overlays(props: Props) {
  const { scene, allowed, clock, backdropClock, wind, target, release, departure, visit, drag } =
    props
  const styles = memoStyles()
  const shore = scene === 'lake' && allowed
  const gutter =
    scene === 'wheat' || (allowed && (scene === 'aurora' || scene === 'rain' || scene === 'sakura'))
  const visible =
    (scene === 'prayer' && allowed) ||
    scene === 'windmill' ||
    gutter ||
    (scene === 'gold' && allowed) ||
    scene === 'snow' ||
    shore
  if (!visible) return null

  return (
    <View style={styles.sceneTrack} pointerEvents='none' accessible={false}>
      {scene === 'prayer' && allowed && <BlackCat visit={visit} target={target} wind={wind} />}
      {scene === 'windmill' && <Dandelions clock={backdropClock} target={target} wind={wind} />}
      {gutter &&
        (scene === 'aurora' ? (
          <SnowGutters clock={clock} target={target} />
        ) : scene === 'rain' ? (
          <RainEdge clock={clock} target={target} />
        ) : scene === 'sakura' ? (
          <Petals clock={clock} target={target} release={release} departure={departure} />
        ) : (
          <Grains clock={backdropClock} target={target} wind={wind} />
        ))}
      {scene === 'gold' && allowed && <GoldEdge clock={clock} target={target} />}
      {scene === 'snow' && (
        <Snowfall key={allowed ? 'live' : 'still'} clock={backdropClock} target={target} />
      )}
      {shore && <Shore clock={clock} target={target} drag={drag} />}
    </View>
  )
}

export default observer(Overlays)
