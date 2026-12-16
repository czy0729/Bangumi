/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 02:02:55
 *
 * 在线人数弹窗: 24 小时趋势图与公开在线状态统计
 */
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Loading, Modal, Text, Touchable } from '@components'
import { BreathingLight } from '@_'
import { _, discoveryStore, systemStore, userStore } from '@stores'
import { getTimestamp, stl } from '@utils'
import { useNavigation, useStableFn } from '@utils/hooks'
import { API_MK_STATUS_HOST } from '@constants'
import { IconActivity } from '@screens/user/setting/component/icons'
import Chart from './chart'
import { formatCount, getBadgeCounts } from './utils'
import { memoStyles } from './styles'

import type { Props } from './types'

const BADGES = [
  { key: 'success', label: '1天内', dot: 'dotSuccess' },
  { key: 'warning', label: '1~3天', dot: 'dotWarning' }
] as const

function OnlineModal({ visible, onClose }: Props) {
  const navigation = useNavigation()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!visible) return

    let active = true
    setLoading(true)
    discoveryStore.fetchOnlineHistory().finally(() => {
      if (active) setLoading(false)
    })

    return () => {
      active = false
    }
  }, [visible])

  const handleStatusPress = useStableFn(() => {
    onClose()
    setTimeout(() => {
      navigation.push('WebBrowser', {
        url: API_MK_STATUS_HOST,
        title: API_MK_STATUS_HOST.split('//')[1]
      })
    }, 400)
  })

  const styles = memoStyles()
  const history = discoveryStore.state.onlineHistory || []
  const counts = getBadgeCounts(userStore.state.onlines, getTimestamp())
  const onlineStatus = systemStore.setting.onlineStatus
  const { status } = systemStore.serverStatus
  const serverStatusBreathing = systemStore.setting.serverStatusBreathing

  return (
    <Modal
      style={styles.content}
      visible={visible}
      title='Bangumi 在线'
      maskClosable
      contentPointerEvents='box-none'
      right={
        <Touchable style={styles.status} onPress={handleStatusPress}>
          <Flex>
            <IconActivity color={_.colorIcon} size={20} strokeWidth={2.2} />
            {(status === 'degraded' || status === 'down') && (
              <BreathingLight style={_.ml.sm} running={serverStatusBreathing} />
            )}
          </Flex>
        </Touchable>
      }
      onClose={onClose}
    >
      <View>
        <View style={styles.head}>
          <Text style={styles.count} size={22} bold>
            {formatCount(discoveryStore.online)}
            <Text type='sub' size={12} lineHeight={22}>
              {' '}
              人在线
            </Text>
          </Text>
        </View>
        {history.length ? (
          <>
            <View style={styles.chartWrap}>
              <Chart data={history} />
            </View>
            <Text style={styles.caption} type='sub' size={11}>
              Bangumi 站内在线人数（登录视角），最近 24 小时
            </Text>
          </>
        ) : (
          <Flex style={styles.loading} justify='center'>
            {loading ? (
              <Loading />
            ) : (
              <Text type='sub' size={12}>
                暂无数据
              </Text>
            )}
          </Flex>
        )}
        {onlineStatus && (
          <>
            <Text style={styles.sectionTitle} bold>
              客户端内公开在线状态的人数
            </Text>
            <View style={styles.badgeWrap}>
              <Flex style={styles.badge}>
                <Text type='main' size={11} bold>
                  共 {counts.total} 人
                </Text>
              </Flex>
              {BADGES.map(item => (
                <Flex key={item.key} style={styles.badge}>
                  <View style={stl(styles.dot, styles[item.dot])} />
                  <Text style={styles.badgeLabel} type='sub' size={11}>
                    {item.label}
                  </Text>
                  <Text size={11} bold>
                    {counts[item.key]}
                  </Text>
                </Flex>
              ))}
            </View>
          </>
        )}
      </View>
    </Modal>
  )
}

export default observer(OnlineModal)
