'use client';

/**
 * Drawer primitive (@base-ui/react/drawer).
 *
 * Base UI Documentation: https://base-ui.com/react/components/drawer
 *
 * TAXONOMY & USAGE:
 * - Use Drawer for slide-over side panels or bottom sheets with swipe dismissal gestures,
 *   snap points, non-modal inspectors, and background indent effects.
 * - For focused modal dialogs without swipe gestures, use Dialog instead.
 * - Follows DESIGN.md Tier B interactive controls: concentric radius, floating 2px focus ring,
 *   WCAG 2.2 SC 2.5.8 compliant 44x44px touch targets, and motion restraint.
 */
import * as React from 'react';
import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
import { Button } from './button';
import { Icon } from './icon';
import { ScrollArea } from './scroll-area';
import { cn, composeClassName, resolveNativeButton, useMergedRefs } from '@/lib/utils';

export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | (string & {});

export const drawerSizeClasses: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
};

export interface DrawerProps<Payload = unknown>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children' | 'className'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails?: BaseDrawer.Root.ChangeEventDetails) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: BaseDrawer.Root.Props<Payload>['children'];
  footer?: React.ReactNode;
  /** Physical screen edge & swipe dismissal direction matching `@base-ui/react/drawer`. */
  swipeDirection?: 'right' | 'left' | 'down' | 'up';
  /** Width preset for side drawers (`right` / `left`). Ignored for horizontal edge-to-edge sheets (`down` / `up`). */
  size?: DrawerSize;
  snapPoints?: BaseDrawer.Root.SnapPoint[];
  snapToSequentialPoints?: boolean;
  snapPoint?: BaseDrawer.Root.SnapPoint | null;
  defaultSnapPoint?: BaseDrawer.Root.SnapPoint | null;
  onSnapPointChange?: (
    snapPoint: BaseDrawer.Root.SnapPoint | null,
    eventDetails?: BaseDrawer.Root.SnapPointChangeEventDetails
  ) => void;
  modal?: boolean | 'trap-focus';
  disablePointerDismissal?: boolean;
  actionsRef?: React.RefObject<BaseDrawer.Root.Actions | null>;
  handle?: BaseDrawer.Handle<Payload>;
  triggerId?: string | null;
  defaultTriggerId?: string | null;
  initialFocus?: BaseDrawer.Popup.Props['initialFocus'];
  finalFocus?: BaseDrawer.Popup.Props['finalFocus'];
  showBackdrop?: boolean;
  showCloseButton?: boolean;
  showHandle?: boolean;
  /** Removes the default 24px frame padding while preserving edge safe-area insets for full-bleed layouts. */
  flush?: boolean;
  virtualKeyboardAware?: boolean;
  keepMounted?: boolean;
  container?: BaseDrawer.Portal.Props['container'];
  className?: BaseDrawer.Popup.Props['className'];
  popupClassName?: BaseDrawer.Popup.Props['className'];
  backdropClassName?: BaseDrawer.Backdrop.Props['className'];
  viewportClassName?: BaseDrawer.Viewport.Props['className'];
}

type DrawerSwipeDirection = 'right' | 'left' | 'down' | 'up';

interface DrawerConfigContextValue {
  swipeDirection: DrawerSwipeDirection;
  size: DrawerSize;
  modal: boolean | 'trap-focus';
  hasSnapPoints: boolean;
  flush: boolean;
  showBackdrop?: boolean;
  showHandle: boolean;
}

interface DrawerPopupContextValue {
  popupRef?: React.Ref<HTMLDivElement>;
  popupClassName?: BaseDrawer.Popup.Props['className'];
  popupProps?: Record<string, unknown>;
}

const DrawerConfigContext = React.createContext<DrawerConfigContextValue>({
  swipeDirection: 'right',
  size: 'md',
  modal: true,
  hasSnapPoints: false,
  flush: false,
  showHandle: true,
});

const DrawerPopupContext = React.createContext<DrawerPopupContextValue>({});

const DrawerPortalScopeContext = React.createContext(false);
const DrawerFlushContext = React.createContext(false);

export const drawerViewportClasses: Record<'right' | 'left' | 'down' | 'up', string> = {
  right: 'fixed inset-0 z-50 flex max-w-full justify-end',
  left: 'fixed inset-0 z-50 flex max-w-full justify-start',
  down: 'fixed inset-x-0 bottom-0 top-0 z-50 flex max-h-full items-end justify-center',
  up: 'fixed inset-x-0 top-0 bottom-0 z-50 flex max-h-full items-start justify-center',
};

const drawerPopupBaseClasses: Record<DrawerSwipeDirection, string> = {
  right:
    '@container size-full flex flex-col rounded-none border-l-2 border-y-0 border-r-0 border-outline-variant bg-surface shadow-modal [transform:translateX(var(--drawer-swipe-movement-x,0px))] data-[starting-style]:[transform:translateX(100%)] data-[ending-style]:[transform:translateX(100%)] data-[swiping]:select-none data-[swiping]:duration-0 data-[nested-drawer-swiping]:duration-0 transition-transform duration-[var(--duration-fast)] data-[ending-style]:[transition-duration:calc(var(--drawer-swipe-strength,1)*var(--duration-quick))] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:transform-none',
  left:
    '@container size-full flex flex-col rounded-none border-r-2 border-y-0 border-l-0 border-outline-variant bg-surface shadow-modal [transform:translateX(var(--drawer-swipe-movement-x,0px))] data-[starting-style]:[transform:translateX(-100%)] data-[ending-style]:[transform:translateX(-100%)] data-[swiping]:select-none data-[swiping]:duration-0 data-[nested-drawer-swiping]:duration-0 transition-transform duration-[var(--duration-fast)] data-[ending-style]:[transition-duration:calc(var(--drawer-swipe-strength,1)*var(--duration-quick))] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:transform-none',
  down:
    '@container w-full max-h-[88dvh] flex flex-col rounded-none border-t-2 border-x-0 border-b-0 border-outline-variant bg-surface shadow-modal [transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))] data-[starting-style]:[transform:translateY(100%)] data-[ending-style]:[transform:translateY(100%)] data-[swiping]:select-none data-[swiping]:duration-0 data-[nested-drawer-swiping]:duration-0 transition-transform duration-[var(--duration-fast)] data-[ending-style]:[transition-duration:calc(var(--drawer-swipe-strength,1)*var(--duration-quick))] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:transform-none',
  up:
    '@container w-full max-h-[88dvh] flex flex-col rounded-none border-b-2 border-x-0 border-t-0 border-outline-variant bg-surface shadow-modal [transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))] data-[starting-style]:[transform:translateY(-100%)] data-[ending-style]:[transform:translateY(-100%)] data-[swiping]:select-none data-[swiping]:duration-0 data-[nested-drawer-swiping]:duration-0 transition-transform duration-[var(--duration-fast)] data-[ending-style]:[transition-duration:calc(var(--drawer-swipe-strength,1)*var(--duration-quick))] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:transform-none',
};

const drawerPopupPaddedSafeAreaClasses: Record<DrawerSwipeDirection, string> = {
  right: 'pr-[calc(1.5rem+env(safe-area-inset-right,0px))]',
  left: 'pl-[calc(1.5rem+env(safe-area-inset-left,0px))]',
  down: 'pl-[calc(1.5rem+env(safe-area-inset-left,0px))] pr-[calc(1.5rem+env(safe-area-inset-right,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]',
  up: 'pl-[calc(1.5rem+env(safe-area-inset-left,0px))] pr-[calc(1.5rem+env(safe-area-inset-right,0px))] pt-[calc(1.5rem+env(safe-area-inset-top,0px))]',
};

const drawerPopupBodySafeAreaResetClasses: Record<DrawerSwipeDirection, string> = {
  right: 'has-[[data-slot=drawer-body]]:pr-[env(safe-area-inset-right,0px)]',
  left: 'has-[[data-slot=drawer-body]]:pl-[env(safe-area-inset-left,0px)]',
  down: 'has-[[data-slot=drawer-body]]:pl-[env(safe-area-inset-left,0px)] has-[[data-slot=drawer-body]]:pr-[env(safe-area-inset-right,0px)] has-[[data-slot=drawer-body]]:pb-[env(safe-area-inset-bottom,0px)]',
  up: 'has-[[data-slot=drawer-body]]:pl-[env(safe-area-inset-left,0px)] has-[[data-slot=drawer-body]]:pr-[env(safe-area-inset-right,0px)] has-[[data-slot=drawer-body]]:pt-[env(safe-area-inset-top,0px)]',
};

const drawerPopupFlushSafeAreaClasses: Record<DrawerSwipeDirection, string> = {
  right: 'pr-[env(safe-area-inset-right,0px)]',
  left: 'pl-[env(safe-area-inset-left,0px)]',
  down: 'pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] pb-[env(safe-area-inset-bottom,0px)]',
  up: 'pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] pt-[env(safe-area-inset-top,0px)]',
};

export const drawerPopupClasses: Record<'right' | 'left' | 'down' | 'up', string> = {
  right: `${drawerPopupBaseClasses.right} ${drawerPopupPaddedSafeAreaClasses.right}`,
  left: `${drawerPopupBaseClasses.left} ${drawerPopupPaddedSafeAreaClasses.left}`,
  down: `${drawerPopupBaseClasses.down} ${drawerPopupPaddedSafeAreaClasses.down}`,
  up: `${drawerPopupBaseClasses.up} ${drawerPopupPaddedSafeAreaClasses.up}`,
};

const snapPointDownBaseClasses =
  "relative h-[calc(100dvh-1rem)] max-h-[calc(100dvh-1rem)] overflow-visible transition-[transform,padding-bottom] data-[starting-style]:[transform:translateY(calc(100%+2px))] data-[ending-style]:[transform:translateY(calc(100%+2px))] after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-12 after:bg-surface after:content-['']";

const snapPointDownPaddedClasses =
  'pb-[max(1.5rem,calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)+1.5rem+env(safe-area-inset-bottom,0px)))] data-[starting-style]:pb-6 data-[ending-style]:pb-6';

const snapPointDownFlushClasses =
  'pb-[max(0px,calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)+env(safe-area-inset-bottom,0px)))] data-[starting-style]:pb-0 data-[ending-style]:pb-0';

// Visual grab handle pill
export const DrawerHandlePill = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div
      ref={ref}
      data-slot="drawer-handle-pill"
      className={cn(
        'mx-auto my-3 h-1.5 w-12 rounded-full bg-outline-variant shrink-0 select-none touch-none cursor-grab active:cursor-grabbing',
        className
      )}
      aria-hidden="true"
      {...props}
    />
  );
DrawerHandlePill.displayName = 'DrawerHandlePill';

// Accessible Close button
export interface DrawerCloseButtonProps
  extends React.ComponentPropsWithoutRef<typeof BaseDrawer.Close> {}

export const DrawerCloseButton = ({ className, children, render, nativeButton, 'aria-label': ariaLabel, ref, ...props }: DrawerCloseButtonProps & { ref?: React.Ref<HTMLButtonElement> }) => (
    <BaseDrawer.Close
      ref={ref}
      data-slot="drawer-close"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      className={
        render
          ? className
          : composeClassName(
              'size-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-on-surface-variant hover:bg-state-hover active:bg-surface-container-high active:opacity-80 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring transition-colors motion-reduce:transition-none cursor-pointer',
              className
            )
      }
      aria-label={ariaLabel ?? (!render && !children ? 'Close drawer' : undefined)}
      {...props}
    >
      {children || <Icon name="close" size="md" aria-hidden="true" />}
    </BaseDrawer.Close>
  );
DrawerCloseButton.displayName = 'DrawerCloseButton';

export function DrawerTrigger<Payload = unknown>(
  {
    render,
    nativeButton,
    ref,
    ...props
  }: BaseDrawer.Trigger.Props<Payload> & { ref?: React.Ref<HTMLButtonElement> }
) {
  return (
    <BaseDrawer.Trigger
      ref={ref}
      data-slot="drawer-trigger"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      {...props}
    />
  );
}
DrawerTrigger.displayName = 'DrawerTrigger';

export const DrawerPortal = ({ container, keepMounted, children, ref, ...props }: BaseDrawer.Portal.Props & { ref?: React.Ref<HTMLDivElement> }) => (
    <DrawerPortalScopeContext.Provider value={Boolean(container)}>
      <BaseDrawer.Portal ref={ref} container={container} keepMounted={keepMounted} {...props}>
        {children}
      </BaseDrawer.Portal>
    </DrawerPortalScopeContext.Provider>
  );
DrawerPortal.displayName = 'DrawerPortal';

export const DrawerClose = ({ render, nativeButton, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDrawer.Close> & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BaseDrawer.Close
    ref={ref}
    data-slot="drawer-close"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    {...props}
  />
);
DrawerClose.displayName = 'DrawerClose';

// Standard layout slots
export const DrawerHeader = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => {
    const flush = React.useContext(DrawerFlushContext);
    return (
      <div
        ref={ref}
        data-slot="drawer-header"
        className={cn(
          'grid auto-rows-min items-start gap-1.5 text-start shrink-0 mb-4 has-[>[data-slot=drawer-close]]:grid-cols-[minmax(0,1fr)_auto] [&>[data-slot=drawer-close]]:col-start-2 [&>[data-slot=drawer-close]]:row-start-1 [&>[data-slot=drawer-close]]:self-start [&>[data-slot=drawer-close]]:justify-self-end has-[>[data-slot=drawer-description]]:[&>[data-slot=drawer-close]]:row-span-2',
          !flush &&
            'group-has-[[data-slot=drawer-body]]/drawer-popup:px-6 group-has-[[data-slot=drawer-body]]/drawer-popup:pt-6 group-has-[[data-slot=drawer-body]]/drawer-popup:pb-4 group-has-[[data-slot=drawer-body]]/drawer-popup:mb-0 [&>[data-slot=drawer-close]]:-me-3 [&>[data-slot=drawer-close]]:-mt-3',
          className
        )}
        {...props}
      />
    );
  };
DrawerHeader.displayName = 'DrawerHeader';

export const DrawerBody = ({ className, children, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => {
    const flush = React.useContext(DrawerFlushContext);
    return (
      <ScrollArea
        ref={ref}
        data-slot="drawer-body"
        className="flex-1 min-h-0"
        viewportClassName="overscroll-contain touch-auto"
        contentClassName={cn(!flush && 'px-6 py-2', className)}
        {...props}
      >
        {children}
      </ScrollArea>
    );
  };
DrawerBody.displayName = 'DrawerBody';

export const DrawerFooter = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => {
    const flush = React.useContext(DrawerFlushContext);
    return (
      <div
        ref={ref}
        data-slot="drawer-footer"
        className={cn(
          'pt-4 pb-[var(--drawer-keyboard-inset,0px)] border-t border-outline-variant flex flex-wrap items-center justify-end gap-3 mt-4 shrink-0',
          !flush &&
            'group-has-[[data-slot=drawer-body]]/drawer-popup:px-6 group-has-[[data-slot=drawer-body]]/drawer-popup:pb-[calc(1.5rem+var(--drawer-keyboard-inset,0px))] group-has-[[data-slot=drawer-body]]/drawer-popup:mt-0',
          className
        )}
        {...props}
      />
    );
  };
DrawerFooter.displayName = 'DrawerFooter';

export const DrawerTitle = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDrawer.Title> & { ref?: React.Ref<HTMLHeadingElement> }) => (
  <BaseDrawer.Title
    ref={ref}
    data-slot="drawer-title"
    className={composeClassName('text-headline-sm text-on-surface', className)}
    {...props}
  />
);
DrawerTitle.displayName = 'DrawerTitle';

export const DrawerDescription = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDrawer.Description> & { ref?: React.Ref<HTMLParagraphElement> }) => (
  <BaseDrawer.Description
    ref={ref}
    data-slot="drawer-description"
    className={composeClassName('font-sans text-base text-on-surface-variant leading-relaxed text-pretty', className)}
    {...props}
  />
);
DrawerDescription.displayName = 'DrawerDescription';

export const DrawerBackdrop = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDrawer.Backdrop> & { ref?: React.Ref<HTMLDivElement> }) => {
  const isScoped = React.useContext(DrawerPortalScopeContext);
  return (
    <BaseDrawer.Backdrop
      ref={ref}
      data-slot="drawer-overlay"
      className={composeClassName(
        cn(
          isScoped
            ? 'absolute inset-0'
            : 'fixed inset-0 min-h-dvh supports-[-webkit-touch-callout:none]:absolute',
          'bg-on-surface/40 z-50 overscroll-contain opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-[var(--duration-fast)] data-[ending-style]:[transition-duration:calc(var(--drawer-swipe-strength,1)*var(--duration-quick))] data-[swiping]:duration-0 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 ease-[var(--ease-standard)] motion-reduce:transition-none'
        ),
        className
      )}
      {...props}
    />
  );
};
DrawerBackdrop.displayName = 'DrawerBackdrop';

export const DrawerOverlay = DrawerBackdrop;

export const DrawerViewport = ({ className, swipeDirection, modal, ref, ...props }: (React.ComponentPropsWithoutRef<typeof BaseDrawer.Viewport> & {
    swipeDirection?: DrawerSwipeDirection;
    modal?: boolean | 'trap-focus';
  }) & { ref?: React.Ref<HTMLDivElement> }) => {
  const { swipeDirection: contextDirection, modal: contextModal, hasSnapPoints } =
    React.useContext(DrawerConfigContext);
  const isScoped = React.useContext(DrawerPortalScopeContext);
  const resolvedDirection = swipeDirection ?? contextDirection;
  const resolvedModal = modal ?? contextModal;
  return (
    <BaseDrawer.Viewport
      ref={ref}
      data-slot="drawer-viewport"
      className={composeClassName(
        cn(
          drawerViewportClasses[resolvedDirection],
          isScoped && 'absolute',
          hasSnapPoints && resolvedDirection === 'down' && 'touch-none',
          resolvedModal === false && 'pointer-events-none'
        ),
        className
      )}
      {...props}
    />
  );
};
DrawerViewport.displayName = 'DrawerViewport';

function composePopupClassNames(
  base: string,
  first?: BaseDrawer.Popup.Props['className'],
  second?: BaseDrawer.Popup.Props['className']
): BaseDrawer.Popup.Props['className'] {
  if (typeof first === 'function' || typeof second === 'function') {
    return (state) =>
      cn(
        base,
        typeof first === 'function' ? first(state) : first,
        typeof second === 'function' ? second(state) : second
      );
  }
  return cn(base, first, second);
}

export const DrawerPopup = ({ className, swipeDirection, size: sizeProp, hasSnapPoints: hasSnapPointsProp, flush: flushProp, children, ref, ...props }: (React.ComponentPropsWithoutRef<typeof BaseDrawer.Popup> & {
    swipeDirection?: DrawerSwipeDirection;
    size?: DrawerSize;
    hasSnapPoints?: boolean;
    /** Removes the default 24px frame padding while preserving edge safe-area insets for full-bleed layouts. */
    flush?: boolean;
  }) & { ref?: React.Ref<HTMLDivElement> }) => {
  const {
    swipeDirection: contextDirection,
    size: contextSize,
    hasSnapPoints: contextHasSnapPoints,
    flush: contextFlush,
  } = React.useContext(DrawerConfigContext);
  const {
    popupRef,
    popupClassName,
    popupProps,
  } = React.useContext(DrawerPopupContext);
  const resolvedDirection = swipeDirection ?? contextDirection;
  const resolvedSize = sizeProp ?? contextSize;
  const resolvedHasSnapPoints = hasSnapPointsProp ?? contextHasSnapPoints;
  const resolvedFlush = flushProp ?? contextFlush;
  const isSideDrawer = resolvedDirection === 'right' || resolvedDirection === 'left';
  const isSnapBottomSheet = resolvedHasSnapPoints && resolvedDirection === 'down';
  const mergedRef = useMergedRefs(popupRef, ref);
  const baseClasses = cn(
    'group/drawer-popup pointer-events-auto bg-surface shadow-modal flex flex-col justify-between overscroll-contain outline-none will-change-[transform]',
    isSnapBottomSheet ? 'touch-none' : 'touch-auto',
    resolvedFlush ? 'p-0' : 'p-6 has-[[data-slot=drawer-body]]:p-0',
    !isSnapBottomSheet && 'overflow-y-auto has-[[data-slot=drawer-body]]:overflow-hidden',
    drawerPopupBaseClasses[resolvedDirection],
    isSideDrawer && (drawerSizeClasses[resolvedSize] || drawerSizeClasses.md),
    resolvedFlush
      ? drawerPopupFlushSafeAreaClasses[resolvedDirection]
      : cn(
          drawerPopupPaddedSafeAreaClasses[resolvedDirection],
          drawerPopupBodySafeAreaResetClasses[resolvedDirection]
        ),
    isSnapBottomSheet && snapPointDownBaseClasses,
    isSnapBottomSheet &&
      (resolvedFlush
        ? snapPointDownFlushClasses
        : cn(
            snapPointDownPaddedClasses,
            'has-[[data-slot=drawer-body]]:pb-[max(0px,calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)+env(safe-area-inset-bottom,0px)))] has-[[data-slot=drawer-body]]:data-[starting-style]:pb-0 has-[[data-slot=drawer-body]]:data-[ending-style]:pb-0'
          ))
  );
  return (
    <BaseDrawer.Popup
      ref={mergedRef}
      data-slot="drawer-popup"
      data-flush={resolvedFlush ? '' : undefined}
      {...(popupProps as React.ComponentPropsWithoutRef<typeof BaseDrawer.Popup>)}
      className={composePopupClassNames(baseClasses, popupClassName, className)}
      {...props}
    >
      {typeof children === 'function' ? (
        children
      ) : (
        <DrawerFlushContext.Provider value={resolvedFlush}>{children}</DrawerFlushContext.Provider>
      )}
    </BaseDrawer.Popup>
  );
};
DrawerPopup.displayName = 'DrawerPopup';

export const DrawerContent = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDrawer.Content> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseDrawer.Content
    ref={ref}
    data-slot="drawer-content"
    className={composeClassName('flex flex-col justify-between flex-1 h-full min-h-0', className)}
    {...props}
  />
);
DrawerContent.displayName = 'DrawerContent';

// Composable Panel wrapper combining Portal, Backdrop, Viewport, and Popup
export interface DrawerPanelProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseDrawer.Popup>, 'children'> {
  children: React.ReactNode;
  swipeDirection?: DrawerSwipeDirection;
  size?: DrawerSize;
  showBackdrop?: boolean;
  showHandle?: boolean;
  /** Removes the default 24px frame padding while preserving edge safe-area insets for full-bleed layouts. */
  flush?: boolean;
  backdropClassName?: BaseDrawer.Backdrop.Props['className'];
  viewportClassName?: BaseDrawer.Viewport.Props['className'];
  keepMounted?: boolean;
  container?: BaseDrawer.Portal.Props['container'];
}

export const DrawerPanel = (
    {
      children,
      swipeDirection: swipeDirectionProp,
      size: sizeProp,
      showBackdrop: showBackdropProp,
      showHandle: showHandleProp,
      flush,
      className,
      backdropClassName,
      viewportClassName,
      keepMounted,
      container,
      ref,
      ...props
    }: DrawerPanelProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const {
      swipeDirection: contextDirection,
      size: contextSize,
      modal,
      showBackdrop: contextShowBackdrop,
      showHandle: contextShowHandle,
    } = React.useContext(DrawerConfigContext);
    const swipeDirection = swipeDirectionProp ?? contextDirection;
    const resolvedSize = sizeProp ?? contextSize;
    const resolvedShowHandle = showHandleProp ?? contextShowHandle;
    const shouldRenderBackdrop = showBackdropProp ?? contextShowBackdrop ?? modal !== false;
    return (
      <DrawerPortal container={container} keepMounted={keepMounted}>
        {shouldRenderBackdrop && <DrawerBackdrop className={backdropClassName} />}
        <DrawerViewport swipeDirection={swipeDirection} modal={modal} className={viewportClassName}>
          <DrawerPopup
            ref={ref}
            swipeDirection={swipeDirection}
            size={resolvedSize}
            flush={flush}
            className={className}
            {...props}
          >
            <DrawerContent>
              {resolvedShowHandle && swipeDirection === 'down' && <DrawerHandlePill className="mb-1" />}
              {children}
            </DrawerContent>
          </DrawerPopup>
        </DrawerViewport>
      </DrawerPortal>
    );
  };
DrawerPanel.displayName = 'DrawerPanel';

export function DrawerRoot<Payload = unknown>({
  swipeDirection = 'right',
  size = 'md',
  modal = true,
  snapPoints,
  flush = false,
  ...props
}: BaseDrawer.Root.Props<Payload> & { size?: DrawerSize; flush?: boolean }): React.JSX.Element {
  const hasSnapPoints = Boolean(snapPoints && snapPoints.length > 0);
  const drawerRootContextValue = React.useMemo(
    () => ({ swipeDirection, size, modal, hasSnapPoints, flush, showHandle: true }),
    [swipeDirection, size, modal, hasSnapPoints, flush]
  );

  return (
    <DrawerConfigContext.Provider value={drawerRootContextValue}>
      <BaseDrawer.Root<Payload>
        swipeDirection={swipeDirection}
        modal={modal}
        snapPoints={snapPoints}
        {...props}
      />
    </DrawerConfigContext.Provider>
  );
}

export const DrawerSwipeArea = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDrawer.SwipeArea> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseDrawer.SwipeArea
    ref={ref}
    data-slot="drawer-swipe-area"
    className={composeClassName('touch-none select-none', className)}
    {...props}
  />
);
DrawerSwipeArea.displayName = 'DrawerSwipeArea';

export const DrawerIndent = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDrawer.Indent> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseDrawer.Indent
    ref={ref}
    data-slot="drawer-indent"
    className={composeClassName(
      'relative bg-surface origin-top transition-[scale,translate,border-radius] duration-[var(--duration-fast)] ease-[var(--ease-standard)] data-[active]:scale-[0.985] data-[active]:translate-y-2 data-[active]:rounded-t-lg motion-reduce:transition-none motion-reduce:scale-100 motion-reduce:translate-none',
      className
    )}
    {...props}
  />
);
DrawerIndent.displayName = 'DrawerIndent';

export const DrawerIndentBackground = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDrawer.IndentBackground> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseDrawer.IndentBackground
    ref={ref}
    data-slot="drawer-indent-background"
    className={composeClassName('absolute inset-0 bg-neutral/90', className)}
    {...props}
  />
);
DrawerIndentBackground.displayName = 'DrawerIndentBackground';

function DrawerComponent<Payload = unknown>(
  {
    open,
    defaultOpen,
    onOpenChange,
    onOpenChangeComplete,
    trigger,
    title,
    description,
    children,
    footer,
    swipeDirection = 'right',
    size = 'md',
    snapPoints,
    snapToSequentialPoints,
    snapPoint,
    defaultSnapPoint,
    onSnapPointChange,
    modal = true,
    disablePointerDismissal,
    actionsRef,
    handle,
    triggerId,
    defaultTriggerId,
    initialFocus,
    finalFocus,
    showBackdrop,
    showCloseButton = true,
    showHandle = true,
    flush = false,
    virtualKeyboardAware = false,
    keepMounted,
    container,
    className,
    popupClassName,
    backdropClassName,
    viewportClassName,
    ref,
    ...props
  }: DrawerProps<Payload> & { ref?: React.Ref<HTMLDivElement> }
): React.JSX.Element {
  const hasSnapPoints = Boolean(snapPoints && snapPoints.length > 0);
  const shouldRenderBackdrop = showBackdrop ?? modal !== false;

  const combinedPopupClassName = React.useMemo<BaseDrawer.Popup.Props['className']>(
    () =>
      typeof popupClassName === 'function' || typeof className === 'function'
        ? (state) =>
            cn(
              typeof popupClassName === 'function' ? popupClassName(state) : popupClassName,
              typeof className === 'function' ? className(state) : className
            )
        : cn(popupClassName, className) || undefined,
    [popupClassName, className]
  );

  const isCompound = !title && !description && !trigger && footer === undefined;
  const compoundPopupProps = Object.keys(props).length > 0 ? props : undefined;
  const drawerConfigContextValue = React.useMemo<DrawerConfigContextValue>(
    () => ({ swipeDirection, size, modal, hasSnapPoints, flush, showBackdrop, showHandle }),
    [swipeDirection, size, modal, hasSnapPoints, flush, showBackdrop, showHandle]
  );
  const drawerPopupContextValue = React.useMemo<DrawerPopupContextValue>(
    () => ({
      popupRef: ref,
      popupClassName: combinedPopupClassName,
      popupProps: compoundPopupProps,
    }),
    [ref, combinedPopupClassName, compoundPopupProps]
  );

  // If used as pure headless compound root without shorthand config
  if (isCompound) {
    const compoundRootNode = (
      <BaseDrawer.Root<Payload>
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        swipeDirection={swipeDirection}
        snapPoints={snapPoints}
        snapToSequentialPoints={snapToSequentialPoints}
        snapPoint={snapPoint}
        defaultSnapPoint={defaultSnapPoint}
        onSnapPointChange={onSnapPointChange}
        modal={modal}
        disablePointerDismissal={disablePointerDismissal}
        actionsRef={actionsRef}
        handle={handle}
        triggerId={triggerId}
        defaultTriggerId={defaultTriggerId}
      >
        {children}
      </BaseDrawer.Root>
    );

    return (
      <DrawerConfigContext.Provider value={drawerConfigContextValue}>
        <DrawerPopupContext.Provider value={drawerPopupContextValue}>
          {virtualKeyboardAware ? (
            <BaseDrawer.VirtualKeyboardProvider>
              {compoundRootNode}
            </BaseDrawer.VirtualKeyboardProvider>
          ) : (
            compoundRootNode
          )}
        </DrawerPopupContext.Provider>
      </DrawerConfigContext.Provider>
    );
  }

  return (
    <DrawerConfigContext.Provider value={drawerConfigContextValue}>
      <BaseDrawer.Root<Payload>
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        swipeDirection={swipeDirection}
        snapPoints={snapPoints}
        snapToSequentialPoints={snapToSequentialPoints}
        snapPoint={snapPoint}
        defaultSnapPoint={defaultSnapPoint}
        onSnapPointChange={onSnapPointChange}
        modal={modal}
        disablePointerDismissal={disablePointerDismissal}
        actionsRef={actionsRef}
        handle={handle}
        triggerId={triggerId}
        defaultTriggerId={defaultTriggerId}
      >
        {(renderProps) => {
          const portalNode = (
            <DrawerPortal container={container} keepMounted={keepMounted}>
              {shouldRenderBackdrop && <DrawerBackdrop className={backdropClassName} />}
              <DrawerViewport
                swipeDirection={swipeDirection}
                modal={modal}
                className={viewportClassName}
              >
                <DrawerPopup
                  ref={ref}
                  swipeDirection={swipeDirection}
                  size={size}
                  hasSnapPoints={hasSnapPoints}
                  flush={flush}
                  initialFocus={initialFocus}
                  finalFocus={finalFocus}
                  className={combinedPopupClassName}
                  {...props}
                >
                  <DrawerContent className="flex flex-col h-full min-h-0">
                    {showHandle && swipeDirection === 'down' && (
                      <DrawerHandlePill className={cn(flush ? 'mt-2 mb-1' : 'mt-3 mb-0')} />
                    )}
                    <DrawerHeader
                      className={cn(
                        !flush && showHandle && swipeDirection === 'down' && 'pt-2'
                      )}
                    >
                      <DrawerTitle className={cn(!title && 'sr-only')}>
                        {title || 'Panel'}
                      </DrawerTitle>
                      {showCloseButton && <DrawerCloseButton aria-label="Close drawer" />}
                      {description && <DrawerDescription>{description}</DrawerDescription>}
                    </DrawerHeader>
                    <DrawerBody>
                      {typeof children === 'function' ? children(renderProps) : children}
                    </DrawerBody>
                    {footer !== undefined ? (
                      footer ? <DrawerFooter className="block">{footer}</DrawerFooter> : null
                    ) : (
                      <DrawerFooter>
                        <BaseDrawer.Close
                          data-slot="drawer-close"
                          render={
                            <Button variant="outline" colorRole="neutral" size="sm">
                              Close
                            </Button>
                          }
                        />
                      </DrawerFooter>
                    )}
                  </DrawerContent>
                </DrawerPopup>
              </DrawerViewport>
            </DrawerPortal>
          );

          return (
            <>
              {trigger && (
                <BaseDrawer.Trigger
                  data-slot="drawer-trigger"
                  render={React.isValidElement(trigger) ? trigger : undefined}
                  nativeButton={resolveNativeButton(trigger)}
                  className={!React.isValidElement(trigger) ? 'inline-flex cursor-pointer' : undefined}
                >
                  {!React.isValidElement(trigger) ? trigger : undefined}
                </BaseDrawer.Trigger>
              )}
              {virtualKeyboardAware ? (
                <BaseDrawer.VirtualKeyboardProvider>{portalNode}</BaseDrawer.VirtualKeyboardProvider>
              ) : (
                portalNode
              )}
            </>
          );
        }}
      </BaseDrawer.Root>
    </DrawerConfigContext.Provider>
  );
}

DrawerComponent.displayName = 'Drawer';

// Compound export mapping Base UI primitives
export const Drawer = Object.assign(DrawerComponent, {
  Root: DrawerRoot,
  Trigger: DrawerTrigger,
  Portal: DrawerPortal,
  Backdrop: DrawerBackdrop,
  Overlay: DrawerOverlay,
  Viewport: DrawerViewport,
  Popup: DrawerPopup,
  Content: DrawerContent,
  Panel: DrawerPanel,
  Header: DrawerHeader,
  Body: DrawerBody,
  Footer: DrawerFooter,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Close: DrawerClose,
  CloseButton: DrawerCloseButton,
  HandlePill: DrawerHandlePill,
  SwipeArea: DrawerSwipeArea,
  Indent: DrawerIndent,
  IndentBackground: DrawerIndentBackground,
  VirtualKeyboardProvider: BaseDrawer.VirtualKeyboardProvider,
  Provider: BaseDrawer.Provider,
  createHandle: BaseDrawer.createHandle,
  Handle: BaseDrawer.Handle,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseDrawer };

export const DrawerVirtualKeyboardProvider = BaseDrawer.VirtualKeyboardProvider;
export const DrawerProvider = BaseDrawer.Provider;
export const DrawerHandle = BaseDrawer.Handle;
export const createDrawerHandle = BaseDrawer.createHandle;

export default Drawer;
