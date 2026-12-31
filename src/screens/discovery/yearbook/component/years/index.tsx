/*
 * @Author: czy0729
 * @Date: 2024-04-04 02:01:40
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 *
 * 2010-2017 年鉴文字入口
 */
import { observer } from 'mobx-react'
import { Flex, Squircle, Text } from '@components'
import { Popover } from '@_'
import { _, systemStore } from '@stores'
import { stl } from '@utils'
import { AWARD_MENU_DATA, YEARS, getAwardUri } from '../../ds'
import { useAwardMenu } from '../../hooks'
import { memoStyles } from './styles'

function Year({ year, side }: { year: (typeof YEARS)[number]; side: boolean }) {
  const styles = memoStyles()
  const { handleSelect } = useAwardMenu(getAwardUri(year))

  return (
    <Popover style={stl(styles.item, side && styles.side)} data={AWARD_MENU_DATA} onSelect={handleSelect}>
      <Squircle
        width={styles.itemBody.width}
        height={styles.itemBody.height}
        radius={systemStore.coverRadius}
      >
        <Flex style={styles.itemBody} justify='center' direction='column'>
          <Text type='__plain__' size={18} bold>
            {year}
          </Text>
        </Flex>
      </Squircle>
    </Popover>
  )
}

function Years() {
  return (
    <Flex wrap='wrap'>
      {YEARS.map((item, index) => (
        <Year key={item} year={item} side={index % _.portrait(2, 4) === 0} />
      ))}
    </Flex>
  )
}

export default observer(Years)
