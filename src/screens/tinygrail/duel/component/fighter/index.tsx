/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
 *
 * 对战大厅角色封面
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { _ } from '@stores'
import { Level, TempleCover } from '@tinygrail/ui'
import { getDuelNameSize } from '../../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Fighter({ fighter, onPress }: Props) {
  const styles = memoStyles()
  const name = fighter ? fighter.name || '暂无圣殿' : '随机对手'
  const content = (
    <>
      <TempleCover
        cover={fighter?.icon}
        width={styles.poster.width}
        height={styles.poster.height}
        imageViewer={false}
        framed
        level={fighter?.level}
        refine={fighter?.refine}
        fallback={
          <Text type='tinygrailText' size={40} bold>
            {fighter ? fighter.name?.slice(0, 1) || '—' : '?'}
          </Text>
        }
      />
      <Flex style={styles.caption} justify='center'>
        {!!fighter?.id && <Level value={fighter.level} />}
        <Text
          style={styles.name}
          type='tinygrailPlain'
          size={getDuelNameSize(name, 15, 12)}
          lineHeight={22}
          bold
          numberOfLines={1}
        >
          {name}
        </Text>
        {!!onPress && (
          <Iconfont name='md-keyboard-arrow-down' size={18} color={_.colorTinygrailText} />
        )}
      </Flex>
    </>
  )
  if (onPress)
    return (
      <Touchable
        style={styles.wrap}
        accessibilityRole='button'
        accessibilityLabel={`切换出战圣殿，当前${name}`}
        onPress={onPress}
      >
        {content}
      </Touchable>
    )
  return <View style={styles.wrap}>{content}</View>
}

export default observer(Fighter)
