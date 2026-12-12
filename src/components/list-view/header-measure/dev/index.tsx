// @rt-ignore-file
/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12
 *
 * 列表头高度调试层 (仅开发环境渲染)
 */
import { View } from 'react-native'
import { stl } from '@utils'
import { Text } from '../../../text'
import { styles } from '../../styles'

import type { Props } from './types'

function Dev({ measured }: Props) {
  return (
    <View style={stl(styles.dev, styles.devHeader)}>
      <Text type='__plain__' size={8}>
        {`header ${measured ? Math.round(measured) : '…'}`}
      </Text>
    </View>
  )
}

export default Dev
