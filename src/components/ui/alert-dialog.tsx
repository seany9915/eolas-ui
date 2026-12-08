'use client';

import * as React from 'react';
import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog';
import { Button, buttonVariants } from './button';
import { Icon } from './icon';
import { ScrollArea } from './scroll-area';
import { cn, composeClassName, resolveNativeButton } from '@/lib/utils';

export type AlertDialogSize = 'sm' | 'md';

export const alertDialogSizeClasses: Record<AlertDialogSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
};

const AlertDialogPortalScopeContext = React.createContext(false);
const AlertDialogConfigContext = React.createContext<{
  size?: AlertDialogSize;
  scroll?: 'inside' | 'outside';
}>({});

export interface AlertDialogProps<Payload = unknown> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails: BaseAlertDialog.Root.ChangeEventDetails) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  handle?: BaseAlertDialog.Handle<Payload>;
  actionsRef?: React.RefObject<BaseAlertDialog.Root.Actions | null>;
  triggerId?: string | null;
  defaultTriggerId?: string | null;
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: BaseAlertDialog.Root.Props<Payload>['children'];
  confirmLabel?: string;
  cancelLabel?: string;
  confirmDisabled?: boolean;
  confirmLoading?: boolean;
  cancelDisabled?: boolean;
  onConfirm?: () => void;
  closeOnConfirm?: boolean;
  size?: AlertDialogSize;
  scroll?: 'inside' | 'outside';
  initialFocus?: BaseAlertDialog.Popup.Props['initialFocus'];
  finalFocus?: BaseAlertDialog.Popup.Props['finalFocus'];
  keepMounted?: boolean;
  container?: BaseAlertDialog.Portal.Props['container'];
  containerClassName?: BaseAlertDialog.Viewport.Props['className'];
  backdropClassName?: BaseAlertDialog.Backdrop.Props['className'];
  className?: BaseAlertDialog.Popup.Props['className'];
}

export const AlertDialogPortal = ({ container, keepMounted, children, ref, ...props }: BaseAlertDialog.Portal.Props & { ref?: React.Ref<HTMLDivElement> }) => (
    <AlertDialogPortalScopeContext.Provider value={Boolean(container)}>
      <BaseAlertDialog.Portal ref={ref} container={container} keepMounted={keepMounted} {...props}>
        {children}
      </BaseAlertDialog.Portal>
    </AlertDialogPortalScopeContext.Provider>
  );
AlertDialogPortal.displayName = 'AlertDialogPortal';

export const AlertDialogBackdrop = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Backdrop> & { ref?: React.Ref<HTMLDivElement> }) => {
  const isScoped = React.useContext(AlertDialogPortalScopeContext);
  return (
    <BaseAlertDialog.Backdrop
      ref={ref}
      data-slot="alert-dialog-overlay"
      className={composeClassName(
        cn(
          isScoped ? 'absolute inset-0' : 'fixed inset-0 min-h-dvh supports-[-webkit-touch-callout:none]:absolute',
          'bg-on-surface/50 z-50 overscroll-contain transition-opacity duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 ease-[var(--ease-standard)] motion-reduce:transition-none'
        ),
        className
      )}
      {...props}
    />
  );
};
AlertDialogBackdrop.displayName = 'AlertDialogBackdrop';

export interface AlertDialogViewportProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Viewport> {
  scroll?: 'inside' | 'outside';
}

export const AlertDialogViewport = ({ className, scroll: scrollProp, children, ref, ...props }: AlertDialogViewportProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const isScoped = React.useContext(AlertDialogPortalScopeContext);
    const { scroll: contextScroll } = React.useContext(AlertDialogConfigContext);
    const resolvedScroll = scrollProp ?? contextScroll ?? 'inside';
    const isOutsideScroll = resolvedScroll === 'outside';

    if (isOutsideScroll) {
      return (
        <BaseAlertDialog.Viewport
          ref={ref}
          data-slot="alert-dialog-viewport"
          className={composeClassName(
            cn(
              'group/alert-dialog',
              isScoped ? 'absolute inset-0 z-50' : 'fixed inset-0 z-50'
            ),
            className
          )}
          {...props}
        >
          <ScrollArea
            className="h-full min-h-0 group-data-[ending-style]/alert-dialog:pointer-events-none"
            viewportClassName="h-full overscroll-contain group-data-[ending-style]/alert-dialog:pointer-events-none"
            contentClassName="flex min-h-full items-start justify-center p-4"
          >
            {children}
          </ScrollArea>
        </BaseAlertDialog.Viewport>
      );
    }

    return (
      <BaseAlertDialog.Viewport
        ref={ref}
        data-slot="alert-dialog-viewport"
        className={composeClassName(
          cn(
            'group/alert-dialog',
            isScoped ? 'absolute inset-0 z-50 p-4' : 'fixed inset-0 z-50 p-4',
            'flex items-center justify-center'
          ),
          className
        )}
        {...props}
      >
        {children}
      </BaseAlertDialog.Viewport>
    );
  };
AlertDialogViewport.displayName = 'AlertDialogViewport';

export interface AlertDialogPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Popup> {
  size?: AlertDialogSize;
  scroll?: 'inside' | 'outside';
}

export const AlertDialogPopup = ({ className, size: sizeProp, scroll: scrollProp, ref, ...props }: AlertDialogPopupProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const { size: contextSize, scroll: contextScroll } = React.useContext(AlertDialogConfigContext);
    const resolvedSize = sizeProp ?? contextSize ?? 'md';
    const resolvedScroll = scrollProp ?? contextScroll ?? 'inside';
    const isOutsideScroll = resolvedScroll === 'outside';

    return (
      <BaseAlertDialog.Popup
        ref={ref}
        data-slot="alert-dialog-content"
        className={composeClassName(
          cn(
            '@container w-full p-6 rounded-lg bg-surface border border-outline-variant shadow-modal flex flex-col gap-4 will-change-[opacity,scale] transition-[opacity,scale] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[starting-style]:scale-[var(--scale-large)] data-[ending-style]:opacity-0 data-[ending-style]:scale-[var(--scale-large)] data-[nested-dialog-open]:scale-[0.97] data-[nested-dialog-open]:opacity-80 ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:scale-100',
            isOutsideScroll ? 'my-auto' : 'max-h-[calc(100dvh-2rem)] overflow-y-auto',
            alertDialogSizeClasses[resolvedSize] || alertDialogSizeClasses.md
          ),
          className
        )}
        {...props}
      />
    );
  };
AlertDialogPopup.displayName = 'AlertDialogPopup';

function AlertDialogComponent<Payload = unknown>({
  ref,
  ...rawProps
}: AlertDialogProps<Payload> & { ref?: React.Ref<HTMLDivElement> }): React.JSX.Element {
  const isShorthand =
    'title' in rawProps ||
    'description' in rawProps ||
    'trigger' in rawProps ||
    'onConfirm' in rawProps;

  const {
    open,
    defaultOpen,
    onOpenChange,
    onOpenChangeComplete,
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
    confirmDisabled = false,
    confirmLoading,
    cancelDisabled = false,
    onConfirm,
    closeOnConfirm,
    size = 'md',
    scroll = 'inside',
    initialFocus,
    finalFocus,
    keepMounted,
    container,
    containerClassName,
    backdropClassName,
    className,
  } = rawProps;

  const isConfirmLoading = Boolean(confirmLoading);
  const shouldCloseOnConfirm = closeOnConfirm ?? confirmLoading === undefined;

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean, eventDetails: BaseAlertDialog.Root.ChangeEventDetails) => {
      if (!nextOpen && isConfirmLoading) {
        eventDetails.cancel();
        return;
      }
      onOpenChange?.(nextOpen, eventDetails);
    },
    [isConfirmLoading, onOpenChange]
  );

  const compoundConfigValue = React.useMemo(
    () => ({
      size: 'size' in rawProps ? size : undefined,
      scroll: 'scroll' in rawProps ? scroll : undefined,
    }),
    [rawProps, size, scroll]
  );

  // If used as composable compound root (<AlertDialog open={...}><AlertDialogContent>...</AlertDialogContent></AlertDialog>)
  if (!isShorthand) {
    return (
      <AlertDialogConfigContext.Provider value={compoundConfigValue}>
        <BaseAlertDialog.Root<Payload>
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          actionsRef={actionsRef}
          handle={handle}
          triggerId={triggerId}
          defaultTriggerId={defaultTriggerId}
        >
          {children}
        </BaseAlertDialog.Root>
      </AlertDialogConfigContext.Provider>
    );
  }

  return (
    <BaseAlertDialog.Root<Payload>
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      actionsRef={actionsRef}
      handle={handle}
      triggerId={triggerId}
      defaultTriggerId={defaultTriggerId}
    >
      {(renderProps) => (
        <>
          {trigger && (
            <BaseAlertDialog.Trigger
              data-slot="alert-dialog-trigger"
              render={React.isValidElement(trigger) ? trigger : undefined}
              nativeButton={resolveNativeButton(trigger)}
              className={!React.isValidElement(trigger) ? 'inline-flex cursor-pointer' : undefined}
            >
              {!React.isValidElement(trigger) ? trigger : undefined}
            </BaseAlertDialog.Trigger>
          )}
          <AlertDialogPortal container={container} keepMounted={keepMounted}>
            <AlertDialogBackdrop className={backdropClassName} />
            <AlertDialogViewport scroll={scroll} className={containerClassName}>
              <AlertDialogPopup
                ref={ref}
                size={size}
                scroll={scroll}
                initialFocus={initialFocus}
                finalFocus={finalFocus}
                className={className}
              >
                <div data-slot="alert-dialog-header" className="flex items-start gap-3">
                  <div className="size-7 rounded bg-error-container text-error flex items-center justify-center shrink-0 mt-0.5">
                    <Icon name="warning" size="md" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <BaseAlertDialog.Title data-slot="alert-dialog-title" className={cn('text-headline-sm text-on-surface', !title && 'sr-only')}>
                      {title || 'Alert'}
                    </BaseAlertDialog.Title>
                    {description && (
                      <BaseAlertDialog.Description data-slot="alert-dialog-description" className="font-sans text-base text-on-surface-variant mt-1 leading-relaxed text-pretty">
                        {description}
                      </BaseAlertDialog.Description>
                    )}
                  </div>
                </div>
                {typeof children === 'function' ? children(renderProps) : children}
                <div data-slot="alert-dialog-footer" className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-outline-variant">
                  <BaseAlertDialog.Close
                    data-slot="alert-dialog-cancel"
                    disabled={Boolean(cancelDisabled || isConfirmLoading)}
                    render={
                      <Button
                        variant="outline"
                        colorRole="neutral"
                        size="md"
                        disabled={Boolean(cancelDisabled || isConfirmLoading)}
                      >
                        {cancelLabel}
                      </Button>
                    }
                  />
                  {shouldCloseOnConfirm ? (
                    <BaseAlertDialog.Close
                      data-slot="alert-dialog-action"
                      disabled={Boolean(confirmDisabled || isConfirmLoading)}
                      render={
                        <Button
                          variant="filled"
                          colorRole="error"
                          size="md"
                          disabled={confirmDisabled}
                          loading={isConfirmLoading}
                          onClick={() => {
                            onConfirm?.();
                          }}
                        >
                          {confirmLabel}
                        </Button>
                      }
                    />
                  ) : (
                    <Button
                      data-slot="alert-dialog-action"
                      variant="filled"
                      colorRole="error"
                      size="md"
                      disabled={confirmDisabled}
                      loading={isConfirmLoading}
                      onClick={() => {
                        onConfirm?.();
                      }}
                    >
                      {confirmLabel}
                    </Button>
                  )}
                </div>
              </AlertDialogPopup>
            </AlertDialogViewport>
          </AlertDialogPortal>
        </>
      )}
    </BaseAlertDialog.Root>
  );
}

AlertDialogComponent.displayName = 'AlertDialog';

export interface AlertDialogContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Popup> {
  size?: AlertDialogSize;
  scroll?: 'inside' | 'outside';
  keepMounted?: boolean;
  container?: BaseAlertDialog.Portal.Props['container'];
  containerClassName?: BaseAlertDialog.Viewport.Props['className'];
  backdropClassName?: BaseAlertDialog.Backdrop.Props['className'];
}

// Standard composable compound slots
export const AlertDialogContent = ({ className, children, size, scroll, keepMounted, container, containerClassName, backdropClassName, ref, ...props }: AlertDialogContentProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <AlertDialogPortal container={container} keepMounted={keepMounted}>
      <AlertDialogBackdrop className={backdropClassName} />
      <AlertDialogViewport scroll={scroll} className={containerClassName}>
        <AlertDialogPopup ref={ref} size={size} scroll={scroll} className={className} {...props}>
          {children}
        </AlertDialogPopup>
      </AlertDialogViewport>
    </AlertDialogPortal>
  );
AlertDialogContent.displayName = 'AlertDialogContent';

export type AlertDialogTriggerProps<Payload = unknown> = BaseAlertDialog.Trigger.Props<Payload>;

export function AlertDialogTrigger<Payload = unknown>(
  { render, nativeButton, ref, ...props }: AlertDialogTriggerProps<Payload> & { ref?: React.Ref<HTMLButtonElement> }
) {
  return (
    <BaseAlertDialog.Trigger
      ref={ref}
      data-slot="alert-dialog-trigger"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      {...props}
    />
  );
}
AlertDialogTrigger.displayName = 'AlertDialogTrigger';

export const AlertDialogHeader = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div ref={ref} data-slot="alert-dialog-header" className={cn('flex flex-col gap-2 text-start', className)} {...props} />
  );
AlertDialogHeader.displayName = 'AlertDialogHeader';

export const AlertDialogMedia = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div
      ref={ref}
      data-slot="alert-dialog-media"
      className={cn(
        'inline-flex size-12 shrink-0 items-center justify-center rounded bg-surface-container-high text-on-surface [&_svg:not([class*="size-"])]:size-6',
        className
      )}
      {...props}
    />
  );
AlertDialogMedia.displayName = 'AlertDialogMedia';

export const AlertDialogBody = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div ref={ref} data-slot="alert-dialog-body" className={cn('py-2 font-sans text-base text-on-surface-variant leading-relaxed', className)} {...props} />
  );
AlertDialogBody.displayName = 'AlertDialogBody';

export const AlertDialogFooter = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div ref={ref} data-slot="alert-dialog-footer" className={cn('flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-outline-variant', className)} {...props} />
  );
AlertDialogFooter.displayName = 'AlertDialogFooter';

export const AlertDialogTitle = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Title> & { ref?: React.Ref<HTMLHeadingElement> }) => (
  <BaseAlertDialog.Title
    ref={ref}
    data-slot="alert-dialog-title"
    className={composeClassName('text-headline-sm text-on-surface', className)}
    {...props}
  />
);
AlertDialogTitle.displayName = 'AlertDialogTitle';

export const AlertDialogDescription = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Description> & { ref?: React.Ref<HTMLParagraphElement> }) => (
  <BaseAlertDialog.Description
    ref={ref}
    data-slot="alert-dialog-description"
    className={composeClassName('font-sans text-base text-on-surface-variant leading-relaxed text-pretty', className)}
    {...props}
  />
);
AlertDialogDescription.displayName = 'AlertDialogDescription';

export const AlertDialogAction = ({ className, render, nativeButton, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Close> & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BaseAlertDialog.Close
    ref={ref}
    data-slot="alert-dialog-action"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    className={
      render
        ? className
        : composeClassName(
            buttonVariants({ variant: 'filled', colorRole: 'error', size: 'md' }),
            className
          )
    }
    {...props}
  />
);
AlertDialogAction.displayName = 'AlertDialogAction';

export const AlertDialogCancel = ({ className, render, nativeButton, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Close> & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BaseAlertDialog.Close
    ref={ref}
    data-slot="alert-dialog-cancel"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    className={
      render
        ? className
        : composeClassName(
            buttonVariants({ variant: 'outline', colorRole: 'neutral', size: 'md' }),
            className
          )
    }
    {...props}
  />
);
AlertDialogCancel.displayName = 'AlertDialogCancel';

export const AlertDialogClose = ({
  className,
  children,
  render,
  nativeButton,
  'aria-label': ariaLabel,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Close> & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BaseAlertDialog.Close
    ref={ref}
    data-slot="alert-dialog-close"
    aria-label={ariaLabel ?? (!render && !children ? 'Close alert dialog' : undefined)}
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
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
  </BaseAlertDialog.Close>
);
AlertDialogClose.displayName = 'AlertDialogClose';

// Compound export mapping Base UI primitives
export const AlertDialog = Object.assign(AlertDialogComponent, {
  Root: BaseAlertDialog.Root,
  Trigger: AlertDialogTrigger,
  Portal: AlertDialogPortal,
  Backdrop: AlertDialogBackdrop,
  Overlay: AlertDialogBackdrop,
  Viewport: AlertDialogViewport,
  Popup: AlertDialogPopup,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Media: AlertDialogMedia,
  Body: AlertDialogBody,
  Footer: AlertDialogFooter,
  Action: AlertDialogAction,
  Cancel: AlertDialogCancel,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Close: AlertDialogClose,
  createHandle: BaseAlertDialog.createHandle,
  Handle: BaseAlertDialog.Handle,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseAlertDialog };
export const AlertDialogRoot = BaseAlertDialog.Root;
export const AlertDialogOverlay = AlertDialogBackdrop;
export const createAlertDialogHandle = BaseAlertDialog.createHandle;
export const AlertDialogHandle = BaseAlertDialog.Handle;

export default AlertDialog;
