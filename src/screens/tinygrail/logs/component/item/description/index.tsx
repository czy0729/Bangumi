/*
 * @Author: czy0729
 * @Date: 2026-12-26 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:00:00
 *
 * 资金日志描述与角色胶囊
 */
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { useNavigation } from '@utils/hooks'
import { GrailAvatar } from '@tinygrail/ui'
import { ITEMS } from '../ds'
import { getDuelLogText, getMonoOnPress, parseCharacterSegments } from '../utils'
import { CHIP } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Description({ desc, relatedId, onLinkPress }: Props) {
  const { $ } = useStore<Ctx>()
  const navigation = useNavigation()
  const styles = memoStyles()
  const text = getDuelLogText(desc, relatedId)
  if (!text) {
    return (
      <Text type='tinygrailText' size={12} lineHeight={18}>
        --
      </Text>
    )
  }

  const parts = parseCharacterSegments(text)
  const hasCharacter = parts.some(part => part.id)
  const showRelated = !hasCharacter && relatedId > 0 && ITEMS.some(item => text.includes(item))

  function renderChip(key: string, id: string, fallbackName?: string) {
    const name = $.charaName(id) || fallbackName || ''
    const icon = $.icons(id)
    return (
      <Touchable
        key={key}
        style={icon ? styles.chip : [styles.chip, styles.chipNoAvatar]}
        onPress={() => {
          onLinkPress?.()
          getMonoOnPress(id, name, navigation)()
        }}
      >
        {!!icon && <GrailAvatar icon={icon} name={name} size={CHIP.avatarSize} />}
        {!!name && (
          <Text
            style={styles.chipName}
            type='tinygrailPlain'
            size={12}
            lineHeight={18}
            bold
            numberOfLines={1}
          >
            {name}
          </Text>
        )}
        <Text
          style={styles.chipId}
          type='tinygrailText'
          size={11}
          lineHeight={16}
          numberOfLines={1}
        >
          {`#${id}`}
        </Text>
      </Touchable>
    )
  }

  return (
    <Flex style={styles.wrap} wrap='wrap' align='center'>
      {showRelated && renderChip('related', String(relatedId))}
      {parts.map((part, index) => {
        if (!part.id) {
          return (
            <Text key={`text-${index}`} type='tinygrailText' size={12} lineHeight={18}>
              {part.text}
            </Text>
          )
        }

        return renderChip(`part-${index}`, part.id, part.name)
      })}
    </Flex>
  )
}

export default observer(Description)
