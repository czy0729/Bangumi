/*
 * @Author: czy0729
 * @Date: 2021-07-16 00:14:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Katakana, Squircle } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { Cover, CoverBlur, TouchableScale } from '@_'
import { _, systemStore } from '@stores'
import { cnjp, getCoverMedium, HTMLDecode, x18 } from '@utils'
import { t } from '@utils/fetch'
import { useNavigation, useStableFn } from '@utils/hooks'
import { COVER_HEIGHT, COVER_WIDTH, SCRIM_HEIGHT } from './ds'
import { styles } from './styles'

import type { Props } from './types'

function CoverToday({ data, label, past }: Props) {
  const navigation = useNavigation()
  const subjectId = data.id
  const cdn = !x18(subjectId)
  const coverSrc = getCoverMedium(data.images?.common)
  const title = HTMLDecode(cnjp(data.name_cn, data.name))

  const handlePress = useStableFn(() => {
    navigation.push('Subject', {
      subjectId,
      _jp: data.name,
      _cn: data.name_cn,
      _image: getCoverSrc(data.images?.common, COVER_WIDTH)
    })

    t('发现.跳转', {
      to: 'Subject',
      subjectId,
      from: 'CoverToday'
    })
  })

  return (
    <TouchableScale accessibilityLabel={`${label} ${title}`} onPress={handlePress}>
      <Squircle width={COVER_WIDTH} height={COVER_HEIGHT} radius={systemStore.coverRadius}>
        <View style={past ? styles.past : undefined}>
          <Cover
            src={coverSrc}
            width={COVER_WIDTH}
            height={COVER_HEIGHT}
            cdn={cdn}
            hiRes={systemStore.setting.discoveryHiRes}
          />
        </View>
        <CoverBlur
          src={data.images?.common}
          cdn={cdn}
          width={COVER_WIDTH}
          height={COVER_HEIGHT}
          scrimHeight={SCRIM_HEIGHT}
        />
        <View style={styles.info} pointerEvents='none'>
          <Katakana.Provider
            firstLineStyle={_.mt.sm}
            type='__plain__'
            size={10}
            numberOfLines={2}
            bold
          >
            <Katakana type='__plain__' size={10} numberOfLines={2} bold>
              {title}
            </Katakana>
          </Katakana.Provider>
        </View>
      </Squircle>
    </TouchableScale>
  )
}

export default observer(CoverToday)
