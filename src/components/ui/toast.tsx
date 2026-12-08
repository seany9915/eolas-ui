'use client';

import * as React from 'react';
import { Toast as BaseToast } from '@base-ui/react/toast';
import type {
  ToastObject,
  ToastManagerAddOptions,
  ToastManagerUpdateOptions,
  ToastManagerPromiseOptions,
  ToastManagerPositionerProps,
} from '@base-ui/react/toast';
import { cn, composeClassName, resolveNativeButton } from '@/lib/utils';
import { Icon } from '@/components/ui/icon';

export type ToastType = 'neutral' | 'info' | 'success' | 'warning' | 'error' | (string & {});

export interface ToastProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseToast.Root>, 'toast' | 'title' | 'children'> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  type?: ToastType;
  onClose?: () => void;
  closeLabel?: string;
  children?: React.ReactNode;
}

const toastIconStyles: Record<string, { name: string; badge: string }> = {
  neutral: { name: 'info', badge: 'bg-surface-container-high text-on-surface' },
  info: { name: 'info', badge: 'bg-surface-container-high text-on-surface' },
  success: { name: 'check_circle', badge: 'bg-success-container text-success' },
  warning: { name: 'warning', badge: 'bg-warning-container text-warning' },
  error: { name: 'error', badge: 'bg-error-container text-error' },
  loading: { name: 'progress_activity', badge: 'bg-primary-container text-primary' },
};

/**
 * Static / Standalone Toast component for isolated use
 */
const ToastComponent = (
    {
      title,
      description,
      type = 'info',
      onClose,
      closeLabel = 'Dismiss toast',
      children,
      className,
      ref,
      ...props
    }: ToastProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const currentIcon = toastIconStyles[type] || toastIconStyles.info;
    const toastId = React.useId();

    const toastObj = React.useMemo(
      () => ({
        id: `static-toast-${toastId}`,
        title,
        description,
        type,
      }),
      [toastId, title, description, type]
    );

    return (
      <BaseToast.Provider>
        <BaseToast.Root
          ref={ref}
          data-slot="toast"
          toast={toastObj}
          className={composeClassName(
            'relative flex items-start gap-3 p-4 rounded-md bg-surface border border-outline-variant shadow-ambient max-w-sm w-full transition-[opacity,translate] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[starting-style]:translate-y-4 data-[ending-style]:opacity-0 data-[ending-style]:translate-y-2 ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:translate-none forced-colors:border-[Highlight]',
            className
          )}
          {...props}
        >
          <BaseToast.Content data-slot="toast-content" className="flex items-start gap-3 w-full">
            <div
              className={cn(
                'size-7 -mt-0.5 rounded flex items-center justify-center shrink-0 select-none',
                currentIcon.badge
              )}
              aria-hidden="true"
            >
              <Icon
                name={currentIcon.name}
                size="md"
                className={type === 'loading' ? 'animate-spin motion-reduce:animate-none' : undefined}
                aria-hidden="true"
              />
            </div>
            <div className="flex-1 min-w-0 pe-1">
              {children ?? (
                <>
                  {title && (
                    <BaseToast.Title data-slot="toast-title" className="font-heading text-sm font-bold text-on-surface leading-snug">
                      {title}
                    </BaseToast.Title>
                  )}
                  {description && (
                    <BaseToast.Description
                      data-slot="toast-description"
                      className={cn('font-sans text-sm text-on-surface-variant leading-normal', title && 'mt-1')}
                    >
                      {description}
                    </BaseToast.Description>
                  )}
                </>
              )}
            </div>
            {onClose && (
              <ToastClose onClick={onClose} aria-label={closeLabel} />
            )}
          </BaseToast.Content>
        </BaseToast.Root>
      </BaseToast.Provider>
    );
  };
ToastComponent.displayName = 'Toast';

export interface ToastActionConfig {
  label: React.ReactNode;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export type ToastActionOption = ToastActionConfig | React.ComponentPropsWithoutRef<'button'>;

export interface ToastCustomData {
  action?: ToastActionOption;
}

export type ToastItem = ToastObject<ToastCustomData>;

export interface ToastOptions extends ToastManagerAddOptions<ToastCustomData> {
  action?: ToastActionOption;
}

// Global Toast Manager and Dispatcher
export const globalToastManager = BaseToast.createToastManager<ToastCustomData>();

function resolveToastActionProps(
  action?: ToastActionOption,
  actionProps?: React.ComponentPropsWithoutRef<'button'>
) {
  if (actionProps || !action) return actionProps;
  if (isActionConfig(action)) {
    return {
      children: action.label,
      onClick: action.onClick,
    };
  }
  return action;
}

function normalizeToastOptions(options: ToastOptions | string, defaultType = 'info'): ToastOptions {
  if (typeof options === 'string') {
    return defaultType === 'error'
      ? { title: options, type: defaultType, timeout: 0, priority: 'high' }
      : { title: options, type: defaultType };
  }
  const { action, actionProps, data, ...rest } = options;
  const resolvedType = options.type ?? defaultType;

  return {
    ...rest,
    ...(resolvedType === 'error'
      ? {
          timeout: options.timeout ?? 0,
          priority: options.priority ?? 'high',
        }
      : {}),
    actionProps: resolveToastActionProps(action, actionProps),
    type: resolvedType,
    data: action ? { action, ...data } : data,
  };
}

export interface ToastUpdateOptions extends ToastManagerUpdateOptions<ToastCustomData> {
  action?: ToastActionOption;
}

function normalizeUpdateOptions(updates: ToastUpdateOptions): ToastManagerUpdateOptions<ToastCustomData> {
  const { action, actionProps, data, ...rest } = updates;
  return {
    ...rest,
    ...(action !== undefined || actionProps !== undefined
      ? { actionProps: resolveToastActionProps(action, actionProps) }
      : {}),
    ...(action !== undefined || data !== undefined
      ? { data: action ? { action, ...data } : data }
      : {}),
  };
}

/**
 * Dispatches a toast notification via the global toast manager.
 */
export const toast = (options: ToastOptions | string) => {
  const norm = normalizeToastOptions(options, 'neutral');
  return globalToastManager.add(norm);
};

toast.add = (options: ToastOptions) => {
  const norm = normalizeToastOptions(options, 'neutral');
  return globalToastManager.add(norm);
};

toast.neutral = (
  title: React.ReactNode,
  description?: React.ReactNode,
  options?: Omit<ToastOptions, 'title' | 'description' | 'type'>
) => {
  return toast.add({
    ...options,
    title,
    description,
    type: 'neutral',
  });
};

toast.info = (
  title: React.ReactNode,
  description?: React.ReactNode,
  options?: Omit<ToastOptions, 'title' | 'description' | 'type'>
) => {
  return toast.add({
    ...options,
    title,
    description,
    type: 'info',
  });
};

toast.success = (
  title: React.ReactNode,
  description?: React.ReactNode,
  options?: Omit<ToastOptions, 'title' | 'description' | 'type'>
) => {
  return toast.add({
    ...options,
    title,
    description,
    type: 'success',
  });
};

toast.warning = (
  title: React.ReactNode,
  description?: React.ReactNode,
  options?: Omit<ToastOptions, 'title' | 'description' | 'type'>
) => {
  return toast.add({
    ...options,
    title,
    description,
    type: 'warning',
  });
};

toast.error = (
  title: React.ReactNode,
  description?: React.ReactNode,
  options?: Omit<ToastOptions, 'title' | 'description' | 'type'>
) => {
  // Errors persist until dismissed (timeout: 0) and default to high priority; callers may still override.
  return toast.add({
    timeout: 0,
    priority: 'high',
    ...options,
    title,
    description,
    type: 'error',
  });
};

toast.close = (id?: string) => globalToastManager.close(id);

toast.update = (
  id: string,
  updates: ToastUpdateOptions | ((prevToast: ToastItem) => ToastUpdateOptions)
) => {
  if (typeof updates === 'function') {
    globalToastManager.update(id, (prevToast) => normalizeUpdateOptions(updates(prevToast)));
  } else {
    globalToastManager.update(id, normalizeUpdateOptions(updates));
  }
};

export interface ToastPromiseOptions<Value> {
  loading: string | ToastUpdateOptions;
  success:
    | string
    | ToastUpdateOptions
    | ((result: Value) => string | ToastUpdateOptions);
  error:
    | string
    | ToastUpdateOptions
    | ((error: unknown) => string | ToastUpdateOptions);
}

toast.promise = <Value,>(
  promise: Promise<Value>,
  options: ToastPromiseOptions<Value>
): Promise<Value> => {
  const mapUpdate = (
    val: string | ToastUpdateOptions
  ): ToastManagerUpdateOptions<ToastCustomData> => {
    // Upstream Base UI spec: string arguments in promise states are shortcuts for description
    if (typeof val === 'string') {
      return { description: val };
    }
    return normalizeUpdateOptions(val);
  };

  const managerPromiseOptions: ToastManagerPromiseOptions<Value, ToastCustomData> = {
    loading: mapUpdate(options.loading),
    success: (result: Value) => {
      const resolved = typeof options.success === 'function' ? options.success(result) : options.success;
      return mapUpdate(resolved);
    },
    error: (err: unknown) => {
      const resolved = typeof options.error === 'function' ? options.error(err) : options.error;
      const mapped = mapUpdate(resolved);
      return {
        ...mapped,
        timeout: mapped.timeout ?? 0,
        priority: mapped.priority ?? 'high',
      };
    },
  };

  return globalToastManager.promise(promise, managerPromiseOptions);
};

toast.anchored = (
  title: React.ReactNode,
  anchorElement: Element | null,
  options?: Omit<ToastOptions, 'title'>
) => {
  return toast.add({
    ...options,
    title,
    positionerProps: {
      ...options?.positionerProps,
      anchor: anchorElement,
    },
  });
};

function isActionConfig(action: ToastActionOption): action is ToastActionConfig {
  return typeof action === 'object' && action !== null && 'label' in action && 'onClick' in action;
}

export const ToastPositioner = ({ className, collisionPadding = 8, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Positioner> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseToast.Positioner
    ref={ref}
    data-slot="toast-positioner"
    collisionPadding={collisionPadding}
    className={composeClassName(
      'z-[60] pointer-events-auto max-w-[var(--available-width)] outline-none',
      className
    )}
    {...props}
  />
);
ToastPositioner.displayName = 'ToastPositioner';

export const ToastArrow = ({ className, children, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Arrow> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseToast.Arrow
    ref={ref}
    data-slot="toast-arrow"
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
      <svg width="10" height="5" viewBox="0 0 10 5" className="block fill-surface stroke-outline-variant" aria-hidden="true">
        <path d="M0 5 L5 0 L10 5" />
      </svg>
    )}
  </BaseToast.Arrow>
);
ToastArrow.displayName = 'ToastArrow';

/**
 * Toast item inside global Toaster with Base UI stacked deck physics & gestures
 */
const ActiveToastItem: React.FC<{
  toast: ToastItem;
  position: ToasterPosition;
}> = ({ toast: t, position }) => {
  const toastType = t.type || 'info';
  const currentIcon = toastIconStyles[toastType] || toastIconStyles.info;
  const isTopPosition = position.startsWith('top');
  const actionOption = t.data?.action;
  const isAnchored = Boolean(t.positionerProps?.anchor);
  const fallbackAction =
    !t.actionProps && actionOption
      ? isActionConfig(actionOption)
        ? { children: actionOption.label, onClick: actionOption.onClick }
        : actionOption
      : undefined;

  const horizontalAnchorClass = position.includes('left')
    ? 'left-0 right-auto'
    : position.includes('right')
      ? 'right-0 left-auto'
      : position.includes('start')
        ? 'start-0 end-auto'
        : position.includes('end')
          ? 'end-0 start-auto'
          : 'inset-x-0 mx-auto';

  // Exact Base UI Tailwind stacked deck tokens & calculations
  const bottomDeckClasses = cn(
    '[--gap:0.75rem] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.05)))] [--shrink:calc(1-var(--scale))] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))]',
    'absolute bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom',
    horizontalAnchorClass,
    '[transform:translateX(var(--toast-swipe-movement-x,0px))_translateY(calc(var(--toast-swipe-movement-y,0px)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]',
    'data-[expanded]:[transform:translateX(var(--toast-swipe-movement-x,0px))_translateY(calc(var(--offset-y)))]',
    'h-[var(--height)] data-[expanded]:h-[var(--toast-height)]',
    'after:absolute after:top-full after:start-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-[\'\']',
    'data-[starting-style]:[transform:translateY(150%)]',
    '[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]'
  );

  const topDeckClasses = cn(
    '[--gap:0.75rem] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.05)))] [--shrink:calc(1-var(--scale))] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)+calc(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))]',
    'absolute top-0 z-[calc(1000-var(--toast-index))] w-full origin-top',
    horizontalAnchorClass,
    '[transform:translateX(var(--toast-swipe-movement-x,0px))_translateY(calc(var(--toast-swipe-movement-y,0px)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))_scale(var(--scale))]',
    'data-[expanded]:[transform:translateX(var(--toast-swipe-movement-x,0px))_translateY(calc(var(--offset-y)))]',
    'h-[var(--height)] data-[expanded]:h-[var(--toast-height)]',
    'after:absolute after:bottom-full after:start-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-[\'\']',
    'data-[starting-style]:[transform:translateY(-150%)]',
    '[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(-150%)]'
  );

  const commonDeckClasses = cn(
    'pointer-events-auto flex items-start gap-3 p-4 rounded-md bg-surface border border-outline-variant shadow-ambient max-w-sm w-full select-none forced-colors:border-[Highlight]',
    // Calibrated 250ms enter / 150ms exit asymmetry (DESIGN.md)
    '[transition:transform_var(--duration-fast)_var(--ease-standard),opacity_var(--duration-fast)_var(--ease-standard),height_var(--duration-quick),box-shadow_var(--duration-quick)]',
    'data-[ending-style]:[transition:transform_var(--duration-quick)_var(--ease-standard),opacity_var(--duration-quick)_var(--ease-standard),height_var(--duration-quick)]',
    'data-[starting-style]:opacity-0',
    'data-[ending-style]:opacity-0',
    'data-[limited]:opacity-0 data-[limited]:pointer-events-none',
    'data-[swiping]:transition-none',
    // Directional swipe dismissal states
    'data-[ending-style]:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y,0px)+150%))]',
    'data-[expanded]:data-[ending-style]:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y,0px)+150%))]',
    'data-[ending-style]:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x,0px)-150%))_translateY(var(--offset-y))]',
    'data-[expanded]:data-[ending-style]:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x,0px)-150%))_translateY(var(--offset-y))]',
    'data-[ending-style]:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x,0px)+150%))_translateY(var(--offset-y))]',
    'data-[expanded]:data-[ending-style]:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x,0px)+150%))_translateY(var(--offset-y))]',
    'data-[ending-style]:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y,0px)-150%))]',
    'data-[expanded]:data-[ending-style]:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y,0px)-150%))]',
    'motion-reduce:transition-none'
  );

  const { className: fallbackActionClassName, ...restFallbackAction } = fallbackAction ?? {};

  const toastCardContent = (
    <BaseToast.Root
      data-slot="toast"
      toast={t}
      swipeDirection={isAnchored ? undefined : isTopPosition ? ['up', 'right', 'left'] : ['down', 'right', 'left']}
      className={
        isAnchored
          ? 'pointer-events-auto relative flex items-start gap-3 p-4 rounded-md bg-surface border border-outline-variant shadow-ambient max-w-[min(24rem,var(--available-width))] w-full select-none forced-colors:border-[Highlight] transition-[opacity,scale] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] origin-[var(--transform-origin)] data-[starting-style]:opacity-0 data-[starting-style]:scale-[var(--scale-small)] data-[ending-style]:opacity-0 data-[ending-style]:scale-[var(--scale-small)] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:scale-100'
          : cn(commonDeckClasses, isTopPosition ? topDeckClasses : bottomDeckClasses)
      }
    >
      {isAnchored && <ToastArrow />}
      <BaseToast.Content
        data-slot="toast-content"
        className={cn(
          'flex items-start gap-3 w-full min-w-0',
          !isAnchored &&
            'transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-standard)] data-[behind]:opacity-0 data-[expanded]:opacity-100 motion-reduce:transition-none'
        )}
      >

        {/* Tinted semantic icon badge with rotation animation on loading */}
        <div
          className={cn(
            'size-7 -mt-0.5 rounded flex items-center justify-center shrink-0 select-none',
            currentIcon.badge
          )}
          aria-hidden="true"
        >
          <Icon
            name={currentIcon.name}
            size="md"
            className={toastType === 'loading' ? 'animate-spin motion-reduce:animate-none' : undefined}
            aria-hidden="true"
          />
        </div>

        {/* Toast Body */}
        <div className="flex-1 min-w-0 pe-1">
          {t.title && (
            <BaseToast.Title data-slot="toast-title" className="font-heading text-sm font-bold text-on-surface leading-snug">
              {t.title}
            </BaseToast.Title>
          )}
          {t.description && (
            <BaseToast.Description
              data-slot="toast-description"
              className={cn('font-sans text-sm text-on-surface-variant leading-normal break-words', t.title && 'mt-1')}
            >
              {t.description}
            </BaseToast.Description>
          )}
        </div>

        {/* Action button rendered via BaseToast.Action (reads toast.actionProps from context and returns null when empty) */}
        <BaseToast.Action
          data-slot="toast-action"
          {...restFallbackAction}
          className={composeClassName(
            'relative font-label text-xs font-semibold px-2.5 py-1.5 rounded text-primary hover:bg-state-hover hover:text-on-surface active:bg-surface-container-high touch-manipulation focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-offset-2 transition-colors motion-reduce:transition-none cursor-pointer shrink-0 touch-target-expanded',
            fallbackActionClassName
          )}
        />

        {/* Dismiss Close button with WCAG 2.2 44x44px target */}
        <BaseToast.Close
          data-slot="toast-close"
          className="size-11 min-w-[44px] min-h-[44px] shrink-0 -me-2 -mt-2.5 inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-state-hover active:bg-surface-container-high touch-manipulation transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring select-none"
          aria-label="Dismiss toast"
        >
          <Icon name="close" size="sm" aria-hidden="true" />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  );

  if (isAnchored) {
    const {
      className: positionerClassName,
      collisionPadding = 8,
      ...restPositionerProps
    } = t.positionerProps ?? {};
    return (
      <ToastPositioner
        toast={t}
        collisionPadding={collisionPadding}
        {...restPositionerProps}
        className={positionerClassName}
      >
        {toastCardContent}
      </ToastPositioner>
    );
  }

  return toastCardContent;
};

export type ToasterPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-end'
  | 'bottom-start'
  | 'top-right'
  | 'top-left'
  | 'top-end'
  | 'top-start'
  | 'top-center'
  | 'bottom-center';

export type ToastPositionerSide = BaseToast.Positioner.Props['side'];

export interface ToasterProps {
  position?: ToasterPosition;
  limit?: number; // default 5
  timeout?: number; // default 5000
  toastManager?: ReturnType<typeof BaseToast.createToastManager<ToastCustomData>>;
  /** Separate toast manager for anchored toasts so they mount in their own `<Toast.Provider>` without affecting stacked deck indices or limits. */
  anchoredToastManager?: ReturnType<typeof BaseToast.createToastManager<ToastCustomData>>;
  container?: BaseToast.Portal.Props['container'];
  viewportProps?: Omit<BaseToast.Viewport.Props, 'className'>;
  className?: BaseToast.Viewport.Props['className'];
}

export interface AnchoredToasterProps {
  limit?: number;
  timeout?: number;
  toastManager: ReturnType<typeof BaseToast.createToastManager<ToastCustomData>>;
  container?: BaseToast.Portal.Props['container'];
  viewportProps?: Omit<BaseToast.Viewport.Props, 'className'>;
  className?: BaseToast.Viewport.Props['className'];
}

const BOTTOM_OFFSET_CLASSES =
  'bottom-[calc(1rem+env(safe-area-inset-bottom,0px)+var(--toast-bottom-offset,var(--_nav-bottom-offset,0px)))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px)+var(--toast-bottom-offset,var(--_nav-bottom-offset,0px)))]';
const TOP_OFFSET_CLASSES =
  'top-[calc(1rem+env(safe-area-inset-top,0px))] sm:top-[calc(1.5rem+env(safe-area-inset-top,0px))]';

const positionClasses: Record<ToasterPosition, string> = {
  'bottom-right': `${BOTTOM_OFFSET_CLASSES} right-4 sm:right-6`,
  'bottom-left': `${BOTTOM_OFFSET_CLASSES} left-4 sm:left-6`,
  'bottom-end': `${BOTTOM_OFFSET_CLASSES} end-4 sm:end-6`,
  'bottom-start': `${BOTTOM_OFFSET_CLASSES} start-4 sm:start-6`,
  'bottom-center': `${BOTTOM_OFFSET_CLASSES} inset-x-0 mx-auto`,
  'top-right': `${TOP_OFFSET_CLASSES} right-4 sm:right-6`,
  'top-left': `${TOP_OFFSET_CLASSES} left-4 sm:left-6`,
  'top-end': `${TOP_OFFSET_CLASSES} end-4 sm:end-6`,
  'top-start': `${TOP_OFFSET_CLASSES} start-4 sm:start-6`,
  'top-center': `${TOP_OFFSET_CLASSES} inset-x-0 mx-auto`,
};

const ToasterViewportContent: React.FC<{
  position: ToasterPosition;
  container?: BaseToast.Portal.Props['container'];
  viewportProps?: Omit<BaseToast.Viewport.Props, 'className'>;
  className?: BaseToast.Viewport.Props['className'];
}> = ({ position, container, viewportProps, className }) => {
  const { toasts } = BaseToast.useToastManager<ToastCustomData>();

  return (
    <BaseToast.Portal container={container}>
      {/* High z-index z-[60] so toasts float above modal dialogs and sheets (z-50) */}
      <BaseToast.Viewport
        data-slot="toast-viewport"
        {...viewportProps}
        className={composeClassName(
          [
            'fixed z-[60] max-w-sm w-[calc(100vw-2rem)] sm:w-90 pointer-events-none p-0 pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] focus:outline-none',
            positionClasses[position],
          ],
          className
        )}
      >
        {toasts.map((t) => (
          <ActiveToastItem key={t.id} toast={t} position={position} />
        ))}
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
};

const AnchoredToasterViewportContent: React.FC<{
  container?: BaseToast.Portal.Props['container'];
  viewportProps?: Omit<BaseToast.Viewport.Props, 'className'>;
  className?: BaseToast.Viewport.Props['className'];
}> = ({ container, viewportProps, className }) => {
  const { toasts } = BaseToast.useToastManager<ToastCustomData>();

  return (
    <BaseToast.Portal container={container}>
      <BaseToast.Viewport
        data-slot="toast-anchored-viewport"
        {...viewportProps}
        className={composeClassName('fixed inset-0 z-[60] pointer-events-none focus:outline-none', className)}
      >
        {toasts.map((t) => (
          <ActiveToastItem key={t.id} toast={t} position="bottom-end" />
        ))}
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
};

/**
 * Isolated provider + viewport for anchored toasts so they never mix into stacked deck counts or limits.
 */
export const AnchoredToaster: React.FC<AnchoredToasterProps> = ({
  limit = 5,
  timeout = 5000,
  toastManager,
  container,
  viewportProps,
  className,
}) => (
  <BaseToast.Provider toastManager={toastManager} timeout={timeout} limit={limit}>
    <AnchoredToasterViewportContent
      container={container}
      viewportProps={viewportProps}
      className={className}
    />
  </BaseToast.Provider>
);

/**
 * App-level Toaster component that mounts the Base UI Toast Provider and Viewport.
 */
export const Toaster: React.FC<ToasterProps> = ({
  position = 'bottom-end',
  limit = 5,
  timeout = 5000,
  toastManager = globalToastManager,
  anchoredToastManager,
  container,
  viewportProps,
  className,
}) => {
  return (
    <>
      <BaseToast.Provider toastManager={toastManager} timeout={timeout} limit={limit}>
        <ToasterViewportContent
          position={position}
          container={container}
          viewportProps={viewportProps}
          className={className}
        />
      </BaseToast.Provider>
      {anchoredToastManager && (
        <AnchoredToaster
          toastManager={anchoredToastManager}
          timeout={timeout}
          limit={limit}
          container={container}
        />
      )}
    </>
  );
};

export const ToastRoot = ({ className, toast, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Root> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseToast.Root
    ref={ref}
    data-slot="toast"
    toast={toast}
    className={composeClassName(
      'relative flex items-start gap-3 p-4 rounded-md bg-surface border border-outline-variant shadow-ambient max-w-sm w-full transition-[opacity,translate] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[starting-style]:translate-y-4 data-[ending-style]:opacity-0 data-[ending-style]:translate-y-2 ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:translate-none forced-colors:border-[Highlight]',
      className
    )}
    {...props}
  />
);
ToastRoot.displayName = 'ToastRoot';

export const ToastContent = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Content> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseToast.Content
    ref={ref}
    data-slot="toast-content"
    className={composeClassName('flex items-start gap-3 w-full min-w-0', className)}
    {...props}
  />
);
ToastContent.displayName = 'ToastContent';

export const ToastTitle = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Title> & { ref?: React.Ref<HTMLHeadingElement> }) => (
  <BaseToast.Title
    ref={ref}
    data-slot="toast-title"
    className={composeClassName('font-heading text-sm font-bold text-on-surface leading-snug', className)}
    {...props}
  />
);
ToastTitle.displayName = 'ToastTitle';

export const ToastDescription = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Description> & { ref?: React.Ref<HTMLParagraphElement> }) => (
  <BaseToast.Description
    ref={ref}
    data-slot="toast-description"
    className={composeClassName('font-sans text-sm text-on-surface-variant leading-normal break-words', className)}
    {...props}
  />
);
ToastDescription.displayName = 'ToastDescription';

export const ToastClose = ({ className, children, render, nativeButton, 'aria-label': ariaLabel = 'Dismiss toast', ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Close> & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BaseToast.Close
    ref={ref}
    data-slot="toast-close"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    aria-label={ariaLabel}
    className={
      render
        ? className
        : composeClassName(
            'size-11 min-w-[44px] min-h-[44px] shrink-0 -me-2 -mt-2.5 inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-state-hover active:bg-surface-container-high touch-manipulation transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring select-none',
            className
          )
    }
    {...props}
  >
    {children !== undefined ? (
      children
    ) : render ? undefined : (
      <Icon name="close" size="sm" aria-hidden="true" />
    )}
  </BaseToast.Close>
);
ToastClose.displayName = 'ToastClose';

export const ToastAction = ({ className, render, nativeButton, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Action> & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BaseToast.Action
    ref={ref}
    data-slot="toast-action"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    className={
      render
        ? className
        : composeClassName(
            'relative font-label text-xs font-semibold px-2.5 py-1.5 rounded text-primary hover:bg-state-hover hover:text-on-surface active:bg-surface-container-high touch-manipulation focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-offset-2 transition-colors motion-reduce:transition-none cursor-pointer shrink-0 touch-target-expanded',
            className
          )
    }
    {...props}
  />
);
ToastAction.displayName = 'ToastAction';

export const ToastViewport = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseToast.Viewport> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseToast.Viewport
    ref={ref}
    data-slot="toast-viewport"
    className={composeClassName(
      'fixed z-[60] max-w-sm w-[calc(100vw-2rem)] sm:w-90 pointer-events-none p-0 pb-[env(safe-area-inset-bottom,0px)] pt-[env(safe-area-inset-top,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] focus:outline-none',
      className
    )}
    {...props}
  />
);
ToastViewport.displayName = 'ToastViewport';

export const ToastProvider = BaseToast.Provider;
export const ToastPortal = BaseToast.Portal;

// Compound export mapping styled Eolas Toast primitives
export const Toast = Object.assign(ToastComponent, {
  Provider: BaseToast.Provider,
  Viewport: ToastViewport,
  Root: ToastRoot,
  Content: ToastContent,
  Description: ToastDescription,
  Title: ToastTitle,
  Close: ToastClose,
  Action: ToastAction,
  Portal: BaseToast.Portal,
  Positioner: ToastPositioner,
  Arrow: ToastArrow,
  AnchoredToaster,
  useToastManager: BaseToast.useToastManager,
  createToastManager: BaseToast.createToastManager,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseToast };
export const useToastManager = BaseToast.useToastManager;
export const createToastManager = BaseToast.createToastManager;
export type { ToastManagerPositionerProps };
