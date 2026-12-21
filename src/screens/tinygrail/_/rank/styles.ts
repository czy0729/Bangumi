/*
 * @Author: czy0729
 * @Date: 2022-11-07 17:18:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-09 08:13:13
 */
import { _ } from '@stores'
import { flexStyle } from '@components'

export const memoStyles = _.memoStyles(() => ({
  rank: {
    minWidth: 16,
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
  crest: { ...flexStyle({ direction: 'column', justify: 'center' }), marginRight: 4 },
  wings: { position: 'absolute' },
  place: { color: '#372234', fontVariant: ['tabular-nums'] }
}))
