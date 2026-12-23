/*
 * @Author: czy0729
 * @Date: 2024-03-11 06:57:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-09 13:36:22
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import { GrailAvatar } from '@tinygrail/ui'

function Avatar({ charaId, icons, onPress }) {
  const navigation = useNavigation()

  if (!icons) return null

  return (
    <View style={[_.mt.xxs, _.mr.sm]}>
      <GrailAvatar
        icon={icons}
        size={32}
        onPress={() => {
          // ICO 的记录没有人物 ID
          if (!onPress) return

          navigation.push('Mono', {
            monoId: `character/${charaId}`
          })

          t('资金日志.跳转', {
            to: 'Mono',
            monoId: charaId
          })
        }}
      />
    </View>
  )
}

export default observer(Avatar)
