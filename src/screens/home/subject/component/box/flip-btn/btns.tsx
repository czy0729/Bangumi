/*
 * @Author: czy0729
 * @Date: 2023-03-01 03:31:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 17:00:00
 */
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text } from '@components'
import { _, systemStore } from '@stores'
import { getRating } from '@utils'
import { RATE } from '../ds'
import { styles } from './styles'

import type { BtnsProps } from './types'

function Btns({ btnText, rating, privacy, last, ink }: BtnsProps) {
  const { focusOrigin } = systemStore.setting
  const textStyle = { color: ink }

  return (
    <Flex justify='center'>
      <Flex.Item>
        <Flex style={!!rating && focusOrigin && styles.leftFocus} justify='center'>
          <Text style={textStyle} noWrap>
            {btnText}
            {!!last && ` · ${focusOrigin ? last.slice(2) : last}`}
          </Text>
          {privacy == 1 && (
            <Iconfont style={_.ml.sm} name='md-visibility-off' color={ink} size={17} />
          )}
        </Flex>
      </Flex.Item>
      {!!rating && (
        <Flex.Item flex={focusOrigin ? 0.75 : 1}>
          <Flex style={focusOrigin && styles.rightFocus} justify='center'>
            <Text style={textStyle} noWrap>
              {getRating(rating)}
            </Text>
            {focusOrigin ? (
              <>
                <Iconfont style={_.ml.sm} name='md-star' size={16} color={ink} />
                <Text style={[_.ml.xxs, textStyle]} bold>
                  {rating}
                </Text>
              </>
            ) : (
              RATE.map((item, index) => {
                const name =
                  rating / 2 >= item
                    ? 'md-star'
                    : rating / 2 >= item - 0.5
                    ? 'md-star-half'
                    : 'md-star-outline'
                return (
                  <Iconfont key={item} style={!index && _.ml.sm} name={name} size={16} color={ink} />
                )
              })
            )}
          </Flex>
        </Flex.Item>
      )}
    </Flex>
  )
}

export default observer(Btns)
