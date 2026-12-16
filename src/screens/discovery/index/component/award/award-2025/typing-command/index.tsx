/*
 * @Author: czy0729
 * @Date: 2026-12-11 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 05:48:44
 *
 * 2025 奖项卡片的终端打字机
 * - 只让命令行参与高频渲染, 外层卡片/渐变/SVG 保持稳定
 * - 打字节奏 90ms / 200ms / 220ms 保持不变
 */
import { useEffect, useRef, useState } from 'react'
import { Animated, View } from 'react-native'
import { Flex, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { useActive } from '@utils/hooks'
import { messages } from './ds'
import { styles } from './styles'

import type { ViewInstance } from 'react-native'
import type { TimerRef } from '@types'
import type { Props } from './types'

/** 可见时每多少次 tick 校验一次位置, 不可见时每次都校验 */
const VISIBLE_CHECK_INTERVAL = 8

function TypingCommand({ userName }: Props) {
  const active = useActive()

  const [displayText, setDisplayText] = useState('')
  const [visible, setVisible] = useState(true)
  const textRef = useRef('')
  const idxRef = useRef(0)
  const holdRef = useRef(0)
  const lastTextRef = useRef('')
  const timerRef = useRef<TimerRef>(null)
  const commandRef = useRef<ViewInstance>(null)
  const visibleRef = useRef(true)
  const checkCountRef = useRef(0)

  const cursorOpacity = useRef(new Animated.Value(1)).current

  // cursor blink
  useEffect(() => {
    if (!active || !visible) return

    cursorOpacity.setValue(1)
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true
        }),
        Animated.timing(cursorOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true
        })
      ])
    )
    animation.start()

    return () => animation.stop()
  }, [active, visible, cursorOpacity])

  function nextText() {
    let candidate = messages[Math.floor(Math.random() * messages.length)]
    if (messages.length > 1 && candidate === lastTextRef.current) {
      const i = messages.indexOf(candidate)
      candidate = messages[(i + 1) % messages.length]
    }
    lastTextRef.current = candidate
    textRef.current = candidate
  }

  /** 命令行区域是否在屏幕可视范围内 */
  function checkVisible() {
    commandRef.current?.measureInWindow((x, y, width, height) => {
      const nextVisible =
        x + width > 0 && x < _.window.width && y + height > 0 && y < _.window.height
      visibleRef.current = nextVisible
      setVisible(prev => (prev === nextVisible ? prev : nextVisible))
    })
  }

  function tick() {
    // 滚出视口时暂停打字, 保留当前位置; 回到视口后继续
    checkCountRef.current += 1
    if (!visibleRef.current || checkCountRef.current % VISIBLE_CHECK_INTERVAL === 0) checkVisible()
    if (!visibleRef.current) {
      timerRef.current = setTimeout(tick, 300)
      return
    }

    const text = textRef.current

    if (idxRef.current < text.length) {
      idxRef.current += 1
      setDisplayText(text.slice(0, idxRef.current))
      timerRef.current = setTimeout(tick, 90)
      return
    }

    holdRef.current += 1
    if (holdRef.current < 25) {
      timerRef.current = setTimeout(tick, 200)
      return
    }

    idxRef.current = 0
    holdRef.current = 0
    setDisplayText('')
    nextText()
    timerRef.current = setTimeout(tick, 220)
  }

  useEffect(() => {
    if (!active) return

    // 页面聚焦时启动动画
    checkVisible()
    nextText()
    tick()

    return () => {
      // 页面离开时停止定时器
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      // 重置状态
      idxRef.current = 0
      holdRef.current = 0
      setDisplayText('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  return (
    <View>
      <Flex style={styles.commandRow}>
        <Text overrideStyle={styles.prompt} shrink numberOfLines={1} ellipsizeMode='middle'>
          {userName}@bgm2025
        </Text>
        <Text overrideStyle={styles.prompt}>:~$</Text>
        <View ref={commandRef} style={styles.typing} collapsable={false}>
          <Text overrideStyle={styles.command}>{displayText}</Text>
          <Animated.View style={stl(styles.cursor, { opacity: cursorOpacity })} />
        </View>
      </Flex>
    </View>
  )
}

export default TypingCommand
