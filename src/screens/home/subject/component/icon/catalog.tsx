/*
 * @Author: czy0729
 * @Date: 2021-01-16 19:42:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 04:25:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { Flex, Heatmap, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import { cnjp } from '@utils'
import styles from './styles'

import type { Ctx } from '../../types'

function IconCatalog() {
  const { $ } = useStore<Ctx>()

  const { subjectId, cn, jp } = $
  const name = cnjp(cn, jp)
  const params = useMemo(() => ({ subjectId, name }), [subjectId, name])
  const eventData = useMemo(
    () => ({
      to: 'SubjectCatalogs',
      from: '目录',
      subjectId
    }),
    [subjectId]
  )

  return (
    <Link
      style={styles.touch}
      path='SubjectCatalogs'
      params={params}
      eventId='条目.跳转'
      eventData={eventData}
    >
      <Flex>
        <Text type='sub'>更多</Text>
        <Iconfont name='md-navigate-next' />
      </Flex>
      <Heatmap id='条目.跳转' from='目录' />
    </Link>
  )
}

export default observer(IconCatalog)
