/*
 * @Author: czy0729
 * @Date: 2020-11-19 10:44:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-15 20:55:22
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Katakana, Squircle, Text } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { Cover, CoverBlur, TouchableScale } from '@_'
import { _, subjectStore, systemStore } from '@stores'
import { cnjp, getCoverMedium, HTMLDecode, x18 } from '@utils'
import { t } from '@utils/fetch'
import { useNavigation, useStableFn } from '@utils/hooks'
import { SCRIM_HEIGHT } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function CoverSm({ title, src, cn, data }: Props) {
  const navigation = useNavigation()

  const styles = memoStyles()
  const { subjectId } = data
  const subjectJP = subjectStore.jp(subjectId) || data.title
  const subjectCN = subjectStore.cn(subjectId) || cn

  const isMusic = title === '音乐'
  const { width, height: h } = styles.cover
  const height = isMusic ? width : h
  const isUseCDN = !x18(subjectId)
  const coverSrc = getCoverMedium(src)

  const handlePress = useStableFn(() => {
    navigation.push('Subject', {
      subjectId,
      _jp: subjectJP,
      _cn: subjectCN,
      _image: getCoverSrc(src, width),
      _type: title
    })

    t('发现.跳转', {
      to: 'Subject',
      subjectId,
      from: `CoverSm|${title}`
    })
  })

  return (
    <TouchableScale style={styles.item} onPress={handlePress}>
      <Squircle width={width} height={height} radius={systemStore.coverRadius}>
        <Cover
          src={coverSrc}
          size={width}
          height={height}
          cdn={isUseCDN}
          hiRes={systemStore.setting.discoveryHiRes}
        />
        <CoverBlur
          src={src}
          cdn={isUseCDN}
          width={width}
          height={height}
          scrimHeight={SCRIM_HEIGHT}
        />
        <View style={styles.desc} pointerEvents='none'>
          <Text type='__plain__' size={10} numberOfLines={1} bold>
            {data.info}
          </Text>
          <View style={_.mt.xs}>
            <Katakana.Provider
              firstLineStyle={_.mt.sm}
              type='__plain__'
              size={11}
              numberOfLines={2}
              bold
            >
              <Katakana type='__plain__' size={11} bold numberOfLines={2}>
                {HTMLDecode(cnjp(subjectCN, subjectJP))}
              </Katakana>
            </Katakana.Provider>
          </View>
        </View>
      </Squircle>
    </TouchableScale>
  )
}

export default observer(CoverSm)
