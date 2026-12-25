/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 05:30:00
 *
 * 董事会成员项
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { formatNumber, getTimestamp, lastDate, toFixed } from '@utils'
import { GrailMemberItem } from '@tinygrail/ui'
import { EVENT } from '../ds'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Item({ member, index, total, recent, hash }: Props) {
  const { navigation } = useStore<Ctx>()
  const showBalance = member.balance > 0 && (index < 3 || (!!hash && member.name === hash))
  const ratio = showBalance && total ? (member.balance / total) * 100 : 0
  return (
    <GrailMemberItem
      navigation={navigation}
      avatar={member.avatar}
      userId={member.name}
      name={member.nickName}
      last={member.lastActiveDate}
      event={EVENT}
      rank={member.lastIndex}
      value={showBalance ? `+${formatNumber(member.balance, 0)}` : undefined}
      secondary={showBalance && ratio ? `${toFixed(ratio, 2)}%` : undefined}
      ratio={recent ? 0 : ratio}
      note={
        recent && member.lastActiveDate ? lastDate(getTimestamp(member.lastActiveDate)) : undefined
      }
    />
  )
}

export default observer(Item)
