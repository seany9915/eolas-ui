import { a11yRules } from './rules/a11y.mjs';
import { architectureRules } from './rules/architecture.mjs';
import { componentRules } from './rules/components.mjs';
import { stylingRules } from './rules/styling.mjs';

/**
 * Oxlint JS plugin for Eolas UI behavior, accessibility, and Base UI primitive guardrails.
 */
export const plugin = {
  meta: {
    name: 'eolas',
  },
  rules: {
    ...a11yRules,
    ...componentRules,
    ...stylingRules,
    ...architectureRules,
  },
};

export default plugin;
