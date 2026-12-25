/*
 * @Author: czy0729
 * @Date: 2022-11-07 17:18:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { BADGE, SPACE } from '../theme'
import { RANK_GEM_TEXT_SHIFT } from './ds'

export const memoStyles = _.memoStyles(() => ({
  rank: {
    paddingHorizontal: BADGE.paddingHorizontal,
    marginRight: SPACE.inline,
    fontVariant: ['tabular-nums'],
    borderRadius: BADGE.borderRadius,
    overflow: 'hidden',
    color: _.isDark ? '#d1deeb' : '#52556c',
    backgroundColor: _.isDark ? '#293e54' : '#e5e7f2'
  },
  gold: {
    color: _.select('#794617', '#ffdb9d'),
    backgroundColor: _.select('#ffebc4', '#ffce8026')
  },
  gem: { ...flexStyle({ direction: 'column', justify: 'center' }), marginRight: SPACE.inline },
  facets: { position: 'absolute' },
  place: {
    transform: [{ translateY: -RANK_GEM_TEXT_SHIFT }],
    fontVariant: ['tabular-nums']
  }
}))
