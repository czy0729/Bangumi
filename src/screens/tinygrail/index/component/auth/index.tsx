/*
 * @Author: czy0729
 * @Date: 2019-09-04 21:58:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-23 06:57:18
 */
import { View } from 'react-native'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Avatar, Flex, Text, Touchable } from '@components'
import { IconBack, IconTouchable } from '@_'
import { _, systemStore, useStore } from '@stores'
import { HTMLDecode, tinygrailOSS } from '@utils'
import Btns, { Authorize } from '../btns'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Auth() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { nickname, avatar } = $.userInfo
  const { _loaded, lastIndex } = $.assets
  const src = tinygrailOSS(avatar?.large)
  const pending = $.state.checkingAccount || $.state.loading
  const status = _loaded ? (lastIndex ? `排名 #${lastIndex}` : '') : pending ? '加载中' : '暂无数据'

  return (
    <View style={styles.profile}>
      <View style={styles.portrait}>
        <View style={styles.seal} pointerEvents='none' accessible={false}>
          <Svg width={280} height={280} viewBox='-140 -140 280 280'>
            <G fill='none' stroke={styles.gold.color} strokeWidth={0.8}>
              <G opacity={0.16}>
                <Path d='M-88 48A100 100 0 1 1 88 48' />
                <Path d='M-84 40A93 93 0 1 1 84 40' strokeDasharray='2 6' />
                <Path d='M-55 35A65 65 0 1 1 55 35' />
                <Path d='M-70 36L-106 0 0 -106 106 0 70 36V-70H-70Z' />
                <Path d='M-140 0H140 M0 -100V0 M-70 -70L40 40 M70 -70L-40 40' />
              </G>
              <G opacity={0.6}>
                <Circle r={34} />
                <Circle r={38} strokeDasharray='1 4' />
                <Path fill={styles.gold.color} stroke='none' d='M-65 -7L-63 -2 -56 0 -63 2 -65 7 -67 2 -74 0 -67 -2Z M65 -7L67 -2 74 0 67 2 65 7 63 2 56 0 63 -2Z' />
              </G>
            </G>
          </Svg>
        </View>
        <Avatar
          key={src}
          src={src}
          size={60}
          name={nickname}
          round={systemStore.setting.tinygrailAvatarRound !== false}
          borderColor='transparent'
          skeletonType='tinygrail'
        />
      </View>
      <Flex style={styles.controls} justify='between' pointerEvents='box-none'>
        <Flex>
          {!$.params.fromBottomTab && (
            <IconBack style={styles.back} navigation={navigation} color={styles.value.color} />
          )}
          <IconTouchable
            name={_.select('md-brightness-5', 'md-brightness-2')}
            color={styles.value.color}
            size={18}
            onPress={() => setTimeout(() => _.toggleMode(), 40)}
          />
        </Flex>
        <Flex>
          <Btns />
        </Flex>
      </Flex>
      <Text style={styles.name} size={19} lineHeight={22} bold numberOfLines={1} align='center'>
        {HTMLDecode(nickname) || '小圣杯'}
      </Text>
      <Flex style={styles.meta} justify='center'>
        <Touchable onPress={() => navigation.push('Qiafan')}>
          <Text style={systemStore.advance ? styles.gold : styles.silver} size={12}>
            {systemStore.advance ? '高级会员' : '普通会员'}
          </Text>
        </Touchable>
        {!!status && <Text style={styles.silver} size={12}>·　{status}</Text>}
        <Authorize />
      </Flex>
    </View>
  )
}

export default observer(Auth)
