/*
 * @Author: czy0729
 * @Date: 2025-12-15 13:25:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 21:23:07
 */
import { observer } from 'mobx-react'
import { Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { info, stl } from '@utils'
import { useNavigation, useStableFn } from '@utils/hooks'
import { getNodeId } from './utils'
import { styles } from './styles'

import type { Props as IconRelationProps } from './types'
export type { IconRelationProps }

export const IconRelation = observer(({ style, subjectId, type, name }: IconRelationProps) => {
  const navigation = useNavigation()

  const handlePress = useStableFn(async () => {
    const result = await getNodeId(subjectId)

    if (!result) {
      info('该条目没有足够的数据构建关系图')
      return
    }

    navigation.push('SubjectLink', {
      nodeId: result.nodeId,
      extra: result.extra,
      type,
      _subjectId: subjectId,
      _name: name
    })
  })

  return (
    <Touchable style={stl(styles.touch, style)} onPress={handlePress}>
      <Iconfont name='icon-series' size={18} color={_.colorTitle} />
    </Touchable>
  )
})

export default IconRelation
