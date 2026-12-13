/*
 * @Author: czy0729
 * @Date: 2023-03-01 03:31:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 01:23:42
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { Button, Flex, Iconfont, Text } from '@components'
import { _, systemStore } from '@stores'
import { getRating, getType } from '@utils'
import { RATE } from '../ds'
import { styles } from './styles'

import type { ReactNode, ViewStyle } from '@types'
import type { BtnsProps } from './types'

function Btns({ btnText, rating, privacy, last, onPress }: BtnsProps) {
  const type = getType(btnText, _.select('ghostPlain', 'plain'))
  const { focusOrigin } = systemStore.setting

  // 自己的收藏状态
  const { leftStyle, rightStyle } = useMemo(() => {
    const left: ViewStyle[] = []
    const right: ViewStyle[] = []
    if (rating) {
      left.push(styles.left)
      right.push(styles.right)
    }
    if (rating && focusOrigin) {
      left.push(styles.leftFocus)
      right.push(styles.rightFocus)
    }
    return { leftStyle: left, rightStyle: right }
  }, [rating, focusOrigin])

  let elRating: ReactNode
  if (rating) {
    const rate = getRating(rating)
    if (focusOrigin) {
      elRating = (
        <Flex.Item flex={0.75}>
          <Button
            style={rightStyle}
            type={type}
            extra={
              <>
                <Iconfont style={_.ml.sm} name='md-star' size={16} color={_.__colorPlain__} />
                <Text style={_.ml.xxs} type='__plain__' bold>
                  {rating}
                </Text>
              </>
            }
            onPress={onPress}
          >
            {rate}
          </Button>
        </Flex.Item>
      )
    } else {
      elRating = (
        <Flex.Item>
          <Button
            style={rightStyle}
            type={type}
            extra={
              <>
                {RATE.map((item, index) => {
                  let type: 'md-star' | 'md-star-half' | 'md-star-outline'
                  if (rating / 2 >= item) {
                    type = 'md-star'
                  } else if (rating / 2 >= item - 0.5) {
                    type = 'md-star-half'
                  } else {
                    type = 'md-star-outline'
                  }
                  return (
                    <Iconfont
                      key={item}
                      style={!index && _.ml.sm}
                      name={type}
                      size={16}
                      color={_.__colorPlain__}
                    />
                  )
                })}
              </>
            }
            onPress={onPress}
          >
            {rate}
          </Button>
        </Flex.Item>
      )
    }
  }

  return (
    <Flex justify='center'>
      <Flex.Item>
        <Button
          style={leftStyle}
          type={type}
          extra={
            privacy == 1 && (
              <Iconfont
                style={_.ml.sm}
                name='md-visibility-off'
                color={_.__colorPlain__}
                size={17}
              />
            )
          }
          onPress={onPress}
        >
          {btnText}
          {!!last && ` · ${focusOrigin ? last.slice(2) : last}`}
        </Button>
      </Flex.Item>
      {elRating}
    </Flex>
  )
}

export default observer(Btns)
