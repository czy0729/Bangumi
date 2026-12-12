// @rt-ignore-file
/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 20:18:41
 *
 * 列表 cell 高度调试层 (仅开发环境渲染)
 */
import { View } from 'react-native'
import { stl } from '@utils'
import { styles } from '../../styles'
import { Text } from '../../../text'

import type { Props } from './types'

function Dev({ estimate, measured }: Props) {
  const mismatch = !!measured && Math.abs(measured - estimate) > 1
  const backgroundColor = mismatch ? 'rgba(200, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.4)'

  return (
    <View style={stl(styles.dev, { backgroundColor })}>
      <Text type='__plain__' size={8}>
        {`${estimate} (${measured ? Math.round(measured) : '…'})`}
      </Text>
    </View>
  )
}

export default Dev
