/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 收藏状态标签, 自身订阅数量与条目类型
 */
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { _, useStore } from '@stores'
import { STATUS_MAP } from '../ds'

import type { RatingStatus } from '@types'
import type { Ctx } from '../../../types'
import type { Props } from './types'

function Label({ route, focused }: Props) {
  const { $ } = useStore<Ctx>()

  const { counts, params } = $
  const status = route.key as RatingStatus
  const count = counts[status] || params[STATUS_MAP[status]]
  const { type } = params

  let title = route.title || ''
  if (type === '书籍') title = title.replace('看', '读')
  else if (type === '游戏') title = title.replace('看', '玩')
  else if (type === '音乐') title = title.replace('看', '听')

  return (
    <Flex style={_.container.block} justify='center'>
      <Text type='title' size={13} bold={focused} noWrap>
        {title}
      </Text>
      {!!count && (
        <Text style={_.ml.xxs} type='sub' size={11} bold lineHeight={13} noWrap>
          {count}
        </Text>
      )}
    </Flex>
  )
}

export default observer(Label)
