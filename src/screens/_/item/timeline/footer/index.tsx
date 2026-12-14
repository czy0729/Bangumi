/*
 * @Author: czy0729
 * @Date: 2026-12-14 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 *
 * 底部行: 回复数 · 展示时间 · 星级
 */
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { _ } from '@stores'
import { Stars } from '../../../base'

import type { Props } from './types'

function Footer({ style, displayTime, star, replyCount, onPress }: Props) {
  return (
    <Flex style={style} align='end'>
      {!!replyCount && (
        <>
          <Touchable animate scale={0.9} onPress={onPress}>
            <Text type='primary' size={12}>
              {replyCount}
            </Text>
          </Touchable>
          <Text type='sub' size={12} numberOfLines={1}>
            {' · '}
          </Text>
        </>
      )}
      <Text type='sub' size={12} numberOfLines={1}>
        {displayTime}
      </Text>
      <Stars style={_.ml.sm} value={star} />
    </Flex>
  )
}

export default observer(Footer)
