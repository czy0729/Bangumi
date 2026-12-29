/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 晴空风车参数
 */
import type { Props as WheatProps } from '../wheat/types'

/** 晴空风车参数 */
export type Props = Pick<WheatProps, 'clock' | 'wind'>
