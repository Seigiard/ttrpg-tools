// Import rules for the layers described in CLAUDE.md:
// data -> stores -> components -> pages. A lower layer never imports a higher one.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Import cycles make load order and tests fragile.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'data-is-pure',
      severity: 'error',
      comment: 'Tables and roll helpers stay free of state and UI.',
      from: { path: '^src/data/' },
      to: { path: '^src/(stores|components|layouts|pages)/' },
    },
    {
      name: 'lib-is-pure',
      severity: 'error',
      comment: 'Shared helpers (dice, RNG, paper minis geometry) stay free of state and UI.',
      from: { path: '^src/lib/' },
      to: { path: '^src/(stores|components|layouts|pages)/' },
    },
    {
      name: 'stores-without-ui',
      severity: 'error',
      comment: 'Stores hold the state machine and are tested without React.',
      from: { path: '^src/stores/' },
      to: { path: '^src/(components|layouts|pages)/' },
    },
    {
      name: 'components-not-pages',
      severity: 'error',
      comment: 'React islands do not import Astro pages.',
      from: { path: '^src/components/' },
      to: { path: '^src/pages/' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(^|/)\\.astro/' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
  },
};
