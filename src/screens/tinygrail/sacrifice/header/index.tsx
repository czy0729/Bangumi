/*
 * @Author: czy0729
 * @Date: 2022-11-11 05:52:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 资产重组页头
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { HeaderV2, Iconfont, Popover, Touchable } from '@components'
import { _, useStore } from '@stores'
import { getVisualLength, open } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import Avatar from '../component/info/avatar'
import { styles } from './styles'

import type { Ctx } from '../types'

type Props = {
  onBackPress?: () => void
}

const MENU = ['行情', '外部页面', '图库'] as const

function Header({ onBackPress }: Props) {
  const { $, navigation } = useStore<Ctx>()
  const title = $.name ? $.name : '资产重组'
  const visualLength = getVisualLength($.name)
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
      headerTitleSize={
        visualLength >= 12 ? 13 : visualLength >= 10 ? 14 : visualLength >= 8 ? 15 : 16
      }
      title={title}
      headerTitleAlign='left'
      headerRight={handleHeaderRight}
      hm={$.hm}
      onBackPress={onBackPress}
    />
  )
}

export default observer(Header)
