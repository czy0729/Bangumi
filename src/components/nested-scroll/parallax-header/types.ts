/*
 * @Author: czy0729
 * @Date: 2023-12-27 15:48:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import type { PropsWithChildren } from 'react'
import type { Props as NavbarProps } from '../animated-navbar/types'
import type { Props as HeaderProps } from '../nested-scroll-parallax-header/types'

export type Props = PropsWithChildren<
  Pick<HeaderProps, 'imageSource' | 'blurRadius'> &
    Required<Pick<HeaderProps, 'imageHeight'>> &
    Pick<NavbarProps, 'headerOpacity'>
>
