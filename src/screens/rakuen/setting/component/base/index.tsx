/*
 * @Author: czy0729
 * @Date: 2024-01-31 18:05:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-29 00:00:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import Block from '@screens/user/setting/component/block'
import { IconBan, IconClock, IconFilter } from '@screens/user/setting/component/icons'
import { styles } from '../styles'
import { useAsyncSwitchSetting } from '../../hooks'

/** 基本设置 */
function Base() {
  const { value: filterDelete, handleSwitch: handleSwitchFilterDelete } =
    useAsyncSwitchSetting('filterDelete')
  const { value: isBlockDefaultUser, handleSwitch: handleSwitchIsBlockDefaultUser } =
    useAsyncSwitchSetting('isBlockDefaultUser')
  const { value: isMarkOldTopic, handleSwitch: handleSwitchIsMarkOldTopic } =
    useAsyncSwitchSetting('isMarkOldTopic')

  /** 过滤用户删除的楼层 */
  const elFilterDelete = useMemo(
    () => (
      <ItemSetting
        icon={<IconFilter />}
        hd='过滤用户删除的楼层'
        ft={
          <Switch
            style={styles.switch}
            accessibilityLabel='过滤用户删除的楼层'
            testID='filterDelete'
            checked={filterDelete}
            onChange={() => {
              handleSwitchFilterDelete()

              t('超展开设置.切换', {
                title: '过滤删除',
                checked: !filterDelete
              })
            }}
          />
        }
        withoutFeedback
      />
    ),
    [filterDelete, handleSwitchFilterDelete]
  )

  /** 屏蔽疑似广告姬 */
  const elIsBlockDefaultUser = useMemo(
    () => (
      <ItemSetting
        icon={<IconBan />}
        hd='屏蔽疑似广告姬'
        information='屏蔽默认头像发布且回复数小于 4 的帖子'
        ft={
          <Switch
            style={styles.switch}
            accessibilityLabel='屏蔽疑似广告姬'
            testID='isBlockDefaultUser'
            checked={isBlockDefaultUser}
            onChange={() => {
              handleSwitchIsBlockDefaultUser()

              t('超展开设置.切换', {
                title: '屏蔽广告',
                checked: !isBlockDefaultUser
              })
            }}
          />
        }
        withoutFeedback
      />
    ),
    [handleSwitchIsBlockDefaultUser, isBlockDefaultUser]
  )

  /** 标记坟贴 */
  const elIsMarkOldTopic = useMemo(
    () => (
      <ItemSetting
        icon={<IconClock />}
        hd='标记坟贴'
        information='标记发布时间大于 1 年的帖子'
        ft={
          <Switch
            style={styles.switch}
            accessibilityLabel='标记坟贴'
            testID='isMarkOldTopic'
            checked={isMarkOldTopic}
            onChange={() => {
              handleSwitchIsMarkOldTopic()

              t('超展开设置.切换', {
                title: '坟贴',
                checked: !isMarkOldTopic
              })
            }}
          />
        }
        withoutFeedback
      />
    ),
    [handleSwitchIsMarkOldTopic, isMarkOldTopic]
  )

  return (
    <Block tip='列表'>
      {elFilterDelete}
      {elIsBlockDefaultUser}
      {elIsMarkOldTopic}
    </Block>
  )
}

export default observer(Base)
