/*
 * @Author: czy0729
 * @Date: 2024-04-05 04:20:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-09-16 20:24:22
 */
import { TEXT_MENU_SPA, WEB } from '@constants'

export const TEXT_BROWSER = '浏览器查看'

const DATA = [TEXT_BROWSER]
if (!WEB) DATA.push(TEXT_MENU_SPA)

export { DATA }
