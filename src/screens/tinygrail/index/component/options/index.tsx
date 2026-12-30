/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 小圣杯首页设置
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ActionSheet, Flex, Switch, Text } from '@components'
import { _, systemStore } from '@stores'
import { feedback } from '@utils'
import { syncS2T } from '@utils/async'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { WEB } from '@constants'
import CustomBtn from '@screens/user/setting/component/home/custom-btn'
import { COLOR_CARD } from '@tinygrail/ui'
import { DAY_SCENE_OPTIONS, NIGHT_SCENE_OPTIONS } from '../scroll/ds'
import Gallery from './gallery'
import { memoStyles } from './styles'

import type { Setting } from '@stores/system/types'
import type { DayScene, NightScene } from '../scroll/types'
import type { Props, RowProps, ToggleProps } from './types'

const QUOTES = { green: '绿涨红跌', red: '红涨绿跌' } as const
const AVATARS = { round: '圆形', square: '圆角方形' } as const
const FIREWORKS = { svg: '经典', webview: '粒子' } as const

const Row = observer(function Row({ title, children }: RowProps) {
  const styles = memoStyles()
  return (
    <Flex style={styles.row} wrap='wrap'>
      <Text style={styles.text} size={14} bold>
        {title}
      </Text>
      <View style={styles.controls}>{children}</View>
    </Flex>
  )
})

const Toggle = observer(function Toggle({ setting, title, detail }: ToggleProps) {
  const styles = memoStyles()
  const handleChange = useStableFn((checked: boolean) => {
    if (systemStore.setting[setting] === checked) return
    feedback(true)
    systemStore.setSetting(setting, checked)
    t('设置.切换', {
      title: setting === 'tinygrailRingAnimation' ? '首页动画' : '缩略资产',
      checked
    })
  })

  return (
    <Flex style={styles.row}>
      <Flex.Item>
        <Text style={styles.text} size={14} bold>
          {title}
        </Text>
        <Text style={styles.detail} size={12}>
          {detail}
        </Text>
      </Flex.Item>
      <Switch
        testID={setting}
        accessibilityLabel={syncS2T(title)}
        accessibilityHint={syncS2T(detail)}
        checked={systemStore.setting[setting]}
        onChange={handleChange}
      />
    </Flex>
  )
})

const Scenes = observer(function Scenes({ onClose }: Pick<Props, 'onClose'>) {
  const styles = memoStyles()
  const handleDay = useStableFn((scene: DayScene) => {
    systemStore.setSetting('tinygrailDayScene', scene)
    onClose()
  })
  const handleNight = useStableFn((scene: NightScene) => {
    systemStore.setSetting('tinygrailNightScene', scene)
    onClose()
  })
  return (
    <View style={styles.preferences}>
      <Gallery
        title='白天场景'
        choices={DAY_SCENE_OPTIONS}
        value={systemStore.setting.tinygrailDayScene}
        onSelect={handleDay}
      />
      <Gallery
        title='夜间场景'
        choices={NIGHT_SCENE_OPTIONS}
        value={systemStore.setting.tinygrailNightScene}
        onSelect={handleNight}
      />
    </View>
  )
})

const Preferences = observer(function Preferences() {
  const styles = memoStyles()
  const handleQuote = useStableFn((mode: keyof typeof QUOTES) => {
    if ((mode === 'green') === _.isGreen) return
    _.toggleTinygrailMode()
    t('设置.切换', { title: '小圣杯涨跌色', label: QUOTES[mode] })
  })
  const handleAvatar = useStableFn((shape: keyof typeof AVATARS) => {
    const checked = shape === 'round'
    systemStore.setSetting('tinygrailAvatarRound', checked)
    t('设置.切换', { title: '角色头像圆形', checked })
  })
  const handleFireworks = useStableFn((mode: Setting['tinygrailFireworksMode']) => {
    systemStore.setSetting('tinygrailFireworksMode', mode)
    t('设置.切换', { title: '烟花效果', label: mode === 'svg' ? '经典 SVG' : '粒子版' })
  })

  return (
    <>
      <Toggle
        setting='tinygrailRingAnimation'
        title='首页动画'
        detail='控制场景与圆环动画，跟随系统「减少动态效果」'
      />
      <View style={styles.preferences}>
        <Gallery
          title='涨跌色'
          choices={QUOTES}
          value={_.isGreen ? 'green' : 'red'}
          onSelect={handleQuote}
        />
        <Gallery
          title='角色头像'
          choices={AVATARS}
          value={systemStore.setting.tinygrailAvatarRound ? 'round' : 'square'}
          onSelect={handleAvatar}
        />
        <Gallery
          title='烟花效果'
          choices={FIREWORKS}
          value={systemStore.setting.tinygrailFireworksMode}
          onSelect={handleFireworks}
        />
      </View>
      <Toggle
        setting='avatarAlertTinygrailAssets'
        title='全局长按头像查看资产'
        detail='小圣杯内始终可用，开启后也可在其他页面长按用户头像查看'
      />
      <Row title='进度页快捷入口'>
        <CustomBtn />
      </Row>
    </>
  )
})

function Options({ show, onClose }: Props) {
  const styles = memoStyles()
  return (
    <ActionSheet
      show={show}
      title='小圣杯设置'
      backgroundColor={_.select(...COLOR_CARD)}
      closeColors={_.isDark ? styles.close : undefined}
      contentContainerStyle={styles.content}
      height={_.web(640, 760 + _.bottom - _.md)}
      autoHeight
      onClose={onClose}
    >
      <View style={styles.groups}>
        <Scenes onClose={onClose} />
        {!WEB && <Preferences />}
      </View>
    </ActionSheet>
  )
}

export default observer(Options)
