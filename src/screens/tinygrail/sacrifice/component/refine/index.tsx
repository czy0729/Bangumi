/*
 * @Author: czy0729
 * @Date: 2024-03-11 17:50:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 精炼预估和弹窗入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { Details } from '@tinygrail/ui'
import Action from './action'
import { useRefine } from './hooks'
import Preview from './preview'
import Temple, { Estimate } from './temple'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Refine() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { refine, setRefine } = useRefine($.myTemple.refine)
  return (
    <>
      <Temple />
      <Action />
      <View style={styles.details}>
        <Details title='股息预览与精炼预估'>
          <View style={styles.preview}>
            <Preview
              rate={$.rate}
              rank={$.rank}
              stars={$.stars}
              level={Number($.level || 0)}
              refine={refine}
              onChange={setRefine}
            />
          </View>
          <Estimate refine={refine} />
        </Details>
      </View>
    </>
  )
}

export default observer(Refine)
