/*
 * @Author: czy0729
 * @Date: 2023-04-15 04:37:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-05-10 16:15:10
 */
module.exports = function (api) {
  api.cache(true)

  const config = {
    presets: ['babel-preset-expo'],
    plugins: []
  }

  if (process.env.BABEL_ENV !== 'production' && process.env.NODE_ENV !== 'production') {
    config.plugins.push('./scripts/babel-plugin-rerender.js')
  }

  if (process.env.STORYBOOK) {
    config.plugins.push(
      '@babel/plugin-transform-export-namespace-from',
      ['@babel/plugin-proposal-decorators', { version: 'legacy' }],
      ['@babel/plugin-proposal-class-properties', { loose: true }]
      // ['babel-plugin-react-docgen-typescript', { exclude: 'node_modules' }]
    )
  }

  return config
}
