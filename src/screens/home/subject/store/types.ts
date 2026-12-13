/*
 * @Author: czy0729
 * @Date: 2026-12-14 01:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 01:50:00
 *
 * 条目页面 store 类型声明
 */

/** 图集入口数据 */
export type PicData = {
  /** 图集关键字 */
  keyword: string

  /** 最大图集数 */
  max: number

  /** 图集路由参数 */
  params: {
    /** 关键字 */
    name: string

    /** 候选关键字 */
    keywords: string[]
  }
}
