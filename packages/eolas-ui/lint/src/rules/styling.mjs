import path from 'node:path';
import {
  CELEBRATORY_NAME_RE,
  LIGHT_SURFACE_TERTIARY_UTILITIES,
  SPRING_EASING_CLASS_RE,
  SPRING_EASING_VAR_RE,
  SQUARE_SHORTHAND_EXCLUDED_VALUES,
} from '../constants.mjs';
import {
  createClassRuleVisitor,
  extractClassBranchesFromExpr,
  extractClassGroupsFromExpr,
  findTripleTintHueInTokens,
  getCwd,
  getFileLayer,
  getFilename,
  getFunctionExpressionFromInit,
  getInlineStyleProperties,
  hasInvertedVariantPrefix,
  hasReachInSelector,
  hasVariantSegment,
  isComponentJsxName,
  isInvertedOpeningElement,
  isTransitionAllToken,
  splitTailwindTokens,
} from '../ast-utils.mjs';

export const stylingRules = {
  'no-triple-tint': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Disallow triple-tint monochrome bg + border + text classes sharing the same hue.',
      },
      schema: [],
    },
    create(context) {
      return createClassRuleVisitor(context, {
        onCheckExpr({ expr, rootNode, visitedCalls, resolveVar }) {
          const branches = extractClassBranchesFromExpr(expr, { visitedCalls, resolveVar, rootNode });
          const reportedNodes = new WeakSet();
          for (const branch of branches) {
            if (!branch.text || reportedNodes.has(branch.node)) continue;
            const hue = findTripleTintHueInTokens(splitTailwindTokens(branch.text));
            if (hue) {
              reportedNodes.add(branch.node);
              context.report({
                node: branch.node,
                message: `Triple-tint monochrome pattern ("bg-${hue}*", "border-${hue}*", and "text-${hue}*" share one hue). Use Filled, Outline + neutral surface, or Soft Wash (*-container + on-*-container + border-transparent).`,
              });
            }
          }
        },
      });
    },
  },

  'no-light-surface-tertiary': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Disallow Sunny Amber text-tertiary, border-*-tertiary, ring-tertiary, outline-tertiary, decoration-tertiary, divide-tertiary, fill-tertiary, stroke-tertiary, caret-tertiary, and accent-tertiary on light surfaces (fails WCAG AA 1.97:1 contrast).',
      },
      schema: [],
    },
    create(context) {
      let invertedDepth = 0;
      const invertedStack = [];
      const message =
        'Sunny Amber (`text-tertiary` / `border-*-tertiary` / `ring-tertiary` / `outline-tertiary` / `decoration-tertiary` / `divide-tertiary` / `fill-tertiary` / `stroke-tertiary` / `caret-tertiary` / `accent-tertiary`) is banned on light surfaces (fails WCAG AA 1.97:1). Use `tertiary` only for solid fills with neutral text, `*-container` washes, or inside inverted dark surfaces (`inverted:text-tertiary`).';

      return createClassRuleVisitor(context, {
        captureContext: () => ({ inverted: invertedDepth > 0 }),
        onCheckExpr({ expr, rootNode, visitedCalls, resolveVar, snapshot }) {
          const branches = extractClassBranchesFromExpr(expr, {
            visitedCalls,
            resolveVar,
            rootNode,
            skipInvertedBranches: true,
          });
          if (snapshot?.inverted) return;
          const reportedNodes = new WeakSet();

          for (const branch of branches) {
            if (!branch.text || reportedNodes.has(branch.node)) continue;
            const tokens = splitTailwindTokens(branch.text);
            const hasSolidBgTertiaryForVariant = (variant) =>
              tokens.some((t) => t.variant === variant && t.base === 'bg-tertiary' && !t.hasOpacity);

            for (const token of tokens) {
              if (!LIGHT_SURFACE_TERTIARY_UTILITIES.has(token.base)) continue;
              if (hasInvertedVariantPrefix(token.variant)) continue;
              const isBorderTertiary =
                token.base === 'border-tertiary' ||
                (token.base.startsWith('border-') && token.base.endsWith('-tertiary'));
              if (isBorderTertiary && !token.hasOpacity && hasSolidBgTertiaryForVariant(token.variant)) {
                continue;
              }
              reportedNodes.add(branch.node);
              context.report({ node: branch.node, message });
              break;
            }
          }
        },
        createExtra: ({ lookupCurrentVar }) => ({
          JSXElement(node) {
            const isInverted = isInvertedOpeningElement(node.openingElement, lookupCurrentVar);
            invertedStack.push(isInverted);
            if (isInverted) invertedDepth += 1;
          },
          'JSXElement:exit'() {
            if (invertedStack.pop()) {
              invertedDepth = Math.max(0, invertedDepth - 1);
            }
          },
        }),
      });
    },
  },

  'no-transition-all': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Disallow blanket transition-all / transition-[all] utility classes and inline transition: all styles.',
      },
      schema: [],
    },
    create(context) {
      const styleKeys = new Set(['transition', 'transitionProperty']);
      const message =
        'Blanket `transition-all` is banned per DESIGN.md Motion Law. Declare explicit targeted properties (e.g. `transition-[box-shadow,border-color,background-color,transform]`).';

      return createClassRuleVisitor(context, {
        onCheckExpr({ expr, visitedCalls, resolveVar }) {
          const groups = extractClassGroupsFromExpr(expr, visitedCalls, [], resolveVar);
          for (const group of groups) {
            const tokens = splitTailwindTokens(group.text);
            if (tokens.some((t) => isTransitionAllToken(t.base))) {
              context.report({ node: group.node, message });
            }
          }
        },
        createExtra: () => ({
          JSXAttribute(node) {
            if (node.name?.name !== 'style') return;
            for (const prop of getInlineStyleProperties(node, styleKeys)) {
              if (/\ball\b/i.test(prop.value)) {
                context.report({ node: prop.node, message });
              }
            }
          },
        }),
      });
    },
  },

  'no-spring-easing': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Restrict spring/bounce easing to celebratory milestone moments (e.g. SuccessCheck).',
      },
      schema: [],
    },
    create(context) {
      const baseFile = path.basename(getFilename(context));
      if (CELEBRATORY_NAME_RE.test(baseFile)) return {};

      const fnNameStack = [];
      const styleKeys = new Set([
        'transition',
        'transitionTimingFunction',
        'animation',
        'animationTimingFunction',
      ]);
      const message =
        'Bounce/spring easing (`ease-spring`, `ease-bounce`, `--ease-spring`) is restricted to celebratory milestone moments (e.g. SuccessCheck). Use `--ease-standard` on standard UI chrome.';

      const isInsideCelebratoryComponent = () => fnNameStack.some((n) => CELEBRATORY_NAME_RE.test(n));

      return createClassRuleVisitor(context, {
        captureContext: () => ({ celebratory: isInsideCelebratoryComponent() }),
        onCheckExpr({ expr, visitedCalls, resolveVar, snapshot }) {
          const groups = extractClassGroupsFromExpr(expr, visitedCalls, [], resolveVar);
          if (snapshot?.celebratory) return;
          for (const group of groups) {
            const tokens = splitTailwindTokens(group.text);
            const hasViolation = tokens.some(
              (t) => SPRING_EASING_CLASS_RE.test(t.base) || SPRING_EASING_VAR_RE.test(t.raw)
            );
            if (hasViolation) {
              context.report({ node: group.node, message });
            }
          }
        },
        createExtra: () => ({
          FunctionDeclaration(node) {
            fnNameStack.push(node.id?.name || '');
          },
          'FunctionDeclaration:exit'() {
            fnNameStack.pop();
          },
          VariableDeclarator(node) {
            const fnNode = getFunctionExpressionFromInit(node.init);
            if (fnNode && node.id?.type === 'Identifier') {
              fnNameStack.push(node.id.name);
            }
          },
          'VariableDeclarator:exit'(node) {
            const fnNode = getFunctionExpressionFromInit(node.init);
            if (fnNode && node.id?.type === 'Identifier') {
              fnNameStack.pop();
            }
          },
          JSXAttribute(node) {
            if (node.name?.name !== 'style' || isInsideCelebratoryComponent()) return;
            for (const prop of getInlineStyleProperties(node, styleKeys)) {
              if (SPRING_EASING_VAR_RE.test(prop.value)) {
                context.report({ node: prop.node, message });
              }
            }
          },
        }),
      });
    },
  },

  'no-uppercase': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Disallow all-caps `uppercase` Tailwind class and `textTransform: uppercase` inline style.',
      },
      schema: [],
    },
    create(context) {
      const styleKeys = new Set(['textTransform']);
      const message =
        'All-caps `uppercase` styling is banned per DESIGN.md. Use sentence case on labels, badges, buttons, and headers.';

      return createClassRuleVisitor(context, {
        onCheckExpr({ expr, visitedCalls, resolveVar }) {
          const groups = extractClassGroupsFromExpr(expr, visitedCalls, [], resolveVar);
          for (const group of groups) {
            const tokens = splitTailwindTokens(group.text);
            if (tokens.some((t) => t.base === 'uppercase')) {
              context.report({ node: group.node, message });
            }
          }
        },
        createExtra: () => ({
          JSXAttribute(node) {
            if (node.name?.name !== 'style') return;
            for (const prop of getInlineStyleProperties(node, styleKeys)) {
              if (prop.value.trim().toLowerCase() === 'uppercase') {
                context.report({ node: prop.node, message });
              }
            }
          },
        }),
      });
    },
  },

  'no-reach-in-selectors': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Disallow Tailwind reach-in selectors ([&_svg], [&>button], *:, **:) on components and outside src/components/ui/.',
      },
      schema: [],
    },
    create(context) {
      const isUiFile = getFileLayer(getFilename(context), getCwd(context)) === 'ui';
      const openingIsComponentStack = [];

      return createClassRuleVisitor(context, {
        includeClassProps: !isUiFile,
        captureContext: () => ({
          onComponent: openingIsComponentStack[openingIsComponentStack.length - 1] === true,
        }),
        onCheckExpr({ expr, visitedCalls, resolveVar, snapshot }) {
          if (isUiFile && !snapshot?.onComponent) return;
          const groups = extractClassGroupsFromExpr(expr, visitedCalls, [], resolveVar);
          for (const group of groups) {
            const tokens = splitTailwindTokens(group.text);
            const badToken = tokens.find((t) => hasReachInSelector(t.variant));
            if (badToken) {
              context.report({
                node: group.node,
                message: `Avoid reach-in selector "${badToken.raw}" on components or outside src/components/ui/. Use documented component props/variants or extend the primitive in src/components/ui/.`,
              });
            }
          }
        },
        createExtra: () => ({
          JSXOpeningElement(node) {
            openingIsComponentStack.push(isComponentJsxName(node.name));
          },
          'JSXOpeningElement:exit'() {
            openingIsComponentStack.pop();
          },
        }),
      });
    },
  },

  'prefer-shorthand': {
    meta: {
      type: 'suggestion',
      docs: {
        description:
          'Enforce DESIGN.md Tailwind shorthands: size-* over w-X h-X, flex/grid gap-* over space-x/space-y-*, and h-dvh over h-screen.',
      },
      schema: [],
    },
    create(context) {
      const reportedKindsByNode = new WeakMap();
      const reportOnce = (node, kind, message) => {
        let kinds = reportedKindsByNode.get(node);
        if (!kinds) {
          kinds = new Set();
          reportedKindsByNode.set(node, kinds);
        }
        if (kinds.has(kind)) return;
        kinds.add(kind);
        context.report({ node, message });
      };

      return createClassRuleVisitor(context, {
        onCheckExpr({ expr, rootNode, visitedCalls, resolveVar }) {
          const branches = extractClassBranchesFromExpr(expr, { visitedCalls, resolveVar, rootNode });
          for (const branch of branches) {
            if (!branch.text) continue;
            const tokens = splitTailwindTokens(branch.text);
            const widthsByVariant = new Map();
            const heightsByVariant = new Map();

            for (const token of tokens) {
              if (/^-?space-[xy]-/.test(token.base)) {
                reportOnce(
                  branch.node,
                  `space:${token.raw}`,
                  `Avoid child-margin utility "${token.raw}". Use flex/grid with gap-* instead per DESIGN.md.`
                );
              }

              if (token.base === 'h-screen' || token.base === 'min-h-screen') {
                const replacement = token.base.replace('screen', 'dvh');
                reportOnce(
                  branch.node,
                  `screen:${token.base}`,
                  `Use "${replacement}" instead of "${token.base}" for mobile viewport/keyboard safety.`
                );
              }

              const wMatch = token.base.match(/^w-([^\s/]+)$/);
              if (wMatch) {
                const val = wMatch[1];
                if (!SQUARE_SHORTHAND_EXCLUDED_VALUES.has(val) && !val.startsWith('[')) {
                  let map = widthsByVariant.get(token.variant);
                  if (!map) {
                    map = new Map();
                    widthsByVariant.set(token.variant, map);
                  }
                  map.set(val, token.raw);
                }
              }

              const hMatch = token.base.match(/^h-([^\s/]+)$/);
              if (hMatch) {
                const val = hMatch[1];
                if (!SQUARE_SHORTHAND_EXCLUDED_VALUES.has(val) && !val.startsWith('[')) {
                  let map = heightsByVariant.get(token.variant);
                  if (!map) {
                    map = new Map();
                    heightsByVariant.set(token.variant, map);
                  }
                  map.set(val, token.raw);
                }
              }
            }

            for (const [variant, widthMap] of widthsByVariant.entries()) {
              const heightMap = heightsByVariant.get(variant);
              if (!heightMap) continue;
              for (const [val, wRaw] of widthMap.entries()) {
                const hRaw = heightMap.get(val);
                if (!hRaw) continue;
                const prefix = variant ? `${variant}:` : '';
                reportOnce(
                  branch.node,
                  `square:${prefix}${val}`,
                  `Use "${prefix}size-${val}" instead of "${wRaw} ${hRaw}".`
                );
              }
            }
          }
        },
      });
    },
  },

  'no-dark-variant': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Disallow Tailwind dark:* variants; Eolas UI scopes dark surfaces with [data-surface="inverted"] (inverted:*).',
      },
      schema: [],
    },
    create(context) {
      return createClassRuleVisitor(context, {
        onCheckExpr({ expr, visitedCalls, resolveVar }) {
          const groups = extractClassGroupsFromExpr(expr, visitedCalls, [], resolveVar);
          for (const group of groups) {
            const tokens = splitTailwindTokens(group.text);
            const badToken = tokens.find((t) => hasVariantSegment(t.variant, 'dark'));
            if (badToken) {
              context.report({
                node: group.node,
                message: `Avoid "${badToken.raw}". Eolas UI scopes dark surfaces via [data-surface="inverted"] (inverted:*) rather than Tailwind dark: variants.`,
              });
            }
          }
        },
      });
    },
  },

  'no-important': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Disallow Tailwind important (!) modifiers.',
      },
      schema: [],
    },
    create(context) {
      return createClassRuleVisitor(context, {
        onCheckExpr({ expr, visitedCalls, resolveVar }) {
          const groups = extractClassGroupsFromExpr(expr, visitedCalls, [], resolveVar);
          for (const group of groups) {
            const tokens = splitTailwindTokens(group.text);
            const badToken = tokens.find((t) => t.hasImportant);
            if (badToken) {
              context.report({
                node: group.node,
                message: `Avoid Tailwind important override "${badToken.raw}". Use documented component props/variants or adjust layout containers instead.`,
              });
            }
          }
        },
      });
    },
  },
};
