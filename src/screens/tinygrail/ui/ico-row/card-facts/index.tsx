/*
 * @Author: czy0729
 * @Date: 2026-12-23 16:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * ICO 发行指标与升级目标
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { STAR_FACET_PATH, STAR_PATH } from '../../mark'
import { COLOR_ACCENT, COLOR_FUND_BAR, FACET, ICON } from '../../theme'
import { ELLIPSIS, LABEL, VALUE } from '../ds'
import IcoProgress from '../progress'
import { memoStyles } from './styles'

import type { IcoFacts } from '../types'

function CardFacts(props: IcoFacts) {
  const styles = memoStyles()
  const { users, highlight, price, amount, nextLevel } = props
  return (
    <View style={styles.content}>
      <Flex style={styles.metrics} align='center'>
        <Flex style={styles.metric} direction='column' align='center'>
          <Text style={styles.label} {...LABEL} align='center'>
            参与人数
          </Text>
          <Text style={highlight ? styles.gold : styles.value} {...VALUE} {...ELLIPSIS} align='center'>
            {users}
          </Text>
        </Flex>
        <View style={styles.divider} />
        <Flex style={styles.metric} direction='column' align='center'>
          <Text style={styles.label} {...LABEL} align='center'>
            预计发行价
          </Text>
          <Text style={styles.value} {...VALUE} {...ELLIPSIS} align='center'>
            {price}
          </Text>
        </Flex>
        <View style={styles.divider} />
        <Flex style={styles.metric} direction='column' align='center'>
          <Text style={styles.label} {...LABEL} align='center'>
            预计股数
          </Text>
          <Text style={styles.value} {...VALUE} {...ELLIPSIS} align='center'>
            {amount}
          </Text>
        </Flex>
      </Flex>
      <Flex style={styles.upgrade} align='center'>
        <View style={styles.levelBlock}>
          <Flex style={styles.caption} justify='center'>
            <Svg width={ICON.xs} height={ICON.xs} viewBox='0 0 12 12'>
              <Path d={STAR_PATH} fill={_.select(...COLOR_ACCENT)} />
              <Path d={STAR_FACET_PATH} fill={FACET.color} opacity={_.select(...FACET.opacity)} />
            </Svg>
            <Text style={styles.gold} {...LABEL}>
              升至
            </Text>
          </Flex>
          <Text style={styles.gold} size={16} lineHeight={LABEL.lineHeight} align='center' bold>
            Lv{nextLevel}
          </Text>
        </View>
        <View style={styles.goals}>
          <Flex style={styles.line} align='center'>
            <Text style={styles.target} {...LABEL} {...ELLIPSIS} adjustsFontSizeToFit>
              {props.fundTarget}
            </Text>
            <View style={styles.barWrap}>
              <IcoProgress percent={props.fundPercent} color={_.select(...COLOR_FUND_BAR)} />
            </View>
            <Text style={styles.gap} {...LABEL} {...ELLIPSIS} adjustsFontSizeToFit>
              {props.fundGap}
            </Text>
          </Flex>
          <Flex style={styles.line} align='center'>
            <Text style={styles.target} {...LABEL} {...ELLIPSIS} adjustsFontSizeToFit>
              {props.userTarget}
            </Text>
            <View style={styles.barWrap}>
              <IcoProgress percent={props.userPercent} color={_.colorTinygrailPrimary} />
            </View>
            <Text
              style={stl(styles.gap, highlight && styles.gold)}
              {...LABEL}
              {...ELLIPSIS}
              adjustsFontSizeToFit
            >
              {props.userGap}
            </Text>
          </Flex>
        </View>
      </Flex>
    </View>
  )
}

export default observer(CardFacts)
