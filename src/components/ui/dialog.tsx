'use client';

import * as React from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { Button } from './button';
import { Icon } from './icon';
import { ScrollArea } from './scroll-area';
import { cn, composeClassName, resolveNativeButton } from '@/lib/utils';

export type DialogSize =
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | '5xl'
  | 'fullscreen'
  | (string & {});

interface DialogContextValue {
  modal: boolean | 'trap-focus';
  size?: DialogSize;
  flush?: boolean;
  scroll?: 'inside' | 'outside';
}

const DialogContext = React.createContext<DialogContextValue>({ modal: true });
const DialogPortalScopeContext = React.createContext(false);
const DialogPopupLayoutContext = React.createContext<{
  flush: boolean;
  scroll: 'inside' | 'outside';
}>({ flush: false, scroll: 'inside' });

export interface DialogProps<Payload = unknown> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails: BaseDialog.Root.ChangeEventDetails) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  modal?: boolean | 'trap-focus';
  disablePointerDismissal?: boolean;
  handle?: BaseDialog.Handle<Payload>;
  actionsRef?: React.RefObject<BaseDialog.Root.Actions | null>;
  triggerId?: string | null;
  defaultTriggerId?: string | null;
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: BaseDialog.Root.Props<Payload>['children'];
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  closeOnConfirm?: boolean;
  size?: DialogSize;
  /** Removes popup padding; when paired with `size="fullscreen"`, renders an edge-to-edge `h-dvh` viewport modal without outer margins, border, or radius. Callers should still provide a visible or `sr-only` `<DialogTitle>`. */
  flush?: boolean;
  scroll?: 'inside' | 'outside';
  footer?: React.ReactNode;
  initialFocus?: BaseDialog.Popup.Props['initialFocus'];
  finalFocus?: BaseDialog.Popup.Props['finalFocus'];
  showBackdrop?: boolean;
  keepMounted?: boolean;
  container?: BaseDialog.Portal.Props['container'];
  containerClassName?: BaseDialog.Viewport.Props['className'];
  backdropClassName?: BaseDialog.Backdrop.Props['className'];
  className?: BaseDialog.Popup.Props['className'];
}

export const dialogSizeClasses: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  fullscreen: 'max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] h-full',
};

export const DialogPortal = ({ container, keepMounted, children, ref, ...props }: BaseDialog.Portal.Props & { ref?: React.Ref<HTMLDivElement> }) => (
    <DialogPortalScopeContext.Provider value={Boolean(container)}>
      <BaseDialog.Portal ref={ref} container={container} keepMounted={keepMounted} {...props}>
        {children}
      </BaseDialog.Portal>
    </DialogPortalScopeContext.Provider>
  );
DialogPortal.displayName = 'DialogPortal';

export const DialogBackdrop = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDialog.Backdrop> & { ref?: React.Ref<HTMLDivElement> }) => {
  const isScoped = React.useContext(DialogPortalScopeContext);
  return (
    <BaseDialog.Backdrop
      ref={ref}
      data-slot="dialog-overlay"
      className={composeClassName(
        cn(
          isScoped ? 'absolute inset-0' : 'fixed inset-0 min-h-dvh supports-[-webkit-touch-callout:none]:absolute',
          'bg-on-surface/40 z-50 overflow-hidden overscroll-contain transition-opacity duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 ease-[var(--ease-standard)] motion-reduce:transition-none'
        ),
        className
      )}
      {...props}
    />
  );
};
DialogBackdrop.displayName = 'DialogBackdrop';

export interface DialogViewportProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Viewport> {
  scroll?: 'inside' | 'outside';
  flush?: boolean;
  size?: DialogSize;
  modal?: boolean | 'trap-focus';
}

export const DialogViewport = ({ className, scroll: scrollProp, flush: flushProp, size: sizeProp, modal, children, ref, ...props }: DialogViewportProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const {
      modal: contextModal,
      scroll: contextScroll,
      flush: contextFlush,
      size: contextSize,
    } = React.useContext(DialogContext);
    const isScoped = React.useContext(DialogPortalScopeContext);
    const resolvedModal = modal ?? contextModal;
    const resolvedScroll = scrollProp ?? contextScroll ?? 'inside';
    const resolvedFlush = flushProp ?? contextFlush ?? false;
    const resolvedSize = sizeProp ?? contextSize ?? 'md';
    const isOutsideScroll = resolvedScroll === 'outside';
    const isEdgeToEdge = resolvedFlush && resolvedSize === 'fullscreen';

    if (isOutsideScroll) {
      return (
        <BaseDialog.Viewport
          ref={ref}
          data-slot="dialog-viewport"
          className={composeClassName(
            cn(
              'group/dialog',
              isScoped ? 'absolute inset-0 z-50' : 'fixed inset-0 z-50',
              resolvedModal === false && 'pointer-events-none'
            ),
            className
          )}
          {...props}
        >
          <ScrollArea
            className="h-full min-h-0 group-data-[ending-style]/dialog:pointer-events-none"
            viewportClassName="h-full overscroll-contain group-data-[ending-style]/dialog:pointer-events-none"
            contentClassName={cn(
              'flex min-h-full items-start justify-center',
              isEdgeToEdge ? 'p-0' : 'p-4'
            )}
          >
            {children}
          </ScrollArea>
        </BaseDialog.Viewport>
      );
    }

    return (
      <BaseDialog.Viewport
        ref={ref}
        data-slot="dialog-viewport"
        className={composeClassName(
          cn(
            'group/dialog',
            isScoped ? 'absolute inset-0 z-50' : 'fixed inset-0 z-50',
            isEdgeToEdge ? 'p-0' : 'p-4',
            'flex items-center justify-center',
            resolvedModal === false && 'pointer-events-none'
          ),
          className
        )}
        {...props}
      >
        {children}
      </BaseDialog.Viewport>
    );
  };
DialogViewport.displayName = 'DialogViewport';

export interface DialogPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> {
  size?: DialogSize;
  flush?: boolean;
  scroll?: 'inside' | 'outside';
}

export const DialogPopup = ({ className, size: sizeProp, flush: flushProp, scroll: scrollProp, children, ref, ...props }: DialogPopupProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const { size: contextSize, flush: contextFlush, scroll: contextScroll } = React.useContext(DialogContext);
    const resolvedSize = sizeProp ?? contextSize ?? 'md';
    const resolvedFlush = flushProp ?? contextFlush ?? false;
    const resolvedScroll = scrollProp ?? contextScroll ?? 'inside';
    const isOutsideScroll = resolvedScroll === 'outside';
    const isEdgeToEdge = resolvedFlush && resolvedSize === 'fullscreen';
    const popupLayoutValue = React.useMemo(
      () => ({ flush: resolvedFlush, scroll: resolvedScroll }),
      [resolvedFlush, resolvedScroll]
    );

    return (
      <BaseDialog.Popup
        ref={ref}
        data-slot="dialog-content"
        className={composeClassName(
          cn(
            'group/dialog-popup pointer-events-auto flex flex-col',
            isEdgeToEdge
              ? '@container relative w-full max-w-none h-dvh min-h-dvh max-h-dvh p-0 rounded-none bg-surface border-0 shadow-none overflow-y-auto has-[[data-slot=dialog-body]]:overflow-hidden overscroll-contain transition-[opacity] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 ease-[var(--ease-standard)] motion-reduce:transition-none'
              : cn(
                  '@container relative w-full rounded-lg bg-surface border border-outline-variant shadow-modal overscroll-contain transition-[opacity,scale] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[starting-style]:scale-[var(--scale-large)] data-[ending-style]:opacity-0 data-[ending-style]:scale-[var(--scale-large)] data-[nested-dialog-open]:scale-[0.97] data-[nested-dialog-open]:opacity-80 ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:scale-100',
                  resolvedFlush ? 'p-0' : 'p-6 has-[[data-slot=dialog-body]]:p-0',
                  isOutsideScroll
                    ? 'my-auto'
                    : 'max-h-[calc(100dvh-2rem)] overflow-y-auto has-[[data-slot=dialog-body]]:overflow-hidden',
                  dialogSizeClasses[resolvedSize] || dialogSizeClasses.md
                )
          ),
          className
        )}
        {...props}
      >
        {typeof children === 'function' ? (
          children
        ) : (
          <DialogPopupLayoutContext.Provider value={popupLayoutValue}>
            {children}
          </DialogPopupLayoutContext.Provider>
        )}
      </BaseDialog.Popup>
    );
  };
DialogPopup.displayName = 'DialogPopup';

export function DialogRoot<Payload = unknown>({
  modal = true,
  ...props
}: BaseDialog.Root.Props<Payload>): React.JSX.Element {
  const dialogContextValue = React.useMemo(() => ({ modal }), [modal]);
  return (
    <DialogContext.Provider value={dialogContextValue}>
      <BaseDialog.Root<Payload> modal={modal} {...props} />
    </DialogContext.Provider>
  );
}

function DialogComponent<Payload = unknown>({
  ref,
  ...rawProps
}: DialogProps<Payload> & { ref?: React.Ref<HTMLDivElement> }): React.JSX.Element {
  const isShorthand =
    'title' in rawProps ||
    'description' in rawProps ||
    'trigger' in rawProps ||
    'footer' in rawProps ||
    'onConfirm' in rawProps;

  const {
    open,
    defaultOpen,
    onOpenChange,
    onOpenChangeComplete,
    modal = true,
    disablePointerDismissal = false,
    handle,
    actionsRef,
    triggerId,
    defaultTriggerId,
    trigger,
    title,
    description,
    children,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    closeOnConfirm = true,
    size = 'md',
    flush = false,
    scroll = 'inside',
    footer,
    initialFocus,
    finalFocus,
    showBackdrop,
    keepMounted,
    container,
    containerClassName,
    backdropClassName,
    className,
  } = rawProps;

  const compoundContextValue = React.useMemo<DialogContextValue>(
    () => ({
      modal,
      size: 'size' in rawProps ? size : undefined,
      flush: 'flush' in rawProps ? flush : undefined,
      scroll: 'scroll' in rawProps ? scroll : undefined,
    }),
    [modal, rawProps, size, flush, scroll]
  );

  // If used as composable compound root (<Dialog open={...}><DialogContent>...</DialogContent></Dialog>)
  if (!isShorthand) {
    return (
      <DialogContext.Provider value={compoundContextValue}>
        <BaseDialog.Root<Payload>
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          modal={modal}
          disablePointerDismissal={disablePointerDismissal}
          handle={handle}
          actionsRef={actionsRef}
          triggerId={triggerId}
          defaultTriggerId={defaultTriggerId}
        >
          {children}
        </BaseDialog.Root>
      </DialogContext.Provider>
    );
  }

  return (
    <DialogRoot<Payload>
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      modal={modal}
      disablePointerDismissal={disablePointerDismissal}
      handle={handle}
      actionsRef={actionsRef}
      triggerId={triggerId}
      defaultTriggerId={defaultTriggerId}
    >
      {(renderProps) => {
        const resolvedBody = typeof children === 'function' ? children(renderProps) : children;
        return (
          <>
            {trigger && (
              <BaseDialog.Trigger
                data-slot="dialog-trigger"
                render={React.isValidElement(trigger) ? trigger : undefined}
                nativeButton={resolveNativeButton(trigger)}
                className={!React.isValidElement(trigger) ? 'inline-flex cursor-pointer' : undefined}
              >
                {!React.isValidElement(trigger) ? trigger : undefined}
              </BaseDialog.Trigger>
            )}
            <DialogContent
              ref={ref}
              size={size}
              flush={flush}
              scroll={scroll}
              showCloseButton={true}
              showBackdrop={showBackdrop}
              keepMounted={keepMounted}
              container={container}
              containerClassName={containerClassName}
              backdropClassName={backdropClassName}
              initialFocus={initialFocus}
              finalFocus={finalFocus}
              className={className}
            >
              <DialogHeader>
                <DialogTitle className={cn(!title && 'sr-only')}>
                  {title || 'Dialog'}
                </DialogTitle>
                {description && (
                  <DialogDescription>
                    {description}
                  </DialogDescription>
                )}
              </DialogHeader>
              {resolvedBody !== null && resolvedBody !== undefined && (
                <DialogBody>
                  {resolvedBody}
                </DialogBody>
              )}
              {footer !== undefined ? (
                footer ? <DialogFooter>{footer}</DialogFooter> : null
              ) : (
                <DialogFooter>
                  <DialogClose
                    render={
                      <Button variant="outline" colorRole="neutral" size="md">
                        {cancelLabel}
                      </Button>
                    }
                  />
                  {onConfirm &&
                    (closeOnConfirm ? (
                      <DialogClose
                        render={
                          <Button
                            variant="filled"
                            colorRole="primary"
                            size="md"
                            onClick={() => {
                              onConfirm();
                            }}
                          >
                            {confirmLabel}
                          </Button>
                        }
                      />
                    ) : (
                      <Button
                        variant="filled"
                        colorRole="primary"
                        size="md"
                        onClick={() => {
                          onConfirm();
                        }}
                      >
                        {confirmLabel}
                      </Button>
                    ))}
                </DialogFooter>
              )}
            </DialogContent>
          </>
        );
      }}
    </DialogRoot>
  );
}

DialogComponent.displayName = 'Dialog';

const DialogContentContext = React.createContext<{ hasCloseButton: boolean }>({
  hasCloseButton: false,
});

export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> {
  size?: DialogSize;
  /** Removes popup padding; when paired with `size="fullscreen"`, renders an edge-to-edge `h-dvh` viewport modal without outer margins, border, or radius. Callers should still provide a visible or `sr-only` `<DialogTitle>`. */
  flush?: boolean;
  scroll?: 'inside' | 'outside';
  showCloseButton?: boolean;
  showBackdrop?: boolean;
  keepMounted?: boolean;
  container?: BaseDialog.Portal.Props['container'];
  containerClassName?: BaseDialog.Viewport.Props['className'];
  backdropClassName?: BaseDialog.Backdrop.Props['className'];
}

// Standard composable compound slots
export const DialogContent = (
    {
      className,
      children,
      size: sizeProp,
      flush: flushProp,
      scroll: scrollProp,
      showCloseButton = true,
      showBackdrop,
      keepMounted,
      container,
      containerClassName,
      backdropClassName,
      ref,
      ...props
    }: DialogContentProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const { modal, size: contextSize, flush: contextFlush, scroll: contextScroll } =
      React.useContext(DialogContext);
    const resolvedSize = sizeProp ?? contextSize ?? 'md';
    const resolvedFlush = flushProp ?? contextFlush ?? false;
    const resolvedScroll = scrollProp ?? contextScroll ?? 'inside';
    const shouldRenderBackdrop = showBackdrop ?? modal !== false;
    const contentContextValue = React.useMemo(
      () => ({ hasCloseButton: showCloseButton }),
      [showCloseButton]
    );

    return (
      <DialogPortal container={container} keepMounted={keepMounted}>
        {shouldRenderBackdrop && <DialogBackdrop className={backdropClassName} />}
        <DialogViewport
          scroll={resolvedScroll}
          flush={resolvedFlush}
          size={resolvedSize}
          modal={modal}
          className={containerClassName}
        >
          <DialogPopup
            ref={ref}
            size={resolvedSize}
            flush={resolvedFlush}
            scroll={resolvedScroll}
            className={className}
            {...props}
          >
            <DialogContentContext.Provider value={contentContextValue}>
              {children}
            </DialogContentContext.Provider>
            {showCloseButton && (
              <DialogClose className="absolute top-3 end-3 z-10" aria-label="Close dialog" />
            )}
          </DialogPopup>
        </DialogViewport>
      </DialogPortal>
    );
  };
DialogContent.displayName = 'DialogContent';

export type DialogTriggerProps<Payload = unknown> = BaseDialog.Trigger.Props<Payload>;

export function DialogTrigger<Payload = unknown>(
  { render, nativeButton, ref, ...props }: DialogTriggerProps<Payload> & { ref?: React.Ref<HTMLButtonElement> }
) {
  return (
    <BaseDialog.Trigger
      ref={ref}
      data-slot="dialog-trigger"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      {...props}
    />
  );
}
DialogTrigger.displayName = 'DialogTrigger';

export const DialogHeader = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => {
    const { hasCloseButton } = React.useContext(DialogContentContext);
    const { flush } = React.useContext(DialogPopupLayoutContext);
    return (
      <div
        ref={ref}
        data-slot="dialog-header"
        className={cn(
          'flex flex-col gap-1.5 text-start shrink-0 mb-4',
          !flush &&
            'group-has-[[data-slot=dialog-body]]/dialog-popup:px-6 group-has-[[data-slot=dialog-body]]/dialog-popup:pt-6 group-has-[[data-slot=dialog-body]]/dialog-popup:pb-4 group-has-[[data-slot=dialog-body]]/dialog-popup:mb-0',
          hasCloseButton &&
            (flush
              ? 'pe-12'
              : 'pe-12 group-has-[[data-slot=dialog-body]]/dialog-popup:pe-16'),
          className
        )}
        {...props}
      />
    );
  };
DialogHeader.displayName = 'DialogHeader';

export const DialogBody = ({ className, children, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => {
    const { flush, scroll } = React.useContext(DialogPopupLayoutContext);
    if (scroll === 'outside') {
      return (
        <div
          ref={ref}
          data-slot="dialog-body"
          className={cn(flush ? 'p-0' : 'px-6 py-2', className)}
          {...props}
        >
          {children}
        </div>
      );
    }
    return (
      <ScrollArea
        ref={ref}
        data-slot="dialog-body"
        className="flex-1 min-h-0"
        viewportClassName="overscroll-contain"
        contentClassName={cn(flush ? 'p-0' : 'px-6 py-2', className)}
        {...props}
      >
        {children}
      </ScrollArea>
    );
  };
DialogBody.displayName = 'DialogBody';

export const DialogFooter = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => {
    const { flush } = React.useContext(DialogPopupLayoutContext);
    return (
      <div
        ref={ref}
        data-slot="dialog-footer"
        className={cn(
          'flex flex-wrap items-center justify-end gap-3 shrink-0 mt-6',
          !flush &&
            'group-has-[[data-slot=dialog-body]]/dialog-popup:px-6 group-has-[[data-slot=dialog-body]]/dialog-popup:pb-6 group-has-[[data-slot=dialog-body]]/dialog-popup:pt-4 group-has-[[data-slot=dialog-body]]/dialog-popup:mt-0 group-has-[[data-slot=dialog-body]]/dialog-popup:border-t group-has-[[data-slot=dialog-body]]/dialog-popup:border-outline-variant',
          className
        )}
        {...props}
      />
    );
  };
DialogFooter.displayName = 'DialogFooter';

export const DialogTitle = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDialog.Title> & { ref?: React.Ref<HTMLHeadingElement> }) => (
  <BaseDialog.Title
    ref={ref}
    data-slot="dialog-title"
    className={composeClassName('text-headline-sm text-on-surface', className)}
    {...props}
  />
);
DialogTitle.displayName = 'DialogTitle';

export const DialogDescription = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDialog.Description> & { ref?: React.Ref<HTMLParagraphElement> }) => (
  <BaseDialog.Description
    ref={ref}
    data-slot="dialog-description"
    className={composeClassName('font-sans text-base text-on-surface-variant leading-relaxed text-pretty', className)}
    {...props}
  />
);
DialogDescription.displayName = 'DialogDescription';

export const DialogClose = ({ className, children, render, nativeButton, 'aria-label': ariaLabel, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseDialog.Close> & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BaseDialog.Close
    ref={ref}
    data-slot="dialog-close"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    aria-label={ariaLabel ?? (!render && !children ? 'Close dialog' : undefined)}
    className={
      render
        ? className
        : composeClassName(
            'size-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-on-surface-variant hover:bg-state-hover focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-offset-2 transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
            className
          )
    }
    {...props}
  >
    {children ?? (render ? undefined : <Icon name="close" size="md" aria-hidden="true" />)}
  </BaseDialog.Close>
);
DialogClose.displayName = 'DialogClose';

// Compound Base UI exports
export const Dialog = Object.assign(DialogComponent, {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Portal: DialogPortal,
  Backdrop: DialogBackdrop,
  Overlay: DialogBackdrop,
  Viewport: DialogViewport,
  Popup: DialogPopup,
  Content: DialogContent,
  Header: DialogHeader,
  Body: DialogBody,
  Footer: DialogFooter,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
  createHandle: BaseDialog.createHandle,
  Handle: BaseDialog.Handle,
});

export type { BaseDialog };
export const DialogOverlay = DialogBackdrop;
export const createDialogHandle = BaseDialog.createHandle;
export const DialogHandle = BaseDialog.Handle;

export default Dialog;
