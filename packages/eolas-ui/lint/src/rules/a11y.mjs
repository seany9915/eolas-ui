import {
  CLICKABLE_POINTER_ATTRS,
  ICON_BUTTON_COMPONENT_NAMES,
  ICON_COMPONENT_SUFFIX_RE,
  ICON_ELEMENT_NAMES,
  INTERACTIVE_ARIA_ROLES,
  REST_PROP_SPREAD_NAMES,
  SELF_LABELED_CLOSE_COMPONENTS,
  STATIC_CLICKABLE_TAGS,
} from '../constants.mjs';
import {
  astChecksEnterKey,
  astChecksReactImeComposing,
  collectCalleeNames,
  collectStaticStringsFromExpr,
  containsPositiveNumericLiteral,
  evalStaticNumericLiteral,
  extractClassBranchesFromExpr,
  getFunctionExpressionFromInit,
  getJsxTagParts,
  getStaticStringFromAttr,
  getStaticStringFromExpr,
  isRestParamBoundIdentifier,
  isTextEntryElement,
  splitTailwindTokens,
  unwrapTypeExpr,
} from '../ast-utils.mjs';

const DISPLAY_REVEAL_BASES = new Set([
  'inline',
  'inline-block',
  'inline-flex',
  'block',
  'flex',
  'grid',
  'inline-grid',
  'contents',
  'table',
  'table-cell',
  'table-row',
  'list-item',
  'flow-root',
]);

const RESPONSIVE_BREAKPOINT_RE = /^@?(?:3xs|2xs|xs|sm|md|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl)$/;
const WRAPPER_INLINE_TAGS = new Set(['span', 'div', 'b', 'strong', 'em', 'i', 'small']);

function isIconTag(tagFull) {
  return ICON_ELEMENT_NAMES.has(tagFull) || ICON_COMPONENT_SUFFIX_RE.test(tagFull);
}

function isTruthyJsxAttr(attr, trueStrings) {
  if (attr.value === null) return true;
  if (attr.value.type === 'Literal') {
    return attr.value.value === true || trueStrings.has(String(attr.value.value));
  }
  if (attr.value.type === 'JSXExpressionContainer') {
    const expr = unwrapTypeExpr(attr.value.expression);
    if (expr?.type === 'Literal') {
      return expr.value === true || trueStrings.has(String(expr.value));
    }
  }
  return false;
}

export const a11yRules = {
  'no-positive-tabindex': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Disallow positive tabIndex values that break natural focus order and roving focus.',
      },
      schema: [],
    },
    create(context) {
      return {
        JSXAttribute(node) {
          if (node.name?.name !== 'tabIndex' || !node.value) return;
          const isPositive =
            node.value.type === 'Literal'
              ? (evalStaticNumericLiteral(node.value) ?? 0) > 0
              : node.value.type === 'JSXExpressionContainer'
                ? containsPositiveNumericLiteral(node.value.expression)
                : false;
          if (isPositive) {
            context.report({
              node,
              message: 'Avoid positive tabIndex (> 0). Use 0, -1 (roving focus), or natural DOM order.',
            });
          }
        },
      };
    },
  },

  'require-iscomposing-on-enter': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Require React nativeEvent.isComposing or keyCode === 229 guard in text-entry Enter key handlers.',
      },
      schema: [],
    },
    create(context) {
      const sourceCode = context.sourceCode ?? context.getSourceCode();
      const visitorKeys = sourceCode.visitorKeys || {};
      const scopeStack = [];
      const openingStack = [];
      const onKeyDownEntries = [];

      const pushScope = () => {
        scopeStack.push(new Map());
      };
      const popScope = () => {
        scopeStack.pop();
      };
      const recordFunction = (name, fnNode) => {
        if (!name || !fnNode || scopeStack.length === 0) return;
        const currentScope = scopeStack[scopeStack.length - 1];
        const existing = currentScope.get(name);
        if (existing) existing.push(fnNode);
        else currentScope.set(name, [fnNode]);
      };
      const lookupFunctions = (name, capturedScopes) => {
        for (let i = capturedScopes.length - 1; i >= 0; i--) {
          const defs = capturedScopes[i].get(name);
          if (defs) return defs;
        }
        return null;
      };

      return {
        Program: pushScope,
        'Program:exit'() {
          for (const { attr, scopeChain } of onKeyDownEntries) {
            const expr = unwrapTypeExpr(attr.value.expression);
            if (!expr) continue;
            if (astChecksReactImeComposing(expr, visitorKeys)) {
              continue;
            }
            const candidates = [expr];

            if (expr.type === 'Identifier') {
              const defs = lookupFunctions(expr.name, scopeChain);
              if (defs) candidates.push(...defs);
            } else if (expr.type === 'ArrowFunctionExpression' || expr.type === 'FunctionExpression') {
              const callees = collectCalleeNames(expr, visitorKeys);
              for (const calleeName of callees) {
                const defs = lookupFunctions(calleeName, scopeChain);
                if (defs) candidates.push(...defs);
              }
            }

            for (const candidateNode of candidates) {
              if (
                astChecksEnterKey(candidateNode, visitorKeys) &&
                !astChecksReactImeComposing(candidateNode, visitorKeys)
              ) {
                context.report({
                  node: attr,
                  message:
                    'Enter key handler on text input must guard against IME composition (e.g. !e.nativeEvent.isComposing && e.keyCode !== 229).',
                });
                break;
              }
            }
          }
          popScope();
        },
        BlockStatement: pushScope,
        'BlockStatement:exit': popScope,
        FunctionDeclaration(node) {
          if (node.id?.name) {
            recordFunction(node.id.name, node);
          }
          pushScope();
        },
        'FunctionDeclaration:exit': popScope,
        FunctionExpression: pushScope,
        'FunctionExpression:exit': popScope,
        ArrowFunctionExpression: pushScope,
        'ArrowFunctionExpression:exit': popScope,
        VariableDeclarator(node) {
          if (node.id?.type !== 'Identifier') return;
          const fnNode = getFunctionExpressionFromInit(node.init);
          if (fnNode) {
            recordFunction(node.id.name, fnNode);
          }
        },
        JSXOpeningElement(node) {
          openingStack.push(node);
        },
        'JSXOpeningElement:exit'() {
          openingStack.pop();
        },
        JSXAttribute(node) {
          if (
            node.name?.name === 'onKeyDown' &&
            node.value?.type === 'JSXExpressionContainer' &&
            node.value.expression
          ) {
            const currentOpening = openingStack[openingStack.length - 1];
            if (isTextEntryElement(currentOpening)) {
              onKeyDownEntries.push({
                attr: node,
                scopeChain: [...scopeStack],
              });
            }
          }
        },
      };
    },
  },

  'no-static-clickable-elements': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Require interactive role, non-negative tabIndex, and keyboard handler when attaching pointer click handlers to static HTML elements or anchor tags without href.',
      },
      schema: [],
    },
    create(context) {
      return {
        JSXOpeningElement(node) {
          const tagName = node.name?.name;
          const attrs = node.attributes || [];
          const isAnchorWithoutHref =
            tagName === 'a' && !attrs.some((a) => a.type === 'JSXAttribute' && a.name?.name === 'href');
          if (!STATIC_CLICKABLE_TAGS.has(tagName) && !isAnchorWithoutHref) return;

          const hasPointerHandler = attrs.some(
            (a) => a.type === 'JSXAttribute' && CLICKABLE_POINTER_ATTRS.has(a.name?.name)
          );
          if (!hasPointerHandler) return;

          const roleAttr = attrs.find((a) => a.type === 'JSXAttribute' && a.name?.name === 'role');
          const roleVal = getStaticStringFromAttr(roleAttr)?.trim().toLowerCase();
          let hasInteractiveRole = false;
          if (roleAttr) {
            if (roleVal) {
              hasInteractiveRole = roleVal.split(/\s+/).some((r) => INTERACTIVE_ARIA_ROLES.has(r));
            } else if (roleAttr.value?.type === 'JSXExpressionContainer') {
              const candidates = collectStaticStringsFromExpr(roleAttr.value.expression);
              hasInteractiveRole =
                candidates.length > 0 &&
                candidates.every((c) =>
                  c.trim().toLowerCase().split(/\s+/).some((r) => INTERACTIVE_ARIA_ROLES.has(r))
                );
            }
          }

          const tabIndexAttr = attrs.find((a) => a.type === 'JSXAttribute' && a.name?.name === 'tabIndex');
          let hasValidTabIndex = false;
          if (tabIndexAttr?.value) {
            if (tabIndexAttr.value.type === 'JSXExpressionContainer') {
              const expr = unwrapTypeExpr(tabIndexAttr.value.expression);
              const staticNum = evalStaticNumericLiteral(expr);
              if (staticNum !== null) {
                hasValidTabIndex = staticNum >= 0;
              } else if (expr?.type === 'ConditionalExpression') {
                const c = evalStaticNumericLiteral(expr.consequent);
                const a = evalStaticNumericLiteral(expr.alternate);
                hasValidTabIndex =
                  c !== null && a !== null
                    ? c >= 0 || a >= 0
                    : c === null || c >= 0 || a === null || a >= 0;
              } else if (expr && expr.type !== 'JSXEmptyExpression') {
                hasValidTabIndex = true;
              }
            } else {
              const staticNum = evalStaticNumericLiteral(tabIndexAttr.value);
              hasValidTabIndex = staticNum !== null && staticNum >= 0;
            }
          }

          const hasKeyHandler = attrs.some(
            (a) => a.type === 'JSXAttribute' && (a.name?.name === 'onKeyDown' || a.name?.name === 'onKeyUp')
          );
          if (!hasInteractiveRole || !hasValidTabIndex || !hasKeyHandler) {
            context.report({
              node,
              message: `Clickable <${tagName}> must use <Button> / a Base UI primitive${isAnchorWithoutHref ? ' (or <a href="...">)' : ''}, or include an interactive role, non-negative tabIndex, and onKeyDown.`,
            });
          }
        },
      };
    },
  },

  'icon-button-label': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Require an accessible name (aria-label, aria-labelledby, title, or screen-reader text) on icon-only button controls.',
      },
      schema: [],
    },
    create(context) {
      const sourceCode = context.sourceCode ?? context.getSourceCode();
      const visitorKeys = sourceCode.visitorKeys || {};

      const isNonEmptyLabelValue = (valNode) => {
        if (!valNode) return false;
        if (valNode.type === 'Literal') {
          return typeof valNode.value === 'string' && valNode.value.trim().length > 0;
        }
        if (valNode.type === 'JSXExpressionContainer') {
          const staticVal = getStaticStringFromExpr(valNode.expression);
          return staticVal === null || staticVal.trim().length > 0;
        }
        const staticVal = getStaticStringFromExpr(valNode);
        return staticVal === null || staticVal.trim().length > 0;
      };

      const hasLabelAttr = (attrs, jsxNode, excludedSpreadNames = null) => {
        for (const attr of attrs) {
          if (attr.type === 'JSXSpreadAttribute') {
            const arg = unwrapTypeExpr(attr.argument);
            if (arg?.type === 'Identifier') {
              if (excludedSpreadNames?.has(arg.name)) {
                continue;
              }
              if (REST_PROP_SPREAD_NAMES.has(arg.name) || isRestParamBoundIdentifier(jsxNode, arg.name)) {
                return true;
              }
            } else if (arg?.type === 'ObjectExpression') {
              for (const prop of arg.properties || []) {
                if (prop?.type !== 'Property' || prop.computed) continue;
                const keyName =
                  prop.key?.type === 'Identifier'
                    ? prop.key.name
                    : prop.key?.type === 'Literal'
                      ? String(prop.key.value)
                      : null;
                if (
                  (keyName === 'aria-label' || keyName === 'aria-labelledby' || keyName === 'title') &&
                  isNonEmptyLabelValue(prop.value)
                ) {
                  return true;
                }
              }
            }
            continue;
          }
          if (attr.type !== 'JSXAttribute') continue;
          const name = attr.name?.name;
          if (name !== 'aria-label' && name !== 'aria-labelledby' && name !== 'title') continue;
          if (isNonEmptyLabelValue(attr.value)) return true;
        }
        return false;
      };

      const classifyLabelElement = (jsxEl) => {
        const childAttrs = jsxEl.openingElement?.attributes || [];
        let classNameAttr = null;
        for (const attr of childAttrs) {
          if (attr.type !== 'JSXAttribute') continue;
          const attrName = attr.name?.name;
          if (attrName === 'aria-hidden' && isTruthyJsxAttr(attr, new Set(['true']))) {
            return { kind: 'hidden' };
          }
          if (attrName === 'hidden' && isTruthyJsxAttr(attr, new Set(['', 'hidden', 'true']))) {
            return { kind: 'hidden' };
          }
          if (attrName === 'className') {
            classNameAttr = attr;
          }
        }

        if (!classNameAttr?.value) return { kind: 'always' };
        const classExpr =
          classNameAttr.value.type === 'JSXExpressionContainer'
            ? classNameAttr.value.expression
            : classNameAttr.value;
        const branches = extractClassBranchesFromExpr(classExpr, {});
        if (branches.length === 0) return { kind: 'always' };

        let anyBranchHasHidden = false;
        const shownFrom = new Set();
        const hiddenFrom = new Set();

        for (const branch of branches) {
          if (!branch.text) continue;
          const tokens = splitTailwindTokens(branch.text);
          const hiddenTokens = tokens.filter((t) => t.base === 'hidden');
          if (hiddenTokens.length === 0) continue;

          anyBranchHasHidden = true;
          const hasUnprefixedHidden = hiddenTokens.some((t) => t.variant === '');
          if (hasUnprefixedHidden) {
            for (const token of tokens) {
              if (DISPLAY_REVEAL_BASES.has(token.base) && RESPONSIVE_BREAKPOINT_RE.test(token.variant)) {
                shownFrom.add(token.variant);
              }
            }
          } else {
            for (const token of hiddenTokens) {
              if (RESPONSIVE_BREAKPOINT_RE.test(token.variant)) {
                hiddenFrom.add(token.variant);
              }
            }
          }
        }

        if (!anyBranchHasHidden) return { kind: 'always' };
        return { kind: 'responsive', shownFrom, hiddenFrom };
      };

      const analyzeExpression = (exprNode, state) => {
        const expr = unwrapTypeExpr(exprNode);
        if (!expr || expr.type === 'JSXEmptyExpression') return;

        if (expr.type === 'Literal') {
          if (typeof expr.value === 'string' && expr.value.trim().length > 0) {
            state.hasAccessibleContent = true;
          } else if (typeof expr.value === 'number') {
            state.hasAccessibleContent = true;
          }
          return;
        }
        if (expr.type === 'TemplateLiteral') {
          if (expr.quasis.some((q) => (q.value?.cooked || '').trim().length > 0) || expr.expressions.length > 0) {
            state.hasAccessibleContent = true;
          }
          return;
        }
        if (expr.type === 'JSXElement') {
          analyzeNode(expr, state);
          return;
        }
        if (expr.type === 'JSXFragment') {
          analyzeChildren(expr.children || [], state);
          return;
        }
        if (expr.type === 'ConditionalExpression') {
          const consState = {
            hasIconChild: false,
            hasAccessibleContent: false,
            shownFromBreakpoints: new Set(),
            hiddenFromBreakpoints: new Set(),
          };
          const altState = {
            hasIconChild: false,
            hasAccessibleContent: false,
            shownFromBreakpoints: new Set(),
            hiddenFromBreakpoints: new Set(),
          };
          analyzeExpression(expr.consequent, consState);
          analyzeExpression(expr.alternate, altState);
          if (consState.hasIconChild || altState.hasIconChild) {
            state.hasIconChild = true;
          }
          if (consState.hasAccessibleContent && altState.hasAccessibleContent) {
            state.hasAccessibleContent = true;
          }
          return;
        }
        if (expr.type === 'LogicalExpression') {
          if (expr.operator === '&&') {
            analyzeExpression(expr.right, state);
            return;
          }
          if (expr.operator === '||' || expr.operator === '??') {
            const leftState = {
              hasIconChild: false,
              hasAccessibleContent: false,
              shownFromBreakpoints: new Set(),
              hiddenFromBreakpoints: new Set(),
            };
            const rightState = {
              hasIconChild: false,
              hasAccessibleContent: false,
              shownFromBreakpoints: new Set(),
              hiddenFromBreakpoints: new Set(),
            };
            analyzeExpression(expr.left, leftState);
            analyzeExpression(expr.right, rightState);
            if (leftState.hasIconChild || rightState.hasIconChild) {
              state.hasIconChild = true;
            }
            if (leftState.hasAccessibleContent && rightState.hasAccessibleContent) {
              state.hasAccessibleContent = true;
            }
            return;
          }
        }
        state.hasAccessibleContent = true;
      };

      const analyzeNode = (child, state) => {
        if (child.type === 'JSXText') {
          if (child.value.trim().length > 0) {
            state.hasAccessibleContent = true;
          }
          return;
        }
        if (child.type === 'JSXExpressionContainer') {
          analyzeExpression(child.expression, state);
          return;
        }
        if (child.type === 'JSXFragment') {
          analyzeChildren(child.children || [], state);
          return;
        }
        if (child.type === 'JSXElement') {
          const childTag = getJsxTagParts(child.openingElement?.name).full;
          if (isIconTag(childTag)) {
            state.hasIconChild = true;
            return;
          }
          const classification = classifyLabelElement(child);
          if (classification.kind === 'hidden') {
            return;
          }
          if (WRAPPER_INLINE_TAGS.has(childTag) && (child.children || []).length > 0) {
            const innerState = {
              hasIconChild: false,
              hasAccessibleContent: false,
              shownFromBreakpoints: new Set(),
              hiddenFromBreakpoints: new Set(),
            };
            analyzeChildren(child.children || [], innerState);
            if (innerState.hasIconChild) {
              state.hasIconChild = true;
            }
            if (innerState.hasAccessibleContent) {
              if (classification.kind === 'always') {
                state.hasAccessibleContent = true;
              } else if (classification.kind === 'responsive') {
                for (const bp of classification.shownFrom) state.shownFromBreakpoints.add(bp);
                for (const bp of classification.hiddenFrom) state.hiddenFromBreakpoints.add(bp);
              }
            }
            return;
          }
          if (classification.kind === 'always') {
            state.hasAccessibleContent = true;
            return;
          }
          if (classification.kind === 'responsive') {
            for (const bp of classification.shownFrom) state.shownFromBreakpoints.add(bp);
            for (const bp of classification.hiddenFrom) state.hiddenFromBreakpoints.add(bp);
          }
        }
      };

      const analyzeChildren = (children, state) => {
        for (const child of children) {
          analyzeNode(child, state);
        }
      };

      const collectRenderParamNames = (fnNode) => {
        const names = new Set();
        const firstParam = fnNode?.params?.[0];
        if (!firstParam) return names;
        if (firstParam.type === 'Identifier') {
          names.add(firstParam.name);
        } else if (firstParam.type === 'ObjectPattern') {
          for (const prop of firstParam.properties || []) {
            if (prop?.type === 'RestElement' && prop.argument?.type === 'Identifier') {
              names.add(prop.argument.name);
            }
          }
        }
        return names;
      };

      const collectReturnedRootJsxElements = (exprNode, outElements, stateFlags, excludedSpreadNames = null) => {
        const expr = unwrapTypeExpr(exprNode);
        if (!expr) {
          stateFlags.hasOpaque = true;
          return;
        }
        if (expr.type === 'JSXElement') {
          outElements.push({ element: expr, excludedSpreadNames });
          return;
        }
        if (expr.type === 'JSXFragment') {
          return;
        }
        if (expr.type === 'ConditionalExpression') {
          collectReturnedRootJsxElements(expr.consequent, outElements, stateFlags, excludedSpreadNames);
          collectReturnedRootJsxElements(expr.alternate, outElements, stateFlags, excludedSpreadNames);
          return;
        }
        if (expr.type === 'LogicalExpression') {
          if (expr.operator === '&&') {
            collectReturnedRootJsxElements(expr.right, outElements, stateFlags, excludedSpreadNames);
          } else {
            collectReturnedRootJsxElements(expr.left, outElements, stateFlags, excludedSpreadNames);
            collectReturnedRootJsxElements(expr.right, outElements, stateFlags, excludedSpreadNames);
          }
          return;
        }
        if (expr.type === 'ArrowFunctionExpression' || expr.type === 'FunctionExpression') {
          if (!expr.body) {
            stateFlags.hasOpaque = true;
            return;
          }
          const paramNames = collectRenderParamNames(expr);
          const mergedExcluded = new Set([...(excludedSpreadNames || []), ...paramNames]);
          if (expr.body.type !== 'BlockStatement') {
            collectReturnedRootJsxElements(expr.body, outElements, stateFlags, mergedExcluded);
            return;
          }
          const visitBlockNode = (curr) => {
            if (!curr || typeof curr !== 'object') return;
            if (
              curr.type === 'FunctionDeclaration' ||
              curr.type === 'FunctionExpression' ||
              curr.type === 'ArrowFunctionExpression' ||
              curr.type === 'ClassDeclaration' ||
              curr.type === 'ClassExpression'
            ) {
              return;
            }
            if (curr.type === 'ReturnStatement') {
              if (curr.argument) {
                collectReturnedRootJsxElements(curr.argument, outElements, stateFlags, mergedExcluded);
              }
              return;
            }
            const keys = visitorKeys[curr.type] || Object.keys(curr);
            for (const key of keys) {
              if (key === 'parent' || key === 'loc' || key === 'range' || key === 'tokens' || key === 'comments') {
                continue;
              }
              const child = curr[key];
              if (Array.isArray(child)) {
                for (const item of child) {
                  if (item && typeof item.type === 'string') visitBlockNode(item);
                }
              } else if (child && typeof child.type === 'string') {
                visitBlockNode(child);
              }
            }
          };
          visitBlockNode(expr.body);
          return;
        }
        stateFlags.hasOpaque = true;
      };

      const hasMeaningfulChildren = (children) => {
        for (const child of children) {
          if (child.type === 'JSXText') {
            if (child.value.trim().length > 0) return true;
            continue;
          }
          if (child.type === 'JSXElement' || child.type === 'JSXFragment') {
            return true;
          }
          if (child.type === 'JSXExpressionContainer') {
            const expr = unwrapTypeExpr(child.expression);
            if (!expr || expr.type === 'JSXEmptyExpression') continue;
            if (expr.type === 'Literal' && (expr.value === null || expr.value === false || expr.value === '')) {
              continue;
            }
            if (expr.type === 'Identifier' && expr.name === 'undefined') {
              continue;
            }
            return true;
          }
        }
        return false;
      };

      const hasPairedResponsiveLabels = (state) => {
        if (
          !state.hasAccessibleContent &&
          state.shownFromBreakpoints.size > 0 &&
          state.hiddenFromBreakpoints.size > 0
        ) {
          for (const bp of state.shownFromBreakpoints) {
            if (state.hiddenFromBreakpoints.has(bp)) {
              return true;
            }
          }
        }
        return state.hasAccessibleContent;
      };

      return {
        JSXElement(node) {
          const tagFull = getJsxTagParts(node.openingElement?.name).full;
          const isSelfLabeledClose = SELF_LABELED_CLOSE_COMPONENTS.has(tagFull);
          if (!ICON_BUTTON_COMPONENT_NAMES.has(tagFull) && !isSelfLabeledClose) return;

          const attrs = node.openingElement?.attributes || [];
          if (hasLabelAttr(attrs, node)) return;

          if (isSelfLabeledClose) {
            const hasRender = attrs.some((a) => a.type === 'JSXAttribute' && a.name?.name === 'render');
            const hasNonEmptyChildren = (node.children || []).some(
              (c) => c.type !== 'JSXText' || c.value.trim().length > 0
            );
            if (hasRender || !hasNonEmptyChildren) return;
          }

          const outerHasChildren = hasMeaningfulChildren(node.children || []);
          const renderAttr = attrs.find((a) => a.type === 'JSXAttribute' && a.name?.name === 'render');
          if (renderAttr?.value?.type === 'JSXExpressionContainer') {
            const returnedElements = [];
            const stateFlags = { hasOpaque: false };
            collectReturnedRootJsxElements(renderAttr.value.expression, returnedElements, stateFlags);
            if (stateFlags.hasOpaque && returnedElements.length === 0) {
              return;
            }
            if (returnedElements.length > 0 && !stateFlags.hasOpaque) {
              const allBranchesLabeled = returnedElements.every(({ element, excludedSpreadNames }) => {
                if (hasLabelAttr(element.openingElement?.attributes || [], element, excludedSpreadNames)) {
                  return true;
                }
                if (outerHasChildren) {
                  return false;
                }
                const innerState = {
                  hasIconChild: false,
                  hasAccessibleContent: false,
                  shownFromBreakpoints: new Set(),
                  hiddenFromBreakpoints: new Set(),
                };
                analyzeChildren(element.children || [], innerState);
                return hasPairedResponsiveLabels(innerState);
              });
              if (allBranchesLabeled) {
                return;
              }
            }
          }

          const state = {
            hasIconChild: false,
            hasAccessibleContent: false,
            shownFromBreakpoints: new Set(),
            hiddenFromBreakpoints: new Set(),
          };
          analyzeChildren(node.children || [], state);

          if (hasPairedResponsiveLabels(state)) {
            state.hasAccessibleContent = true;
          }

          if (state.hasIconChild && !state.hasAccessibleContent) {
            context.report({
              node: node.openingElement,
              message: `Icon-only <${tagFull}> requires an accessible label. Add aria-label="...", a <span className="sr-only">...</span> child, or use sr-only @sm:not-sr-only for responsive labels.`,
            });
          }
        },
      };
    },
  },
};
