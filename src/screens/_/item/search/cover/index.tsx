/*
 * @Author: czy0729
 * @Date: 2025-01-25 22:41:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-20 05:44:47
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { Cover as CoverComp } from '@components'
import { x18 } from '@utils'
import { InView } from '../../../base'

import type { Props } from './types'

function Cover({ index, width, height, cover, subjectId, typeCn, isMono }: Props) {
  const style = useMemo(() => ({ minWidth: width, minHeight: height }), [width, height])

  return (
    <InView style={style} y={height * (index + 1)}>
      <CoverComp
        src={cover}
        placeholder={!isMono}
        width={width}
        height={height}
        type={typeCn}
        cdn={!x18(subjectId)}
        priority={index < 4 ? 'high' : 'normal'}
        radius
      />
    </InView>
  )
}

export default observer(Cover)
