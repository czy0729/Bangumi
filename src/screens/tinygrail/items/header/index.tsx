/*
 * @Author: czy0729
 * @Date: 2025-05-02 05:54:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:00:00
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, HeaderV2, Iconfont } from '@components'
import { Popover } from '@_'
import { _ } from '@stores'
import { useNavigation, useStableFn } from '@utils/hooks'
import { ITEMS_NOTIFY } from '@tinygrail/_/characters-modal'
import { HEADER_ICON } from '@tinygrail/ui'
import { DS, HM } from './ds'
import { memoStyles } from './styles'

function Header() {
  const navigation = useNavigation()
  const styles = memoStyles()

  const handleSelect = useStableFn((title: string) => {
    const params = ITEMS_NOTIFY[title as keyof typeof ITEMS_NOTIFY]
    if (!params) return

    navigation.push('Information', { ...params, message: [...params.message] })
  })

  const handleHeaderRight = useCallback(
    () => (
      <Popover data={DS} onSelect={handleSelect}>
        <Flex style={styles.touch} justify='center'>
          <Iconfont
            name='md-info-outline'
            size={HEADER_ICON.sizes['md-info-outline']}
            color={_.colorTinygrailPlain}
          />
        </Flex>
      </Popover>
    ),
    [handleSelect, styles.touch]
  )

  return (
    <HeaderV2
      backgroundStyle={styles.background}
      title='我的道具'
      hm={HM}
      headerRight={handleHeaderRight}
    />
  )
}

export default observer(Header)
