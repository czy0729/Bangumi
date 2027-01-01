/*
 * @Author: czy0729
 * @Date: 2024-12-26 01:13:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 02:53:00
 *
 * 我的道具 · 道具卡片
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Image, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { formatNumber, tinygrailOSS } from '@utils'
import { useStableFn } from '@utils/hooks'
import { ITEMS_TYPE } from '@tinygrail/_/characters-modal'
import { ITEMS_DESC } from '@tinygrail/_/ds'
import { RADIUS } from '@tinygrail/ui'
import { ITEM_ICON_SIZE } from '../../ds'
import Used from '../used'
import { memoStyles } from './styles'

import type { Ctx, ItemsKeys } from '../../types'
import type { Props } from './types'

function Item({ item }: Props) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const itemKey = item.name as ItemsKeys
  const canUse = !!ITEMS_TYPE[itemKey]
  const desc = ITEMS_DESC[itemKey] || item.line

  const handlePress = useStableFn(() => {
    if (canUse) $.onShowModal(item.name)
  })

  const content = (
    <Flex style={styles.main}>
      <Image
        style={styles.image}
        size={ITEM_ICON_SIZE}
        src={tinygrailOSS(item.icon)}
        radius={RADIUS.sm}
        skeletonType='tinygrail'
      />
      <Flex.Item>
        <Flex style={styles.title} justify='between' wrap='wrap'>
          <Text type='tinygrailPlain' size={16} lineHeight={22} bold>
            {item.name}
          </Text>
          <Text style={styles.amount} type='tinygrailPlain' size={16} lineHeight={22} bold>
            ×{formatNumber(item.amount, 0)}
          </Text>
        </Flex>
        {!!desc && (
          <Text style={styles.desc} size={13} lineHeight={19}>
            {desc}
          </Text>
        )}
      </Flex.Item>
    </Flex>
  )

  return (
    <View style={styles.card}>
      {canUse ? (
        <Touchable accessibilityRole='button' onPress={handlePress}>
          {content}
        </Touchable>
      ) : (
        content
      )}
      {canUse && <Used name={itemKey} />}
    </View>
  )
}

export default observer(Item)
