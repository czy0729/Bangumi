/*
 * @Author: czy0729
 * @Date: 2026-12-23 18:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 18:20:00
 *
 * ICO 榜单条目，实时关联本人注资额
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { IcoRow } from '@tinygrail/ui'
import { EVENT } from './ds'
import { memoStyles } from './styles'

import type { TinygrailItem } from '@stores/tinygrail/types'
import type { Ctx } from '../../types'

type Props = {
  item: TinygrailItem
  index: number
  card?: boolean
}

function Row({ item, index, card }: Props) {
  const { $ } = useStore<Ctx>()
  const invested =
    $.invested(item.monoId || item.id) || (item.icoId ? $.invested(item.icoId) : 0)
  const row = (
    <IcoRow index={index} event={EVENT} {...item} invested={invested} card={card} />
  )
  if (!card) return row

  return <View style={memoStyles().cell}>{row}</View>
}

export default observer(Row)
