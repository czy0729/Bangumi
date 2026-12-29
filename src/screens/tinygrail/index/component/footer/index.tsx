/*
 * @Author: czy0729
 * @Date: 2021-05-04 16:25:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 03:45:00
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { Popover } from '@_'
import { _, systemStore } from '@stores'
import { alert, feedback, info } from '@utils'
import { t } from '@utils/fetch'
import { useBoolean, useNavigation } from '@utils/hooks'
import { APP_ID_SAY_TINYGRAIL, WEB } from '@constants'
import { ROUTE_HOME_TAB } from '@src/config'
import Options from '../options'
import { memoStyles } from './styles'

import type { Paths } from '@types'

function Footer() {
  const navigation = useNavigation()
  const { state, setTrue, setFalse } = useBoolean(false)
  const styles = memoStyles()

  const memoMenu = useMemo(() => {
    const jump = (to: Paths, params: Record<string, unknown> = {}, title: string) => {
      // @ts-ignore
      navigation.push(to, params)
      t('小圣杯.跳转', { to, title })
    }

    return [
      { title: '高级功能', action: () => jump('TinygrailAdvance', {}, '高级功能') },
      { title: '小组讨论', action: () => jump('Group', { groupId: 'tinygrail' }, '小组讨论') },
      { title: '粘贴板', action: () => jump('TinygrailClipboard', {}, '粘贴板') },
      {
        title: '意见反馈',
        action: () => jump('Say', { sayId: APP_ID_SAY_TINYGRAIL }, '意见反馈')
      },
      { title: 'QQ群', action: () => alert('1038257138') }
    ]
  }, [navigation])

  const memoData = useMemo(() => memoMenu.map(item => item.title), [memoMenu])

  const handleSelect = useCallback(
    (title: string) => {
      setTimeout(() => {
        const found = memoMenu.find(item => item.title === title)
        found?.action()
      }, 400)
    },
    [memoMenu]
  )

  return (
    <Flex style={_.mb.sm} justify='center' wrap='wrap'>
      <Touchable
        style={styles.touch}
        onPress={() => {
          navigation.push('TinygrailLotteryRank')
          t('小圣杯.跳转', { to: 'TinygrailLotteryRank', title: '对战日榜' })
        }}
      >
        <Text style={styles.text} size={12}>
          对战日榜
        </Text>
      </Touchable>
      <Text style={styles.split}>·</Text>

      <Touchable
        style={styles.touch}
        onPress={() => {
          navigation.push('TinygrailWiki')
          t('小圣杯.跳转', { to: 'TinygrailWiki', title: '游戏指南' })
        }}
      >
        <Text style={styles.text} size={12}>
          游戏指南
        </Text>
      </Touchable>
      <Text style={styles.split}>·</Text>

      {!WEB && (
        <>
          <Touchable
            style={styles.touch}
            onPress={() => {
              const { routes } = navigation.getState()
              if (!routes?.length) return

              // 若在首屏操作, 则先推进 Tinygrail 页面再更新设置
              const isFromHomeTab = !routes[0].key.startsWith(ROUTE_HOME_TAB)
              if (isFromHomeTab) navigation.push('Tinygrail')

              setTimeout(() => {
                const value = systemStore.calcHomeRenderTabs('Tinygrail')
                systemStore.setSetting('homeRenderTabs', value)

                info(value.includes('Tinygrail') ? '已常驻' : '已取消常驻')
                feedback()
              }, 0)
            }}
          >
            <Text style={styles.text} size={12}>
              {systemStore.setting.homeRenderTabs.includes('Tinygrail') ? '已' : '启用'}常驻
            </Text>
          </Touchable>
          <Text style={styles.split}>·</Text>
        </>
      )}

      <Popover style={styles.touch} data={memoData} onSelect={handleSelect}>
        <Text style={styles.text} size={12}>
          更多功能
        </Text>
      </Popover>
      <Text style={styles.split}>·</Text>
      <Touchable
        style={styles.touch}
        hitSlop={_.xs}
        accessibilityRole='button'
        accessibilityLabel='小圣杯设置'
        onPress={setTrue}
      >
        <Text style={styles.text} size={12}>
          设置
        </Text>
      </Touchable>
      <Options show={state} onClose={setFalse} />
    </Flex>
  )
}

export default observer(Footer)
