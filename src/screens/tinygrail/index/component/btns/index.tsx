/*
 * @Author: czy0729
 * @Date: 2019-12-23 12:07:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-20 17:55:12
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Button, Flex, Iconfont, Text, Touchable } from '@components'
import { Popover } from '@_'
import { _, tinygrailStore, useStore } from '@stores'
import { confirm } from '@utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

const MENU = ['圣杯广场', '重新授权']

function Btns() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const handleSelect = useCallback(
    (title: string) => {
      setTimeout(() => {
        if (title === '圣杯广场') navigation.push('TinygrailTransaction')
        if (title === '重新授权' && !$.state.loading && !$.state.checkingAccount) $.doAuth()
      }, 400)
    },
    [$, navigation]
  )

  return (
    <>
      <Touchable accessibilityRole='button' accessibilityLabel='星之力日志' onPress={$.onToggleLogs}>
        <Flex style={styles.btn} justify='center'>
          <Iconfont name='md-access-time' color={_.colorTinygrailPlain} size={20} />
        </Flex>
      </Touchable>
      <Popover
        data={$.assets._loaded && !$.state.checkingAccount && !$.state.loading ? MENU : ['圣杯广场']}
        onSelect={handleSelect}
      >
        <Flex style={styles.btn} justify='center'>
          <Iconfont name='md-more-horiz' color={_.colorTinygrailPlain} size={22} />
        </Flex>
      </Popover>
    </>
  )
}

export const Authorize = observer(function Authorize() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  if ($.state.checkingAccount || ($.assets._loaded && !$.state.loading)) return null

  return (
    <Button
      style={styles.auth}
      styleText={styles.text}
      size='sm'
      loading={$.state.loading}
      onPress={$.doAuth}
    >
      授权
    </Button>
  )
})

export const Rewards = observer(function Rewards() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const actions = [
    { title: '每日签到', icon: 'md-calendar-today', onPress: $.doGetBonusDaily },
    {
      title: '每周分红',
      icon: 'md-attach-money',
      onPress: () => {
        if (tinygrailStore.checkAuth()) {
          confirm('确定领取每周分红？ (每周日0点刷新)', $.doGetBonusWeek)
        }
      }
    },
    { title: '节日福利', icon: 'md-star-outline', onPress: $.doGetBonusHoliday }
  ] as const

  return (
    <Flex>
      {actions.map(({ title, icon, onPress }) => (
        <Touchable
          key={title}
          style={styles.tool}
          accessibilityRole='button'
          disabled={$.state.loadingBonus}
          onPress={onPress}
        >
          <Iconfont name={icon} color={styles.icon.color} size={18} />
          <Text style={styles.label} type='tinygrailPlain' size={13} numberOfLines={1} adjustsFontSizeToFit>
            {title}
          </Text>
        </Touchable>
      ))}
    </Flex>
  )
})

export default observer(Btns)
