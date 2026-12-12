/*
 * @Author: czy0729
 * @Date: 2021-04-06 19:39:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 02:14:34
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import styles from './styles'

import type { Ctx } from '../../types'

function IconTopic() {
  const { $ } = useStore<Ctx>()

  const getParams = useCallback(() => ({ subjectId: $.subjectId, name: $.cn }), [$])
  const getEventData = useCallback(
    () => ({ to: 'Board', from: '帖子', subjectId: $.subjectId }),
    [$]
  )

  if (!$.showTopic[0]) return null

  return (
    <Link
      style={styles.touch}
      path='Board'
      getParams={getParams}
      eventId='条目.跳转'
      getEventData={getEventData}
    >
      <Flex>
        <Text type='sub'>更多</Text>
        <Iconfont name='md-navigate-next' />
      </Flex>
    </Link>
  )
}

export default observer(IconTopic)
