/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 14:31:03
 *
 * 圣殿精炼全屏面板
 */
import { Modal, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
import { LinearGradient, Loading, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { isAnimationDisabled, stl } from '@utils'
import { GrailNavigation, GrailSubmit, heroGradient, TempleCover } from '@tinygrail/ui'
import { amount, TABS } from '../../refine'
import History from './history'
import Refining from './refining'
import Rules from './rules'
import Settlement from './settlement'
import { isWide, memoStyles } from './styles'

import type { Ctx } from '../../types'

const Temple = observer(function Temple() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { refinePanel: panel } = $.state
  const cover = $.myTemple.cover || $.icon
  const wide = isWide()
  return (
    <LinearGradient style={styles.hero} {...heroGradient(panel?.Refine)}>
      <TempleCover
        cover={cover}
        width={styles.portrait.width}
        height={styles.portrait.height}
        framed
        level={$.myTemple.level}
        refine={panel?.Refine ?? $.myTemple.refine}
        imageViewer={false}
        fallback={
          <Text style={styles.gold} size={26} bold>
            {$.name?.slice(0, 1) || '—'}
          </Text>
        }
      />
      <View style={wide ? styles.identityWide : styles.identity}>
        <Text
          style={styles.name}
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
          <View style={styles.orbit} pointerEvents='none' />
          <View style={styles.diamond} pointerEvents='none' />
          <Text style={styles.gold} size={28} bold>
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
  const { refinePanel, refineBusy, refineTab, refineAnimated, refineError, refineConfirming } =
    $.state
  const animated = !isAnimationDisabled()
  const settling =
    !!refinePanel && !refineError && (refineBusy === 'submit' || $.state.refineResult)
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
        <GrailNavigation
          close={!refineConfirming}
          sections={TABS}
          firstTitle={_.window.width >= 360 ? '圣殿精炼' : undefined}
          maxWidth={styles.body.maxWidth}
          current={refineTab}
          disabled={refineBusy === 'submit'}
          onBack={$.backRefine}
          onSelect={$.selectRefineTab}
        >
          {animated && (
            <Touchable
              style={styles.toggle}
              accessibilityRole='switch'
              accessibilityLabel='结算动画'
              disabled={refineBusy === 'submit'}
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
        </GrailNavigation>
        {settling ? (
          <Settlement />
        ) : (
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
                  <GrailSubmit
                    tone='violet'
                    style={styles.primary}
                    title={refineBusy ? '刷新中…' : '刷新精炼状态'}
                    loading={!!refineBusy}
                    onPress={$.fetchRefine}
                  />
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
        )}
      </SafeAreaView>
    </Modal>
  )
}

export default observer(RefineModal)
