/*
 * @Author: czy0729
 * @Date: 2022-03-13 06:25:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-05-16 07:25:08
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { Flex, HeaderV2 } from '@components'
import { useStore } from '@stores'
import HeaderTitle from '../component/header-title'
import IconFavor from '../component/icon/favor'
import Menu from '../component/menu'
import MesumeChat from '../component/mesume-chat'

import type { Props } from './types'
import type { Ctx } from '../types'

function Header({ onScrollToTop, transitionProgress }: Props) {
  const { $ } = useStore<Ctx>()

  const elHeaderTitle = useMemo(
    () => <HeaderTitle onScrollToTop={onScrollToTop} />,
    [onScrollToTop]
  )

  const handleHeaderRight = useCallback(
    () => (
      <Flex>
        <MesumeChat />
        <IconFavor />
        <Menu />
      </Flex>
    ),
    []
  )

  return (
    <HeaderV2
      mode='transition'
      statusBarEventsType='Topic'
      fixed={$.state.fixed}
      transitionProgress={transitionProgress}
      title={$.topic.title}
      alias='帖子'
      hm={$.hm}
      headerTitle={elHeaderTitle}
      headerRight={handleHeaderRight}
    />
  )
}

export default observer(Header)
