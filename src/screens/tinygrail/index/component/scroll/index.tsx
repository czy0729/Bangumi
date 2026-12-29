/*
 * @Author: czy0729
 * @Date: 2024-03-13 22:34:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 首页场景与滚动容器
 */
import { View } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { BlurViewBottomTab, BlurViewRoot } from '@_'
import { StatusBarPlaceholder } from '@_/base/status-bar-placeholder'
import { _, systemStore, useStore } from '@stores'
import { stl } from '@utils'
import { useInsets, useStableFn } from '@utils/hooks'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import Assets from '../assets'
import Auth from '../auth'
import { useRingAnimation } from '../auth/hooks'
import Holdings from '../holdings'
import Backdrop from './backdrop'
import Controls from './controls'
import { WIND_SCENES } from './ds'
import Lake from './lake'
import Overlays from './overlays'
import Rain, { RainCorners } from './rain'
import { Railway } from './sakura'
import { useLakePull } from './shore/hooks'
import { useSnowTarget } from './snowfall/hooks'
import Snowfield from './soft-dust'
import { SnowCorners } from './aurora'
import { useWindPull } from './wheat/hooks'
import { memoStyles } from './styles'

import type { PropsWithChildren } from 'react'
import type { Ctx } from '../../types'
import type { Scene, WindScene } from './types'

const WIND_LIST: readonly Scene[] = WIND_SCENES
const SCENE_SEED = 1 + Math.floor(Math.random() * 1000000)

function Scroll({ children }: PropsWithChildren) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { bottom } = useInsets()
  const animationsOn = systemStore.setting.tinygrailRingAnimation
  const onToggleAnimation = useStableFn(() => {
    systemStore.switchSetting('tinygrailRingAnimation')
  })
  const { ring, allowed, clock, meteors, onCoverLayout } = useRingAnimation(animationsOn)
  const frozenClock = useSharedValue(0)
  const departure = useSharedValue(0)
  const visit = useSharedValue(0)
  const backdropClock = allowed ? clock : frozenClock
  const scene = _.isDark
    ? systemStore.setting.tinygrailNightScene
    : systemStore.setting.tinygrailDayScene
  const rain = scene === 'rain'
  const lake = scene === 'lake'
  const sakura = scene === 'sakura'
  const shore = lake && allowed
  const minimal = scene === 'white' || scene === 'ink'
  const windy = allowed && WIND_LIST.includes(scene)
  const { onTrackLayout, onTrackScroll, target, shakeSnowBank } = useSnowTarget()
  const { drag, handlers, onRefresh } = useLakePull($.refresh)
  const launch = useSharedValue(0)
  const onLaunchRefresh = useStableFn(() => {
    launch.value = clock.value
    return $.refresh()
  })
  const wind = useWindPull(
    windy ? (scene as WindScene) : false,
    windy ? clock : frozenClock,
    target,
    $.refresh
  )

  const elScroll = (
    <View style={stl(styles.container, styles.sky)}>
      {rain && (
        <Rain
          key={allowed ? 'live' : 'still'}
          clock={backdropClock}
          wind={wind.state}
          target={target}
        />
      )}
      <View
        style={stl(styles.cover, scene === 'afterSchool' && styles.classroom)}
        onLayout={onCoverLayout}
      >
        <Backdrop
          scene={scene}
          seed={SCENE_SEED}
          allowed={allowed}
          clock={backdropClock}
          wind={wind.state}
          target={target}
          release={scene === 'cosmonaut' ? launch : wind.release}
          visit={visit}
          meteors={meteors}
        />
        <StatusBarPlaceholder />
        <View style={styles.content}>
          <Auth ring={ring} gemClock={minimal ? backdropClock : undefined} />
        </View>
        <View>
          {scene === 'snow' && <Snowfield clock={backdropClock} />}
          {lake && <Lake clock={backdropClock} />}
          <View style={styles.figures}>
            <Assets />
          </View>
        </View>
        {sakura && (
          <Railway
            clock={backdropClock}
            target={target}
            release={wind.release}
            departure={departure}
            still={!allowed}
          />
        )}
        <Controls animationsOn={animationsOn} railway={sakura} onToggle={onToggleAnimation} />
      </View>
      <View
        style={styles.scrolling}
        onLayout={onTrackLayout}
        {...(shore && handlers)}
        {...(windy && wind.handlers)}
      >
        {!rain && <View style={styles.scrollingBg} pointerEvents='none' />}
        <TinygrailScrollView
          style={styles.transparent}
          onRefresh={
            shore ? onRefresh : scene === 'cosmonaut' && allowed ? onLaunchRefresh : $.refresh
          }
          onRefreshEnd={scene === 'snow' && allowed ? shakeSnowBank : undefined}
          onScroll={onTrackScroll}
          {...(windy && wind.scrollProps)}
          alwaysBounceVertical
        >
          <View style={styles.holdingsSection}>
            <Holdings />
          </View>
          <View style={stl(styles.body, { paddingBottom: bottom + _.md })}>
            {children}
            {allowed && (rain || scene === 'aurora') && (
              <View style={styles.menuCorners} pointerEvents='none' accessible={false}>
                {scene === 'aurora' ? (
                  <SnowCorners clock={clock} wind={wind.state} />
                ) : (
                  <RainCorners clock={clock} />
                )}
              </View>
            )}
          </View>
        </TinygrailScrollView>
      </View>
      <Overlays
        scene={scene}
        allowed={allowed}
        clock={clock}
        backdropClock={backdropClock}
        wind={wind.state}
        target={target}
        release={wind.release}
        departure={departure}
        visit={visit}
        drag={drag}
      />
    </View>
  )
  if (!$.params.fromBottomTab) return elScroll

  return (
    <BlurViewRoot>
      {elScroll}
      <BlurViewBottomTab />
    </BlurViewRoot>
  )
}

export default observer(Scroll)
