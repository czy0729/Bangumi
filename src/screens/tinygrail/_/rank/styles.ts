/*
 * @Author: czy0729
 * @Date: 2022-11-07 17:18:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import { _ } from '@stores'
import { flexStyle } from '@components'

export const memoStyles = _.memoStyles(() => ({
  rank: {
    paddingHorizontal: 4,
    marginRight: 4,
    fontVariant: ['tabular-nums'],
    borderRadius: 5,
    overflow: 'hidden',
    color: _.isDark ? '#d1deeb' : '#52556c',
    backgroundColor: _.isDark ? '#293e54' : '#e5e7f2'
  },
  gold: {
    color: '#794617',
    backgroundColor: '#ffebc4'
  },
  gem: { ...flexStyle({ direction: 'column', justify: 'center' }), marginRight: 4 },
  facets: { position: 'absolute' },
  place: { fontVariant: ['tabular-nums'] }
}))
