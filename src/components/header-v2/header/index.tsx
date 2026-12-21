/*
 * @Author: czy0729
 * @Date: 2022-03-23 00:51:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { systemStore } from '@stores'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'
import { s2t } from '@utils/thirdParty/open-cc'
import { Flex } from '../../flex'
import { Text } from '../../text'
import Back from '../back'
import Background from '../background'
import { styles } from './styles'

import type { Props } from './types'

function Header({
  style,
  transparent,
  title,
  headerTitleText,
  color,
  onBackPress,
  headerTitleAlign,
  headerTitleStyle,
  headerTitleSize = 16,
  headerTitlePrepend,
  headerTitleAppend,
  headerTitleTextStyle,
  headerRight
}: Props) {
  const { headerHeight, statusBarHeight } = useInsets()

  const headerStyle = useMemo(
    () => stl(styles.header, { height: headerHeight, paddingTop: statusBarHeight }),
    [headerHeight, statusBarHeight]
  )
  const titleStyle = useMemo(
    () => stl(styles.title, headerTitleStyle, { paddingTop: statusBarHeight }),
    [headerTitleStyle, statusBarHeight]
  )

  const rawTitle = headerTitleText ?? title
  const titleText = systemStore.setting.s2t && rawTitle ? s2t(rawTitle) : rawTitle

  return (
    <Flex style={headerStyle}>
      <Background style={stl(style, transparent && styles.transparent)} />
      {!transparent && (
        <Flex style={titleStyle} justify={headerTitleAlign === 'left' ? 'start' : 'center'}>
          {!!headerTitlePrepend && headerTitlePrepend}
          <Text
            style={stl(headerTitleTextStyle)}
            size={headerTitleSize}
            numberOfLines={1}
            ellipsizeMode='middle'
          >
            {titleText}
          </Text>
          {!!headerTitleAppend && headerTitleAppend}
        </Flex>
      )}
      <Back color={color} onPress={onBackPress} />
      <Flex.Item />
      {!!headerRight && headerRight()}
    </Flex>
  )
}

export default observer(Header)
