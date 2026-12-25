/*
 * @Author: czy0729
 * @Date: 2024-03-07 16:33:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:45:00
 *
 * 献祭与出售切换
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { GrailSegment } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

const MODES = ['献祭', '出售'] as const

function Head() {
  const { $ } = useStore<Ctx>()
  const { isSale, amount } = $.state
  const remaining = Number($.userLogs.amount || 0) - amount
  const styles = memoStyles()

  const handleMode = useStableFn((label: string) => {
    if ((label === '出售') !== !!$.state.isSale) $.switchIsSale()
  })

  return (
    <>
      <GrailSegment options={MODES} value={isSale ? '出售' : '献祭'} onChange={handleMode} />
      <View style={styles.between}>
        <Text style={styles.secondary} size={12}>
          {isSale ? '出售给英灵殿获得现金' : '转化为固定资产并获得现金道具'}
        </Text>
        {remaining < 0 && (
          <Text style={styles.accent} size={12}>
            持股不足
          </Text>
        )}
      </View>
    </>
  )
}

export default observer(Head)
