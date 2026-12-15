/*
 * @Author: czy0729
 * @Date: 2026-06-26 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { discoveryStore, systemStore, userStore } from '@stores'
import { getTimestamp } from '@utils'
import { useStableFn } from '@utils/hooks'
import OnlineModal from '../online-modal'
import { formatCount, getBadgeCounts } from '../online-modal/utils'
import { memoStyles } from './styles'

/** 在线人数状态 */
function OnlineStatus() {
  const [visible, setVisible] = useState(false)
  const onlineStatus = systemStore.setting.onlineStatus
  useEffect(() => {
    if (onlineStatus) userStore.init('onlines')
  }, [onlineStatus])

  const handlePress = useStableFn(() => {
    setVisible(true)
  })
  const handleClose = useStableFn(() => {
    setVisible(false)
  })

  if (!discoveryStore.online) return null

  const styles = memoStyles()
  const length = getBadgeCounts(userStore.state.onlines, getTimestamp()).total

  return (
    <>
      <Touchable style={styles.touch} onPress={handlePress}>
        <Text style={styles.compact} size={12}>
          online
        </Text>
        <View style={styles.badge}>
          <Text style={styles.compact} type='sub' size={11} bold>
            {formatCount(discoveryStore.online)}
            {!!onlineStatus && !!length && ` (${length})`}
          </Text>
        </View>
      </Touchable>
      <OnlineModal visible={visible} onClose={handleClose} />
    </>
  )
}

export default observer(OnlineStatus)
