/*
 * @Author: czy0729
 * @Date: 2026-12-11 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-11 00:00:00
 */
import { _ } from '@stores'

export const styles = _.create({
  commandRow: {
    alignItems: 'center',
    marginTop: 4
  },
  typing: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  prompt: {
    color: '#ff9fb6',
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '400',
    letterSpacing: -0.1
  },
  command: {
    marginLeft: 4,
    color: '#ffeef3',
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '400',
    letterSpacing: -0.1
  },
  cursor: {
    width: 7,
    height: 12,
    marginLeft: 2,
    backgroundColor: '#f09199',
    shadowColor: '#f09199',
    shadowOpacity: 0.7,
    shadowRadius: 6
  }
})
