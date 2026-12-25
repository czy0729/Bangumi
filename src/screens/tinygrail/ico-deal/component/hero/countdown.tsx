/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:30:00
 *
 * ICO 结束倒计时 (独立订阅秒级时钟, 避免整块头部每秒重渲染)
 */
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { useNow } from '@tinygrail/ui'
import { formatCountdown } from '../../utils'
import { HERO_TEXT } from './ds'
import { memoStyles } from './styles'

type Props = {
  /** 结束时间 */
  end: string
}

function HeroCountdown({ end }: Props) {
  const styles = memoStyles()
  const now = useNow()
  const countdown = formatCountdown(end, now)
  const ended = countdown === '已结束'

  return (
    <Flex style={styles.clockRow}>
      {!ended && (
        <Text
          style={styles.secondary}
          size={HERO_TEXT.value.size}
          lineHeight={HERO_TEXT.value.lineHeight}
        >
          剩余时间:
        </Text>
      )}
      <Text
        style={ended ? styles.ended : styles.countdown}
        size={HERO_TEXT.value.size}
        lineHeight={HERO_TEXT.value.lineHeight}
        numberOfLines={1}
        bold={!ended}
      >
        {countdown}
      </Text>
    </Flex>
  )
}

export default observer(HeroCountdown)