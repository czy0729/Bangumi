/*
 * @Author: czy0729
 * @Date: 2021-08-07 07:13:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-05-20 23:04:35
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Eps as EpsComp } from '@_'
import { _, userStore, useStore } from '@stores'
import { COMPONENT, LAYOUT_WIDTH } from './ds'

import type { Ctx, EpsItem } from '../../../types'

function Eps() {
  const { $, navigation } = useStore<Ctx>(COMPONENT)

  const handleSelect = useCallback(
    (value: string, item: EpsItem) => {
      $.doEpsSelect(value, item, navigation)
    },
    [$, navigation]
  )

  return (
    <EpsComp
      layoutWidth={LAYOUT_WIDTH}
      marginRight={_.isLandscape ? 0 : _._wind}
      advance
      pagination
      login={userStore.isLogin}
      subjectId={$.params.subjectId}
      filterEps={$.state.filterEps}
      filterEpsData={$.filterEpsData}
      onFilterEps={$.updateFilterEps}
      eps={$.toEps}
      userProgress={!!$?.collection?.status ? $.userProgress : undefined} // 当前没收藏的不能传递进度，因为进度数据在数据库中删除收藏后依然保留
      canPlay={$.onlinePlayActionSheetData.length >= 2}
      flip={$.state.flipEps}
      onFliped={$.afterEpsFlip}
      onSelect={handleSelect}
    />
  )
}

export default observer(Eps)
