/*
 * @Author: czy0729
 * @Date: 2026-12-18 01:38:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 01:50:00
 *
 * 根组件启动钩子: 资源加载与全局生命周期挂载 (仅 App 入口使用, 不对外导出)
 */
import useCachedResources from './useCachedResources'
import useErrorHandlerAndroid from './useErrorHandlerAndroid'
import useOrientationSync from './useOrientationSync'
import useStatusBarSync from './useStatusBarSync'
import useWSALayout from './useWSALayout'

/** 集中执行根部启动 hook, 返回资源加载进度 */
export default function useAppStartup() {
  // 加载图标等资源
  const loadingResult = useCachedResources()

  // 全局致命错误捕捉 (仅安卓有实现, 其他平台为空实现)
  useErrorHandlerAndroid()

  // 同步屏幕方向到主题仓库
  useOrientationSync()

  // 监听 WSA 子系统窗口尺寸变化, 更新布局
  useWSALayout()

  // 同步主题与前后台状态到状态栏控制器
  useStatusBarSync()

  return loadingResult
}
