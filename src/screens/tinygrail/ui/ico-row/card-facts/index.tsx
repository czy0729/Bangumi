/*
 * @Author: czy0729
 * @Date: 2026-12-23 16:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * ICO 发行指标与升级目标
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { getLevelBackground } from '../../level-color'
import Level from '../../level'
import GrailDivider from '../../divider/vertical'
import { ELLIPSIS, LABEL, VALUE } from '../ds'
import GrailBar from '../../bar'
import { memoStyles } from './styles'

import type { IcoFacts } from '../types'

function CardFacts(props: IcoFacts) {
  const styles = memoStyles()
  const { users, highlight, price, amount, level, listingLevel } = props
  return (
    <View style={styles.content}>
      <Flex style={styles.metrics} align='center'>
        <Flex style={styles.metric} direction='column' align='center'>
          <Text style={styles.metricLabel} {...LABEL} align='center'>
            参与人数
          </Text>
          <Text
            style={stl(styles.metricValue, highlight && styles.gold)}
            {...VALUE}
            {...ELLIPSIS}
            align='center'
          >
            {users}
          </Text>
        </Flex>
        <GrailDivider />
        <Flex style={styles.metric} direction='column' align='center'>
          <Text style={styles.metricLabel} {...LABEL} align='center'>
            预计发行价
          </Text>
          <Text style={styles.metricValue} {...VALUE} {...ELLIPSIS} align='center'>
            {price}
          </Text>
        </Flex>
        <GrailDivider />
        <Flex style={styles.metric} direction='column' align='center'>
          <Text style={styles.metricLabel} {...LABEL} align='center'>
            预计股数
          </Text>
          <Text style={styles.metricValue} {...VALUE} {...ELLIPSIS} align='center'>
            {amount}
          </Text>
        </Flex>
      </Flex>
      <Flex style={styles.upgrade} align='center'>
        <View style={styles.levelBlock}>
          <Flex style={styles.levelLine} justify='between'>
            <Text style={styles.label} {...LABEL} numberOfLines={1}>
              ICO等级
            </Text>
            <Level value={level} size={LABEL.size} lineHeight={LABEL.lineHeight} />
          </Flex>
          <Flex style={styles.levelLine} justify='between'>
            <Text style={styles.label} {...LABEL} numberOfLines={1}>
              上市等级
            </Text>
            {listingLevel ? (
              <Level
                value={listingLevel}
                size={LABEL.size}
                lineHeight={LABEL.lineHeight}
              />
            ) : (
              <Text style={styles.value} {...LABEL} numberOfLines={1}>
                —
              </Text>
            )}
          </Flex>
        </View>
        <View style={styles.goals}>
          <Flex style={styles.line} align='center'>
            <Text style={styles.target} {...LABEL} {...ELLIPSIS} adjustsFontSizeToFit>
              {props.fundTarget}
            </Text>
            <View style={styles.barWrap}>
              <GrailBar percent={props.fundPercent} color={getLevelBackground(level)} />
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
              <GrailBar percent={props.userPercent} color={_.colorTinygrailPrimary} />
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
