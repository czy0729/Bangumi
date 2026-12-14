/*
 * @Author: czy0729
 * @Date: 2025-01-27 15:33:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-29 02:46:34
 */
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg'
import { observer } from 'mobx-react'
import { LinearGradient } from 'expo-linear-gradient'
import { Flex, Text, Touchable } from '@components'
import { userStore } from '@stores'
import { open } from '@utils'
import { useNavigation, useStableFn } from '@utils/hooks'
import { HOST } from '@constants'
import { URI } from './ds'
import { styles } from './styles'
import TypingCommand from './typing-command'

function Award2025() {
  const navigation = useNavigation()

  const handlePress = useStableFn(() => {
    navigation.push('Award', { uri: URI })
  })
  const handleWinnerPress = useStableFn(() => {
    open(`${HOST}/award/2025/winner`)
  })

  return (
    <View style={styles.container}>
      <Touchable animate onPress={handlePress}>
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
      </Touchable>

      <View style={styles.fixed}>
        <Touchable onPress={handleWinnerPress}>
          <Text style={styles.tba} type='__plain__' size={11} bold>
            TBA
          </Text>
        </Touchable>
      </View>
    </View>
  )
}

export default observer(Award2025)
