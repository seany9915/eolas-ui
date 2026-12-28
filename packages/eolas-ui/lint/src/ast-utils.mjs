import path from 'node:path';
import {
  BANNED_LAYER_PACKAGES,
  CLASS_HELPER_NAMES,
  EQUALITY_OPERATORS,
  INVERTED_BG_TOKENS,
  INVERTED_GUARD_NAME_RE,
  MAX_CLASS_BRANCHES,
  NON_TEXT_INPUT_TYPES,
  NUMERIC_HUE_TO_CANONICAL,
  NUMERIC_TINT_RE,
  SEMANTIC_BG_BORDER_RE,
  SEMANTIC_TEXT_RE,
  TEXT_ENTRY_COMPONENT_RE,
  WRAPPED_HEADLESS_LIBS,
} from './constants.mjs';

export function isWrappedHeadlessSpecifier(source) {
  if (typeof source !== 'string') return false;
  return WRAPPED_HEADLESS_LIBS.some((pkg) => source === pkg || source.startsWith(`${pkg}/`));
}

export function isUiComponentSpecifier(specifier, filename) {
  if (typeof specifier !== 'string' || !specifier) return false;
  const normSpec = specifier.replace(/\\/g, '/');
  let target = normSpec;
  if (normSpec.startsWith('./') || normSpec.startsWith('../')) {
    const normFile = String(filename || '').replace(/\\/g, '/');
    target = path.posix.normalize(path.posix.join(path.posix.dirname(normFile), normSpec));
  } else if (!normSpec.startsWith('@/') && !normSpec.startsWith('~/') && !normSpec.startsWith('#/')) {
    return false;
  }
  return /(?:^|\/)(?:src\/)?(?:components\/ui|ui)(?:\/|$)/i.test(target);
}

export function isRawBaseReExportName(name) {
  return typeof name === 'string' && (/^Base[A-Z]/.test(name) || /Primitive$/.test(name));
}

export function getCwd(context) {
  return context.cwd ?? context.getCwd?.() ?? process.cwd();
}

export function getFileLayer(filename, cwd) {
  const raw = String(filename || '');
  if (!raw) return null;

  let candidate = raw;
  if (cwd && path.isAbsolute(raw)) {
    const rel = path.relative(String(cwd), raw);
    if (rel && !path.isAbsolute(rel) && !rel.startsWith('..')) {
      candidate = rel;
    } else {
      const normalizedRaw = raw.replace(/\\/g, '/');
      const srcIdx = normalizedRaw.toLowerCase().lastIndexOf('/src/');
      if (srcIdx !== -1) {
        candidate = normalizedRaw.slice(srcIdx + 1);
      }
    }
  }

  let relNorm = candidate.replace(/\\/g, '/').replace(/^(?:\.\/|\/)+/, '');
  relNorm = relNorm.replace(/^(?:packages|apps)\/[^/]+\//i, '');
  relNorm = relNorm.replace(/^src\//i, '');

  const parts = relNorm.split('/').filter(Boolean);
  const lower = parts.map((p) => p.toLowerCase());

  if ((lower[0] === 'components' && lower[1] === 'ui' && lower.length >= 3) || (lower[0] === 'ui' && lower.length >= 2)) {
    return 'ui';
  }
  if (lower[0] === 'components' && lower[1] === 'blocks' && lower.length >= 3) {
    return 'blocks';
  }
  if (lower[0] === 'components' && lower.length === 2 && /\.[cm]?[jt]sx?$/i.test(parts[1])) {
    return 'components-root';
  }
  return null;
}

export function isRestParamBoundIdentifier(node, name) {
  let curr = node?.parent;
  while (curr) {
    if (
      curr.type === 'FunctionDeclaration' ||
      curr.type === 'FunctionExpression' ||
      curr.type === 'ArrowFunctionExpression'
    ) {
      for (const param of curr.params || []) {
        if (param?.type === 'RestElement' && param.argument?.type === 'Identifier' && param.argument.name === name) {
          return true;
        }
        if (param?.type === 'ObjectPattern') {
          for (const prop of param.properties || []) {
            if (prop?.type === 'RestElement' && prop.argument?.type === 'Identifier' && prop.argument.name === name) {
              return true;
            }
          }
        }
      }
    }
    curr = curr.parent;
  }
  return false;
}

export function getImportTargetLayer(specifier, filename, extraBannedDirs = []) {
  if (typeof specifier !== 'string' || !specifier) return null;
  const normSpec = specifier.replace(/\\/g, '/');

  if (BANNED_LAYER_PACKAGES.some((re) => re.test(normSpec))) {
    return 'package';
  }

  let target = normSpec;

  if (normSpec.startsWith('./') || normSpec.startsWith('../')) {
    const normFile = String(filename || '').replace(/\\/g, '/');
    target = path.posix.normalize(path.posix.join(path.posix.dirname(normFile), normSpec));
  } else if (
    !normSpec.startsWith('@/') &&
    !normSpec.startsWith('~/') &&
    !normSpec.startsWith('#/') &&
    !normSpec.startsWith('@features/') &&
    !normSpec.startsWith('@views/') &&
    !normSpec.startsWith('@pages/') &&
    !normSpec.startsWith('src/')
  ) {
    return null;
  }

  if (/(?:^|\/|@)(?:src\/)?components\/blocks(?:\/|$)/i.test(target)) return 'blocks';
  if (/(?:^|\/|@)(?:src\/)?features(?:\/|$)/i.test(target)) return 'features';
  if (/(?:^|\/|@)(?:src\/)?views(?:\/|$)/i.test(target)) return 'views';
  if (/(?:^|\/|@)(?:src\/)?pages(?:\/|$)/i.test(target)) return 'pages';
  if (/(?:^|\/|@)(?:src\/)?routes(?:\/|$)/i.test(target)) return 'routes';

  const domainMatch = target.match(
    /(?:^|\/)(?:src\/)?(services|api|auth|contexts|storage|adapters|config|db|stores|queries)(?:\/|$)/i
  );
  if (domainMatch) {
    return domainMatch[1].toLowerCase();
  }

  if (Array.isArray(extraBannedDirs) && extraBannedDirs.length > 0) {
    for (const rawDir of extraBannedDirs) {
      const dir = String(rawDir || '').trim().replace(/^\/+|\/+$/g, '');
      if (!dir) continue;
      const escaped = dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(?:^|/)(?:src/)?${escaped}(?:/|$)`, 'i').test(target)) {
        return dir.toLowerCase();
      }
    }
  }
  return null;
}

export function splitVariantSegments(variantStr) {
  if (!variantStr) return [];
  const segments = [];
  let bracketDepth = 0;
  let start = 0;
  for (let i = 0; i < variantStr.length; i++) {
    const ch = variantStr[i];
    if (ch === '[') bracketDepth += 1;
    else if (ch === ']' && bracketDepth > 0) bracketDepth -= 1;
    else if (ch === ':' && bracketDepth === 0) {
      segments.push(variantStr.slice(start, i));
      start = i + 1;
    }
  }
  segments.push(variantStr.slice(start));
  return segments;
}

export function hasVariantSegment(variantStr, targetSegment) {
  return splitVariantSegments(variantStr).includes(targetSegment);
}

export function hasReachInSelector(variantStr) {
  for (const seg of splitVariantSegments(variantStr)) {
    if (seg === '*' || seg === '**') {
      return true;
    }
    if (/^(?:has|in)-\[/.test(seg) && seg.endsWith(']')) {
      const inner = seg.slice(seg.indexOf('[') + 1, -1);
      if (/data-slot\s*=/.test(inner) || /[_>+~*]/.test(inner)) {
        return true;
      }
      continue;
    }
    if (!seg.startsWith('[') || !seg.endsWith(']')) continue;
    const inner = seg.slice(1, -1);
    if (!inner.includes('&')) continue;

    let nestedBrackets = 0;
    let quote = null;
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (quote) {
        if (ch === '\\' && i + 1 < inner.length) {
          i += 1;
        } else if (ch === quote) {
          quote = null;
        }
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (ch === '[') {
        nestedBrackets += 1;
        continue;
      }
      if (ch === ']' && nestedBrackets > 0) {
        nestedBrackets -= 1;
        continue;
      }
      if (nestedBrackets === 0 && (ch === '_' || ch === '>' || ch === '+' || ch === '~')) {
        return true;
      }
    }
  }
  return false;
}

export function isTransitionAllToken(base) {
  if (base === 'transition-all') return true;
  if (base.startsWith('transition-[') && base.endsWith(']')) {
    const payload = base.slice('transition-['.length, -1);
    return /(?:^|[,_\s])all(?:$|[,_\s])/i.test(payload);
  }
  return false;
}

export function isComponentJsxName(nameNode) {
  if (!nameNode) return false;
  if (nameNode.type === 'JSXMemberExpression') return true;
  if (nameNode.type === 'JSXIdentifier') {
    return /^[A-Z]/.test(nameNode.name);
  }
  return false;
}

export function collectReturnedRootJsxOpeningElements(exprNode, visitorKeys, outSet) {
  const expr = unwrapTypeExpr(exprNode);
  if (!expr) return;
  if (expr.type === 'JSXElement') {
    if (expr.openingElement) {
      outSet.add(expr.openingElement);
    }
    return;
  }
  if (expr.type === 'JSXFragment') {
    return;
  }
  if (expr.type === 'ConditionalExpression') {
    collectReturnedRootJsxOpeningElements(expr.consequent, visitorKeys, outSet);
    collectReturnedRootJsxOpeningElements(expr.alternate, visitorKeys, outSet);
    return;
  }
  if (expr.type === 'LogicalExpression') {
    collectReturnedRootJsxOpeningElements(expr.left, visitorKeys, outSet);
    collectReturnedRootJsxOpeningElements(expr.right, visitorKeys, outSet);
    return;
  }
  if (expr.type === 'ArrowFunctionExpression' || expr.type === 'FunctionExpression') {
    if (!expr.body) return;
    if (expr.body.type !== 'BlockStatement') {
      collectReturnedRootJsxOpeningElements(expr.body, visitorKeys, outSet);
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
          collectReturnedRootJsxOpeningElements(curr.argument, visitorKeys, outSet);
        }
        return;
      }
      const keys = visitorKeys[curr.type] || Object.keys(curr);
      for (const key of keys) {
        if (key === 'parent' || key === 'loc' || key === 'range' || key === 'tokens' || key === 'comments') continue;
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
  }
}

export function getFilename(context) {
  return context.physicalFilename ?? context.filename ?? context.getFilename?.() ?? '';
}

export function unwrapTypeExpr(node) {
  let curr = node;
  while (
    curr &&
    (curr.type === 'ParenthesizedExpression' ||
      curr.type === 'ChainExpression' ||
      curr.type === 'TSAsExpression' ||
      curr.type === 'TSSatisfiesExpression' ||
      curr.type === 'TSNonNullExpression' ||
      curr.type === 'TSTypeAssertion')
  ) {
    curr = curr.expression;
  }
  return curr;
}

export function evalStaticNumericLiteral(node) {
  const expr = unwrapTypeExpr(node);
  if (!expr) return null;
  if (expr.type === 'Literal') {
    if (typeof expr.value === 'number' && !Number.isNaN(expr.value)) return expr.value;
    if (typeof expr.value === 'string' && expr.value.trim() !== '') {
      const parsed = Number(expr.value);
      return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
  }
  if (expr.type === 'UnaryExpression' && (expr.operator === '+' || expr.operator === '-')) {
    const inner = evalStaticNumericLiteral(expr.argument);
    if (inner === null) return null;
    return expr.operator === '-' ? -inner : inner;
  }
  return null;
}

export function containsPositiveNumericLiteral(node) {
  const expr = unwrapTypeExpr(node);
  if (!expr) return false;
  const staticVal = evalStaticNumericLiteral(expr);
  if (staticVal !== null) return staticVal > 0;
  if (expr.type === 'ConditionalExpression') {
    return containsPositiveNumericLiteral(expr.consequent) || containsPositiveNumericLiteral(expr.alternate);
  }
  if (expr.type === 'LogicalExpression') {
    return containsPositiveNumericLiteral(expr.left) || containsPositiveNumericLiteral(expr.right);
  }
  return false;
}

export function getStaticStringFromExpr(exprNode) {
  const expr = unwrapTypeExpr(exprNode);
  if (!expr) return null;
  if (expr.type === 'Literal' && typeof expr.value === 'string') {
    return expr.value;
  }
  if (expr.type === 'TemplateLiteral' && expr.expressions.length === 0) {
    return expr.quasis[0]?.value?.cooked ?? null;
  }
  return null;
}

export function getStaticStringFromAttr(attr) {
  if (!attr || !attr.value) return null;
  if (attr.value.type === 'Literal' && typeof attr.value.value === 'string') {
    return attr.value.value;
  }
  if (attr.value.type === 'JSXExpressionContainer') {
    return getStaticStringFromExpr(attr.value.expression);
  }
  return null;
}

export function collectStaticStringsFromExpr(exprNode, out = []) {
  const expr = unwrapTypeExpr(exprNode);
  if (!expr) return out;
  const direct = getStaticStringFromExpr(expr);
  if (direct !== null) {
    out.push(direct);
    return out;
  }
  if (expr.type === 'ConditionalExpression') {
    collectStaticStringsFromExpr(expr.consequent, out);
    collectStaticStringsFromExpr(expr.alternate, out);
  } else if (expr.type === 'LogicalExpression') {
    collectStaticStringsFromExpr(expr.left, out);
    collectStaticStringsFromExpr(expr.right, out);
  }
  return out;
}

export function getJsxTagParts(nameNode) {
  if (!nameNode) return { full: '', leaf: '' };
  if (nameNode.type === 'JSXIdentifier') {
    return { full: nameNode.name, leaf: nameNode.name };
  }
  if (nameNode.type === 'JSXMemberExpression') {
    const obj = getJsxTagParts(nameNode.object);
    const prop = nameNode.property?.name || '';
    return {
      full: obj.full ? `${obj.full}.${prop}` : prop,
      leaf: prop,
    };
  }
  return { full: '', leaf: '' };
}

export function getPropertyKeyName(keyNode, computed = false) {
  if (!keyNode) return null;
  if (!computed && keyNode.type === 'Identifier') return keyNode.name;
  if (keyNode.type === 'Literal' && typeof keyNode.value === 'string') return keyNode.value;
  return null;
}

export function getCalleeName(calleeNode) {
  const callee = unwrapTypeExpr(calleeNode);
  if (!callee) return null;
  if (callee.type === 'Identifier') return callee.name;
  if (callee.type === 'MemberExpression' && !callee.computed && callee.property?.type === 'Identifier') {
    return callee.property.name;
  }
  return null;
}

export function walkAst(node, visitorKeys, visitor) {
  if (!node || typeof node !== 'object') return false;
  if (visitor(node) === true) return true;
  const keys = visitorKeys[node.type] || Object.keys(node);
  for (const key of keys) {
    if (key === 'parent' || key === 'loc' || key === 'range' || key === 'tokens' || key === 'comments') continue;
    const child = node[key];
    if (Array.isArray(child)) {
      for (const item of child) {
        if (item && typeof item.type === 'string' && walkAst(item, visitorKeys, visitor)) {
          return true;
        }
      }
    } else if (child && typeof child.type === 'string' && walkAst(child, visitorKeys, visitor)) {
      return true;
    }
  }
  return false;
}

export function isTextEntryElement(openingNode) {
  if (!openingNode) return false;
  const { leaf } = getJsxTagParts(openingNode.name);
  const attrs = openingNode.attributes || [];
  const hasContentEditable = attrs.some((a) => {
    if (a.type !== 'JSXAttribute' || a.name?.name !== 'contentEditable') return false;
    if (!a.value) return true;
    const str = getStaticStringFromAttr(a);
    if (str === 'false') return false;
    if (a.value.type === 'JSXExpressionContainer' && a.value.expression?.type === 'Literal' && a.value.expression.value === false) {
      return false;
    }
    return true;
  });
  if (hasContentEditable) return true;

  if (leaf === 'textarea' || leaf === 'form') return true;
  if (leaf === 'input') {
    const typeAttr = attrs.find((a) => a.type === 'JSXAttribute' && a.name?.name === 'type');
    const typeVal = getStaticStringFromAttr(typeAttr)?.toLowerCase();
    return !typeVal || !NON_TEXT_INPUT_TYPES.has(typeVal);
  }
  return TEXT_ENTRY_COMPONENT_RE.test(leaf);
}

export function collectCalleeNames(node, visitorKeys, out = new Set()) {
  walkAst(node, visitorKeys, (curr) => {
    if (curr.type === 'CallExpression' && curr.callee?.type === 'Identifier') {
      out.add(curr.callee.name);
    }
    return false;
  });
  return out;
}

export function getFunctionExpressionFromInit(init) {
  let curr = unwrapTypeExpr(init);
  let depth = 0;
  while (curr && depth < 8) {
    if (curr.type === 'ArrowFunctionExpression' || curr.type === 'FunctionExpression') {
      return curr;
    }
    if (curr.type === 'CallExpression' && curr.arguments?.length > 0) {
      curr = unwrapTypeExpr(curr.arguments[0]);
      depth += 1;
      continue;
    }
    break;
  }
  return null;
}

export function getMemberPropertyName(memberNode) {
  if (!memberNode || memberNode.type !== 'MemberExpression') return null;
  if (!memberNode.computed && memberNode.property?.type === 'Identifier') {
    return memberNode.property.name;
  }
  if (memberNode.computed) {
    return getStaticStringFromExpr(memberNode.property);
  }
  return null;
}

function isNativeEventAccess(node) {
  const expr = unwrapTypeExpr(node);
  if (!expr) return false;
  if (expr.type === 'Identifier' && expr.name === 'nativeEvent') return true;
  return getMemberPropertyName(expr) === 'nativeEvent';
}

function collectDestructuredPropNames(fnNode, propName, visitorKeys) {
  const names = new Set();
  walkAst(fnNode, visitorKeys, (curr) => {
    if (curr.type === 'ObjectPattern') {
      for (const prop of curr.properties || []) {
        if (prop.type !== 'Property') continue;
        const keyName = getPropertyKeyName(prop.key, prop.computed);
        if (keyName === propName && prop.value?.type === 'Identifier') {
          names.add(prop.value.name);
        }
      }
    }
    return false;
  });
  return names;
}

function isKeyAccessExpr(node, destructuredKeyNames) {
  const expr = unwrapTypeExpr(node);
  if (!expr) return false;
  if (getMemberPropertyName(expr) === 'key') return true;
  return expr.type === 'Identifier' && destructuredKeyNames.has(expr.name);
}

export function astChecksEnterKey(fnNode, visitorKeys) {
  if (!fnNode) return false;
  const keyNames = collectDestructuredPropNames(fnNode, 'key', visitorKeys);
  return walkAst(fnNode, visitorKeys, (curr) => {
    if (curr.type === 'BinaryExpression' && EQUALITY_OPERATORS.has(curr.operator)) {
      const leftIsKey = isKeyAccessExpr(curr.left, keyNames);
      const rightIsKey = isKeyAccessExpr(curr.right, keyNames);
      if (leftIsKey && getStaticStringFromExpr(curr.right) === 'Enter') return true;
      if (rightIsKey && getStaticStringFromExpr(curr.left) === 'Enter') return true;
    }
    if (curr.type === 'SwitchStatement' && isKeyAccessExpr(curr.discriminant, keyNames)) {
      if ((curr.cases || []).some((c) => c.test && getStaticStringFromExpr(c.test) === 'Enter')) {
        return true;
      }
    }
    return false;
  });
}

export function astChecksReactImeComposing(fnNode, visitorKeys) {
  if (!fnNode) return false;
  const keyCodeNames = collectDestructuredPropNames(fnNode, 'keyCode', visitorKeys);

  return walkAst(fnNode, visitorKeys, (curr) => {
    if (curr.type === 'MemberExpression' && getMemberPropertyName(curr) === 'isComposing') {
      if (isNativeEventAccess(curr.object)) return true;
    }
    if (curr.type === 'ObjectPattern') {
      for (const prop of curr.properties || []) {
        if (prop.type !== 'Property') continue;
        if (getPropertyKeyName(prop.key, prop.computed) !== 'nativeEvent') continue;
        const nestedPattern = prop.value?.type === 'AssignmentPattern' ? prop.value.left : prop.value;
        if (nestedPattern?.type === 'ObjectPattern') {
          const hasIsComposing = (nestedPattern.properties || []).some(
            (sub) => sub.type === 'Property' && getPropertyKeyName(sub.key, sub.computed) === 'isComposing'
          );
          if (hasIsComposing) return true;
        }
      }
    }
    if (
      curr.type === 'VariableDeclarator' &&
      curr.id?.type === 'ObjectPattern' &&
      isNativeEventAccess(curr.init)
    ) {
      const hasIsComposing = (curr.id.properties || []).some(
        (prop) => prop.type === 'Property' && getPropertyKeyName(prop.key, prop.computed) === 'isComposing'
      );
      if (hasIsComposing) return true;
    }
    if (curr.type === 'BinaryExpression' && EQUALITY_OPERATORS.has(curr.operator)) {
      const leftExpr = unwrapTypeExpr(curr.left);
      const rightExpr = unwrapTypeExpr(curr.right);
      const leftIsKeyCode =
        getMemberPropertyName(leftExpr) === 'keyCode' ||
        (leftExpr?.type === 'Identifier' && keyCodeNames.has(leftExpr.name));
      const rightIsKeyCode =
        getMemberPropertyName(rightExpr) === 'keyCode' ||
        (rightExpr?.type === 'Identifier' && keyCodeNames.has(rightExpr.name));
      if (leftIsKeyCode && evalStaticNumericLiteral(rightExpr) === 229) return true;
      if (rightIsKeyCode && evalStaticNumericLiteral(leftExpr) === 229) return true;
    }
    return false;
  });
}

export function isRadixSpecifier(source) {
  return (
    typeof source === 'string' &&
    (source === 'radix-ui' || source.startsWith('radix-ui/') || source.startsWith('@radix-ui/'))
  );
}

function findOpacitySlash(afterVariant) {
  let bracketDepth = 0;
  for (let i = 0; i < afterVariant.length; i++) {
    const ch = afterVariant[i];
    if (ch === '[') bracketDepth += 1;
    else if (ch === ']' && bracketDepth > 0) bracketDepth -= 1;
    else if (ch === '/' && bracketDepth === 0) return i;
  }
  return -1;
}

export function splitTailwindTokens(str) {
  const tokens = [];
  for (const rawToken of str.split(/\s+/)) {
    if (!rawToken) continue;
    let bracketDepth = 0;
    let lastColon = -1;
    for (let i = 0; i < rawToken.length; i++) {
      if (rawToken[i] === '[') bracketDepth += 1;
      else if (rawToken[i] === ']' && bracketDepth > 0) bracketDepth -= 1;
      else if (rawToken[i] === ':' && bracketDepth === 0) lastColon = i;
    }
    const variant = lastColon === -1 ? '' : rawToken.slice(0, lastColon);
    const rawAfterVariant = lastColon === -1 ? rawToken : rawToken.slice(lastColon + 1);
    const hasImportant = /^!|!$/.test(rawAfterVariant);
    const afterVariant = rawAfterVariant.replace(/^!|!$/g, '');
    const slashIdx = findOpacitySlash(afterVariant);
    const base = slashIdx === -1 ? afterVariant : afterVariant.slice(0, slashIdx);
    tokens.push({
      raw: rawToken,
      variant,
      afterVariant,
      base,
      hasImportant,
      hasOpacity: slashIdx !== -1,
    });
  }
  return tokens;
}

function isTrackableClassInit(exprNode) {
  const expr = unwrapTypeExpr(exprNode);
  if (!expr) return false;
  if (expr.type === 'Literal' && typeof expr.value === 'string') return true;
  if (expr.type === 'TemplateLiteral') return true;
  if (expr.type === 'Identifier') return true;
  if (expr.type === 'CallExpression') {
    return CLASS_HELPER_NAMES.has(getCalleeName(expr.callee));
  }
  if (expr.type === 'ConditionalExpression') {
    return isTrackableClassInit(expr.consequent) || isTrackableClassInit(expr.alternate);
  }
  if (expr.type === 'LogicalExpression') {
    return isTrackableClassInit(expr.left) || isTrackableClassInit(expr.right);
  }
  if (expr.type === 'BinaryExpression' && expr.operator === '+') {
    return isTrackableClassInit(expr.left) || isTrackableClassInit(expr.right);
  }
  if (expr.type === 'ArrayExpression') {
    return (expr.elements || []).some((el) => el && isTrackableClassInit(el.type === 'SpreadElement' ? el.argument : el));
  }
  return false;
}

function isTrackableClassMap(exprNode, depth = 0) {
  if (depth > 2) return false;
  const expr = unwrapTypeExpr(exprNode);
  if (!expr || expr.type !== 'ObjectExpression') return false;
  const props = (expr.properties || []).filter((p) => p.type === 'Property');
  if (props.length === 0) return false;
  return props.some((prop) => {
    const val = unwrapTypeExpr(prop.value);
    if (!val) return false;
    if (val.type === 'Literal' && typeof val.value !== 'string') return false;
    return isTrackableClassInit(val) || isTrackableClassMap(val, depth + 1);
  });
}

function resolveObjectExpressionsFromNode(node, resolveVar, seenVars = new Set(), depth = 0) {
  if (depth > 2) return [];
  const expr = unwrapTypeExpr(node);
  if (!expr) return [];
  if (expr.type === 'ObjectExpression') return [expr];
  if (expr.type === 'Identifier' && resolveVar && !seenVars.has(expr.name)) {
    const binding = resolveVar(expr.name);
    if (binding?.isClassMap) {
      seenVars.add(expr.name);
      const result = resolveObjectExpressionsFromNode(binding.init, resolveVar, seenVars, depth + 1);
      seenVars.delete(expr.name);
      return result;
    }
    return [];
  }
  if (expr.type === 'MemberExpression') {
    const entries = resolveMemberLookupValues(expr, resolveVar, seenVars, depth + 1);
    const out = [];
    for (const entry of entries) {
      out.push(...resolveObjectExpressionsFromNode(entry.value, resolveVar, seenVars, depth + 1));
    }
    return out;
  }
  return [];
}

function resolveMemberLookupValues(memberExpr, resolveVar, seenVars = new Set(), depth = 0) {
  if (depth > 2) return [];
  const objects = resolveObjectExpressionsFromNode(memberExpr.object, resolveVar, seenVars, depth);
  if (objects.length === 0) return [];

  let staticKey = null;
  if (!memberExpr.computed && memberExpr.property?.type === 'Identifier') {
    staticKey = memberExpr.property.name;
  } else if (memberExpr.computed) {
    staticKey = getStaticStringFromExpr(memberExpr.property);
  }

  const out = [];
  for (const obj of objects) {
    for (const prop of obj.properties || []) {
      if (prop.type !== 'Property') continue;
      const key = getPropertyKeyName(prop.key, prop.computed);
      if (staticKey !== null) {
        if (key === staticKey) {
          out.push({ key, value: prop.value });
        }
      } else {
        out.push({ key, value: prop.value });
      }
    }
  }
  return out;
}

function markNestedHelperCalls(node, visitorKeys, targetSet) {
  if (!node || typeof node !== 'object') return;
  if (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionExpression' ||
    node.type === 'FunctionDeclaration' ||
    node.type === 'JSXElement' ||
    node.type === 'JSXFragment'
  ) {
    return;
  }
  if (node.type === 'CallExpression' && CLASS_HELPER_NAMES.has(getCalleeName(node.callee))) {
    targetSet.add(node);
  }
  const keys = visitorKeys[node.type] || Object.keys(node);
  for (const key of keys) {
    if (key === 'parent' || key === 'loc' || key === 'range' || key === 'tokens' || key === 'comments') continue;
    const child = node[key];
    if (Array.isArray(child)) {
      for (const item of child) {
        if (item && typeof item.type === 'string') {
          markNestedHelperCalls(item, visitorKeys, targetSet);
        }
      }
    } else if (child && typeof child.type === 'string') {
      markNestedHelperCalls(child, visitorKeys, targetSet);
    }
  }
}

export function extractClassGroupsFromExpr(exprNode, visitedCalls, groups = [], resolveVar = null, seenVars = new Set(), overrideNode = null) {
  const expr = unwrapTypeExpr(exprNode);
  if (!expr) return groups;

  if (expr.type === 'Identifier' && resolveVar) {
    if (seenVars.has(expr.name)) return groups;
    const binding = resolveVar(expr.name);
    if (binding && !binding.isClassMap) {
      seenVars.add(expr.name);
      extractClassGroupsFromExpr(binding.init, visitedCalls, groups, resolveVar, seenVars, overrideNode || exprNode);
      seenVars.delete(expr.name);
    }
    return groups;
  }

  if (expr.type === 'MemberExpression') {
    const entries = resolveMemberLookupValues(expr, resolveVar, seenVars);
    for (const entry of entries) {
      extractClassGroupsFromExpr(entry.value, visitedCalls, groups, resolveVar, seenVars, overrideNode || entry.value);
    }
    return groups;
  }

  const direct = getStaticStringFromExpr(expr);
  if (direct !== null) {
    groups.push({ text: direct, node: overrideNode || exprNode });
    return groups;
  }

  if (expr.type === 'TemplateLiteral') {
    const quasisText = expr.quasis.map((q) => q.value?.cooked ?? '').join(' ');
    if (quasisText.trim()) {
      groups.push({ text: quasisText, node: overrideNode || expr });
    }
    for (const sub of expr.expressions || []) {
      extractClassGroupsFromExpr(sub, visitedCalls, groups, resolveVar, seenVars, overrideNode);
    }
    return groups;
  }

  if (expr.type === 'BinaryExpression' && expr.operator === '+') {
    const leftStatic = getStaticStringFromExpr(expr.left);
    const rightStatic = getStaticStringFromExpr(expr.right);
    if (leftStatic !== null && rightStatic !== null) {
      groups.push({ text: `${leftStatic}${rightStatic}`, node: overrideNode || expr });
      return groups;
    }
    extractClassGroupsFromExpr(expr.left, visitedCalls, groups, resolveVar, seenVars, overrideNode);
    extractClassGroupsFromExpr(expr.right, visitedCalls, groups, resolveVar, seenVars, overrideNode);
    return groups;
  }

  if (expr.type === 'ConditionalExpression') {
    extractClassGroupsFromExpr(expr.consequent, visitedCalls, groups, resolveVar, seenVars, overrideNode);
    extractClassGroupsFromExpr(expr.alternate, visitedCalls, groups, resolveVar, seenVars, overrideNode);
    return groups;
  }

  if (expr.type === 'LogicalExpression') {
    if (expr.operator === '||' || expr.operator === '??') {
      extractClassGroupsFromExpr(expr.left, visitedCalls, groups, resolveVar, seenVars, overrideNode);
    }
    extractClassGroupsFromExpr(expr.right, visitedCalls, groups, resolveVar, seenVars, overrideNode);
    return groups;
  }

  if (expr.type === 'ArrayExpression') {
    const unconditionalParts = [];
    for (const elem of expr.elements || []) {
      if (!elem) continue;
      if (elem.type === 'SpreadElement') {
        extractClassGroupsFromExpr(elem.argument, visitedCalls, groups, resolveVar, seenVars, overrideNode);
        continue;
      }
      const staticVal = getStaticStringFromExpr(elem);
      if (staticVal !== null) {
        unconditionalParts.push(staticVal);
      } else {
        extractClassGroupsFromExpr(elem, visitedCalls, groups, resolveVar, seenVars, overrideNode);
      }
    }
    if (unconditionalParts.length > 0) {
      groups.push({ text: unconditionalParts.join(' '), node: overrideNode || expr });
    }
    return groups;
  }

  if (expr.type === 'ObjectExpression') {
    for (const prop of expr.properties || []) {
      if (prop.type !== 'Property') continue;
      const keyName = getPropertyKeyName(prop.key, prop.computed);
      if (keyName) {
        groups.push({ text: keyName, node: overrideNode || prop.key });
      }
    }
    return groups;
  }

  if (expr.type === 'CallExpression') {
    const calleeName = getCalleeName(expr.callee);
    if (!CLASS_HELPER_NAMES.has(calleeName)) return groups;
    visitedCalls?.add(expr);

    if (calleeName === 'cva') {
      const [baseArg, configArg] = expr.arguments || [];
      if (baseArg) {
        extractClassGroupsFromExpr(baseArg, visitedCalls, groups, resolveVar, seenVars, overrideNode);
      }
      const config = unwrapTypeExpr(configArg);
      if (config?.type === 'ObjectExpression') {
        for (const prop of config.properties || []) {
          if (prop.type !== 'Property') continue;
          const propName = getPropertyKeyName(prop.key, prop.computed);
          if (propName === 'variants') {
            const variantsObj = unwrapTypeExpr(prop.value);
            if (variantsObj?.type === 'ObjectExpression') {
              for (const groupProp of variantsObj.properties || []) {
                if (groupProp.type !== 'Property') continue;
                const optionsObj = unwrapTypeExpr(groupProp.value);
                if (optionsObj?.type === 'ObjectExpression') {
                  for (const optProp of optionsObj.properties || []) {
                    if (optProp.type === 'Property') {
                      extractClassGroupsFromExpr(optProp.value, visitedCalls, groups, resolveVar, seenVars, overrideNode);
                    }
                  }
                }
              }
            }
          } else if (propName === 'compoundVariants') {
            const compoundArr = unwrapTypeExpr(prop.value);
            if (compoundArr?.type === 'ArrayExpression') {
              for (const item of compoundArr.elements || []) {
                const itemObj = unwrapTypeExpr(item);
                if (itemObj?.type !== 'ObjectExpression') continue;
                for (const itemProp of itemObj.properties || []) {
                  if (itemProp.type !== 'Property') continue;
                  const itemKey = getPropertyKeyName(itemProp.key, itemProp.computed);
                  if (itemKey === 'class' || itemKey === 'className') {
                    extractClassGroupsFromExpr(itemProp.value, visitedCalls, groups, resolveVar, seenVars, overrideNode);
                  }
                }
              }
            }
          }
        }
      }
      return groups;
    }

    const unconditionalParts = [];
    for (const arg of expr.arguments || []) {
      if (arg.type === 'SpreadElement') {
        extractClassGroupsFromExpr(arg.argument, visitedCalls, groups, resolveVar, seenVars, overrideNode);
        continue;
      }
      const staticVal = getStaticStringFromExpr(arg);
      if (staticVal !== null) {
        unconditionalParts.push(staticVal);
      } else {
        const inner = unwrapTypeExpr(arg);
        if (inner?.type === 'TemplateLiteral' && inner.expressions.length > 0) {
          const quasisText = inner.quasis.map((q) => q.value?.cooked ?? '').join(' ');
          if (quasisText.trim()) unconditionalParts.push(quasisText);
          for (const sub of inner.expressions) {
            extractClassGroupsFromExpr(sub, visitedCalls, groups, resolveVar, seenVars, overrideNode);
          }
        } else {
          extractClassGroupsFromExpr(arg, visitedCalls, groups, resolveVar, seenVars, overrideNode);
        }
      }
    }
    if (unconditionalParts.length > 0) {
      groups.push({ text: unconditionalParts.join(' '), node: overrideNode || expr });
    }
  }

  return groups;
}

export function extractClassGroupsFromAttr(attr, visitedCalls, resolveVar = null) {
  if (!attr || !attr.value) return [];
  if (attr.value.type === 'Literal' && typeof attr.value.value === 'string') {
    return [{ text: attr.value.value, node: attr.value }];
  }
  if (attr.value.type === 'JSXExpressionContainer') {
    return extractClassGroupsFromExpr(attr.value.expression, visitedCalls, [], resolveVar);
  }
  return [];
}

function getSimpleExprPath(node) {
  const expr = unwrapTypeExpr(node);
  if (!expr) return null;
  if (expr.type === 'Identifier') return expr.name;
  if (expr.type === 'MemberExpression' && !expr.computed && expr.property?.type === 'Identifier') {
    const objPath = getSimpleExprPath(expr.object);
    return objPath ? `${objPath}.${expr.property.name}` : null;
  }
  return null;
}

function getConditionSignature(node) {
  const expr = unwrapTypeExpr(node);
  if (!expr) return null;
  if (expr.type === 'UnaryExpression' && expr.operator === '!') {
    const inner = getConditionSignature(expr.argument);
    return inner ? { key: inner.key, negated: !inner.negated } : null;
  }
  const simplePath = getSimpleExprPath(expr);
  if (simplePath) {
    return { key: `path:${simplePath}`, negated: false };
  }
  return null;
}

function combineBranches(branchesA, branchesB, maxBranches = MAX_CLASS_BRANCHES) {
  if (!branchesA || branchesA.length === 0) return branchesB || [];
  if (!branchesB || branchesB.length === 0) return branchesA;
  const out = [];
  for (const a of branchesA) {
    for (const b of branchesB) {
      if (out.length >= maxBranches) return out;
      const text = a.text && b.text ? `${a.text} ${b.text}` : a.text || b.text;
      out.push({ text, node: a.node || b.node });
    }
  }
  return out;
}

function isInvertedConditionExpr(node) {
  const expr = unwrapTypeExpr(node);
  if (!expr) return false;
  if (expr.type === 'Identifier') {
    return INVERTED_GUARD_NAME_RE.test(expr.name);
  }
  if (expr.type === 'MemberExpression') {
    const prop = getMemberPropertyName(expr);
    return Boolean(prop && INVERTED_GUARD_NAME_RE.test(prop));
  }
  if (expr.type === 'BinaryExpression' && (expr.operator === '===' || expr.operator === '==')) {
    const leftStr = getStaticStringFromExpr(expr.left);
    const rightStr = getStaticStringFromExpr(expr.right);
    if (leftStr === 'inverted' || leftStr === 'spotlight' || leftStr === 'dark') return true;
    if (rightStr === 'inverted' || rightStr === 'spotlight' || rightStr === 'dark') return true;
  }
  if (expr.type === 'LogicalExpression') {
    if (expr.operator === '&&') {
      return isInvertedConditionExpr(expr.left) || isInvertedConditionExpr(expr.right);
    }
    if (expr.operator === '||') {
      return isInvertedConditionExpr(expr.left) && isInvertedConditionExpr(expr.right);
    }
  }
  return false;
}

function isNegatedInvertedConditionExpr(node) {
  const expr = unwrapTypeExpr(node);
  return Boolean(expr?.type === 'UnaryExpression' && expr.operator === '!' && isInvertedConditionExpr(expr.argument));
}

export function extractClassBranchesFromExpr(exprNode, opts = {}) {
  const {
    visitedCalls = null,
    resolveVar = null,
    seenVars = new Set(),
    rootNode = null,
    skipInvertedBranches = false,
  } = opts;
  const expr = unwrapTypeExpr(exprNode);
  const reportNode = rootNode || exprNode;
  const childOpts = { visitedCalls, resolveVar, seenVars, rootNode: reportNode, skipInvertedBranches };
  if (!expr) return [{ text: '', node: reportNode }];

  if (expr.type === 'Identifier') {
    if (resolveVar && !seenVars.has(expr.name)) {
      const binding = resolveVar(expr.name);
      if (binding && !binding.isClassMap) {
        seenVars.add(expr.name);
        const result = extractClassBranchesFromExpr(binding.init, childOpts);
        seenVars.delete(expr.name);
        return result;
      }
    }
    return [{ text: '', node: reportNode }];
  }

  if (expr.type === 'MemberExpression') {
    const entries = resolveMemberLookupValues(expr, resolveVar, seenVars);
    if (entries.length === 0) return [{ text: '', node: reportNode }];
    const out = [];
    for (const entry of entries) {
      if (skipInvertedBranches && entry.key && /^(?:inverted|spotlight|dark)$/i.test(entry.key)) {
        continue;
      }
      const branches = extractClassBranchesFromExpr(entry.value, {
        ...childOpts,
        rootNode: entry.value,
      });
      for (const branch of branches) {
        if (out.length >= MAX_CLASS_BRANCHES) return out;
        out.push(branch);
      }
    }
    return out.length > 0 ? out : [{ text: '', node: reportNode }];
  }

  const direct = getStaticStringFromExpr(expr);
  if (direct !== null) {
    return [{ text: direct, node: reportNode }];
  }

  if (expr.type === 'TemplateLiteral') {
    const quasisText = expr.quasis.map((q) => q.value?.cooked ?? '').join(' ').trim();
    let acc = [{ text: quasisText, node: reportNode }];
    for (const sub of expr.expressions || []) {
      acc = combineBranches(acc, extractClassBranchesFromExpr(sub, childOpts));
    }
    return acc;
  }

  if (expr.type === 'BinaryExpression' && expr.operator === '+') {
    const leftStatic = getStaticStringFromExpr(expr.left);
    const rightStatic = getStaticStringFromExpr(expr.right);
    if (leftStatic !== null && rightStatic !== null) {
      return [{ text: `${leftStatic}${rightStatic}`, node: reportNode }];
    }
    return combineBranches(
      extractClassBranchesFromExpr(expr.left, childOpts),
      extractClassBranchesFromExpr(expr.right, childOpts)
    );
  }

  if (expr.type === 'ConditionalExpression') {
    const cons =
      skipInvertedBranches && isInvertedConditionExpr(expr.test)
        ? [{ text: '', node: reportNode }]
        : extractClassBranchesFromExpr(expr.consequent, childOpts);
    const alt =
      skipInvertedBranches && isNegatedInvertedConditionExpr(expr.test)
        ? [{ text: '', node: reportNode }]
        : extractClassBranchesFromExpr(expr.alternate, childOpts);
    return [...cons, ...alt].slice(0, MAX_CLASS_BRANCHES);
  }

  if (expr.type === 'LogicalExpression') {
    if (expr.operator === '&&') {
      if (skipInvertedBranches && isInvertedConditionExpr(expr.left)) {
        return [{ text: '', node: reportNode }];
      }
      const right = extractClassBranchesFromExpr(expr.right, childOpts);
      return [{ text: '', node: reportNode }, ...right].slice(0, MAX_CLASS_BRANCHES);
    }
    if (expr.operator === '||' || expr.operator === '??') {
      const left = extractClassBranchesFromExpr(expr.left, childOpts);
      const right = extractClassBranchesFromExpr(expr.right, childOpts);
      return [...left, ...right].slice(0, MAX_CLASS_BRANCHES);
    }
    return [{ text: '', node: reportNode }];
  }

  if (expr.type === 'ArrayExpression') {
    let acc = [{ text: '', node: reportNode }];
    for (const elem of expr.elements || []) {
      if (!elem) continue;
      const target = elem.type === 'SpreadElement' ? elem.argument : elem;
      acc = combineBranches(acc, extractClassBranchesFromExpr(target, childOpts));
    }
    return acc;
  }

  if (expr.type === 'ObjectExpression') {
    const alwaysOn = [];
    const byCondKey = new Map();
    const dynamicIndependent = [];

    for (const prop of expr.properties || []) {
      if (prop.type !== 'Property') continue;
      const keyName = getPropertyKeyName(prop.key, prop.computed);
      if (!keyName) continue;

      const val = unwrapTypeExpr(prop.value);
      if (val?.type === 'Literal') {
        if (val.value) alwaysOn.push(keyName);
        continue;
      }
      if (val?.type === 'Identifier' && val.name === 'undefined') continue;
      if (skipInvertedBranches && isInvertedConditionExpr(val)) continue;

      const sig = getConditionSignature(val);
      if (sig) {
        let bucket = byCondKey.get(sig.key);
        if (!bucket) {
          bucket = { pos: [], neg: [] };
          byCondKey.set(sig.key, bucket);
        }
        if (sig.negated) bucket.neg.push(keyName);
        else bucket.pos.push(keyName);
      } else {
        dynamicIndependent.push(keyName);
      }
    }

    let acc = [{ text: alwaysOn.join(' '), node: reportNode }];
    const singleSideGroups = [];

    for (const bucket of byCondKey.values()) {
      if (bucket.pos.length > 0 && bucket.neg.length > 0) {
        acc = combineBranches(acc, [
          { text: bucket.pos.join(' '), node: reportNode },
          { text: bucket.neg.join(' '), node: reportNode },
        ]);
      } else {
        const keys = bucket.pos.length > 0 ? bucket.pos : bucket.neg;
        if (keys.length > 0) singleSideGroups.push(keys.join(' '));
      }
    }
    for (const key of dynamicIndependent) {
      singleSideGroups.push(key);
    }

    if (singleSideGroups.length <= 4) {
      for (const groupText of singleSideGroups) {
        acc = combineBranches(acc, [
          { text: '', node: reportNode },
          { text: groupText, node: reportNode },
        ]);
      }
    } else {
      const combinedOptions = [
        { text: '', node: reportNode },
        { text: singleSideGroups.join(' '), node: reportNode },
        ...singleSideGroups.map((groupText) => ({ text: groupText, node: reportNode })),
      ];
      acc = combineBranches(acc, combinedOptions);
    }

    return acc;
  }

  if (expr.type === 'CallExpression') {
    const calleeName = getCalleeName(expr.callee);
    if (!CLASS_HELPER_NAMES.has(calleeName)) return [{ text: '', node: reportNode }];
    visitedCalls?.add(expr);

    if (calleeName === 'cva') {
      const [baseArg, configArg] = expr.arguments || [];
      const baseBranches = baseArg
        ? extractClassBranchesFromExpr(baseArg, childOpts)
        : [{ text: '', node: reportNode }];
      const out = [...baseBranches];
      const config = unwrapTypeExpr(configArg);
      if (config?.type === 'ObjectExpression') {
        for (const prop of config.properties || []) {
          if (prop.type !== 'Property') continue;
          const propName = getPropertyKeyName(prop.key, prop.computed);
          if (propName === 'variants') {
            const variantsObj = unwrapTypeExpr(prop.value);
            if (variantsObj?.type === 'ObjectExpression') {
              for (const groupProp of variantsObj.properties || []) {
                if (groupProp.type !== 'Property') continue;
                const optionsObj = unwrapTypeExpr(groupProp.value);
                if (optionsObj?.type === 'ObjectExpression') {
                  for (const optProp of optionsObj.properties || []) {
                    if (optProp.type !== 'Property') continue;
                    const optBranches = extractClassBranchesFromExpr(optProp.value, {
                      ...childOpts,
                      rootNode: optProp.value,
                    });
                    for (const combined of combineBranches(baseBranches, optBranches)) {
                      out.push({ text: combined.text, node: optProp.value });
                    }
                  }
                }
              }
            }
          } else if (propName === 'compoundVariants') {
            const compoundArr = unwrapTypeExpr(prop.value);
            if (compoundArr?.type === 'ArrayExpression') {
              for (const item of compoundArr.elements || []) {
                const itemObj = unwrapTypeExpr(item);
                if (itemObj?.type !== 'ObjectExpression') continue;
                for (const itemProp of itemObj.properties || []) {
                  if (itemProp.type !== 'Property') continue;
                  const itemKey = getPropertyKeyName(itemProp.key, itemProp.computed);
                  if (itemKey === 'class' || itemKey === 'className') {
                    const cvBranches = extractClassBranchesFromExpr(itemProp.value, {
                      ...childOpts,
                      rootNode: itemProp.value,
                    });
                    for (const combined of combineBranches(baseBranches, cvBranches)) {
                      out.push({ text: combined.text, node: itemProp.value });
                    }
                  }
                }
              }
            }
          }
        }
      }
      return out;
    }

    let acc = [{ text: '', node: reportNode }];
    for (const arg of expr.arguments || []) {
      const target = arg.type === 'SpreadElement' ? arg.argument : arg;
      acc = combineBranches(acc, extractClassBranchesFromExpr(target, childOpts));
    }
    return acc;
  }

  return [{ text: '', node: reportNode }];
}

export function getInlineStyleProperties(attr, targetKeys) {
  if (!attr || attr.name?.name !== 'style' || attr.value?.type !== 'JSXExpressionContainer') {
    return [];
  }
  const obj = unwrapTypeExpr(attr.value.expression);
  if (obj?.type !== 'ObjectExpression') return [];
  const matches = [];
  for (const prop of obj.properties || []) {
    if (prop.type !== 'Property') continue;
    const keyName = getPropertyKeyName(prop.key, prop.computed);
    if (!keyName || !targetKeys.has(keyName)) continue;
    for (const valueStr of collectStaticStringsFromExpr(prop.value)) {
      matches.push({ key: keyName, value: valueStr, node: prop });
    }
  }
  return matches;
}

function mergeVisitors(base, extra) {
  if (!extra) return base;
  const merged = { ...base };
  for (const [key, fn] of Object.entries(extra)) {
    if (merged[key]) {
      const prev = merged[key];
      merged[key] = (node) => {
        prev(node);
        fn(node);
      };
    } else {
      merged[key] = fn;
    }
  }
  return merged;
}

function isClassAttributeName(attrName, includeClassProps = false) {
  if (attrName === 'className' || attrName === 'class') return true;
  if (!includeClassProps || typeof attrName !== 'string') return false;
  return /^[a-z][A-Za-z0-9]*(?:ClassName|Class)$/.test(attrName);
}

export function createClassRuleVisitor(
  context,
  { captureContext = null, onCheckExpr, createExtra = null, includeClassProps = false }
) {
  const sourceCode = context.sourceCode ?? context.getSourceCode();
  const visitorKeys = sourceCode.visitorKeys || {};
  const scopeStack = [];
  const visitedCalls = new WeakSet();
  const deferredHelperCalls = new WeakSet();
  const pendingChecks = [];
  const deferredEntries = [];

  const pushScope = () => {
    scopeStack.push(new Map());
  };
  const popScope = () => {
    scopeStack.pop();
  };
  const lookupVar = (name, chain, markConsumed = false) => {
    for (let i = chain.length - 1; i >= 0; i--) {
      const entry = chain[i].get(name);
      if (entry) {
        if (markConsumed) entry.consumed = true;
        return entry;
      }
    }
    return null;
  };
  const lookupCurrentVar = (name) => lookupVar(name, scopeStack, false);

  const baseVisitors = {
    Program: pushScope,
    'Program:exit'() {
      for (const check of pendingChecks) {
        const resolveVar = (name) => lookupVar(name, check.scopeChain, true);
        onCheckExpr({
          expr: check.expr,
          rootNode: check.rootNode,
          visitedCalls,
          resolveVar,
          snapshot: check.snapshot,
        });
      }
      for (let i = deferredEntries.length - 1; i >= 0; i--) {
        const entry = deferredEntries[i];
        if (entry.consumed) continue;
        entry.consumed = true;
        const resolveVar = (name) => lookupVar(name, entry.scopeChain, true);
        onCheckExpr({
          expr: entry.init,
          rootNode: entry.init,
          visitedCalls,
          resolveVar,
          snapshot: entry.snapshot,
        });
      }
      popScope();
    },
    BlockStatement: pushScope,
    'BlockStatement:exit': popScope,
    FunctionDeclaration: pushScope,
    'FunctionDeclaration:exit': popScope,
    FunctionExpression: pushScope,
    'FunctionExpression:exit': popScope,
    ArrowFunctionExpression: pushScope,
    'ArrowFunctionExpression:exit': popScope,
    VariableDeclaration(node) {
      if (node.kind !== 'const' || scopeStack.length === 0) return;
      const currentScope = scopeStack[scopeStack.length - 1];
      for (const decl of node.declarations || []) {
        if (decl.id?.type !== 'Identifier' || !decl.init) continue;
        const unwrapped = unwrapTypeExpr(decl.init);
        const trackableInit = isTrackableClassInit(unwrapped);
        const trackableMap = !trackableInit && isTrackableClassMap(unwrapped);
        if (!trackableInit && !trackableMap) continue;
        const isHelperCall =
          trackableInit &&
          unwrapped?.type === 'CallExpression' &&
          CLASS_HELPER_NAMES.has(getCalleeName(unwrapped.callee));
        const entry = {
          name: decl.id.name,
          init: decl.init,
          isHelperCall,
          isClassMap: trackableMap,
          consumed: false,
          scopeChain: [...scopeStack],
          snapshot: captureContext ? captureContext() : null,
        };
        currentScope.set(decl.id.name, entry);
        if (isHelperCall) {
          markNestedHelperCalls(decl.init, visitorKeys, deferredHelperCalls);
          deferredEntries.push(entry);
        }
      }
    },
    JSXAttribute(node) {
      const attrName = node.name?.name;
      if (!isClassAttributeName(attrName, includeClassProps) || !node.value) return;
      if (node.value.type === 'Literal' && typeof node.value.value === 'string') {
        pendingChecks.push({
          expr: node.value,
          rootNode: node.value,
          scopeChain: [...scopeStack],
          snapshot: captureContext ? captureContext() : null,
        });
      } else if (node.value.type === 'JSXExpressionContainer' && node.value.expression) {
        markNestedHelperCalls(node.value.expression, visitorKeys, visitedCalls);
        pendingChecks.push({
          expr: node.value.expression,
          rootNode: node.value.expression,
          scopeChain: [...scopeStack],
          snapshot: captureContext ? captureContext() : null,
        });
      }
    },
    CallExpression(node) {
      if (visitedCalls.has(node) || deferredHelperCalls.has(node)) return;
      const calleeName = getCalleeName(node.callee);
      if (!CLASS_HELPER_NAMES.has(calleeName)) return;
      markNestedHelperCalls(node, visitorKeys, visitedCalls);
      pendingChecks.push({
        expr: node,
        rootNode: node,
        scopeChain: [...scopeStack],
        snapshot: captureContext ? captureContext() : null,
      });
    },
  };

  const extraVisitors = createExtra ? createExtra({ lookupCurrentVar }) : null;
  return mergeVisitors(baseVisitors, extraVisitors);
}

export function findTripleTintHueInTokens(tokens) {
  const roleMap = new Map();
  for (const token of tokens) {
    let role = null;
    let hue = null;
    const numMatch = token.base.match(NUMERIC_TINT_RE);
    if (numMatch) {
      role = numMatch[1].startsWith('border') ? 'border' : numMatch[1];
      hue = NUMERIC_HUE_TO_CANONICAL[numMatch[2]] || numMatch[2];
    } else {
      const bgBorderMatch = token.base.match(SEMANTIC_BG_BORDER_RE);
      if (bgBorderMatch) {
        role = bgBorderMatch[1].startsWith('border') ? 'border' : bgBorderMatch[1];
        hue = bgBorderMatch[2];
      } else {
        const textMatch = token.base.match(SEMANTIC_TEXT_RE);
        if (textMatch) {
          role = 'text';
          hue = textMatch[1];
        }
      }
    }
    if (!hue) continue;
    const key = `${token.variant}|${hue}`;
    let roles = roleMap.get(key);
    if (!roles) {
      roles = new Set();
      roleMap.set(key, roles);
    }
    roles.add(role);
    if (roles.has('bg') && roles.has('border') && roles.has('text')) {
      return hue;
    }
  }
  return null;
}

export function isInvertedOpeningElement(openingNode, resolveVar = null) {
  if (!openingNode) return false;
  const attrs = openingNode.attributes || [];
  for (const attr of attrs) {
    if (attr.type !== 'JSXAttribute') continue;
    const attrName = attr.name?.name;
    if (attrName === 'prominence') {
      const val = getStaticStringFromAttr(attr);
      if (val === 'inverted' || val === 'spotlight') return true;
    } else if (attrName === 'variant') {
      const val = getStaticStringFromAttr(attr);
      if (val === 'inverted' || val === 'spotlight') return true;
    } else if (attrName === 'data-surface' || attrName === 'data-prominence') {
      const val = getStaticStringFromAttr(attr);
      if (val === 'inverted' || val === 'spotlight') return true;
    } else if (attrName === 'className' || attrName === 'class') {
      const groups = extractClassGroupsFromAttr(attr, null, resolveVar);
      for (const group of groups) {
        for (const token of splitTailwindTokens(group.text)) {
          if (token.variant === '' && !token.hasOpacity && INVERTED_BG_TOKENS.has(token.base)) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

export function hasInvertedVariantPrefix(variant) {
  if (!variant) return false;
  return /(?:^|:)(?:inverted|dark)(?:$|:)|data-\[(?:surface|prominence)=["']?inverted["']?\]|\[data-(?:surface|prominence)=["']?inverted["']?\]/.test(
    variant
  );
}

export function unwrapImmediateUnknownCast(node) {
  let curr = node;
  while (curr && (curr.type === 'ParenthesizedExpression' || curr.type === 'TSNonNullExpression')) {
    curr = curr.expression;
  }
  return curr;
}
