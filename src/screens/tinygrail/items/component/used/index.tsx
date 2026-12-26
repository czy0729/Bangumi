/*
 * @Author: czy0729
 * @Date: 2024-12-26 01:13:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 19:30:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { HTMLDecode, stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { ITEMS_TYPE } from '@tinygrail/_/characters-modal'
import { GrailAvatar, ICON, Level } from '@tinygrail/ui'
import { MEMO_AVATAR_SIZE } from '../../ds'
import { getAccentStyles, getItemAccent } from '../../utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

function Used({ name }: Props) {
  const { $, navigation } = useStore<Ctx>()
  const memo = $.state.memoItemUsed[ITEMS_TYPE[name]]
  const hasMemo = !!memo?.monoId
  const accent = getItemAccent(name)

  const handleSubmit = useStableFn(() => {
    if (!hasMemo) {
      $.onShowModal(name)
      return
    }
    if (tinygrailStore.checkAuth()) $.doUse(memo, false)
  })

  const styles = memoStyles()
  const accentStyles = getAccentStyles(accent)

  const renderMonoInfo = (target: typeof memo, prefix: 'mono' | 'toMono' = 'mono') => {
    const monoId = target[`${prefix}Id`]
    const monoName = target[`${prefix}Name`] || ''
    const monoLv = target[`${prefix}Lv`]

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
        <GrailAvatar
          icon={target[`${prefix}Avatar`] || ''}
          name={monoName}
          size={MEMO_AVATAR_SIZE}
        />
        <View style={styles.cellText}>
          <Text style={styles.name} size={11} lineHeight={14} numberOfLines={1}>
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
    <View style={styles.bar}>
      {hasMemo ? (
        <View style={styles.memo}>
          {renderMonoInfo(memo)}
          {!!memo.toMonoId && (
            <>
              <Iconfont
                name='md-navigate-next'
                size={ICON.xs}
                color={styles.secondary.color}
              />
              {renderMonoInfo(memo, 'toMono')}
            </>
          )}
        </View>
      ) : (
        <Text style={styles.hint} size={12} lineHeight={18}>
          选择角色使用
        </Text>
      )}
      <Touchable
        style={stl(styles.btnShape, accentStyles.btnBg)}
        accessibilityRole='button'
        onPress={handleSubmit}
      >
        <View style={styles.btnContent}>
          {hasMemo && (
            <Iconfont
              name='md-refresh'
              size={ICON.sm}
              color={accent}
            />
          )}
          <Text
            style={accentStyles.btnText}
            size={12}
            lineHeight={16}
            bold
          >
            {hasMemo ? '再次使用' : '使用道具'}
          </Text>
        </View>
      </Touchable>
    </View>
  )
}

export default observer(Used)
