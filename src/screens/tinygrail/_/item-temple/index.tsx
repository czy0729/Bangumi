/*
 * @Author: czy0729
 * @Date: 2019-11-17 12:08:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-01 04:13:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { _ } from '@stores'
import { formatNumber, stl } from '@utils'
import { useNavigation } from '@utils/hooks'
import { EVENT } from '@constants'
import { ICON, SPACE } from '@tinygrail/ui'
import Progress from '../progress'
import TinygrailStatus from '../status'
import Cover from './cover'
import Title from './title'
import User from './user'
import { memoStyles } from './styles'

import type { Props } from './types'

function ItemTemple({
  style,
  id,
  assets,
  avatar,
  cover,
  coverSize,
  event,
  level,
  cLevel,
  name,
  rank,
  nickname,
  sacrifices,
  refine,
  userStarForces,
  lastActive,
  type,
  userId,
  extra,
  state,
  showStatus,
  onPress,
  onItem
}: Props) {
  const navigation = useNavigation()

  const styles = memoStyles()

  /** 最近圣殿页面用 */
  const isFromTemplesPage = type === 'view'

  return (
    <View style={stl(styles.item, style)}>
      <Cover
        level={level}
        cover={cover}
        coverSize={coverSize}
        name={name}
        refine={refine}
        event={event || EVENT}
        onPress={onPress}
      />
      <User
        navigation={navigation}
        userId={(isFromTemplesPage ? userId : name) || userId}
        avatar={avatar}
        nickname={nickname}
        lastActive={lastActive}
        event={event || EVENT}
      />
      <Title
        style={isFromTemplesPage && _.mt.xs}
        id={id}
        name={name || nickname}
        rank={rank}
        cLevel={cLevel}
        type={type}
      />
      {!!(assets || sacrifices) && (
        <View style={_.mt.xs}>
          <Progress
            size='sm'
            assets={assets}
            sacrifices={sacrifices}
            refine={refine}
            star={userStarForces >= 10000}
            action={
              typeof onItem === 'function' &&
              sacrifices - assets >= 50 && (
                <Touchable
                  style={styles.btn}
                  hitSlop={SPACE.page}
                  accessibilityRole='button'
                  accessibilityLabel='使用星光碎片'
                  onPress={onItem}
                >
                  <Iconfont name='md-add' size={ICON.xs} color={styles.btnIcon.color} />
                </Touchable>
              )
            }
          />
        </View>
      )}
      {!!extra && (
        <Text
          style={_.mt.sm}
          type='tinygrailText'
          size={10}
          lineHeight={state ? 13 : 10}
          align='center'
          bold
        >
          {extra}
          {state ? `\n持股 ${formatNumber(state, 0)}` : ''}
        </Text>
      )}
      {!!userStarForces && !onItem && (
        <Text
          style={_.mt.sm}
          type={userStarForces >= 10000 ? 'warning' : 'tinygrailText'}
          size={10}
          align='center'
          bold
        >
          星之力 {formatNumber(userStarForces, 0)}
        </Text>
      )}
      {showStatus && (
        <Flex justify='center'>
          <TinygrailStatus id={id} showMenu gems />
        </Flex>
      )}
    </View>
  )
}

export default observer(ItemTemple)
