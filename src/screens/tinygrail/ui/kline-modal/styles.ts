/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_BADGE, COLOR_SECTION, RADIUS, SPACE } from '../theme'

export const VOLUME_HEIGHT = 26

export function labelColors() {
  return {
    Begin: _.select(...COLOR_BADGE.asset.color),
    High: _.colorBid,
    Low: _.colorAsk,
    End: _.select(...COLOR_SECTION.amber),
    Amount: _.select(...COLOR_SECTION.violet)
  }
}

export const memoStyles = _.memoStyles(() => {
  const height = Math.max(90, Math.min(192, _.window.height - 226))
  return {
    content: {
      width: _.windowSm.width - 2 * _.windSm,
      maxWidth: 420,
      paddingTop: SPACE.row,
      marginBottom: _.window.height < 480 ? 0 : Math.floor(_.window.height * 0.08)
    },
    placeholder: {
      height: height + 112
    },
    retry: {
      padding: SPACE.block
    },
    accent: { color: _.select(...COLOR_ACCENT) },
    summary: {
      gap: SPACE.row,
      marginVertical: SPACE.row
    },
    number: {
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    },
    chart: {
      padding: SPACE.row,
      borderRadius: RADIUS.md,
      overflow: 'hidden' as const
    },
    label: {
      width: 24,
      marginBottom: SPACE.micro
    },
    labelBackground: {
      position: 'absolute' as const,
      top: 0,
      left: 0
    },
    axis: {
      width: 52,
      marginRight: SPACE.inline
    },
    tick: {
      position: 'absolute' as const,
      right: 0,
      maxWidth: '100%' as const
    },
    plot: {
      flex: 1,
      height
    },
    dates: {
      marginTop: SPACE.inline
    },
    stats: {
      gap: SPACE.inline,
      marginTop: SPACE.block
    }
  }
})
