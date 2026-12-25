/*
 * @Author: czy0729
 * @Date: 2019-12-23 12:07:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 03:55:00
 */
import { useCallback, useMemo, useRef } from 'react'
import { observer } from 'mobx-react'
import { Button, Flex, Iconfont, Touchable } from '@components'
import { Popover } from '@_'
import { _, tinygrailStore, useStore } from '@stores'
import { confirm } from '@utils'
import { t } from '@utils/fetch'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

const MENU = ['每周分红', '每日签到', '节日福利', '圣杯广场', '重新授权']
const BONUS_TITLES = ['每周分红', '每日签到', '节日福利']

function isBonus(title: string) {
  return BONUS_TITLES.includes(title)
}

function Btns() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { _loaded } = $.assets
  const { checkingAccount, loading, loadingBonus } = $.state
  const menuData = useMemo(() => {
    if (!_loaded || checkingAccount || loading) return ['圣杯广场']
    return loadingBonus ? MENU.filter(item => !isBonus(item)) : MENU
  }, [_loaded, checkingAccount, loading, loadingBonus])
  const selectingRef = useRef(false)
  const handleSelect = useCallback(
    (title: string) => {
      if (selectingRef.current || (isBonus(title) && $.state.loadingBonus)) return
      selectingRef.current = true
      setTimeout(() => {
        selectingRef.current = false
        if (isBonus(title) && $.state.loadingBonus) return
        if (title === '每周分红') {
          if (tinygrailStore.checkAuth()) {
            confirm('确定领取每周分红？ (每周日0点刷新)', $.doGetBonusWeek)
          }
        }
        if (title === '每日签到') $.doGetBonusDaily()
        if (title === '节日福利') $.doGetBonusHoliday()
        if (title === '圣杯广场') navigation.push('TinygrailTransaction')
        if (title === '重新授权' && !$.state.loading && !$.state.checkingAccount) $.doAuth()
      }, 400)
    },
    [$, navigation]
  )

  return (
    <>
      <Touchable
        accessibilityRole='button'
        accessibilityLabel='人物搜索'
        onPress={() => {
          navigation.push('TinygrailSearch')
          t('小圣杯.跳转', { to: 'TinygrailSearch', title: '人物搜索' })
        }}
      >
        <Flex style={styles.btn} justify='center'>
          <Iconfont name='md-search' color={_.colorTinygrailPlain} size={20} />
        </Flex>
      </Touchable>
      <Popover data={menuData} onSelect={handleSelect}>
        <Flex style={styles.btn} justify='center'>
          <Iconfont name='md-menu' color={_.colorTinygrailPlain} size={20} />
        </Flex>
      </Popover>
      <Touchable
        accessibilityRole='button'
        accessibilityLabel='星之力日志'
        onPress={$.onToggleLogs}
      >
        <Flex style={styles.btn} justify='center'>
          <Iconfont name='md-menu-open' color={_.colorTinygrailPlain} size={20} />
        </Flex>
      </Touchable>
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

export default observer(Btns)
