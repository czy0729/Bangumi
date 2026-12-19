/*
 * @Author: czy0729
 * @Date: 2025-01-27 15:33:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 06:24:23
 */
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Flex, LinearGradient, Text } from '@components'
import { Popover } from '@_'
import { userStore } from '@stores'
import { open } from '@utils'
import { useNavigation, useStableFn } from '@utils/hooks'
import { HOST } from '@constants'
import {
  TEXT_MENU_ENTER,
  TEXT_MENU_ENTER_TBA,
  TEXT_MENU_EXTERNAL_BROWSER,
  TEXT_MENU_EXTERNAL_BROWSER_TBA
} from '@constants/text'
import TypingCommand from './typing-command'
import { URI } from './ds'
import { styles } from './styles'

/** 卡片菜单项 */
const DATA = [TEXT_MENU_ENTER, TEXT_MENU_EXTERNAL_BROWSER] as const

/** TBA 菜单项 */
const DATA_TBA = [TEXT_MENU_ENTER_TBA, TEXT_MENU_EXTERNAL_BROWSER_TBA] as const

/** TBA 地址 */
const WINNER_URI = `${HOST}/award/2025/winner`

function Award2025() {
  const navigation = useNavigation()

  const handleSelect = useStableFn((title?: string) => {
    if (title === TEXT_MENU_ENTER) {
      navigation.push('Award', { uri: URI })
      return
    }
    if (title === TEXT_MENU_EXTERNAL_BROWSER) {
      open(URI)
    }
  })

  const handleSelectTba = useStableFn((title?: string) => {
    if (title === TEXT_MENU_ENTER_TBA) {
      navigation.push('Award', { uri: WINNER_URI })
      return
    }
    if (title === TEXT_MENU_EXTERNAL_BROWSER_TBA) {
      open(WINNER_URI)
    }
  })

  return (
    <View style={styles.container}>
      <Popover data={DATA} onSelect={handleSelect}>
        <View style={styles.item}>
          <LinearGradient style={styles.background} colors={['#14131a', '#0f1318', '#0b1115']} />
          <View style={styles.innerBorder} />
          <Flex.Item>
            <LinearGradient
              style={styles.titlebar}
              colors={['rgba(84,36,49,0.92)', 'rgba(61,27,36,0.75)']}
            >
              <Text overrideStyle={styles.title}>^_ // Bangumi 2025</Text>
            </LinearGradient>
            <View style={styles.console}>
              <LinearGradient
                style={styles.consoleBackground}
                colors={['rgba(8,18,13,0.3)', 'rgba(5,12,9,0.42)']}
              />
              <Svg style={styles.consoleBackground} pointerEvents='none'>
                <Defs>
                  <Pattern
                    id='dot'
                    patternUnits='userSpaceOnUse'
                    patternContentUnits='userSpaceOnUse'
                    width='16'
                    height='16'
                  >
                    <Circle cx='6' cy='6' r='1' fill='rgba(240,145,153,0.2)' />
                  </Pattern>
                </Defs>
                <Rect width='100%' height='100%' fill='url(#dot)' />
              </Svg>
              <Text overrideStyle={[styles.line, styles.muted]}>
                $ boot award_2025 --mode console
              </Text>
              <Text overrideStyle={[styles.line, styles.success]}>SYSTEM READY.</Text>
              <TypingCommand userName={String(userStore.myId || 'guest')} />
            </View>
          </Flex.Item>
          <LinearGradient
            style={StyleSheet.absoluteFill}
            pointerEvents='none'
            colors={['rgba(255,255,255,0.03)', 'rgba(0,0,0,0.08)']}
          />
        </View>
      </Popover>

      {/* TBA 入口: 与卡片 Popover 同级, 绝对定位在右上角 */}
      <View style={styles.fixed} pointerEvents='box-none'>
        <Popover data={DATA_TBA} onSelect={handleSelectTba}>
          <View style={styles.tba}>
            <Text style={styles.tbaText} type='__plain__' size={11} bold>
              TBA
            </Text>
          </View>
        </Popover>
      </View>
    </View>
  )
}

export default observer(Award2025)
