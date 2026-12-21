/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:30:00
 *
 * 角色头像
 */
import { observer } from 'mobx-react'
import { Image, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { tinygrailOSS } from '@utils'
import { t } from '@utils/fetch'
import { styles } from './styles'

import type { Ctx } from '../../../types'

function Avatar() {
  const { $, navigation } = useStore<Ctx>()
  return (
    <Touchable
      style={styles.avatar}
      accessibilityLabel={`${$.name || $.id}头像`}
      onPress={() => {
        navigation.push('Mono', {
          monoId: `character/${$.id}`,
          _name: $.name
        })
        t('资产重组.跳转', {
          to: 'Mono',
          from: '头像',
          monoId: $.id
        })
      }}
    >
      {$.icon ? (
        <Image
          src={tinygrailOSS($.icon, 120)}
          size={28}
          radius={14}
          resizeMode='cover'
          skeletonType='tinygrail'
        />
      ) : (
        <Text style={styles.initial} size={18} bold>
          {($.name || '?').slice(0, 1)}
        </Text>
      )}
    </Touchable>
  )
}

export default observer(Avatar)