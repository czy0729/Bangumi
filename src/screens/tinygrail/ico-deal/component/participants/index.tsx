/*
 * @Author: czy0729
 * @Date: 2019-09-20 21:21:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 07:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { calculateICO, formatNumber } from '@utils'
import {
  GrailBadge,
  GrailFoldCard,
  GrailMemberItem,
  GrailMoreLink,
  MEMBER_GRID
} from '@tinygrail/ui'
import { PARTICIPANT_EVENT, PARTICIPANT_PAGE_SIZE } from '../../ds'
import { estimateShares } from '../../utils'
import { PARTICIPANT_TEXT } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

type Props = {
  /** 是否展开 */
  expanded: boolean

  /** 折叠切换 */
  onToggle: () => void
}

function Participants({ expanded, onToggle }: Props) {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()

  const list = $.initial.list || []
  const { users = 0, total = 0 } = $.chara
  const { nextUser, amount: issueAmount } = calculateICO($.chara)
  const userGap = nextUser - users
  const remain = users > list.length ? users - list.length : 0
  const canLoadMore =
    !!list.length &&
    !$.state.participantsDone &&
    list.length % PARTICIPANT_PAGE_SIZE === 0 &&
    (!users || list.length < users)

  return (
    <GrailFoldCard
      title='参与者'
      summary={`${users} / ${nextUser}`}
      extra={
        userGap > 0 ? (
          <GrailBadge tone={userGap <= 2 ? 'blue' : 'neutral'}>{`差 ${userGap} 人`}</GrailBadge>
        ) : (
          <GrailBadge tone='neutral'>人数已达标</GrailBadge>
        )
      }
      expanded={expanded}
      onPress={onToggle}
      footer={
        expanded &&
        !!list.length && (
          <Text
            style={styles.ps}
            type='tinygrailText'
            size={PARTICIPANT_TEXT.caption.size}
            lineHeight={PARTICIPANT_TEXT.caption.lineHeight}
            align='center'
          >
            PS：长按用户头像显示缩略资产信息
          </Text>
        )
      }
    >
      {!list.length ? (
        <Text style={styles.hint} size={13} align='center'>
          暂无参与者
        </Text>
      ) : (
        <View style={MEMBER_GRID}>
          {list.map((item, index: number) => {
            const showAmount = item.amount > 0
            const shares = estimateShares(item.amount, total, issueAmount)
            const ratio = showAmount && total > 0 ? Math.min(100, (item.amount / total) * 100) : 0
            const last = item.end && !item.end.startsWith('00') ? item.end : item.begin

            return (
              <GrailMemberItem
                key={item.id}
                navigation={navigation}
                avatar={item.avatar}
                userId={item.name}
                name={item.nickName || item.name}
                last={last}
                event={PARTICIPANT_EVENT}
                rank={index + 1}
                value={showAmount ? `+₵${formatNumber(item.amount, 0, $.short)}` : undefined}
                valueTone={showAmount ? 'gold' : 'plain'}
                secondary={showAmount ? `${formatNumber(shares, 0, $.short)} 股` : undefined}
                ratio={ratio}
              />
            )
          })}
        </View>
      )}

      {canLoadMore && (
        <GrailMoreLink
          title={
            $.state.loadingMore
              ? '加载中…'
              : remain > 0
              ? `展示更多（剩余 ${remain} 人）`
              : '加载更多'
          }
          disabled={$.state.loadingMore}
          accessibilityLabel='加载更多参与者'
          onPress={$.fetchMoreInitial}
        />
      )}
    </GrailFoldCard>
  )
}

export default observer(Participants)
