/** Conventional Commits: https://www.conventionalcommits.org */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // El cuerpo puede tener URLs o listas largas.
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
