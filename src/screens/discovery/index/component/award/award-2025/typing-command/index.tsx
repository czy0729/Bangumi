/*
 * @Author: czy0729
 * @Date: 2026-12-11 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-11 00:00:00
 *
 * 2025 奖项卡片的终端打字机
 * - 只让命令行参与高频渲染, 外层卡片/渐变/SVG 保持稳定
 * - 打字节奏 90ms / 200ms / 220ms 保持不变
 */
import { useEffect, useRef, useState } from 'react'
import { Animated } from 'react-native'
import { Flex, Text } from '@components'
import { useActive } from '@utils/hooks'
import { styles } from './styles'
import { messages } from './ds'

import type { TimerRef } from '@types'
import type { Props } from './types'

function TypingCommand({ userName }: Props) {
  const active = useActive()

  const [displayText, setDisplayText] = useState('')
  const textRef = useRef('')
  const idxRef = useRef(0)
  const holdRef = useRef(0)
  const lastTextRef = useRef('')
  const timerRef = useRef<TimerRef>(null)

  const cursorOpacity = useRef(new Animated.Value(1)).current

  // cursor blink
  useEffect(() => {
    if (!active) return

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
  }, [active, cursorOpacity])

  function nextText() {
    let candidate = messages[Math.floor(Math.random() * messages.length)]
    if (messages.length > 1 && candidate === lastTextRef.current) {
      const i = messages.indexOf(candidate)
      candidate = messages[(i + 1) % messages.length]
    }
    lastTextRef.current = candidate
    textRef.current = candidate
  }

  function tick() {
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
    <Flex style={styles.commandRow}>
      <Text overrideStyle={styles.prompt} shrink numberOfLines={1} ellipsizeMode='middle'>
        {userName}@bgm2025
      </Text>
      <Text overrideStyle={styles.prompt}>:~$</Text>
      <Text overrideStyle={styles.command}>{displayText}</Text>
      <Animated.View style={[styles.cursor, { opacity: cursorOpacity }]} />
    </Flex>
  )
}

export default TypingCommand
