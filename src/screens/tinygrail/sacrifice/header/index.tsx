/*
 * @Author: czy0729
 * @Date: 2022-11-11 05:52:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 11:56:23
 *
 * 资产重组页头
 */
import { useWindowDimensions, View } from 'react-native'
import { observer } from 'mobx-react'
import { HeaderV2, Iconfont, Popover, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { copy, getVisualLength, open } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { SPACE } from '@tinygrail/ui'
import Avatar from '../component/info/avatar'
import { HEADER_TITLE_RIGHT, memoStyles } from './styles'

import type { Ctx } from '../types'

type Props = {
  onBackPress?: () => void
}

const MENU = ['行情', '外部页面', '图库'] as const

/** 头部标题左右各 48 安全边距 */
const HEADER_TITLE_INSET = 48

/** 头像占位宽度 */
const AVATAR_SIZE = 28

/** 按视觉宽度做中间省略 */
function truncateMiddleByWidth(text: string, maxLen: number) {
  if (!text || getVisualLength(text) <= maxLen) return text

  const chars = Array.from(text)
  const budget = Math.max(0, maxLen - 1)
  let leftBudget = budget / 2
  let rightBudget = budget - leftBudget
  let head = ''
  for (const char of chars) {
    const charLen = (char.codePointAt(0) as number) < 0x80 ? 0.5 : 1
    if (charLen > leftBudget) break
    head += char
    leftBudget -= charLen
  }

  let tail = ''
  for (let i = chars.length - 1; i >= 0; i -= 1) {
    const char = chars[i]
    const charLen = (char.codePointAt(0) as number) < 0x80 ? 0.5 : 1
    if (charLen > rightBudget) break
    tail = char + tail
    rightBudget -= charLen
  }

  return `${head}…${tail}`
}

function Header({ onBackPress }: Props) {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { width } = useWindowDimensions()
  const visualLength = getVisualLength($.name)
  const titleSize = visualLength >= 12 ? 13 : visualLength >= 10 ? 14 : visualLength >= 8 ? 15 : 16
  const idSize = 10
  const idText = $.id ? `#${$.id}` : ''
  const idBadgeWidth = getVisualLength(idText) * idSize + SPACE.row * 2
  const titleWidth =
    width -
    HEADER_TITLE_INSET * 2 -
    HEADER_TITLE_RIGHT -
    AVATAR_SIZE -
    SPACE.row * 2 +
    SPACE.inline -
    idBadgeWidth -
    SPACE.row
  const title = $.name || '资产重组'
  const titleText = $.name
    ? truncateMiddleByWidth($.name, Math.max(titleSize * 3, titleWidth) / titleSize)
    : title
  const handleCopyId = useStableFn(() => copy($.id, '已复制角色ID'))
  const handleDeal = useStableFn(() => {
    const { form, monoId } = $.params
    if (form === 'deal') {
      navigation.goBack()
      return
    }

    navigation.push('TinygrailDeal', {
      monoId,
      form: 'sacrifice'
    })
    t('资产重组.跳转', {
      to: 'TinygrailDeal',
      monoId: $.monoId
    })
  })
  const handleMenu = useStableFn((item: string) => {
    if (item === '行情') {
      const { form, monoId } = $.params
      if (form === 'trade') {
        navigation.goBack()
        return
      }

      navigation.push('TinygrailTrade', {
        monoId,
        form: 'sacrifice'
      })
      t('资产重组.跳转', {
        to: 'TinygrailTrade',
        monoId: $.monoId
      })
      return
    }

    if (item === '外部页面') {
      open(`https://fuyuake.top/xsb/chara/${$.monoId}`)
      return
    }

    if (item === '图库') {
      navigation.push('Pic', {
        monoId: $.monoId,
        name: $.name,
        keywords: [$.mono.name, $.subjectName].filter(Boolean)
      })
    }
  })
  const handleHeaderRight = useStableFn(() => (
    <View style={styles.right}>
      <Touchable style={styles.button} accessibilityLabel='交易' onPress={handleDeal}>
        <Iconfont name='md-attach-money' size={21} color={_.colorTinygrailPlain} />
      </Touchable>
      <Popover data={MENU} onSelect={handleMenu}>
        <View style={styles.button}>
          <Iconfont name='md-menu' size={21} color={_.colorTinygrailPlain} />
        </View>
      </Popover>
    </View>
  ))
  return (
    <HeaderV2
      backgroundStyle={_.container.tinygrail}
      headerTitleStyle={styles.withAvatar}
      headerTitlePrepend={<Avatar />}
      headerTitleTextStyle={styles.titleText}
      headerTitleAppend={
        !!$.name &&
        !!$.id && (
          <Touchable
            style={styles.idBadge}
            accessibilityRole='button'
            accessibilityLabel={`复制角色ID ${$.id}`}
            onPress={handleCopyId}
          >
            <Text style={styles.idBadgeText} type='tinygrailText' size={idSize} numberOfLines={1}>
              {idText}
            </Text>
          </Touchable>
        )
      }
      headerTitleSize={titleSize}
      title={title}
      headerTitleText={titleText}
      headerTitleAlign='left'
      headerRight={handleHeaderRight}
      hm={$.hm}
      onBackPress={onBackPress}
    />
  )
}

export default observer(Header)
