/*
 * @Author: czy0729
 * @Date: 2019-09-12 15:35:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { formatNumber, stl } from '@utils'
import { GrailBadge, ICON } from '@tinygrail/ui'
import { memoStyles as commonStyles } from '../../styles'
import { ORDER_SIDES } from './ds'
import { styles } from './styles'

import type { Ctx } from '../../types'

/** 委托列表 */
function Logs() {
  const { $ } = useStore<Ctx>()
  const ui = commonStyles()
  const { bids, asks } = $.userLogs
  const lists = {
    bid: bids.slice().sort((a, b) => b.price - a.price),
    ask: asks.slice().sort((a, b) => a.price - b.price)
  }

  return (
    <Flex style={stl(ui.section, ui.columns)} align='start'>
      {ORDER_SIDES.map(({ key, title }) => {
        const list = lists[key]
        return (
          <View key={key} style={key === 'bid' ? ui.left : ui.right}>
            <Flex style={ui.heading}>
              <Text type={key} size={13} lineHeight={18} bold>
                {title}
              </Text>
              <GrailBadge>{list.length}</GrailBadge>
              {!!list.length && (
                <Touchable
                  style={styles.cancelAll}
                  accessibilityRole='button'
                  accessibilityLabel={`撤销全部${title}`}
                  onPress={() => $.doCancelAll(key)}
                >
                  <Text style={ui.accent} size={12}>
                    全撤
                  </Text>
                </Touchable>
              )}
            </Flex>
            {!list.length && (
              <Text type='tinygrailText' size={12} lineHeight={20}>
                暂无委托
              </Text>
            )}
            {list.map(item => (
              <Flex key={item.id} style={styles.row}>
                <Flex.Item>
                  <Flex style={styles.price} wrap='wrap'>
                    <Text style={ui.number} type='tinygrailPlain' size={12} bold>
                      {formatNumber(item.price)}
                    </Text>
                    {item.type === 1 && <GrailBadge>冰山</GrailBadge>}
                  </Flex>
                </Flex.Item>
                <Text style={ui.number} type='tinygrailText' size={12}>
                  {formatNumber(item.amount, 0)}
                </Text>
                <Touchable
                  style={styles.cancel}
                  accessibilityRole='button'
                  accessibilityLabel={`撤销${title} ${formatNumber(item.price)}`}
                  onPress={() => $.doCancel(key, item.id)}
                >
                  <Iconfont name='md-close' size={ICON.xs} color={_.colorTinygrailIcon} />
                </Touchable>
              </Flex>
            ))}
          </View>
        )
      })}
    </Flex>
  )
}

export default observer(Logs)
