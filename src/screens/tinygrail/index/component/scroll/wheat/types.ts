/*
 * @Author: czy0729
 * @Date: 2026-12-29 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 麦田与卡边风场参数
 */
import type { Props as SnowProps } from '../snowfall/types'
import type { useBank, useWindPull } from './hooks'
import type { forecast, SHEAVES } from './utils'

/** 麦田场景参数 */
export type Props = Pick<SnowProps, 'clock'> & {
  /** 下拉风力状态 */
  wind: ReturnType<typeof useWindPull>['state']
}

/** 麦田场景与滚动目标参数 */
export type BankProps = Props & Pick<SnowProps, 'target'>

/** 麦穗参数 */
export type SheafProps = Props & {
  /** 麦穗布局 */
  sheaf: (typeof SHEAVES)[number]
}

/** 风场预报 */
export type Forecast = ReturnType<typeof forecast>

/** 麦粒参数 */
export type GrainProps = Props &
  Pick<ReturnType<typeof useBank>, 'width'> & {
    /** 麦粒序号 */
    index: number
  }
