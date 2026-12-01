/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 上映提示
 */
import { memo } from 'react'
import { Text } from '@components'
import { stl } from '@utils'
import { r } from '@utils/dev'
import { COMPONENT } from './ds'
import { styles } from './styles'

import type { Props } from './types'

/** 上映提示 */
function Release({ release, leftOffset }: Props) {
  r(COMPONENT)

  return (
    <Text style={stl(styles.release, { left: leftOffset })} type='__plain__' size={10} bold>
      {release} 上映
    </Text>
  )
}

export default memo(Release)
