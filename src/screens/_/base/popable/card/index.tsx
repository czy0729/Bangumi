/*
 * @Author: czy0729
 * @Date: 2027-01-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 00:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Cover, Flex, Skeleton, Text, Touchable } from '@components'
import { _, systemStore } from '@stores'
import { cnjp, stl } from '@utils'
import { IMG_HEIGHT, IMG_WIDTH } from '@constants'
import { Rank } from '../../rank'
import { Stars } from '../../stars'
import { memoStyles } from '../styles'
import { useCard } from './hooks'

import type { CardProps } from '../types'

const Card = observer((props: CardProps) => {
  const styles = memoStyles()
  const { subject, title, handlePress } = useCard(props)
  if (!title) return <Skeleton width={styles.container.width} height={styles.container.height} />

  const { images, name, name_cn, air_date, rank, rating, eps_count } = subject
  const year = String(air_date).match(/\d{4}/)?.[0]
  const alternate = cnjp(name, name_cn)
  const subtitle = [alternate !== title ? alternate : '', eps_count ? `${eps_count} 话` : '']
    .filter(Boolean)
    .join(' · ')

  return (
    <Touchable onPress={handlePress}>
      <Flex align='start'>
        <Cover
          style={styles.cover}
          src={images?.medium}
          width={IMG_WIDTH}
          height={IMG_HEIGHT}
          borderWidth={_.hairlineWidth}
        />

        <Flex.Item>
          <Flex style={styles.body} direction='column' justify='between' align='start'>
            <View>
              <Text size={12} lineHeight={13} numberOfLines={2} bold>
                {title}
                {year && year !== '0000' ? ` (${year})` : ''}
              </Text>

              {!!subtitle && subtitle !== title && (
                <Text
                  style={stl(_.mt.xs, _.mr.xs)}
                  type='sub'
                  size={10}
                  lineHeight={11}
                  numberOfLines={2}
                  ellipsizeMode='middle'
                >
                  {subtitle}
                </Text>
              )}
            </View>

            <Flex>
              <Rank style={styles.rank} value={rank} />
              <Stars style={styles.stars} value={rating?.score} simple size={10} />
              {!!rating?.total && (
                <Flex.Item style={!systemStore.setting.hideScore && _.ml.xs}>
                  <Text type='sub' size={10} numberOfLines={1}>
                    ({rating.total}人评分)
                  </Text>
                </Flex.Item>
              )}
            </Flex>
          </Flex>
        </Flex.Item>
      </Flex>
    </Touchable>
  )
})

export default Card
