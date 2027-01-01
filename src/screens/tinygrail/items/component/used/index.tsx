/*
 * @Author: czy0729
 * @Date: 2024-12-26 01:13:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 02:54:00
 *
 * 道具消耗与上次使用组合
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { HTMLDecode } from '@utils'
import { useStableFn } from '@utils/hooks'
import { ITEMS_TYPE, getItemCost } from '@tinygrail/_/characters-modal'
import { GrailAvatar, GrailChip, ICON, Level } from '@tinygrail/ui'
import { MEMO_AVATAR_SIZE } from '../../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

function Used({ name }: Props) {
  const { $, navigation } = useStore<Ctx>()
  const memo = $.state.memoItemUsed[ITEMS_TYPE[name]]
  const hasMemo = !!memo?.monoId
  const cost = getItemCost(name)
  const styles = memoStyles()

  const handleOpen = useStableFn(() => $.onShowModal(name))
  const handleReuse = useStableFn(() => {
    if (hasMemo && tinygrailStore.checkAuth()) $.doUse(memo, false)
  })

  const renderMonoInfo = (prefix: 'mono' | 'toMono') => {
    const monoId = memo[`${prefix}Id`]
    const monoName = memo[`${prefix}Name`] || ''
    const monoLv = memo[`${prefix}Lv`]

    return (
      <Touchable
        style={styles.cell}
        disabled={!monoId}
        onPress={() => {
          if (monoId) {
            navigation.push('TinygrailSacrifice', {
              monoId: String(monoId)
            })
          }
        }}
      >
        <GrailAvatar icon={memo[`${prefix}Avatar`] || ''} name={monoName} size={MEMO_AVATAR_SIZE} />
        <View style={styles.cellText}>
          <Text type='tinygrailPlain' size={12} lineHeight={16} numberOfLines={1}>
            {HTMLDecode(monoName)}
          </Text>
          {monoLv !== undefined && monoLv !== null && (
            <Level value={monoLv} size={9} lineHeight={12} />
          )}
        </View>
      </Touchable>
    )
  }

  return (
    <View style={styles.footer}>
      <Flex style={styles.row} justify='end'>
        {!!cost && (
          <Touchable style={styles.cost} onPress={handleOpen}>
            <Text style={styles.secondary} size={12} lineHeight={18}>
              消耗
            </Text>
            <Text style={styles.value} type='tinygrailPlain' size={12} lineHeight={18}>
              {cost}
            </Text>
          </Touchable>
        )}
        <Touchable
          style={styles.action}
          accessibilityRole='button'
          accessibilityLabel={hasMemo ? `重新选择${name}的使用对象` : `使用${name}`}
          onPress={handleOpen}
        >
          <GrailChip title={hasMemo ? '重新选择' : '使用道具'} />
        </Touchable>
      </Flex>
      {hasMemo && (
        <Flex style={styles.row}>
          <Flex style={styles.memo}>
            {renderMonoInfo('mono')}
            {!!memo.toMonoId && (
              <>
                <Iconfont name='md-navigate-next' size={ICON.xs} color={styles.secondary.color} />
                {renderMonoInfo('toMono')}
              </>
            )}
          </Flex>
          <Touchable
            style={styles.action}
            accessibilityRole='button'
            accessibilityLabel={`按上次组合再次使用${name}`}
            onPress={handleReuse}
          >
            <GrailChip title='再次使用' icon='md-refresh' />
          </Touchable>
        </Flex>
      )}
    </View>
  )
}

export default observer(Used)
