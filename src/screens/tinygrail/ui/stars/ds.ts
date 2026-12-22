/*
 * @Author: czy0729
 * @Date: 2021-03-07 20:26:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 星级图标定义
 */
export const SYMBOLS = [
  {
    unit: 125,
    outline: 'M2 6 8 11 12 3 16 11 22 6 19 18H5Z M5 20H19V22H5Z',
    light: 'M4 9 8 13 11 8 9 16H6Z M17 13 20 9 18 16Z',
    jewel: 'M12 9 15 13 12 17 9 13Z',
    color: '#c73f79'
  },
  {
    unit: 25,
    outline: 'M12 1 15 6 20 4 18 9 23 12 18 15 20 20 15 18 12 23 9 18 4 20 6 15 1 12 6 9 4 4 9 6Z',
    light: 'M12 4V12H4L8 10 7 7 10 8Z',
    jewel: 'M12 6 17 12 12 18 7 12Z',
    color: '#df722a'
  },
  {
    unit: 5,
    outline: 'M15 2A10 10 0 1 0 22 16A8.6 8.6 0 0 1 15 2Z',
    light: 'M10 5Q5 10 7 17Q1 10 10 5Z',
    jewel: 'M18 3 19.5 7 23 8.5 19.5 10 18 14 16.5 10 13 8.5 16.5 7Z',
    color: '#a881df'
  },
  {
    unit: 1,
    outline: 'M12 1 15.3 8 23 9 17.4 14.6 19 22 12 18 5 22 6.6 14.6 1 9 8.7 8Z',
    light: 'M12 4 12 12 4 10 10 9Z M12 12 17 19 12 16Z',
    jewel: 'M12 8 15 12 12 16 9 12Z',
    color: '#fff6cc'
  }
] as const
