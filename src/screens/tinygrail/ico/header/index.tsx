/*
 * @Author: czy0729
 * @Date: 2026-12-23 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * ICO 榜单页头
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2 } from '@components'
import { GrailHeaderIcon } from '@tinygrail/ui'
import { _ } from '@stores'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import { HM } from '../ds'

import type { IconLayoutProps } from '@_'

function Header({
  card,
  onPress
}: Pick<IconLayoutProps, 'onPress'> & { card: boolean }) {
  const navigation = useNavigation()
  const handleHeaderRight = useCallback(
    () => (
      <>
        <GrailHeaderIcon
          name='md-person-outline'
          onPress={() => {
            t('ICO.跳转', {
              to: 'TinygrailCharaAssets',
              tab: 'ico'
            })
            navigation.push('TinygrailCharaAssets', {
              tab: 'ico'
            })
          }}
        />
        <GrailHeaderIcon name={card ? 'md-menu' : 'md-grid-view'} last onPress={onPress} />
      </>
    ),
    [card, navigation, onPress]
  )

  return (
    <HeaderV2
      backgroundStyle={_.container.tinygrail}
      title='ICO 榜单'
      headerTitleAlign='left'
      alias='ICO 榜单'
      hm={HM}
      headerRight={handleHeaderRight}
    />
  )
}

export default observer(Header)
