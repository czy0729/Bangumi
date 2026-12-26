/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 日 K 与成交量，触摸查看单日数据
 */
import { useId } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import Svg, { Defs, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { Flex, LinearGradient as ChartGradient, Text } from '@components'
import { _ } from '@stores'
import { formatNumber, stl, toFixed } from '@utils'
import { COLOR_LINE, COLOR_SECONDARY, COLOR_WASH, SPACE } from '../theme'
import { useChartTouch } from './hooks'
import { getChartScale } from './utils'
import { labelColors, memoStyles, VOLUME_HEIGHT } from './styles'

import type { ChartProps, LabelBackgroundProps } from './types'

const FIELDS = [
  ['开', 'Begin'],
  ['高', 'High'],
  ['低', 'Low'],
  ['收', 'End'],
  ['量', 'Amount']
] as const

const LabelBackground = observer(function LabelBackground({ color }: LabelBackgroundProps) {
  const styles = memoStyles()
  const id = `klineLabel${useId().replace(/:/g, '')}`

  return (
    <Svg style={styles.labelBackground} width={24} height={18} pointerEvents='none'>
      <Defs>
        <LinearGradient id={id} x1='0%' y1='0%' x2='100%' y2='100%'>
          <Stop offset='0' stopColor={color} stopOpacity={0.38} />
          <Stop offset='1' stopColor={color} stopOpacity={0.14} />
        </LinearGradient>
      </Defs>
      <Path d='M5 0H21Q24 0 24 3V13L19 18H3Q0 18 0 15V5Z' fill={`url(#${id})`} />
    </Svg>
  )
})

function Chart({ data }: ChartProps) {
  const styles = memoStyles()
  const { width, active, onLayout, onMove, onLeave } = useChartTouch(data.length)
  const selected = data[active ?? data.length - 1]
  const start = active === null ? data[0].Begin : selected.Begin
  const change = start > 0 ? ((selected.End - start) / start) * 100 : 0
  const height = styles.plot.height
  const priceHeight = height - VOLUME_HEIGHT - SPACE.row
  const { ticks, y, maxAmount } = getChartScale(data, priceHeight)
  const step = width / data.length
  const body = Math.min(14, step * 0.65)
  const grid = _.select(...COLOR_LINE)
  const gradientId = `kline${useId().replace(/:/g, '')}`
  const labels = labelColors()
  const colors = { bid: _.colorBid, ask: _.colorAsk, flat: _.select(...COLOR_SECONDARY) }
  const dates = data.length > 1 ? [data[0], data[data.length - 1]] : data

  return (
    <View>
      <Flex style={styles.summary}>
        <Text style={styles.number} size={21} lineHeight={26} bold numberOfLines={1} shrink>
          {toFixed(selected.End, 2)}
        </Text>
        <Text
          style={styles.number}
          type={change > 0 ? 'bid' : change < 0 ? 'ask' : 'sub'}
          size={12}
          bold
        >
          {active === null ? '近月' : '当日'}{' '}
          {start > 0 ? `${change > 0 ? '+' : ''}${toFixed(change, 2)}%` : '—'}
        </Text>
        <Flex.Item>
          <Text style={styles.number} type='sub' size={12} align='right' numberOfLines={1}>
            {selected.Time.slice(5)}
          </Text>
        </Flex.Item>
      </Flex>
      <ChartGradient
        style={styles.chart}
        colors={[
          _.select('#f7f9fc', '#1b2b42'),
          _.select(...COLOR_WASH),
          _.select('#e7edf6', '#0b1524')
        ]}
      >
        <Flex align='stretch'>
          <View style={styles.axis}>
            {ticks.map(tick => (
              <Text
                key={tick}
                style={stl(styles.tick, styles.number, { top: y(tick) - 7 })}
                type='tinygrailText'
                size={10}
                lineHeight={14}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {toFixed(tick, 2)}
              </Text>
            ))}
            <Text style={stl(styles.tick, { bottom: 0 })} type='tinygrailText' size={10}>
              成交量
            </Text>
          </View>
          <View
            style={styles.plot}
            onLayout={onLayout}
            onStartShouldSetResponder={() => true}
            onResponderGrant={onMove}
            onResponderMove={onMove}
            onResponderRelease={onLeave}
            onResponderTerminate={onLeave}
          >
            {width > 0 && (
              <Svg width={width} height={height} pointerEvents='none'>
                <Defs>
                  {Object.entries(colors).map(([tone, color]) => (
                    <LinearGradient
                      key={tone}
                      id={`${gradientId}${tone}`}
                      x1='0%'
                      y1='0%'
                      x2='0%'
                      y2='100%'
                    >
                      <Stop offset='0' stopColor={color} />
                      <Stop offset='1' stopColor={color} stopOpacity={0.54} />
                    </LinearGradient>
                  ))}
                </Defs>
                {ticks.map(tick => (
                  <Line
                    key={tick}
                    x1={0}
                    x2={width}
                    y1={y(tick)}
                    y2={y(tick)}
                    stroke={grid}
                    strokeDasharray='3 3'
                  />
                ))}
                {active !== null && (
                  <Rect
                    x={active * step}
                    y={0}
                    width={step}
                    height={height}
                    fill={styles.accent.color}
                    opacity={0.1}
                  />
                )}
                {data.map((item, index) => {
                  const x = (index + 0.5) * step
                  const tone =
                    item.End > item.Begin ? 'bid' : item.End < item.Begin ? 'ask' : 'flat'
                  const color = colors[tone]
                  const fill = `url(#${gradientId}${tone})`
                  const open = y(item.Begin)
                  const close = y(item.End)
                  const top = Math.min(open, close)
                  const bottom = Math.max(open, close)
                  const volume = Math.max(1, (item.Amount / maxAmount) * VOLUME_HEIGHT)
                  return (
                    <G key={item.Time} opacity={active === null || index === active ? 1 : 0.45}>
                      <Path
                        d={`M${x} ${y(item.High)}V${top}M${x} ${bottom}V${y(item.Low)}`}
                        stroke={color}
                      />
                      <Rect
                        x={x - body / 2}
                        y={top}
                        width={body}
                        height={Math.max(1.5, bottom - top)}
                        fill={tone === 'flat' ? color : fill}
                      />
                      <Rect
                        x={x - body / 2}
                        y={height - volume}
                        width={body}
                        height={volume}
                        fill={fill}
                        opacity={0.56}
                      />
                    </G>
                  )
                })}
              </Svg>
            )}
          </View>
        </Flex>
        <Flex style={styles.dates}>
          <View style={styles.axis} />
          <Flex.Item>
            <Flex justify={dates.length === 1 ? 'center' : 'between'}>
              {dates.map(item => (
                <Text key={item.Time} style={styles.number} type='tinygrailText' size={10}>
                  {item.Time.slice(5)}
                </Text>
              ))}
            </Flex>
          </Flex.Item>
        </Flex>
      </ChartGradient>
      <Flex style={styles.stats}>
        {FIELDS.map(([label, field]) => (
          <Flex.Item key={field}>
            <View style={styles.label}>
              <LabelBackground color={labels[field]} />
              <Text size={11} lineHeight={18} align='center' bold>
                {label}
              </Text>
            </View>
            <Text style={styles.number} size={12} numberOfLines={1} adjustsFontSizeToFit bold>
              {field === 'Amount' ? formatNumber(selected.Amount, 0) : toFixed(selected[field], 2)}
            </Text>
          </Flex.Item>
        ))}
      </Flex>
    </View>
  )
}

export default observer(Chart)
