/*
 * @Author: czy0729
 * @Date: 2025-05-02 19:39:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 03:40:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Activity, Button } from '@components'
import { _ } from '@stores'
import { SEAL_COLOR } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { Props } from './types'

function SubmitBtn({ canSubmit, isFishEye, isStarBreak, loading, onSubmit }: Props) {
  const styles = memoStyles()

  return (
    <View style={styles.wrap}>
      <Button
        style={[canSubmit ? styles.btn : styles.disabled, isFishEye && styles.fishEye]}
        styleText={isFishEye ? styles.fishEyeText : styles.text}
        type={isStarBreak ? 'ask' : 'bid'}
        onPress={loading ? undefined : onSubmit}
      >
        {loading ? '' : isStarBreak ? '攻击' : isFishEye ? '转移' : '提交'}
      </Button>
      {loading && (
        <View style={styles.loading} pointerEvents='none'>
          <Activity color={isFishEye ? SEAL_COLOR.ink : _.colorTinygrailTradeInk} size='small' />
        </View>
      )}
    </View>
  )
}

export default observer(SubmitBtn)
