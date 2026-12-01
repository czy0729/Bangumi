/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 关系分支 (前传 / 续集 / 动画化 等)
 */
import { memo } from 'react'
import { Flex, Iconfont } from '@components'
import { r } from '@utils/dev'
import Item from '../item'
import { COMPONENT } from './ds'
import { styles } from './styles'

import type { SubjectFromHtmlRelationsItem } from '@stores/subject/types'
import type { ReactNode } from '@types'
import type { Props } from './types'

/** 关系分支 */
function Relation({
  showRelation = true,
  subjectPrev,
  subjectAfter,
  subjectAnime,
  subjectDiff,
  subjectBook
}: Props) {
  r(COMPONENT)

  const items: ReactNode[] = []
  const pushItem = (data: SubjectFromHtmlRelationsItem | undefined, label: string) => {
    if (data) items.push(<Item key={label} data={data} from={label} />)
  }

  pushItem(subjectPrev, '前传')
  pushItem(subjectAfter, '续集')
  pushItem(subjectAnime, '动画')
  pushItem(subjectDiff, '不同演绎')
  pushItem(subjectBook, '书籍')

  return (
    <Flex style={showRelation && styles.relation}>
      <Flex.Item>
        {showRelation && (
          <Flex>
            <Iconfont name='md-subdirectory-arrow-right' size={16} />
            {items}
          </Flex>
        )}
      </Flex.Item>
    </Flex>
  )
}

export default memo(Relation)
