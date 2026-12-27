/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 *
 * 精炼规则与上一锤效果
 */
import { ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { stl } from '@utils'
import { GrailOrbitMark } from '@tinygrail/ui'
import { RESULTS, STATES } from '../../refine'
import { COLORS } from './ds'
import { memoStyles } from './styles'

const RULES = [
  [
    '等级与继承',
    '原等级继续参与排行、分红和资产恢复。新版最高等级从继承时算起，仅供纪念，不是保底。崩坏会清零，包括继承的等级。达到 +25 后，圣殿会显示彩色白金边框。'
  ],
  [
    '条件与费用',
    '固定资产和献祭量均需达到 2,500 股。每次消耗 1 股固定资产。全年同价，普通费用为 10,000 × 1.20ⁿ cc，向下取整，n 为当前精炼等级。'
  ],
  [
    '精炼方式',
    '稳固按普通费用的 1.5 倍收费，减少奇迹和崩坏；极限按 1.2 倍收费，增加奇迹和崩坏。达到 +10 后，稳固额外将 8 个百分点的停滞概率转给成功，可与上一锤效果叠加。'
  ],
  [
    '上一锤效果',
    '上次结果只影响下一次，概率按百分点转移，最多转出原有概率。每座圣殿独立保存，关闭面板不会重置。'
  ]
]
const EFFECTS = [
  '成功 → 奇迹，转移 10 个百分点',
  '崩坏 → 成功，转移 5 个百分点；崩坏为 0 时改从停滞转出',
  '停滞 → 成功，转移 8 个百分点',
  '崩坏的一半 → 奇迹，向下取整',
  '停滞 → 奇迹，转移 5 个百分点'
]

function Rules() {
  const styles = memoStyles()
  return (
    <ScrollView contentContainerStyle={styles.content}>
      {RULES.map(([title, body]) => (
        <View key={title} style={styles.section}>
          <Text type='tinygrailPlain' size={15} bold>
            {title}
          </Text>
          <Text type='tinygrailPlain' size={13} lineHeight={1.65}>
            {body}
          </Text>
        </View>
      ))}
      {EFFECTS.map((description, i) => (
        <View key={description} style={styles.detail}>
          <GrailOrbitMark size={12} color={COLORS[i]} />
          <Text type='tinygrailPlain' size={13} bold>
            {RESULTS[i]} · {STATES[i]}
          </Text>
          <Text style={stl(styles.fill, styles.secondary)} size={13} lineHeight={1.5}>
            {description}
          </Text>
        </View>
      ))}
    </ScrollView>
  )
}

export default observer(Rules)
