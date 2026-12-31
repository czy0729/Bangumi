/*
 * @Author: czy0729
 * @Date: 2024-04-03 22:37:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 *
 * 2018-2021 年鉴图片卡片入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Image, Squircle } from '@components'
import { Popover } from '@_'
import { _, systemStore } from '@stores'
import { ASSETS_AWARDS } from '@constants'
import { AWARD_MENU_DATA, YEARS_BLOCKS, getAwardUri } from '../../ds'
import { useAwardMenu } from '../../hooks'
import { memoStyles } from './styles'

function Block({ year }: { year: (typeof YEARS_BLOCKS)[number] }) {
  const styles = memoStyles()
  const { handleSelect } = useAwardMenu(getAwardUri(year))
  const { width, height } = styles.item2021

  return (
    <Popover style={_.mt.md} data={AWARD_MENU_DATA} onSelect={handleSelect}>
      <Squircle width={width} height={height} radius={systemStore.coverRadius}>
        <View style={styles[`item${year}`]}>
          <Image
            src={ASSETS_AWARDS[year]}
            size={width}
            height={height}
            placeholder={false}
            resizeMode={year === 2018 ? 'cover' : 'contain'}
          />
        </View>
      </Squircle>
    </Popover>
  )
}

function Blocks() {
  return (
    <Flex style={_.mt.sm} wrap='wrap'>
      {YEARS_BLOCKS.map(year => (
        <Block key={year} year={year} />
      ))}
    </Flex>
  )
}

export default observer(Blocks)
