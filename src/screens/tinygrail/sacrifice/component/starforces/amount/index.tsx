/*
 * @Author: czy0729
 * @Date: 2024-03-07 18:24:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 星之力灌注数量
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Input, Text } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { confirm, formatNumber } from '@utils'
import { useMount, useStableFn } from '@utils/hooks'
import { GrailSubmit } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Amount() {
  const { $ } = useStore<Ctx>()
  useMount(() => {
    $.fetchQueueUnique([$.fetchMyTemple, $.fetchStarForcesRankValues])
  })
  const handleSubmit = useStableFn(() => {
    if (!tinygrailStore.checkAuth() || $.state.loading) return
    confirm(
      `消耗固定资产 ${formatNumber($.state.starForcesValue, 0)} 灌注星之力，确定？`,
      () => $.doStarForces(),
      '小圣杯助手'
    )
  })
  const styles = memoStyles()
  const { loading, starForcesValue } = $.state
  return (
    <>
      <View style={styles.label}>
        <Text type='tinygrailPlain' size={13} lineHeight={18} bold>
          灌注数量（塔）
        </Text>
        {!!$.myTemple.userStarForces && (
          <Text style={styles.secondary} size={12}>
            已贡献 {formatNumber($.myTemple.userStarForces, 0)} 星之力
          </Text>
        )}
      </View>
      <View style={styles.row}>
        <View style={styles.fill}>
          <Input
            style={styles.field}
            keyboardType='numeric'
            value={String(Math.floor(starForcesValue))}
            clearButtonMode='never'
            onChangeText={$.changeStarForces}
          />
        </View>
        <GrailSubmit title='灌注' loading={loading} onPress={handleSubmit} />
      </View>
    </>
  )
}

export default observer(Amount)