'use client';

import * as React from 'react';
import { Popover as BasePopover } from '@base-ui/react/popover';
import { buttonVariants } from './button';
import { ScrollArea } from './scroll-area';
import { cn, composeClassName, resolveNativeButton } from '@/lib/utils';

export type PopoverSize = 'auto' | 'sm' | 'md' | 'lg';

export const popoverSizeClasses: Record<PopoverSize, string> = {
  auto: 'w-auto',
  sm: 'w-64',
  md: 'w-80',
  lg: 'w-96',
};

interface PopoverContextValue {
  openOnHover?: boolean;
  delay?: number;
  closeDelay?: number;
  modal?: boolean | 'trap-focus';
  anchor?: BasePopover.Positioner.Props['anchor'];
  size?: PopoverSize;
  side?: BasePopover.Positioner.Props['side'];
  align?: BasePopover.Positioner.Props['align'];
  sideOffset?: BasePopover.Positioner.Props['sideOffset'];
  alignOffset?: BasePopover.Positioner.Props['alignOffset'];
  showBackdrop?: boolean;
}

const PopoverContext = React.createContext<PopoverContextValue>({});
export const usePopoverContext = () => React.useContext(PopoverContext);

const PopoverPortalScopeContext = React.createContext(false);

export interface PopoverProps<Payload = unknown> {
  label?: React.ReactNode;
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: BasePopover.Root.Props<Payload>['children'];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails: BasePopover.Root.ChangeEventDetails) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  modal?: boolean | 'trap-focus';
  openOnHover?: boolean;
  delay?: number;
  closeDelay?: number;
  side?: BasePopover.Positioner.Props['side'];
  align?: BasePopover.Positioner.Props['align'];
  sideOffset?: BasePopover.Positioner.Props['sideOffset'];
  alignOffset?: BasePopover.Positioner.Props['alignOffset'];
  anchor?: BasePopover.Positioner.Props['anchor'];
  positionMethod?: BasePopover.Positioner.Props['positionMethod'];
  sticky?: BasePopover.Positioner.Props['sticky'];
  collisionPadding?: BasePopover.Positioner.Props['collisionPadding'];
  collisionBoundary?: BasePopover.Positioner.Props['collisionBoundary'];
  collisionAvoidance?: BasePopover.Positioner.Props['collisionAvoidance'];
  arrowPadding?: BasePopover.Positioner.Props['arrowPadding'];
  disableAnchorTracking?: BasePopover.Positioner.Props['disableAnchorTracking'];
  initialFocus?: BasePopover.Popup.Props['initialFocus'];
  finalFocus?: BasePopover.Popup.Props['finalFocus'];
  actionsRef?: React.RefObject<BasePopover.Root.Actions | null>;
  handle?: BasePopover.Handle<Payload>;
  triggerId?: string | null;
  defaultTriggerId?: string | null;
  showArrow?: boolean;
  showCloseButton?: boolean;
  showBackdrop?: boolean;
  size?: PopoverSize;
  closeLabel?: string;
  portal?: boolean;
  container?: BasePopover.Portal.Props['container'];
  keepMounted?: boolean;
  backdropClassName?: BasePopover.Backdrop.Props['className'];
  containerClassName?: BasePopover.Positioner.Props['className'];
  className?: BasePopover.Popup.Props['className'];
}

const POPOVER_PART = Symbol.for('eolas.popover.part');
const POPOVER_PART_NAMES = new Set([
  'PopoverTrigger',
  'PopoverContent',
  'PopoverPortal',
  'PopoverPositioner',
  'PopoverPopup',
]);

function hasPopoverCompoundChild(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some((child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return false;
    if (child.type === React.Fragment) {
      return hasPopoverCompoundChild(child.props.children);
    }
    if (
      child.type === BasePopover.Trigger ||
      child.type === BasePopover.Portal ||
      child.type === BasePopover.Positioner ||
      child.type === BasePopover.Popup
    ) {
      return true;
    }
    if (typeof child.type === 'object' || typeof child.type === 'function') {
      if (POPOVER_PART in child.type) return true;
      const maybeNamed = child.type as { displayName?: string };
      if (maybeNamed.displayName && POPOVER_PART_NAMES.has(maybeNamed.displayName)) {
        return true;
      }
    }
    return false;
  });
}

const basePositionerClasses =
  'z-50 max-w-[min(var(--available-width),calc(100vw-1rem))] outline-none transition-[top,left,right,bottom,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)] data-[instant]:transition-none motion-reduce:transition-none';

const basePopupClasses =
  'relative flex flex-col max-w-full max-h-[var(--available-height)] rounded bg-surface border border-outline-variant shadow-ambient focus:outline-none transition-[opacity,scale,width,height] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] origin-[var(--transform-origin)] data-[starting-style]:opacity-0 data-[starting-style]:scale-[var(--scale-medium)] data-[ending-style]:opacity-0 data-[ending-style]:scale-[var(--scale-medium)] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:scale-100 data-[instant]:transition-none data-[instant]:scale-100';

const PopoverPortalComponent = ({
  container,
  keepMounted,
  children,
  ref,
  ...props
}: BasePopover.Portal.Props & { ref?: React.Ref<HTMLDivElement> }) => (
  <PopoverPortalScopeContext.Provider value={Boolean(container)}>
    <BasePopover.Portal ref={ref} container={container} keepMounted={keepMounted} {...props}>
      {children}
    </BasePopover.Portal>
  </PopoverPortalScopeContext.Provider>
);
PopoverPortalComponent.displayName = 'PopoverPortal';
export const PopoverPortal = Object.assign(PopoverPortalComponent, { [POPOVER_PART]: true });

export const PopoverBackdrop = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BasePopover.Backdrop> & { ref?: React.Ref<HTMLDivElement> }) => {
  const isScoped = React.useContext(PopoverPortalScopeContext);
  return (
    <BasePopover.Backdrop
      ref={ref}
      data-slot="popover-backdrop"
      className={composeClassName(
        cn(
          isScoped ? 'absolute inset-0' : 'fixed inset-0 min-h-dvh supports-[-webkit-touch-callout:none]:absolute',
          'bg-on-surface/30 z-50 overscroll-contain transition-opacity duration-[var(--duration-fast)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 ease-[var(--ease-standard)] motion-reduce:transition-none'
        ),
        className
      )}
      {...props}
    />
  );
};
PopoverBackdrop.displayName = 'PopoverBackdrop';

const PopoverPositionerComponent = ({
  className,
  anchor,
  sideOffset = 8,
  collisionPadding = 8,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof BasePopover.Positioner> & {
  ref?: React.Ref<HTMLDivElement>;
}) => {
  const popoverContext = usePopoverContext();
  return (
    <BasePopover.Positioner
      ref={ref}
      data-slot="popover-positioner"
      anchor={anchor ?? popoverContext.anchor}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      className={composeClassName(basePositionerClasses, className)}
      {...props}
    />
  );
};
PopoverPositionerComponent.displayName = 'PopoverPositioner';
export const PopoverPositioner = Object.assign(PopoverPositionerComponent, {
  [POPOVER_PART]: true,
});

const PopoverPopupComponent = ({
  className,
  size,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof BasePopover.Popup> & {
  size?: PopoverSize;
  ref?: React.Ref<HTMLDivElement>;
}) => {
  const { size: contextSize } = usePopoverContext();
  const resolvedSize = size ?? contextSize ?? 'md';
  return (
    <BasePopover.Popup
      ref={ref}
      data-slot="popover-content"
      className={composeClassName(
        cn(basePopupClasses, popoverSizeClasses[resolvedSize]),
        className
      )}
      {...props}
    />
  );
};
PopoverPopupComponent.displayName = 'PopoverPopup';
export const PopoverPopup = Object.assign(PopoverPopupComponent, { [POPOVER_PART]: true });

export function PopoverRoot<Payload = unknown>({
  modal = false,
  ...props
}: BasePopover.Root.Props<Payload>): React.JSX.Element {
  const popoverContextValue = React.useMemo(() => ({ modal }), [modal]);
  return (
    <PopoverContext.Provider value={popoverContextValue}>
      <BasePopover.Root<Payload> modal={modal} {...props} />
    </PopoverContext.Provider>
  );
}

export function PopoverComponent<Payload = unknown>(
  {
    label,
    trigger,
    title,
    description,
    children,
    open,
    defaultOpen,
    onOpenChange,
    onOpenChangeComplete,
    modal = false,
    openOnHover = false,
    delay = 150,
    closeDelay = 0,
    side,
    align,
    sideOffset = 8,
    alignOffset,
    anchor,
    positionMethod,
    sticky,
    collisionPadding = 8,
    collisionBoundary,
    collisionAvoidance,
    arrowPadding,
    disableAnchorTracking,
    initialFocus,
    finalFocus,
    actionsRef,
    handle,
    triggerId,
    defaultTriggerId,
    showArrow = true,
    showCloseButton = false,
    showBackdrop,
    size = 'md',
    closeLabel = 'Close',
    portal = true,
    container,
    keepMounted,
    backdropClassName,
    containerClassName,
    className,
    ref,
  }: PopoverProps<Payload> & { ref?: React.Ref<HTMLDivElement> }
): React.JSX.Element {
  const generatedId = React.useId();
  const popoverId = `popover-${generatedId}`;

  const isCompoundUsage = React.useMemo(() => {
    if (trigger !== undefined) return false;
    if (typeof children === 'function') return false;
    if (hasPopoverCompoundChild(children)) return true;
    if (anchor !== undefined) return false;
    if (!title && !description) return true;
    return false;
  }, [trigger, anchor, title, description, children]);

  const popoverContextValue = React.useMemo(
    () => ({
      openOnHover,
      delay,
      closeDelay,
      modal,
      anchor,
      size,
      side,
      align,
      sideOffset,
      alignOffset,
      showBackdrop,
    }),
    [openOnHover, delay, closeDelay, modal, anchor, size, side, align, sideOffset, alignOffset, showBackdrop]
  );

  const triggerElementId =
    React.isValidElement<{ id?: string }>(trigger) && typeof trigger.props.id === 'string'
      ? trigger.props.id
      : undefined;
  const resolvedTriggerId = triggerElementId ?? (label ? popoverId : undefined);

  // If used as a composable compound root (<Popover open={...}><PopoverTrigger /><PopoverContent /></Popover>)
  if (isCompoundUsage) {
    return (
      <PopoverContext.Provider value={popoverContextValue}>
        <BasePopover.Root<Payload>
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          modal={modal}
          actionsRef={actionsRef}
          handle={handle}
          triggerId={triggerId}
          defaultTriggerId={defaultTriggerId}
        >
          {children}
        </BasePopover.Root>
      </PopoverContext.Provider>
    );
  }

  const shouldRenderBackdrop = showBackdrop ?? modal === true;
  const needsFocusTrapClose = modal === true || modal === 'trap-focus';

  const renderContentNode = (renderProps: { payload: Payload | undefined }) => (
    <PopoverPositioner
      anchor={anchor}
      side={side}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      positionMethod={positionMethod}
      sticky={sticky}
      collisionPadding={collisionPadding}
      collisionBoundary={collisionBoundary}
      collisionAvoidance={collisionAvoidance}
      arrowPadding={arrowPadding}
      disableAnchorTracking={disableAnchorTracking}
      className={containerClassName}
    >
      <PopoverPopup
        ref={ref}
        size={size}
        initialFocus={initialFocus}
        finalFocus={finalFocus}
        className={className}
      >
        {showArrow && <PopoverArrow />}
        <ScrollArea
          data-slot="popover-body"
          className="min-h-0 flex-[0_1_auto]"
          viewportClassName="overscroll-contain"
          contentClassName="p-5"
        >
          {title && (
            <BasePopover.Title data-slot="popover-title" className="font-heading text-base font-bold text-on-surface mb-1.5">
              {title}
            </BasePopover.Title>
          )}
          {description && (
            <BasePopover.Description data-slot="popover-description" className="font-sans text-base text-on-surface-variant mb-3 leading-relaxed">
              {description}
            </BasePopover.Description>
          )}
          <div className="font-sans text-base text-on-surface-variant leading-relaxed">
            {typeof children === 'function' ? children(renderProps) : children}
          </div>
          {showCloseButton ? (
            <div className="mt-4 pt-3 border-t border-outline-variant flex justify-end">
              <BasePopover.Close
                data-slot="popover-close"
                className={buttonVariants({ variant: 'outline', colorRole: 'neutral', size: 'sm' })}
              >
                {closeLabel}
              </BasePopover.Close>
            </div>
          ) : needsFocusTrapClose ? (
            <BasePopover.Close className="sr-only">{closeLabel}</BasePopover.Close>
          ) : null}
        </ScrollArea>
      </PopoverPopup>
    </PopoverPositioner>
  );

  const rootContent = (
    <PopoverContext.Provider value={popoverContextValue}>
      <BasePopover.Root<Payload>
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        modal={modal}
        actionsRef={actionsRef}
        handle={handle}
        triggerId={triggerId}
        defaultTriggerId={defaultTriggerId}
      >
        {(renderProps) => (
          <>
            {trigger !== undefined && (
              <BasePopover.Trigger
                id={resolvedTriggerId}
                data-slot="popover-trigger"
                render={React.isValidElement(trigger) ? trigger : undefined}
                nativeButton={resolveNativeButton(trigger)}
                openOnHover={openOnHover}
                delay={delay}
                closeDelay={closeDelay}
              >
                {!React.isValidElement(trigger) ? trigger : undefined}
              </BasePopover.Trigger>
            )}
            {portal ? (
              <PopoverPortal container={container} keepMounted={keepMounted}>
                {shouldRenderBackdrop && <PopoverBackdrop className={backdropClassName} />}
                {renderContentNode(renderProps)}
              </PopoverPortal>
            ) : (
              renderContentNode(renderProps)
            )}
          </>
        )}
      </BasePopover.Root>
    </PopoverContext.Provider>
  );

  if (label) {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor={triggerElementId ?? popoverId} className="font-label text-xs font-semibold text-on-surface-variant cursor-pointer select-none">
          {label}
        </label>
        {rootContent}
      </div>
    );
  }

  return rootContent;
}

export interface PopoverArrowProps
  extends React.ComponentPropsWithoutRef<typeof BasePopover.Arrow> {}

export const PopoverArrow = ({ className, children, ref, ...props }: PopoverArrowProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BasePopover.Arrow
      ref={ref}
      data-slot="popover-arrow"
      className={composeClassName(
        cn(
          'z-10 data-[side=top]:bottom-[-5px] data-[side=bottom]:top-[-5px] data-[side=left]:right-[-7.5px] data-[side=right]:left-[-7.5px] data-[side=inline-start]:end-[-7.5px] data-[side=inline-end]:start-[-7.5px]',
          'data-[side=top]:rotate-180 data-[side=left]:rotate-90 data-[side=right]:-rotate-90 data-[side=inline-start]:rotate-90 rtl:data-[side=inline-start]:-rotate-90 data-[side=inline-end]:-rotate-90 rtl:data-[side=inline-end]:rotate-90'
        ),
        className
      )}
      {...props}
    >
      {children ?? (
        <svg
          width="10"
          height="5"
          viewBox="0 0 10 5"
          className="block fill-surface stroke-outline-variant"
          aria-hidden="true"
        >
          <path d="M0 5 L5 0 L10 5" />
        </svg>
      )}
    </BasePopover.Arrow>
  );
PopoverArrow.displayName = 'PopoverArrow';

export interface PopoverContentProps
  extends React.ComponentPropsWithoutRef<typeof BasePopover.Popup> {
  side?: BasePopover.Positioner.Props['side'];
  align?: BasePopover.Positioner.Props['align'];
  sideOffset?: BasePopover.Positioner.Props['sideOffset'];
  alignOffset?: BasePopover.Positioner.Props['alignOffset'];
  anchor?: BasePopover.Positioner.Props['anchor'];
  positionMethod?: BasePopover.Positioner.Props['positionMethod'];
  sticky?: BasePopover.Positioner.Props['sticky'];
  collisionPadding?: BasePopover.Positioner.Props['collisionPadding'];
  collisionBoundary?: BasePopover.Positioner.Props['collisionBoundary'];
  collisionAvoidance?: BasePopover.Positioner.Props['collisionAvoidance'];
  arrowPadding?: BasePopover.Positioner.Props['arrowPadding'];
  disableAnchorTracking?: BasePopover.Positioner.Props['disableAnchorTracking'];
  showArrow?: boolean;
  showBackdrop?: boolean;
  size?: PopoverSize;
  scrollable?: boolean;
  backdropClassName?: BasePopover.Backdrop.Props['className'];
  containerClassName?: BasePopover.Positioner.Props['className'];
  portal?: boolean;
  container?: BasePopover.Portal.Props['container'];
  keepMounted?: boolean;
}

const PopoverContentComponent = ({
  className,
  children,
  side,
  align,
  sideOffset,
  alignOffset,
  anchor,
  positionMethod,
  sticky,
  collisionPadding = 8,
  collisionBoundary,
  collisionAvoidance,
  arrowPadding,
  disableAnchorTracking,
  showArrow = true,
  showBackdrop,
  size,
  scrollable = true,
  backdropClassName,
  containerClassName,
  portal = true,
  container,
  keepMounted,
  ref,
  ...props
}: PopoverContentProps & { ref?: React.Ref<HTMLDivElement> }) => {
      const {
        modal,
        side: contextSide,
        align: contextAlign,
        sideOffset: contextSideOffset,
        alignOffset: contextAlignOffset,
        showBackdrop: contextShowBackdrop,
        size: contextSize,
      } = usePopoverContext();
      const resolvedShowBackdrop = showBackdrop ?? contextShowBackdrop ?? modal === true;
      const resolvedSize = size ?? contextSize ?? 'md';
      const childList = React.Children.toArray(children);
      const arrowChildren: React.ReactNode[] = [];
      const bodyChildren: React.ReactNode[] = [];

      for (const child of childList) {
        if (
          React.isValidElement(child) &&
          (child.type === PopoverArrow || child.type === BasePopover.Arrow)
        ) {
          arrowChildren.push(child);
        } else {
          bodyChildren.push(child);
        }
      }

      const content = (
        <PopoverPositioner
          anchor={anchor}
          side={side ?? contextSide}
          align={align ?? contextAlign}
          sideOffset={sideOffset ?? contextSideOffset ?? 8}
          alignOffset={alignOffset ?? contextAlignOffset}
          positionMethod={positionMethod}
          sticky={sticky}
          collisionPadding={collisionPadding}
          collisionBoundary={collisionBoundary}
          collisionAvoidance={collisionAvoidance}
          arrowPadding={arrowPadding}
          disableAnchorTracking={disableAnchorTracking}
          className={containerClassName}
        >
          <PopoverPopup
            ref={ref}
            size={resolvedSize}
            className={className}
            {...props}
          >
            {arrowChildren.length > 0 ? arrowChildren : showArrow ? <PopoverArrow /> : null}
            {scrollable ? (
              <ScrollArea
                data-slot="popover-body"
                className="min-h-0 flex-[0_1_auto]"
                viewportClassName="overscroll-contain"
                contentClassName="p-5"
              >
                {bodyChildren}
              </ScrollArea>
            ) : (
              bodyChildren
            )}
          </PopoverPopup>
        </PopoverPositioner>
      );

      if (!portal) {
        return content;
      }

      return (
        <PopoverPortal container={container} keepMounted={keepMounted}>
          {resolvedShowBackdrop && <PopoverBackdrop className={backdropClassName} />}
          {content}
        </PopoverPortal>
      );
};
PopoverContentComponent.displayName = 'PopoverContent';
export const PopoverContent = Object.assign(PopoverContentComponent, { [POPOVER_PART]: true });

export type PopoverTriggerProps<Payload = unknown> = BasePopover.Trigger.Props<Payload>;

function PopoverTriggerComponent<Payload = unknown>({
  className,
  children,
  openOnHover,
  delay,
  closeDelay,
  render,
  nativeButton,
  ref,
  ...props
}: PopoverTriggerProps<Payload> & { ref?: React.Ref<HTMLButtonElement> }): React.JSX.Element {
  const context = usePopoverContext();
  const resolvedOpenOnHover = openOnHover ?? context.openOnHover;
  const resolvedDelay = delay ?? context.delay ?? (resolvedOpenOnHover ? 150 : undefined);
  const resolvedCloseDelay = closeDelay ?? context.closeDelay;

  return (
    <BasePopover.Trigger
      ref={ref}
      data-slot="popover-trigger"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      openOnHover={resolvedOpenOnHover}
      {...(resolvedDelay !== undefined ? { delay: resolvedDelay } : {})}
      {...(resolvedCloseDelay !== undefined ? { closeDelay: resolvedCloseDelay } : {})}
      className={className}
      {...props}
    >
      {children}
    </BasePopover.Trigger>
  );
}
PopoverTriggerComponent.displayName = 'PopoverTrigger';
export const PopoverTrigger = Object.assign(PopoverTriggerComponent, { [POPOVER_PART]: true });

export const PopoverHeader = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div
      ref={ref}
      data-slot="popover-header"
      className={cn('flex flex-col gap-1 text-start mb-3', className)}
      {...props}
    />
  );
PopoverHeader.displayName = 'PopoverHeader';

export const PopoverTitle = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BasePopover.Title> & { ref?: React.Ref<HTMLHeadingElement> }) => (
  <BasePopover.Title
    ref={ref}
    data-slot="popover-title"
    className={composeClassName('font-heading text-base font-bold text-on-surface mb-1.5', className)}
    {...props}
  />
);
PopoverTitle.displayName = 'PopoverTitle';

export const PopoverDescription = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BasePopover.Description> & { ref?: React.Ref<HTMLParagraphElement> }) => (
  <BasePopover.Description
    ref={ref}
    data-slot="popover-description"
    className={composeClassName('font-sans text-base text-on-surface-variant mb-3 leading-relaxed', className)}
    {...props}
  />
);
PopoverDescription.displayName = 'PopoverDescription';

export const PopoverClose = ({ className, render, nativeButton, ref, ...props }: React.ComponentPropsWithoutRef<typeof BasePopover.Close> & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BasePopover.Close
    ref={ref}
    data-slot="popover-close"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    className={
      render
        ? className
        : composeClassName(
            buttonVariants({ variant: 'outline', colorRole: 'neutral', size: 'sm' }),
            className
          )
    }
    {...props}
  />
);
PopoverClose.displayName = 'PopoverClose';

export const PopoverViewport = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BasePopover.Viewport> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BasePopover.Viewport
    ref={ref}
    data-slot="popover-viewport"
    className={composeClassName('relative size-full overflow-hidden rounded-[inherit]', className)}
    {...props}
  />
);
PopoverViewport.displayName = 'PopoverViewport';

// Compound export mapping Base UI primitives
export const Popover = Object.assign(PopoverComponent, {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Portal: PopoverPortal,
  Positioner: PopoverPositioner,
  Popup: PopoverPopup,
  Content: PopoverContent,
  Header: PopoverHeader,
  Arrow: PopoverArrow,
  Backdrop: PopoverBackdrop,
  Viewport: PopoverViewport,
  Title: PopoverTitle,
  Description: PopoverDescription,
  Close: PopoverClose,
  createHandle: BasePopover.createHandle,
  Handle: BasePopover.Handle,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BasePopover };
export const createPopoverHandle = BasePopover.createHandle;
export const PopoverHandle = BasePopover.Handle;

export default Popover;
