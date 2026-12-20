export default {
  extends: 'stylelint-config-recommended',
  rules: {
    // Tailwind supplies the parent selector when it expands a custom variant.
    'nesting-selector-no-missing-scoping-root': [true, { ignoreAtRules: ['custom-variant'] }],
    'at-rule-no-unknown': [true, { ignoreAtRules: ['custom-variant', 'slot', 'theme'] }],
  },
};
