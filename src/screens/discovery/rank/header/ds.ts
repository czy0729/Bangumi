/*
 * @Author: czy0729
 * @Date: 2024-02-28 04:24:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-11-23 15:21:38
 */
import { TEXT_MENU_BROWSER, TEXT_MENU_SPA, WEB } from '@constants'

const DATA = [TEXT_MENU_BROWSER]
if (!WEB) DATA.push(TEXT_MENU_SPA)

export { DATA }
