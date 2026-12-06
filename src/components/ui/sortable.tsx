'use client';

import * as React from 'react';
import {
  DragDropProvider,
  DragOverlay,
  useDraggable,
  useDroppable,
  useDragDropMonitor,
  useDragOperation,
} from '@dnd-kit/react';
import {
  isSortable,
  isSortableOperation,
  useSortable,
  type UseSortableInput,
} from '@dnd-kit/react/sortable';
import { arrayMove, arraySwap, move } from '@dnd-kit/helpers';
import { cn, resolveNativeButton, useMergedRefs, useRender } from '@/lib/utils';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

/**
 * Accessible drag-and-drop sortable list, grid, and multi-container primitive built on `@dnd-kit/react` and DESIGN.md tokens.
 *
 * TAXONOMY / USAGE:
 * - Reorderable task queues, care plans, priority lists, and multi-column boards.
 * - Supports pointer, touch, and keyboard reordering (`Space`/`Enter` + Arrow keys) out of the box.
 * - Always pair `<Sortable.Handle />` (which scopes `touch-none` to the 44px drag handle) on touch lists rather than marking entire scrollable rows `touch-none`.
 * - Pair `<Sortable.Handle />` with visible move up/down `<Button />` controls for complex lists (WCAG 2.2 AA).
 */

export type SortableOrientation = 'vertical' | 'horizontal' | 'grid';

interface SortableContextValue {
  orientation: SortableOrientation;
  hasOverlay: boolean;
  prefersReducedMotion: boolean;
  registerOverlay: () => () => void;
}

const SortableContext = React.createContext<SortableContextValue>({
  orientation: 'vertical',
  hasOverlay: false,
  prefersReducedMotion: false,
  registerOverlay: () => () => {},
});

interface SortableItemContextValue {
  handleRef: ReturnType<typeof useSortable>['handleRef'];
  isDragging: boolean;
  isDragSource: boolean;
  isDropTarget: boolean;
  disabled: boolean;
}

const SortableItemContext = React.createContext<SortableItemContextValue | null>(null);

export function useSortableItemContext() {
  const ctx = React.useContext(SortableItemContext);
  if (!ctx) {
    throw new Error('Sortable.Handle must be used within a Sortable.Item.');
  }
  return ctx;
}

export type SortableRootProps = React.ComponentProps<typeof DragDropProvider> & {
  /** Layout direction for nested Sortable.List containers. */
  orientation?: SortableOrientation;
};

export function SortableRoot({
  orientation = 'vertical',
  children,
  ...props
}: SortableRootProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [overlayCount, setOverlayCount] = React.useState(0);
  const registerOverlay = React.useCallback(() => {
    setOverlayCount((count) => count + 1);
    return () => setOverlayCount((count) => Math.max(0, count - 1));
  }, []);

  const value = React.useMemo(
    () => ({ orientation, hasOverlay: overlayCount > 0, prefersReducedMotion, registerOverlay }),
    [orientation, overlayCount, prefersReducedMotion, registerOverlay]
  );
  return (
    <SortableContext.Provider value={value}>
      <DragDropProvider {...props}>{children}</DragDropProvider>
    </SortableContext.Provider>
  );
}
SortableRoot.displayName = 'Sortable.Root';

export interface SortableListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Override the default orientation inherited from Sortable.Root. */
  orientation?: SortableOrientation;
  /** Optional Base UI-style render prop for semantic elements (e.g., `<ul />`). */
  render?: useRender.RenderProp;
}

export const SortableList = ({ className, orientation: orientationProp, render, role = 'list', ref, ...props }: SortableListProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const ctx = React.useContext(SortableContext);
    const orientation = orientationProp ?? ctx.orientation;
    const listContext = React.useMemo(
      () => (orientation === ctx.orientation ? ctx : { ...ctx, orientation }),
      [ctx, orientation]
    );

    const layoutClasses =
      orientation === 'horizontal'
        ? 'flex flex-row flex-wrap gap-2'
        : orientation === 'grid'
          ? 'grid grid-cols-1 @lg:grid-cols-2 gap-3'
          : 'flex flex-col gap-2';

    const listElement = useRender({
      defaultTagName: 'div',
      render,
      ref,
      props: {
        'data-slot': 'sortable-list',
        'data-orientation': orientation,
        role,
        className: cn(layoutClasses, className),
        ...props,
      },
    });

    const content =
      orientation === 'grid' ? (
        <div data-slot="sortable-list-container" className="@container w-full">
          {listElement}
        </div>
      ) : (
        listElement
      );

    return <SortableContext.Provider value={listContext}>{content}</SortableContext.Provider>;
  };
SortableList.displayName = 'Sortable.List';

export interface SortableItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'id'>,
    Omit<UseSortableInput, 'handle' | 'element' | 'target'> {
  /** Optional Base UI-style render prop (e.g., `<li />`). */
  render?: useRender.RenderProp;
}

export const SortableItem = (
    {
      id,
      index,
      group,
      type,
      accept,
      disabled = false,
      data,
      transition,
      collisionDetector,
      collisionPriority,
      modifiers,
      sensors,
      plugins,
      className,
      render,
      role: roleProp,
      children,
      ref: forwardedRef,
      ...props
    }: SortableItemProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const { orientation, hasOverlay, prefersReducedMotion } = React.useContext(SortableContext);
    const resolvedRole =
      roleProp ?? (React.isValidElement(render) && render.type === 'li' ? undefined : 'listitem');
    const { ref, handleRef, isDragging, isDragSource, isDropTarget } = useSortable({
      id,
      index,
      group,
      type,
      accept,
      disabled,
      data,
      transition: transition !== undefined ? transition : prefersReducedMotion ? null : undefined,
      collisionDetector,
      collisionPriority,
      modifiers,
      sensors,
      plugins,
    });

    const itemContext = React.useMemo<SortableItemContextValue>(
      () => ({
        handleRef,
        isDragging,
        isDragSource,
        isDropTarget,
        disabled: Boolean(disabled),
      }),
      [handleRef, isDragging, isDragSource, isDropTarget, disabled]
    );

    const mergedItemRef = useMergedRefs(ref, forwardedRef);

    const element = useRender({
      defaultTagName: 'div',
      render,
      ref: mergedItemRef,
      props: {
        'data-slot': 'sortable-item',
        'data-dragging': isDragging ? '' : undefined,
        'data-drag-source': isDragSource ? '' : undefined,
        'data-drop-target': isDropTarget ? '' : undefined,
        'data-disabled': disabled ? '' : undefined,
        role: resolvedRole,
        className: cn(
          'relative flex min-w-0 items-center gap-3 rounded-md border border-outline-variant bg-surface p-3 text-on-surface',
          orientation !== 'horizontal' && 'w-full',
          'transition-[border-color,background-color,box-shadow,opacity] duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          isDragging && hasOverlay && 'transition-none border-dashed border-outline-variant bg-surface-container-low [&>*]:opacity-0',
          isDragging && !hasOverlay && 'z-10 border-primary outline-2 -outline-offset-1 outline-primary bg-surface shadow-modal',
          disabled && 'cursor-not-allowed opacity-50',
          className
        ),
        children,
        ...props,
      },
    });

    return <SortableItemContext.Provider value={itemContext}>{element}</SortableItemContext.Provider>;
  };
SortableItem.displayName = 'Sortable.Item';

export interface SortableHandleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible label for screen readers. Defaults to "Reorder item". */
  label?: string;
  /** Optional Base UI-style render prop. */
  render?: useRender.RenderProp;
}

export const SortableHandle = (
    { className, label = 'Reorder item', disabled: disabledProp, render, type, children, ref: forwardedRef, ...props }: SortableHandleProps & { ref?: React.Ref<HTMLButtonElement> }
  ) => {
    const { handleRef, disabled: itemDisabled } = useSortableItemContext();
    const disabled = Boolean(disabledProp ?? itemDisabled);
    const mergedHandleRef = useMergedRefs(handleRef, forwardedRef);
    const isNativeButton = resolveNativeButton(render);
    const resolvedType = type ?? (isNativeButton !== false ? ('button' as const) : undefined);

    return useRender({
      defaultTagName: 'button',
      render,
      ref: mergedHandleRef,
      props: {
        ...(resolvedType !== undefined ? { type: resolvedType } : {}),
        disabled,
        'aria-label': label,
        'data-slot': 'sortable-handle',
        className: cn(
          'inline-flex size-11 shrink-0 items-center justify-center rounded text-on-surface-variant',
          'cursor-grab active:cursor-grabbing touch-none select-none',
          'hover:bg-state-hover hover:text-on-surface active:bg-surface-container-high active:text-on-surface',
          'transition-[background-color,color] duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          'disabled:cursor-not-allowed disabled:opacity-40',
          className
        ),
        children: children ?? (
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="currentColor"
            className="size-4 shrink-0"
          >
            <circle cx="5.5" cy="3.5" r="1.25" />
            <circle cx="10.5" cy="3.5" r="1.25" />
            <circle cx="5.5" cy="8" r="1.25" />
            <circle cx="10.5" cy="8" r="1.25" />
            <circle cx="5.5" cy="12.5" r="1.25" />
            <circle cx="10.5" cy="12.5" r="1.25" />
          </svg>
        ),
        ...props,
      },
    });
  };
SortableHandle.displayName = 'Sortable.Handle';

export type SortableOverlayProps = React.ComponentProps<typeof DragOverlay>;

export function SortableOverlay({ className, dropAnimation, ...props }: SortableOverlayProps) {
  const { registerOverlay, prefersReducedMotion } = React.useContext(SortableContext);

  React.useEffect(() => {
    return registerOverlay();
  }, [registerOverlay]);

  return (
    <DragOverlay
      className={cn('rounded-md shadow-modal cursor-grabbing', className)}
      dropAnimation={dropAnimation !== undefined ? dropAnimation : prefersReducedMotion ? null : undefined}
      {...props}
    />
  );
}
SortableOverlay.displayName = 'Sortable.Overlay';

export const Sortable = {
  Root: SortableRoot,
  List: SortableList,
  Item: SortableItem,
  Handle: SortableHandle,
  Overlay: SortableOverlay,
};

export {
  arrayMove,
  arraySwap,
  isSortable,
  isSortableOperation,
  move,
  useDraggable,
  useDroppable,
  useDragDropMonitor,
  useDragOperation,
  useSortable,
};
