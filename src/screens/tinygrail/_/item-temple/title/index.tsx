/*
 * @Author: czy0729
 * @Date: 2024-03-05 18:17:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-06-19 04:48:35
 */
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { _ } from '@stores'
import { HTMLDecode } from '@utils'
import { useNavigation } from '@utils/hooks'
import { BADGE } from '@tinygrail/ui'
import Level from '../../level'
import Rank from '../../rank'
import { LINE_HEIGHT } from './ds'

function Title({ style, id, name, rank, cLevel, type }) {
  const navigation = useNavigation()

  const text = HTMLDecode(name)
  let size = 11
  if (text.length > 4) {
    if (rank) size -= 1
    if (cLevel) size -= 1
  }

  return (
    <Flex style={style} justify='center'>
      <Rank value={rank} />
      <Level style={_.mr.xs} value={cLevel} size={BADGE.size} lineHeight={BADGE.lineHeight} />
      <Text
        type='tinygrailPlain'
        size={size}
        lineHeight={LINE_HEIGHT}
        bold
        shrink
        numberOfLines={1}
        onPress={
          type === 'view'
            ? () => {
                navigation.push('TinygrailSacrifice', {
                  monoId: String(id)
                })
              }
            : undefined
        }
      >
        {text}
      </Text>
    </Flex>
  )
}

export default observer(Title)
