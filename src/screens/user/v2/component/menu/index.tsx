/*
 * @Author: czy0729
 * @Date: 2023-12-30 14:44:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-06 18:20:00
 *
 * 头部返回 / 菜单 / 时间线 / 设置入口
 */
import { useCallback, useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Heatmap, Iconfont } from '@components'
import { IconBack, IconHeader, Popover } from '@_'
import { _, useStore } from '@stores'
import { stl } from '@utils'
import { useInsets, useStableFn } from '@utils/hooks'
import { IOS } from '@constants'
import { IS_IOS_5_6_7_8 } from '@styles'
import { handleMenuPopoverPress, handleSettingPress, handleUserTimelinePress } from './utils'
import { DATA_ME, DATA_OTHER } from './ds'
import { styles } from './styles'

import type { Ctx } from '../../types'
import type { MenuLabel } from './types'

function Menu() {
  const { $, navigation } = useStore<Ctx>()

  const { statusBarHeight } = useInsets()

  const header = useMemo(
    () =>
      ({
        left: {
          position: 'absolute',
          top: IOS ? statusBarHeight + (IS_IOS_5_6_7_8 ? 12 : 8) : statusBarHeight + 12,
          left: 4
        },
        right: {
          position: 'absolute',
          top: IOS ? statusBarHeight + (IS_IOS_5_6_7_8 ? 12 : 8) : statusBarHeight + 12,
          right: 8
        }
      } as const),
    [statusBarHeight]
  )

  const { userId, isMe } = $
  const { userId: paramsUserId } = $.params
  const { id, username, nickname } = $.usersInfo

  const handleSelect = useCallback(
    (key: MenuLabel) => {
      handleMenuPopoverPress(navigation, key, {
        id,
        userId,
        username
      })
    },
    [id, navigation, userId, username]
  )

  const handleTimeline = useStableFn(() => {
    handleUserTimelinePress(navigation, {
      id,
      nickname,
      paramsUserId,
      username
    })
  })
  const handleSetting = useStableFn(() => {
    handleSettingPress(navigation)
  })

  return (
    <>
      {!!paramsUserId && (
        <View style={stl(header.left, styles.back)}>
          <IconBack navigation={navigation} color={_.__colorPlain__} shadow />
        </View>
      )}
      <View
        style={
          paramsUserId
            ? stl(header.right, styles.more)
            : isMe
            ? stl(header.left, styles.menu)
            : stl(header.right, styles.more)
        }
      >
        <Popover style={styles.touch} data={isMe ? DATA_ME : DATA_OTHER} onSelect={handleSelect}>
          <Flex style={styles.icon} justify='center'>
            <Iconfont name='md-menu' color={_.__colorPlain__} shadow />
          </Flex>
          <Heatmap right={-40} id='我的.右上角菜单' />
        </Popover>
      </View>
      <View style={stl(header.right, styles.timeline)}>
        <IconHeader
          name='md-image-aspect-ratio'
          color={_.__colorPlain__}
          size={21}
          shadow
          onPress={handleTimeline}
        />
      </View>
      {!paramsUserId && (
        <View style={stl(header.right, styles.setting)}>
          <IconHeader
            name='setting'
            shadow
            color={_.__colorPlain__}
            onPress={handleSetting}
          />
          <Heatmap id='我的.跳转' to='Setting' alias='设置' />
        </View>
      )}
    </>
  )
}

export default observer(Menu)
