export default {
  '*.{js,mjs,cjs}': ['eslint --fix --cache --no-warn-ignored', 'prettier --write'],
  '*.{json,md,yml,yaml}': 'prettier --write --ignore-unknown',
  '*': 'secretlint',
};
