/*
 * @Author: czy0729
 * @Date: 2023-04-15 04:37:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 06:30:00
 */
module.exports = function (api) {
  // Metro 0.76 的 transformer 不传 caller.isDev, 退回 NODE_ENV 会被 expo start --no-dev 误判;
  // 无 caller.isDev 时只认 RT_TRACE=1, 避免 release 打包被注入
  const callerIsDev = api.caller(caller => (caller ? caller.isDev : undefined))
  const callerPlatform = api.caller(caller => (caller ? caller.platform : undefined))
  const tracingEnabled =
    typeof callerIsDev === 'boolean' ? callerIsDev : process.env.RT_TRACE === '1'
  const storybook = !!process.env.STORYBOOK

  // 配置随注入开关 / storybook / 平台变化, 必须进缓存 key, 否则会命中另一种模式产出的 transform
  api.cache.using(
    () =>
      `${process.env.BABEL_ENV || ''}|${process.env.NODE_ENV || ''}|${
        tracingEnabled ? 'trace' : 'no-trace'
      }|${storybook ? 'storybook' : ''}|${callerPlatform || ''}`
  )

  const config = {
    presets: ['babel-preset-expo'],
    plugins: []
  }

  if (tracingEnabled) config.plugins.push('./scripts/babel-plugin-rerender.js')

  if (storybook) {
    config.plugins.push(
      '@babel/plugin-transform-export-namespace-from',
      ['@babel/plugin-proposal-decorators', { version: 'legacy' }],
      ['@babel/plugin-proposal-class-properties', { loose: true }]
      // ['babel-plugin-react-docgen-typescript', { exclude: 'node_modules' }]
    )
  }

  // Android 走 reanimated 3.6, 插件必须显式注册且放最后; iOS 走 reanimated 4, 由 babel-preset-expo 注入 worklets 插件
  if (callerPlatform !== 'ios') config.plugins.push('react-native-reanimated/plugin')

  return config
}
