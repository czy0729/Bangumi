/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 *
 * 圣殿精炼全屏面板
 */
import { Modal, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
import { Iconfont, Image, LinearGradient, Loading, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { isAnimationDisabled, stl, tinygrailOSS } from '@utils'
import { amount, TABS } from '../../refine'
import History from './history'
import Refining from './refining'
import Rules from './rules'
import { TEMPLE_GRADIENT } from './ds'
import { isWide, memoStyles } from './styles'

import type { Ctx } from '../../types'

const Temple = observer(function Temple() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { refinePanel: panel } = $.state
  const cover = $.myTemple.cover || $.icon
  const wide = isWide()
  return (
    <LinearGradient
      style={styles.hero}
      colors={TEMPLE_GRADIENT.colors}
      start={TEMPLE_GRADIENT.start}
      end={TEMPLE_GRADIENT.end}
      hue={false}
    >
      <View style={styles.portrait}>
        {cover ? (
          <Image
            src={tinygrailOSS(cover, 480)}
            size={styles.portrait.width}
            height={styles.portrait.height}
            radius={10}
            resizeMode='cover'
            skeletonType='tinygrail'
          />
        ) : (
          <Text style={styles.gold} size={26} bold>
            {$.name?.slice(0, 1) || '—'}
          </Text>
        )}
      </View>
      <View style={wide ? styles.identityWide : styles.identity}>
        <Text
          style={styles.white}
          size={18}
          lineHeight={1.35}
          align={wide ? 'center' : 'left'}
          bold
          numberOfLines={wide && _.window.height < 420 ? 1 : 2}
        >
          {$.name || `#${$.monoId}`}
        </Text>
        {!!panel && (
          <Text style={styles.silver} size={13} lineHeight={1.5}>
            固定资产 {amount(panel.Assets)} 股
          </Text>
        )}
      </View>
      {!!panel && (
        <View style={styles.level}>
          <View style={styles.orbit} />
          <View style={styles.diamond} />
          <Text style={styles.gold} size={34} lineHeight={1.2} bold>
            +{panel.Refine}
          </Text>
          <Text style={styles.silver} size={12}>
            新版最高 +{panel.Peak}
          </Text>
        </View>
      )}
    </LinearGradient>
  )
})

function RefineModal() {
  const { $ } = useStore<Ctx>()
  if (!$.state.refineVisible) return null

  const styles = memoStyles()
  const { refinePanel, refineBusy, refineTab, refineAnimated, refineError } = $.state
  const animated = !isAnimationDisabled()
  const wide = isWide()
  return (
    <Modal
      visible
      animationType={animated ? 'fade' : 'none'}
      supportedOrientations={['portrait', 'landscape']}
      statusBarTranslucent
      onRequestClose={$.backRefine}
    >
      <SafeAreaView style={styles.screen}>
        <View style={styles.nav}>
          <Touchable
            style={styles.close}
            accessibilityLabel='返回'
            disabled={refineBusy === 'submit'}
            onPress={$.backRefine}
          >
            <Iconfont name='md-arrow-back' size={22} color={_.colorTinygrailPlain} />
          </Touchable>
          {TABS.map(tab => {
            const current = refineTab === tab
            return (
              <Touchable
                key={tab}
                style={styles.tab}
                disabled={refineBusy === 'submit'}
                accessibilityRole='tab'
                accessibilityState={{ selected: current }}
                onPress={() => $.selectRefineTab(tab)}
              >
                <Text
                  style={!current && styles.secondary}
                  type='tinygrailPlain'
                  size={15}
                  bold={current}
                >
                  {tab === '精炼' && _.window.width >= 360 ? '圣殿精炼' : tab}
                </Text>
                {current && <View style={styles.indicator} />}
              </Touchable>
            )
          })}
          <View style={styles.fill} />
          {animated && (
            <Touchable
              style={styles.toggle}
              accessibilityRole='switch'
              accessibilityLabel='结算动画'
              accessibilityState={{ checked: refineAnimated }}
              onPress={$.toggleRefineAnimation}
            >
              <Text style={styles.secondary} size={12}>
                动画
              </Text>
              <View style={stl(styles.track, refineAnimated && styles.on)}>
                <View style={styles.thumb} />
              </View>
            </Touchable>
          )}
        </View>
        <View style={stl(styles.body, wide && styles.wide)}>
          <Temple />
          <View style={styles.fill}>
            {refineTab === '规则' ? (
              <Rules />
            ) : refineError ? (
              <ScrollView contentContainerStyle={styles.message}>
                <Text type='tinygrailPlain' align='center' lineHeight={1.6}>
                  {refineError}
                </Text>
                <Touchable style={styles.primary} disabled={!!refineBusy} onPress={$.fetchRefine}>
                  <Text style={styles.ink} size={15} bold>
                    {refineBusy ? '刷新中…' : '刷新精炼状态'}
                  </Text>
                </Touchable>
              </ScrollView>
            ) : !refinePanel ? (
              <Loading />
            ) : refineTab === '记录' ? (
              <History />
            ) : (
              <Refining />
            )}
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  )
}

export default observer(RefineModal)
