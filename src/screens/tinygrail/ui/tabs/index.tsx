/*
 * @Author: czy0729
 * @Date: 2019-09-16 19:41:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:49:13
 *
 * 小圣杯选项卡
 */
import { observer } from 'mobx-react'
import { _, useStore } from '@stores'
import { COLOR_TAB } from '../theme'
import TabsView from './tabs'

import type { Props, Route, TabsCtx } from './types'

export type { Props as TabsProps } from './types'

function GrailTabs<T extends Route = Route>({
  routes,
  renderItem,
  page,
  onChange,
  backgroundColor,
  ...other
}: Props<T>) {
  const { $ } = useStore<TabsCtx>()

  return (
    <TabsView
      key={_.orientation}
      routes={routes}
      page={page ?? $.state?.page}
      textColor={_.colorTinygrailPlain}
      backgroundColor={backgroundColor ?? _.colorTinygrailContainer}
      borderBottomColor={_.colorTinygrailBorder}
      underlineColor={_.select(...COLOR_TAB)}
      renderItem={renderItem}
      onChange={onChange ?? $.onChange}
      {...other}
    />
  )
}

export default observer(GrailTabs) as typeof GrailTabs
