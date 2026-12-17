/*
 * @Author: czy0729
 * @Date: 2024-09-19 20:45:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 04:25:00
 *
 * 关联条目更多跳转
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import { cnjp } from '@utils'
import styles from './styles'

import type { Ctx } from '../../types'
import type { RelationProps } from './types'

function IconRelation({ title = '关联', list = [] }: RelationProps) {
  const { $ } = useStore<Ctx>()

  const { subjectId, cn, jp } = $
  const name = cnjp(cn, jp)
  const listJson = JSON.stringify(list)
  const params = useMemo(
    () => ({
      subjectId,
      title: `${name}的${title}`,
      path: title,
      _list: listJson
    }),
    [subjectId, name, title, listJson]
  )
  const eventData = useMemo(
    () => ({
      to: 'Overview',
      from: title,
      subjectId
    }),
    [title, subjectId]
  )

  return (
    <Link
      style={styles.touch}
      path='Overview'
      params={params}
      eventId='条目.跳转'
      eventData={eventData}
    >
      <Flex>
        <Text type='sub'>更多</Text>
        <Iconfont name='md-navigate-next' />
      </Flex>
    </Link>
  )
}

export default observer(IconRelation)
