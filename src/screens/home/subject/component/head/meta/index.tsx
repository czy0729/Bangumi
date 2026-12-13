/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:47:38
 *
 * 评分与时长标签
 */
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { ScoreTag, Tag } from '@_'
import { _ } from '@stores'
import { info, toFixed } from '@utils'
import { useStableFn } from '@utils/hooks'
import { GAME_DURATION_LABELS } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

/** 评分与时长标签 */
function Meta({
  hideScore,
  score,
  duration,
  musicDuration,
  gameDuration,
  pinnedGameDuration,
  nsfw
}: Props) {
  const styles = memoStyles()
  const handleDurationPress = useStableFn(() =>
    info(`平均时长：${GAME_DURATION_LABELS[pinnedGameDuration] || ''}`, 2)
  )

  return (
    <Flex style={_.mt.xs}>
      {!hideScore && (
        <>
          <Text style={_.mr.sm} type='main' size={_.device(20, 24)}>
            {`${score === '' ? '-' : toFixed(score, 1)} `}
          </Text>
          {score !== '' && <ScoreTag style={_.mr.sm} value={Number(score)} />}
        </>
      )}
      {!!duration && <Tag style={styles.duration} type='sub' size={12} value={duration} />}
      {!!musicDuration && (
        <Tag style={styles.duration} type='sub' size={12} value={musicDuration} />
      )}
      {!!gameDuration && (
        <Touchable onPress={handleDurationPress}>
          <Tag
            style={styles.duration}
            type='sub'
            size={12}
            value={
              gameDuration === '0h'
                ? '- h'
                : `${gameDuration.replace(/\.\d+/, '').split('h')[0] || ''} h`
            }
          />
        </Touchable>
      )}
      {nsfw && <Tag type='sub' size={12} value='NSFW' />}
    </Flex>
  )
}

export default observer(Meta)
