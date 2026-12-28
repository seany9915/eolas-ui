import { BANNED_DOMAIN_LAYER_DIRS } from '../constants.mjs';
import {
  getCwd,
  getFileLayer,
  getFilename,
  getImportTargetLayer,
  getStaticStringFromExpr,
  isRawBaseReExportName,
  isUiComponentSpecifier,
  isWrappedHeadlessSpecifier,
  unwrapImmediateUnknownCast,
} from '../ast-utils.mjs';

export const architectureRules = {
  'no-unsafe-type-cast': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Disallow `as any` and `as unknown as T` double-cast escape hatches.',
      },
      schema: [],
    },
    create(context) {
      const checkAssertion = (node) => {
        if (node.typeAnnotation?.type === 'TSAnyKeyword') {
          context.report({
            node,
            message:
              'Unsafe type assertion (`as any`) is prohibited. Use proper discriminated unions, generics, or runtime narrowing.',
          });
          return;
        }
        const inner = unwrapImmediateUnknownCast(node.expression);
        if (
          inner &&
          (inner.type === 'TSAsExpression' || inner.type === 'TSTypeAssertion') &&
          inner.typeAnnotation?.type === 'TSUnknownKeyword'
        ) {
          context.report({
            node,
            message:
              'Unsafe double assertion (`as unknown as T`) is prohibited. Align types properly or narrow with a type guard.',
          });
        }
      };

      return {
        TSAsExpression: checkAssertion,
        TSTypeAssertion: checkAssertion,
      };
    },
  },

  'one-way-imports': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Enforce strict architectural layer boundaries: ui primitives cannot import blocks/features/views, blocks cannot import features/views, and top-level components/*.tsx cannot leak into domain layers.',
      },
      schema: [
        {
          type: 'object',
          properties: {
            extraBannedDirs: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          additionalProperties: false,
        },
      ],
    },
    create(context) {
      const filename = getFilename(context);
      const fileLayer = getFileLayer(filename, getCwd(context));
      if (!fileLayer) return {};
      const extraBannedDirs = Array.isArray(context.options?.[0]?.extraBannedDirs)
        ? context.options[0].extraBannedDirs
        : [];

      const isFeatureLayer = (targetLayer) =>
        targetLayer === 'features' ||
        targetLayer === 'views' ||
        targetLayer === 'pages' ||
        targetLayer === 'routes';

      const checkSpecifier = (node, specifier) => {
        const targetLayer = getImportTargetLayer(specifier, filename, extraBannedDirs);
        if (!targetLayer) return;

        if (fileLayer === 'ui' && (targetLayer === 'blocks' || isFeatureLayer(targetLayer))) {
          context.report({
            node,
            message: `Layer violation: UI primitives cannot import from ${targetLayer}/. Keep dependencies strictly one-way (ui -> blocks -> features/views).`,
          });
        } else if (fileLayer === 'blocks' && isFeatureLayer(targetLayer)) {
          context.report({
            node,
            message: `Layer violation: composite blocks cannot import from ${targetLayer}/. Keep blocks pure and controlled (props in, callbacks out).`,
          });
        } else if (fileLayer === 'components-root' && isFeatureLayer(targetLayer)) {
          context.report({
            node,
            message: `Layer violation: top-level src/components/*.tsx files cannot import from ${targetLayer}/. Move domain components into features/ or pure compositions into blocks/.`,
          });
        } else if (targetLayer === 'package') {
          const layerLabel =
            fileLayer === 'ui'
              ? 'UI primitives'
              : fileLayer === 'blocks'
                ? 'composite blocks'
                : 'top-level components';
          context.report({
            node,
            message: `Layer violation: ${layerLabel} cannot import network/DB/query/routing package "${specifier}". Pass data via props and callbacks instead.`,
          });
        } else if (
          BANNED_DOMAIN_LAYER_DIRS.has(targetLayer) ||
          extraBannedDirs.some((d) => String(d || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase() === targetLayer)
        ) {
          const layerLabel =
            fileLayer === 'ui'
              ? 'UI primitives'
              : fileLayer === 'blocks'
                ? 'composite blocks'
                : 'top-level components';
          context.report({
            node,
            message: `Layer violation: ${layerLabel} cannot import from ${targetLayer}/ (zero network/DB/auth/app-state coupling).`,
          });
        }
      };

      return {
        ImportDeclaration(node) {
          checkSpecifier(node, node.source?.value);
        },
        ExportNamedDeclaration(node) {
          if (node.source) checkSpecifier(node, node.source.value);
        },
        ExportAllDeclaration(node) {
          if (node.source) checkSpecifier(node, node.source.value);
        },
        ImportExpression(node) {
          checkSpecifier(node, getStaticStringFromExpr(node.source));
        },
        CallExpression(node) {
          if (
            node.callee?.type === 'Identifier' &&
            node.callee.name === 'require' &&
            node.arguments?.length > 0
          ) {
            checkSpecifier(node, getStaticStringFromExpr(node.arguments[0]));
          }
        },
      };
    },
  },

  'wrapped-libraries': {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Disallow direct runtime imports of wrapped headless UI libraries outside src/components/ui/; use Eolas UI primitives instead.',
      },
      schema: [],
    },
    create(context) {
      const filename = getFilename(context);
      const utilsAllowedSpecifiers = new Set(['@base-ui/react/merge-props', '@base-ui/react/use-render']);
      const isUtilsModule = /(?:^|\/)(?:lib\/)?utils\.[cm]?[jt]sx?$/i.test(
        String(filename || '').replace(/\\/g, '/')
      );
      const reportIfWrapped = (node, specifier) => {
        if (isUtilsModule && utilsAllowedSpecifiers.has(specifier)) return;
        if (isWrappedHeadlessSpecifier(specifier)) {
          context.report({
            node,
            message: `Do not import wrapped headless library "${specifier}" outside src/components/ui/. Use Eolas UI primitives from @/components/ui/ instead (type-only imports are allowed).`,
          });
        }
      };
      const reportRawUiReExports = (specifiers, specifier, isExport = false) => {
        if (!Array.isArray(specifiers) || !isUiComponentSpecifier(specifier, filename)) return;
        for (const s of specifiers) {
          if (isExport ? s.exportKind === 'type' : s.importKind === 'type') continue;
          const importedName = isExport
            ? s.type === 'ExportSpecifier'
              ? s.local?.name
              : null
            : s.type === 'ImportSpecifier'
              ? s.imported?.name
              : null;
          if (isRawBaseReExportName(importedName)) {
            context.report({
              node: s,
              message: `Do not import raw headless re-export "${importedName}" from "${specifier}" outside src/components/ui/. Use the styled Eolas UI primitive instead (type-only imports are allowed).`,
            });
          }
        }
      };

      return {
        ImportDeclaration(node) {
          if (node.importKind === 'type') return;
          if (Array.isArray(node.specifiers) && node.specifiers.length > 0 && node.specifiers.every((s) => s.importKind === 'type')) {
            return;
          }
          const specifier = node.source?.value;
          reportIfWrapped(node, specifier);
          reportRawUiReExports(node.specifiers, specifier, false);
        },
        ExportNamedDeclaration(node) {
          if (!node.source || node.exportKind === 'type') return;
          if (Array.isArray(node.specifiers) && node.specifiers.length > 0 && node.specifiers.every((s) => s.exportKind === 'type')) {
            return;
          }
          const specifier = node.source.value;
          reportIfWrapped(node, specifier);
          reportRawUiReExports(node.specifiers, specifier, true);
        },
        ExportAllDeclaration(node) {
          if (!node.source || node.exportKind === 'type') return;
          reportIfWrapped(node, node.source.value);
        },
        ImportExpression(node) {
          reportIfWrapped(node, getStaticStringFromExpr(node.source));
        },
        CallExpression(node) {
          if (
            node.callee?.type === 'Identifier' &&
            node.callee.name === 'require' &&
            node.arguments?.length > 0
          ) {
            reportIfWrapped(node, getStaticStringFromExpr(node.arguments[0]));
          }
        },
      };
    },
  },
};
