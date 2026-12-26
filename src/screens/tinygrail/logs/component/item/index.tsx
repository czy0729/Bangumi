/*
 * @Author: czy0729
 * @Date: 2019-09-19 00:42:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:00:00
 *
 * 资金日志行
 */
import { useEffect, useRef } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { _, systemStore, useStore } from '@stores'
import { formatNumber } from '@utils'
import { useNavigation } from '@utils/hooks'
import TinygrailStatus from '@tinygrail/_/status'
import { tinygrailLastDate } from '@tinygrail/_/utils'
import { GrailRow } from '@tinygrail/ui'
import Change from './change'
import Description from './description'
import { getOnPress } from './utils'
import { ITEMS } from './ds'
import { memoStyles } from './styles'

import type { Id } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Item({ balance, desc = '', change, amount = 0, time, charaId }: Props) {
  const { $ } = useStore<Ctx>()
  const navigation = useNavigation()
  const { go } = $.state
  const linkPressedRef = useRef(false)
  const linkTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const styles = memoStyles()
  let id: Id = charaId
  let handlePress: (() => void) | undefined

  if (ITEMS.some(item => desc.includes(item))) {
    handlePress = getOnPress(charaId, go, navigation)
  } else {
    const match = desc.match(/#\d+/g)
    if (match) {
      const nextId = match[0].replace('#', '')
      if (nextId) {
        id = nextId
        handlePress = getOnPress(nextId, go, navigation)
      }
    }
  }

  useEffect(() => {
    return () => {
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current)
    }
  }, [])
  const handleDescriptionLinkPress = () => {
    linkPressedRef.current = true
    if (linkTimerRef.current) clearTimeout(linkTimerRef.current)
    linkTimerRef.current = setTimeout(() => {
      linkPressedRef.current = false
    }, 100)
  }
  const handleMetaPress = handlePress
    ? () => {
        if (linkPressedRef.current) return

        handlePress()
      }
    : undefined

  const elChange = (
    <Flex style={styles.change} align='center'>
      <Change desc={desc} change={change} amount={amount} />
      {!!handlePress && (
        <Iconfont name='md-navigate-next' size={18} color={_.colorTinygrailText} />
      )}
    </Flex>
  )

  return (
    <GrailRow
      hideAvatar
      id={id}
      monoId={id}
      onPress={handlePress}
      onMetaPress={handleMetaPress}
      title={
        <Flex style={styles.head} align='center'>
          <Text
            style={styles.balance}
            type='tinygrailPlain'
            size={15}
            lineHeight={20}
            bold
            numberOfLines={1}
          >
            {formatNumber(balance, 2, systemStore.setting.xsbShort)}
          </Text>
          <Text
            style={styles.time}
            type='tinygrailText'
            size={12}
            lineHeight={16}
            shrink
            numberOfLines={1}
          >
            {tinygrailLastDate(time)}
          </Text>
        </Flex>
      }
      right={handlePress ? <Touchable onPress={handlePress}>{elChange}</Touchable> : elChange}
      meta={
        <Description desc={desc} relatedId={charaId} onLinkPress={handleDescriptionLinkPress} />
      }
      status={
        <Flex style={styles.status} align='center'>
          <TinygrailStatus id={id} showMenu gems />
        </Flex>
      }
    />
  )
}

export default observer(Item)
