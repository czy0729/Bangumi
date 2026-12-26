/*
 * @Author: czy0729
 * @Date: 2024-03-11 06:51:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:40:00
 *
 * 资金日志变动金额
 */
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { systemStore } from '@stores'
import { formatNumber } from '@utils'
import { parseDescChange } from './utils'
import { styles } from './styles'

import type { TextProps } from '@components'
import type { Props } from './types'

function Item({ desc, change, amount = 0 }: Props) {
  const frozen = desc.includes('冻结')
  if (change && amount) {
    const textProps = {
      size: 13,
      bold: true
    } as const

    return (
      <Flex style={styles.root} justify='end'>
        <Text type={frozen ? 'tinygrailText' : change > 0 ? 'bid' : 'ask'} {...textProps}>
          {`${change > 0 ? '+' : '-'}${formatNumber(
            Math.abs(change),
            2,
            systemStore.setting.xsbShort
          )}`}
        </Text>
        <Text type='tinygrailText' {...textProps}>
          {' / '}
        </Text>
        <Text type={frozen ? 'tinygrailText' : amount > 0 ? 'bid' : 'ask'} {...textProps}>
          {`${amount > 0 ? '+' : '-'}${formatNumber(
            Math.abs(amount),
            0,
            systemStore.setting.xsbShort
          )}股`}
        </Text>
      </Flex>
    )
  }

  if (change) {
    const type: TextProps['type'] = frozen
      ? 'tinygrailText'
      : change > 0
      ? 'bid'
      : change < 0
      ? 'ask'
      : 'tinygrailText'

    return (
      <Flex style={styles.root} justify='end'>
        <Text size={15} bold type={type}>
          {`${change > 0 ? '+' : '-'}${formatNumber(
            Math.abs(change),
            2,
            systemStore.setting.xsbShort
          )}`}
        </Text>
      </Flex>
    )
  }

  if (amount) {
    const type: TextProps['type'] = frozen ? 'tinygrailText' : amount > 0 ? 'bid' : 'ask'
    return (
      <Flex style={styles.root} justify='end'>
        <Text size={15} bold type={type}>
          {`${amount > 0 ? '+' : '-'}${formatNumber(
            Math.abs(amount),
            0,
            systemStore.setting.xsbShort
          )}股`}
        </Text>
      </Flex>
    )
  }

  const parsed = parseDescChange(desc)
  if (!parsed) return null

  const textProps = {
    size: parsed.text2 ? 13 : 15,
    bold: true
  } as const

  return (
    <Flex style={styles.root} justify='end'>
      <Text type={parsed.type} {...textProps}>
        {parsed.text}
      </Text>
      {parsed.text2 && (
        <>
          <Text type='tinygrailText' {...textProps}>
            {' / '}
          </Text>
          <Text type={parsed.type2} {...textProps}>
            {parsed.text2}
          </Text>
        </>
      )}
    </Flex>
  )
}

export default observer(Item)
