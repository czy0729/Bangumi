/*
 * @Author: czy0729
 * @Date: 2024-07-28 05:09:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-20 05:25:58
 */
import { _ } from '@stores'
import { getType } from '@utils'

export function getFlipColors(label: string, fallback: 'main' | 'plain' = 'plain') {
  const type = getType(label, fallback)
  if (type === 'plain') {
    return {
      color: _.select(_.colorBg, _._colorDarkModeLevel1),
      ink: _.select(_.colorSub, _.colorDesc)
    }
  }

  return {
    color: {
      main: _.colorMain,
      primary: _.colorPrimary,
      warning: _.colorWarning,
      wait: _.colorWait,
      dropped: _.select(_.colorBg, 'rgb(96, 96, 96)')
    }[type],
    ink: type === 'dropped' ? _.select(_.colorDesc, _.__colorPlain__) : _.__colorPlain__
  }
}

export const styles = _.create({
  btn: {
    height: _.device(44, 50),
    borderRadius: _.radiusSm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  },
  face: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  check: {
    marginRight: _.xs
  },
  privacy: {
    width: _.r(80),
    marginLeft: 12,
    borderRadius: _.radiusSm
  }
})
