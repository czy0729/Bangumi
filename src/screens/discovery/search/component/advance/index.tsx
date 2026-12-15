/*
 * @Author: czy0729
 * @Date: 2022-07-30 16:20:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 搜索关键字模糊联想
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { useMonoResult, useResult } from './hooks'
import Mono from './mono'
import Subject from './subject'

import type { Ctx } from '../../types'

/** 模糊联想 */
function Advance() {
  const { $, navigation } = useStore<Ctx>()
  const { cat, value } = $.state
  const { showAdvance } = $
  const isMono = cat === 'mono_all'

  const handleSubmit = useStableFn((text: string) => {
    $.onAdvance(text, navigation)
  })

  const { result, substrings } = useResult(cat, value, showAdvance)
  const monoResult = useMonoResult(value, isMono && showAdvance)

  if (!showAdvance) return null

  return (
    <View>
      {isMono ? (
        <Mono value={value} navigation={navigation} onSubmit={handleSubmit} result={monoResult} />
      ) : (
        <Subject
          value={value}
          navigation={navigation}
          onSubmit={handleSubmit}
          result={result}
          substrings={substrings}
        />
      )}
    </View>
  )
}

export default observer(Advance)
