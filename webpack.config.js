const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const Dotenv = require('dotenv-webpack');

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production';

  // Files that must keep a fixed, un-hashed name because they are referenced
  // externally (robots.txt, sitemaps, app association files, manifests).
  // Leave data: URIs in third-party CSS alone (semantic-ui embeds fonts inline).
  const cssLoader = {
    loader: 'css-loader',
    options: { url: { filter: (url) => !url.startsWith('data:') } },
  };

  const fixedName = (test) => ({
    test,
    type: 'asset/resource',
    generator: { filename: '[name][ext]' },
  });

  return {
    mode: isProd ? 'production' : 'development',
    devtool: isProd ? false : 'eval-source-map',
    entry: path.join(__dirname, 'src/app/index.jsx'),
    output: {
      path: path.join(__dirname, 'dist'),
      filename: isProd ? '[name].[contenthash:8].js' : '[name].js',
      chunkFilename: isProd ? '[name].[contenthash:8].js' : '[name].js',
      assetModuleFilename: 'assets/[name].[contenthash:8][ext]',
      publicPath: '/',
      clean: true,
    },
    resolve: {
      fallback: { fs: false },
    },
    module: {
      rules: [
        fixedName(/apple-app-site-association$|assetlinks\.json$|robots\.txt$|\.webmanifest$|sitemap\.xml$/),
        {
          test: /\.(jpe?g|gif|png|webp|ico|woff2?|ttf|eot|wav|mp3)$/,
          type: 'asset/resource',
        },
        {
          test: /\.jsx?$/,
          use: 'babel-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.(sass|scss)$/,
          use: [
            isProd ? MiniCssExtractPlugin.loader : 'style-loader',
            cssLoader,
            'sass-loader',
          ],
        },
        {
          test: /\.css$/i,
          use: [
            isProd ? MiniCssExtractPlugin.loader : 'style-loader',
            cssLoader,
            path.join(__dirname, 'scripts/strip-remote-imports.js'),
          ],
        },
        {
          test: /\.svg$/,
          issuer: /\.jsx?$/,
          use: ['@svgr/webpack'],
        },
        {
          // SVGs referenced from CSS (semantic-ui themes) are plain assets.
          test: /\.svg$/,
          issuer: /\.css$/,
          type: 'asset/resource',
        },
      ],
    },
    optimization: {
      minimize: isProd,
      minimizer: [
        new TerserPlugin({ extractComments: false }),
        new CssMinimizerPlugin(),
      ],
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendor',
            // Initial only, so that on-demand mapbox-gl stays in its own chunk.
            chunks: 'initial',
            priority: 10,
          },
        },
      },
      runtimeChunk: 'single',
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.join(__dirname, 'src/public/index.html'),
        scriptLoading: 'defer',
        minify: isProd ? {
          collapseWhitespace: true,
          removeComments: true,
          minifyJS: true,
        } : false,
      }),
      new Dotenv(),
      ...(isProd ? [new MiniCssExtractPlugin({ filename: '[name].[contenthash:8].css' })] : []),
      new CopyWebpackPlugin({
        patterns: [
          { from: path.join(__dirname, 'src/public'), globOptions: { ignore: ['**/index.html', '**/.DS_Store'] } },
          // Lets the iOS and Android apps open subwaynow.app links
          { from: path.join(__dirname, 'src/.well-known'), to: '.well-known' },
          // Un-hashed URL used by the smart banner in index.html
          { from: path.join(__dirname, 'src/images/apple-touch-icon.png'), to: 'apple-touch-icon.png' },
          { from: path.join(__dirname, 'src/data/station_details.json'), to: 'station_details.json' },
        ],
      }),
    ],
    devServer: {
      static: { directory: path.join(__dirname, 'src/public') },
      port: 7700,
      allowedHosts: 'all',
      historyApiFallback: true,
      hot: true,
    },
    performance: { hints: false },
  };
};
