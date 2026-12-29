/*
 * @Author: czy0729
 * @Date: 2026-08-29 04:54:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-02 06:25:58
 *
 * 封面与评分设置行
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import SwitchRow from '../switch-row'

import type { Ctx } from '../../../types'

/** 封面与评分设置行 */
function RowsCover() {
  const { $ } = useStore<Ctx>()

  const { bg, radius, autoHeight, cnFirst, lastTime, starsFull, starsColor, nsfw } = $.state

  return (
    <>
      <SwitchRow
        testID='bg'
        hd='渐变背景'
        information='建议在进行长截屏前关闭'
        checked={bg}
        onChange={() => $.setOptions('bg')}
      />
      <SwitchRow
        testID='radius'
        hd='封面圆角'
        checked={radius}
        onChange={() => $.setOptions('radius')}
      />
      <SwitchRow
        testID='autoHeight'
        hd='封面可变高度'
        information='仅建议在游戏、音乐中开启'
        checked={autoHeight}
        onChange={() => $.setOptions('autoHeight')}
      />
      <SwitchRow
        testID='cnFirst'
        hd='标题中文优先'
        checked={cnFirst}
        onChange={() => $.setOptions('cnFirst')}
      />
      <SwitchRow
        testID='lastTime'
        hd='时间换算'
        information='开启后收藏时间会换成 x 天前格式'
        checked={lastTime}
        onChange={() => $.setOptions('lastTime')}
      />
      <SwitchRow
        testID='starsFull'
        hd='完整评分星星'
        checked={starsFull}
        onChange={() => $.setOptions('starsFull')}
      />
      <SwitchRow
        testID='starsColor'
        hd='评分星星颜色'
        checked={starsColor}
        onChange={() => $.setOptions('starsColor')}
      />
      <SwitchRow
        testID='nsfw'
        hd='显示 NSFW'
        checked={nsfw}
        onChange={() => {
          $.setOptions('nsfw')

          setTimeout(() => {
            $.fetchUserCollections(true)
          }, 0)
        }}
      />
    </>
  )
}

export default observer(RowsCover)
