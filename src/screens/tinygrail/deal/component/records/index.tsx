/*
 * @Author: czy0729
 * @Date: 2019-09-12 19:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { formatNumber, getTimestamp, info, lastDate } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { GrailBadge, GrailMoreLink } from '@tinygrail/ui'
import { memoStyles as commonStyles } from '../../styles'
import { QuantityBar } from '../depth'
import { RECORD_LIMIT, RECORD_SIDES } from './ds'
import { styles } from './styles'

import type { TinygrailOrderRecord } from '@types'
import type { Ctx } from '../../types'

/** 交易记录 */
function Records() {
  const { $ } = useStore<Ctx>()
  const ui = commonStyles()
  const { expand } = $.state
  const { bidHistory, askHistory } = $.userLogs
  const needShowExpand = bidHistory.length > RECORD_LIMIT || askHistory.length > RECORD_LIMIT

  const handleInfo = useStableFn((item: TinygrailOrderRecord, sign: string) => {
    const total = item.price * item.amount
    let text = String(item.time).replace('T', ' ')
    text += ` · ${lastDate(getTimestamp(item.time))}`
    if (total) text += ` (${sign}${formatNumber(total, 2, $.short)})`
    info(text)
    t('交易.显示时间', { monoId: $.monoId })
  })

  return (
    <View style={ui.section}>
      <Flex style={ui.columns} align='start'>
        {RECORD_SIDES.map(({ key, title, sign, typeMap }) => {
          const source = key === 'bid' ? bidHistory : askHistory
          const maxAmount = source.reduce((max, item) => Math.max(max, item.amount), 0)
          const list = expand ? source : source.slice(0, RECORD_LIMIT)
          return (
            <View key={key} style={key === 'bid' ? ui.left : ui.right}>
              <Flex style={ui.heading}>
                <Text type={key} size={13} lineHeight={18} bold>
                  {title}
                </Text>
              </Flex>
              {!list.length && (
                <Text type='tinygrailText' size={12} lineHeight={20}>
                  暂无记录
                </Text>
              )}
              {list.map((item, index) => {
                const tag = item.type != null && typeMap[item.type]
                return (
                  <Touchable
                    key={`${item.id}-${index}`}
                    style={styles.row}
                    accessibilityRole='button'
                    onPress={() => handleInfo(item, sign)}
                  >
                    <QuantityBar
                      side={key}
                      width={maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0}
                    />
                    <Text style={ui.number} type='tinygrailPlain' size={11} lineHeight={16}>
                      {formatNumber(item.price)}
                      <Text type='tinygrailText' size={11} lineHeight={16}>
                        {` / ${formatNumber(item.amount, 0)}`}
                      </Text>
                    </Text>
                    {tag ? (
                      <GrailBadge>{tag}</GrailBadge>
                    ) : (
                      <Text
                        style={ui.number}
                        type={item.price ? key : 'tinygrailText'}
                        size={11}
                        lineHeight={16}
                      >
                        {item.price
                          ? `${sign}${formatNumber(item.price * item.amount, 2, $.short)}`
                          : lastDate(getTimestamp(String(item.time).replace('T', ' ')))}
                      </Text>
                    )}
                  </Touchable>
                )
              })}
            </View>
          )
        })}
      </Flex>
      {needShowExpand && (
        <GrailMoreLink title={expand ? '收起' : '展开'} onPress={$.toggleExpand} />
      )}
    </View>
  )
}

export default observer(Records)
