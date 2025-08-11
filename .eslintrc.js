module.exports = {
  env: {
    browser: true,
    commonjs: true,
    es2021: true,
    node: true,
  },
  extends: ['airbnb-base', 'eslint-config-prettier'],
  plugins: ['eslint-config-prettier'],
  parserOptions: {
    ecmaVersion: 'latest',
  },
  rules: {
    'prettier/prettier': [
      'error',
      {
        tabWidth: 2,
        useTabs: false,
        printWidth: 80,
        semi: true,
        trailingComma: 'es5',
        singleQuote: true,
        endOfLine: 'lf',
      },
    ],
  },
};
