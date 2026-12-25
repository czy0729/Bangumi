/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 12:00:00
 *
 * 财富榜排名规则与参考价说明
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { GrailFoldCard } from '@tinygrail/ui'
import { memoStyles } from './styles'

type Section = {
  title: string
  lines: string[]
}

const SECTIONS: Section[] = [
  {
    title: '资产与股息',
    lines: [
      '总资产 = 可用余额 + 冻结资金 + 股票持仓 + 圣殿资产',
      '税前周股息 = 持股股息 + 圣殿股息 + 新股返税',
      '预计税后收入 = 税前周股息 - 预计所得税'
    ]
  },
  {
    title: '刷新与排名',
    lines: [
      '每小时 30 分更新。资产榜按总资产、股息榜按税前周股息排序，各取前 100 名。',
      '金额保留 2 位小数，同额按账号 ID 升序；结算与封禁账号不参与排名。'
    ]
  },
  {
    title: '冻结资金',
    lines: [
      '未成交买单、进行中 ICO 与本周待结算竞拍占用的资金仍归本人所有，只计一次；挂卖中的股票仍计入持仓。'
    ]
  },
  {
    title: '股票与圣殿估值',
    lines: [
      '股票 = 持股数 × 参考价；有效圣殿 = 现存资产 × 参考价 × 50%（不含已消耗献祭量）；封禁角色估值为 0。'
    ]
  },
  {
    title: '参考价计算',
    lines: [
      '取最近 21 根有成交的 5 分钟 K 线，按成交额 ÷ 成交量得均价再做时间折价；成交量越大权重越高，每根上限 100 股。',
      '折后价从低到高排列，累计权重首次过半的价格即参考价。'
    ]
  },
  {
    title: '长期无成交',
    lines: [
      '均价 100₵ 的 K 线 7 天后约 96.39₵、90 天后 75₵，长期趋近 50₵，不会归零；无有效 K 线按现价（非负）一半估算。'
    ]
  },
  {
    title: '时间折价公式',
    lines: ['折价系数 = 0.5 + 45 ÷（90 + 已过整小时数 ÷ 24），每根 K 线分别计算。']
  },
  {
    title: '税前周股息',
    lines: [
      '三项股息相加为税前周股息，到账前不计入总资产。榜单用快照、预测用实时数据，二者可能不同。',
      '持股按周结算股数计算（本周买卖后持仓可能不同）；圣殿按等级 > 0 的有效圣殿现存资产计算。',
      '星之力前 500 名每股乘（601 - 名次）× 0.005（第 1 名 3 倍、第 500 名 0.505 倍）；精炼圣殿再乘 [2 ×（等级 + 精炼）+ 1] ÷（2 × 等级 + 1）。',
      '第 501 名起按角色星数 × 2 计算（无星数为 0），不计精炼加成。',
      '上市未满 84 天新股返税 = 结算股数 × 500,000 ÷ 角色总股数 ÷ 12；税后预计收入 = 税前周股息 - 预计所得税。',
      '榜单条宽按最高周股息缩放，个人卡以本人周股息满宽；蓝为持股、紫为圣殿、金为返税。'
    ]
  }
]

function Rules() {
  const styles = memoStyles()
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  return (
    <>
      {SECTIONS.map(section => (
        <GrailFoldCard
          key={section.title}
          title={section.title}
          expanded={!collapsed[section.title]}
          onPress={() => {
            setCollapsed(prev => ({
              ...prev,
              [section.title]: !prev[section.title]
            }))
          }}
        >
          <View style={styles.rulesBody}>
            {section.lines.map(line => (
              <Text key={line} style={styles.rulesText} size={12} lineHeight={20}>
                {line}
              </Text>
            ))}
          </View>
        </GrailFoldCard>
      ))}
    </>
  )
}

export default observer(Rules)
