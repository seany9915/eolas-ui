import {
  BANNED_SPARKLE_ICONS,
  CARD_SURFACE_COMPONENTS,
  GENERIC_ICON_PROP_NAMES,
  ICON_COMPONENT_NAMES,
  ICON_PROP_NAMES,
  OVERLAY_HTML_TAGS,
  RAW_HTML_CONTROL_MESSAGES,
} from '../constants.mjs';
import {
  collectReturnedRootJsxOpeningElements,
  collectStaticStringsFromExpr,
  createClassRuleVisitor,
  extractClassBranchesFromExpr,
  extractClassGroupsFromAttr,
  getJsxTagParts,
  getStaticStringFromAttr,
  getStaticStringFromExpr,
  isComponentJsxName,
  isRadixSpecifier,
  splitTailwindTokens,
} from '../ast-utils.mjs';

const FULL_WIDTH_OVERLAY_TOKENS = new Set(['w-screen', 'w-dvw', 'w-svw', 'w-full', 'size-full']);
const FULL_HEIGHT_OVERLAY_TOKENS = new Set(['h-screen', 'h-dvh', 'h-svh', 'h-full', 'size-full']);

function isOverlayClassCombination(flags) {
  if (!flags.hasFixed) return false;
  if (flags.hasInsetZero) return true;
  if (flags.hasInsetXZero && flags.hasInsetYZero) return true;
  if (flags.hasTopZero && flags.hasBottomZero && (flags.hasLeftZero || flags.hasStartZero) && (flags.hasRightZero || flags.hasEndZero)) {
    return true;
  }
  if (flags.hasTopZero && (flags.hasLeftZero || flags.hasStartZero) && flags.hasFullWidth && flags.hasFullHeight) {
    return true;
  }
  return false;
}

export const componentRules = {
  'no-raw-html-controls': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Forbid raw HTML interactive elements (<button>, <input>, <select>, <textarea>, <dialog>) outside primitive libraries and Base UI render props.',
      },
      schema: [],
    },
    create(context) {
      const sourceCode = context.sourceCode ?? context.getSourceCode();
      const visitorKeys = sourceCode.visitorKeys || {};
      const exemptRenderOpeningNodes = new WeakSet();
      return {
        JSXOpeningElement(node) {
          if (isComponentJsxName(node.name)) {
            for (const attr of node.attributes || []) {
              if (
                attr?.type === 'JSXAttribute' &&
                attr.name?.name === 'render' &&
                attr.value?.type === 'JSXExpressionContainer'
              ) {
                collectReturnedRootJsxOpeningElements(
                  attr.value.expression,
                  visitorKeys,
                  exemptRenderOpeningNodes
                );
              }
            }
          }

          if (exemptRenderOpeningNodes.has(node)) return;
          if (node.name?.type !== 'JSXIdentifier') return;
          const tag = node.name.name;
          const message = RAW_HTML_CONTROL_MESSAGES[tag];
          if (!message) return;

          if (tag === 'input') {
            const typeAttr = (node.attributes || []).find(
              (a) => a.type === 'JSXAttribute' && a.name?.name === 'type'
            );
            const typeVal = getStaticStringFromAttr(typeAttr)?.toLowerCase();
            if (typeVal === 'hidden' || typeVal === 'file') return;
          }

          context.report({ node, message });
        },
      };
    },
  },

  'no-radix-imports': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Forbid @radix-ui/* and radix-ui imports; use Base UI primitives from @/components/ui/.',
      },
      schema: [],
    },
    create(context) {
      const reportIfRadix = (node, specifier) => {
        if (isRadixSpecifier(specifier)) {
          context.report({
            node,
            message: 'Radix UI (@radix-ui/* / radix-ui) is prohibited. Use Base UI primitives from @/components/ui/.',
          });
        }
      };
      return {
        ImportDeclaration(node) {
          reportIfRadix(node, node.source?.value);
        },
        ExportNamedDeclaration(node) {
          if (node.source) reportIfRadix(node, node.source.value);
        },
        ExportAllDeclaration(node) {
          if (node.source) reportIfRadix(node, node.source.value);
        },
        ImportExpression(node) {
          reportIfRadix(node, getStaticStringFromExpr(node.source));
        },
        CallExpression(node) {
          if (
            node.callee?.type === 'Identifier' &&
            node.callee.name === 'require' &&
            node.arguments?.length > 0
          ) {
            reportIfRadix(node, getStaticStringFromExpr(node.arguments[0]));
          }
        },
      };
    },
  },

  'no-nested-card': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Disallow nesting <Card> inside <Card> per DESIGN.md surface hierarchy.',
      },
      schema: [],
    },
    create(context) {
      let cardDepth = 0;
      const cardStack = [];
      return {
        JSXElement(node) {
          const tagFull = getJsxTagParts(node.openingElement?.name).full;
          const isCard = CARD_SURFACE_COMPONENTS.has(tagFull);
          cardStack.push(isCard);
          if (!isCard) return;
          if (cardDepth > 0) {
            context.report({
              node: node.openingElement,
              message: `Nested <${tagFull}> detected. DESIGN.md bans nesting Cards inside Cards; use unboxed layout, dividers, or <ClinicianTip />.`,
            });
          }
          cardDepth += 1;
        },
        'JSXElement:exit'() {
          if (cardStack.pop()) {
            cardDepth = Math.max(0, cardDepth - 1);
          }
        },
      };
    },
  },

  'no-sparkle-icons': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Disallow generic sparkle/magic icons (stars, auto_awesome, auto_fix_high) for AI features.',
      },
      schema: [],
    },
    create(context) {
      const message =
        'Generic sparkle/magic icons ("stars", "auto_awesome", "auto_fix_high") are banned. Use a functional task icon (e.g. translate, summarize, spellcheck, tune, bolt).';

      return {
        JSXElement(node) {
          const opening = node.openingElement;
          if (!opening) return;
          const { full } = getJsxTagParts(opening.name);
          const attrs = opening.attributes || [];
          const propSet = ICON_COMPONENT_NAMES.has(full) ? ICON_PROP_NAMES : GENERIC_ICON_PROP_NAMES;

          let isMaterialSymbol = false;
          for (const attr of attrs) {
            if (attr.type !== 'JSXAttribute' || !attr.name?.name) continue;
            const attrName = attr.name.name;

            if (propSet.has(attrName) && attr.value) {
              const values =
                attr.value.type === 'Literal' && typeof attr.value.value === 'string'
                  ? [attr.value.value]
                  : attr.value.type === 'JSXExpressionContainer'
                    ? collectStaticStringsFromExpr(attr.value.expression)
                    : [];
              if (values.some((v) => BANNED_SPARKLE_ICONS.has(v.trim()))) {
                context.report({ node: attr, message });
              }
            }

            if (attrName === 'className' || attrName === 'class') {
              const groups = extractClassGroupsFromAttr(attr, null);
              if (groups.some((g) => /\bmaterial-symbols(?:-outlined|-rounded|-sharp)?\b/.test(g.text))) {
                isMaterialSymbol = true;
              }
            }
          }

          if (isMaterialSymbol) {
            for (const child of node.children || []) {
              if (child.type === 'JSXText' && BANNED_SPARKLE_ICONS.has(child.value.trim())) {
                context.report({ node: child, message });
              } else if (child.type === 'JSXExpressionContainer') {
                const vals = collectStaticStringsFromExpr(child.expression);
                if (vals.some((v) => BANNED_SPARKLE_ICONS.has(v.trim()))) {
                  context.report({ node: child, message });
                }
              }
            }
          }
        },
      };
    },
  },

  'no-rebuilt-overlay': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Disallow hand-rolled full-viewport fixed overlay containers; use <Dialog>, <AlertDialog>, or <Drawer>.',
      },
      schema: [],
    },
    create(context) {
      const openingTagStack = [];

      return createClassRuleVisitor(context, {
        captureContext: () => ({
          tag: openingTagStack[openingTagStack.length - 1] || '',
        }),
        onCheckExpr({ expr, rootNode, visitedCalls, resolveVar, snapshot }) {
          if (!OVERLAY_HTML_TAGS.has(snapshot?.tag)) return;
          const branches = extractClassBranchesFromExpr(expr, { visitedCalls, resolveVar, rootNode });
          const reportedNodes = new WeakSet();

          for (const branch of branches) {
            if (!branch.text || reportedNodes.has(branch.node)) continue;
            const tokens = splitTailwindTokens(branch.text);
            if (tokens.some((t) => t.base === 'sr-only')) continue;

            const byVariant = new Map();
            for (const token of tokens) {
              let flags = byVariant.get(token.variant);
              if (!flags) {
                flags = {
                  hasFixed: false,
                  hasInsetZero: false,
                  hasInsetXZero: false,
                  hasInsetYZero: false,
                  hasTopZero: false,
                  hasBottomZero: false,
                  hasLeftZero: false,
                  hasRightZero: false,
                  hasStartZero: false,
                  hasEndZero: false,
                  hasFullWidth: false,
                  hasFullHeight: false,
                };
                byVariant.set(token.variant, flags);
              }
              if (token.base === 'fixed') flags.hasFixed = true;
              if (token.base === 'inset-0') flags.hasInsetZero = true;
              if (token.base === 'inset-x-0') flags.hasInsetXZero = true;
              if (token.base === 'inset-y-0') flags.hasInsetYZero = true;
              if (token.base === 'top-0') flags.hasTopZero = true;
              if (token.base === 'bottom-0') flags.hasBottomZero = true;
              if (token.base === 'left-0') flags.hasLeftZero = true;
              if (token.base === 'right-0') flags.hasRightZero = true;
              if (token.base === 'start-0') flags.hasStartZero = true;
              if (token.base === 'end-0') flags.hasEndZero = true;
              if (FULL_WIDTH_OVERLAY_TOKENS.has(token.base)) flags.hasFullWidth = true;
              if (FULL_HEIGHT_OVERLAY_TOKENS.has(token.base)) flags.hasFullHeight = true;
            }

            for (const flags of byVariant.values()) {
              if (isOverlayClassCombination(flags)) {
                reportedNodes.add(branch.node);
                context.report({
                  node: branch.node,
                  message:
                    'Avoid hand-rolled "fixed inset-0" overlays. Use <Dialog>, <AlertDialog>, or <Drawer> from @/components/ui/ for accessible focus trapping and Escape dismissal.',
                });
                break;
              }
            }
          }
        },
        createExtra: () => ({
          JSXOpeningElement(node) {
            const tag = node.name?.type === 'JSXIdentifier' ? node.name.name : '';
            openingTagStack.push(tag);
          },
          'JSXOpeningElement:exit'() {
            openingTagStack.pop();
          },
        }),
      });
    },
  },
};
