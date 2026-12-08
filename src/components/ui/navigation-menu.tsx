'use client';

import * as React from 'react';
import { NavigationMenu as BaseNavigationMenu } from '@base-ui/react/navigation-menu';
import { cn, composeClassName, resolveNativeButton, sanitizeUrl } from '@/lib/utils';
import { Icon } from './icon';

const NavigationMenuOrientationContext = React.createContext<'horizontal' | 'vertical'>('horizontal');

export interface NavigationSubItem {
  id: string;
  label: string;
  href?: string;
  description?: string;
  icon?: string;
  closeOnClick?: boolean;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export interface NavigationMenuItemData {
  id: string;
  label: string;
  shortLabel?: string;
  href?: string;
  description?: string;
  icon?: string;
  active?: boolean;
  children?: NavigationSubItem[];
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export type NavigationMenuItem = NavigationMenuItemData;

export interface NavigationMenuListProps
  extends React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.List> {
  bordered?: boolean;
}

export const NavigationMenuList = ({ className, bordered = false, ref, ...props }: NavigationMenuListProps & { ref?: React.Ref<HTMLUListElement> }) => {
  const orientation = React.useContext(NavigationMenuOrientationContext);
  const isVertical = orientation === 'vertical';

  return (
    <BaseNavigationMenu.List
      ref={ref}
      data-slot="navigation-menu-list"
      className={composeClassName(
        cn(
          'flex list-none bg-transparent min-w-0',
          isVertical
            ? 'flex-col items-stretch gap-1 py-1 w-full overflow-x-visible'
            : 'flex-1 h-full items-stretch gap-2 px-1 w-full overflow-x-auto scrollbar-none',
          bordered &&
            (isVertical
              ? "relative before:pointer-events-none before:content-[''] before:absolute before:inset-y-0 before:end-0 before:w-px before:bg-outline-variant forced-colors:before:bg-[CanvasText]"
              : "relative before:pointer-events-none before:content-[''] before:absolute before:inset-x-0 before:bottom-0 before:h-px before:bg-outline-variant forced-colors:before:bg-[CanvasText]")
        ),
        className
      )}
      {...props}
    />
  );
};
NavigationMenuList.displayName = 'NavigationMenuList';

export const NavigationMenuItemComponent = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Item> & { ref?: React.Ref<HTMLLIElement> }) => (
  <BaseNavigationMenu.Item
    ref={ref}
    data-slot="navigation-menu-item"
    className={composeClassName('shrink-0', className)}
    {...props}
  />
);
NavigationMenuItemComponent.displayName = 'NavigationMenuItem';

export interface NavigationMenuTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Trigger> {
  active?: boolean;
}

export const NavigationMenuTrigger = ({ className, children, active = false, render, nativeButton, ref, ...props }: NavigationMenuTriggerProps & { ref?: React.Ref<HTMLButtonElement> }) => (
  <BaseNavigationMenu.Trigger
    ref={ref}
    data-slot="navigation-menu-trigger"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    aria-current={active ? 'page' : undefined}
    className={composeClassName(
      cn(
        'group relative inline-flex shrink-0 whitespace-nowrap min-h-[44px] h-full w-max items-center justify-center gap-2 px-4 py-2 font-sans text-sm font-semibold transition-colors motion-reduce:transition-none outline-none cursor-pointer rounded-none text-on-surface-variant',
        'hover:text-on-surface hover:bg-state-hover data-[pressed]:bg-state-hover',
        'data-[popup-open]:text-primary data-[popup-open]:bg-state-hover',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
        active
          ? 'text-primary after:absolute after:z-10 after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-primary after:rounded-none'
          : 'after:absolute after:z-10 after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-transparent after:rounded-none'
      ),
      className
    )}
    {...props}
  >
    {children}
  </BaseNavigationMenu.Trigger>
);
NavigationMenuTrigger.displayName = 'NavigationMenuTrigger';

export const NavigationMenuContent = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Content> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseNavigationMenu.Content
    ref={ref}
    data-slot="navigation-menu-content"
    className={composeClassName(
      cn(
        'h-full max-h-[var(--available-height)] overflow-y-auto overscroll-contain w-[min(26rem,var(--available-width))] min-w-[min(220px,var(--available-width))] p-2',
        'transition-[opacity,transform,translate] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] ease-[var(--ease-standard)]',
        'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
        'data-[starting-style]:data-[activation-direction=left]:translate-x-[-20%]',
        'data-[starting-style]:data-[activation-direction=right]:translate-x-[20%]',
        'data-[ending-style]:data-[activation-direction=left]:translate-x-[20%]',
        'data-[ending-style]:data-[activation-direction=right]:translate-x-[-20%]',
        'data-[starting-style]:data-[activation-direction=up]:translate-y-[-20%]',
        'data-[starting-style]:data-[activation-direction=down]:translate-y-[20%]',
        'data-[ending-style]:data-[activation-direction=up]:translate-y-[20%]',
        'data-[ending-style]:data-[activation-direction=down]:translate-y-[-20%]',
        'motion-reduce:transition-none motion-reduce:translate-none'
      ),
      className
    )}
    {...props}
  />
);
NavigationMenuContent.displayName = 'NavigationMenuContent';

export interface NavigationMenuLinkProps
  extends React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Link> {
  active?: boolean;
  variant?: 'default' | 'bar';
}

export const NavigationMenuLink = ({ className, active = false, variant = 'default', href, ref, ...props }: NavigationMenuLinkProps & { ref?: React.Ref<HTMLAnchorElement> }) => {
  const isBar = variant === 'bar';
  const safeHref = href === undefined ? undefined : sanitizeUrl(href);

  return (
    <BaseNavigationMenu.Link
      ref={ref}
      data-slot="navigation-menu-link"
      active={active}
      href={safeHref}
      className={composeClassName(
        isBar
          ? cn(
              'group relative inline-flex shrink-0 whitespace-nowrap min-h-[44px] h-full w-max items-center justify-center gap-2 px-3.5 py-2 font-sans text-sm font-semibold transition-colors motion-reduce:transition-none outline-none cursor-pointer rounded-none',
              active
                ? 'text-primary after:absolute after:z-10 after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-primary after:rounded-none'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-state-hover after:absolute after:z-10 after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-transparent after:rounded-none',
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring'
            )
          : cn(
              'flex flex-col gap-0.5 px-3 py-2 min-h-[44px] rounded-sm transition-colors motion-reduce:transition-none cursor-pointer outline-none select-none',
              active
                ? 'bg-primary-container text-on-primary-container font-semibold'
                : 'text-on-surface hover:bg-state-hover focus-visible:bg-state-hover',
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring'
            ),
        className
      )}
      {...props}
    />
  );
};
NavigationMenuLink.displayName = 'NavigationMenuLink';

export const NavigationMenuPositioner = ({ className, sideOffset = 8, collisionPadding = 8, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Positioner> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseNavigationMenu.Positioner
    ref={ref}
    data-slot="navigation-menu-positioner"
    sideOffset={sideOffset}
    collisionPadding={collisionPadding}
    className={composeClassName(
      cn(
        'h-[var(--positioner-height)] w-[var(--positioner-width)] max-w-[var(--available-width)] max-h-[var(--available-height)] transition-[top,left,right,bottom,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)] data-[instant]:transition-none motion-reduce:transition-none z-50',
        "before:absolute before:content-[''] data-[side=bottom]:before:-top-2 data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:h-2 data-[side=top]:before:-bottom-2 data-[side=top]:before:inset-x-0 data-[side=top]:before:h-2 data-[side=left]:before:-right-2 data-[side=left]:before:inset-y-0 data-[side=left]:before:w-2 data-[side=right]:before:-left-2 data-[side=right]:before:inset-y-0 data-[side=right]:before:w-2"
      ),
      className
    )}
    {...props}
  />
);
NavigationMenuPositioner.displayName = 'NavigationMenuPositioner';

export const NavigationMenuPopup = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Popup> & { ref?: React.Ref<HTMLElement> }) => (
  <BaseNavigationMenu.Popup
    ref={ref}
    data-slot="navigation-menu-popup"
    className={composeClassName(
      cn(
        'relative h-[var(--popup-height,auto)] w-[var(--popup-width,auto)] max-w-[var(--available-width)] max-h-[var(--available-height)] origin-[var(--transform-origin)]',
        'rounded bg-surface border border-outline-variant shadow-ambient outline-none',
        'transition-[opacity,scale,width,height] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] ease-[var(--ease-standard)]',
        'data-[starting-style]:opacity-0 data-[starting-style]:scale-[var(--scale-medium)]',
        'data-[ending-style]:opacity-0 data-[ending-style]:scale-[var(--scale-tiny)]',
        'motion-reduce:transition-none motion-reduce:scale-100 [[data-instant]_&]:transition-none [[data-instant]_&]:scale-100'
      ),
      className
    )}
    {...props}
  />
);
NavigationMenuPopup.displayName = 'NavigationMenuPopup';

export const NavigationMenuViewport = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Viewport> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseNavigationMenu.Viewport
    ref={ref}
    data-slot="navigation-menu-viewport"
    className={composeClassName('relative size-full overflow-hidden rounded-[inherit]', className)}
    {...props}
  />
);
NavigationMenuViewport.displayName = 'NavigationMenuViewport';

export const NavigationMenuArrow = ({ className, children, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Arrow> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseNavigationMenu.Arrow
    ref={ref}
    data-slot="navigation-menu-arrow"
    className={composeClassName(
      cn(
        'z-10 flex transition-[left,top] duration-[var(--duration-fast)] ease-[var(--ease-standard)] [[data-instant]_&]:transition-none [[data-instant]_&]:transform-none motion-reduce:transition-none',
        'data-[side=top]:bottom-[-5px] data-[side=bottom]:top-[-5px] data-[side=left]:right-[-7.5px] data-[side=right]:left-[-7.5px] data-[side=inline-start]:end-[-7.5px] data-[side=inline-end]:start-[-7.5px]',
        'data-[side=top]:rotate-180 data-[side=left]:rotate-90 data-[side=right]:-rotate-90 data-[side=inline-start]:rotate-90 rtl:data-[side=inline-start]:-rotate-90 data-[side=inline-end]:-rotate-90 rtl:data-[side=inline-end]:rotate-90'
      ),
      className
    )}
    {...props}
  >
    {children ?? (
      <svg
        width="10"
        height="6"
        viewBox="0 0 10 6"
        className="block fill-surface stroke-outline-variant"
        aria-hidden="true"
      >
        <path d="M0 6 L5 1 L10 6" />
      </svg>
    )}
  </BaseNavigationMenu.Arrow>
);
NavigationMenuArrow.displayName = 'NavigationMenuArrow';

export const NavigationMenuIcon = ({ className, children, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Icon> & { ref?: React.Ref<HTMLSpanElement> }) => (
  <BaseNavigationMenu.Icon
    ref={ref}
    data-slot="navigation-menu-icon"
    className={composeClassName(
      'transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none data-[popup-open]:rotate-180 text-on-surface-variant',
      className
    )}
    {...props}
  >
    {children ?? <Icon name="expand_more" size="sm" />}
  </BaseNavigationMenu.Icon>
);
NavigationMenuIcon.displayName = 'NavigationMenuIcon';

export function NavigationMenuRoot<Value = string>(
  { orientation = 'horizontal', ref, ...props }: BaseNavigationMenu.Root.Props<Value> & { ref?: React.Ref<HTMLElement> }
): React.JSX.Element {
  return (
    <NavigationMenuOrientationContext.Provider value={orientation}>
      <BaseNavigationMenu.Root<Value> ref={ref} orientation={orientation} {...props} />
    </NavigationMenuOrientationContext.Provider>
  );
}

NavigationMenuRoot.displayName = 'NavigationMenuRoot';

export interface NavigationMenuProps<Value = string>
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Root>, 'value' | 'defaultValue' | 'onValueChange'> {
  items?: NavigationMenuItemData[];
  activeId?: string;
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | null, eventDetails: BaseNavigationMenu.Root.ChangeEventDetails) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  actionsRef?: React.RefObject<BaseNavigationMenu.Root.Actions | null>;
  delay?: number;
  closeDelay?: number;
  orientation?: 'horizontal' | 'vertical';
  side?: BaseNavigationMenu.Positioner.Props['side'];
  align?: BaseNavigationMenu.Positioner.Props['align'];
  sideOffset?: BaseNavigationMenu.Positioner.Props['sideOffset'];
  alignOffset?: BaseNavigationMenu.Positioner.Props['alignOffset'];
  collisionPadding?: BaseNavigationMenu.Positioner.Props['collisionPadding'];
  container?: BaseNavigationMenu.Portal.Props['container'];
  keepMounted?: boolean;
  bordered?: boolean;
  children?: React.ReactNode;
}

export function NavigationMenuComponent<Value = string>(
  {
    items,
    activeId,
    value,
    defaultValue,
    onValueChange,
    onOpenChangeComplete,
    actionsRef,
    delay = 50,
    closeDelay = 50,
    orientation = 'horizontal',
    side,
    align,
    sideOffset = 8,
    alignOffset,
    collisionPadding = 8,
    container,
    keepMounted,
    bordered = false,
    children,
    className,
    ref,
    ...props
  }: NavigationMenuProps<Value> & { ref?: React.Ref<HTMLElement> }
): React.JSX.Element {
  return (
    <NavigationMenuRoot<Value>
      ref={ref}
      data-slot="navigation-menu"
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      onOpenChangeComplete={onOpenChangeComplete}
      actionsRef={actionsRef}
      delay={delay}
      closeDelay={closeDelay}
      orientation={orientation}
      className={composeClassName('@container relative flex w-full min-w-0 h-full items-stretch', className)}
      {...props}
    >
      {children ? (
        children
      ) : (
        <>
          <NavigationMenuList bordered={bordered}>
            {items?.map((item) => {
              const isChildActive = item.children?.some((child) => child.id === activeId);
              const isActive = Boolean(item.active || activeId === item.id || isChildActive);
              const hasChildren = item.children && item.children.length > 0;

              if (hasChildren) {
                return (
                  <BaseNavigationMenu.Item key={item.id} data-slot="navigation-menu-item" value={item.id as Value} className="relative h-full shrink-0">
                    <NavigationMenuTrigger active={isActive}>
                      {item.icon && (
                        <Icon name={item.icon} size="sm" className="leading-none" />
                      )}
                      <span className={cn(item.shortLabel && 'hidden @5xl:inline')}>{item.label}</span>
                      {item.shortLabel && (
                        <span className="inline @5xl:hidden whitespace-nowrap">{item.shortLabel}</span>
                      )}
                      <NavigationMenuIcon />
                    </NavigationMenuTrigger>

                    <NavigationMenuContent>
                      <div className="flex flex-col gap-1 p-1">
                        {item.children?.map((sub) => {
                          const isSubActive = activeId === sub.id;
                          return (
                            <NavigationMenuLink
                              key={sub.id}
                              href={sub.href || `#${sub.id}`}
                              active={isSubActive}
                              closeOnClick={sub.closeOnClick ?? true}
                              onClick={(e) => {
                                if (sub.onClick) {
                                  if (!sub.href || sub.href === '#' || sub.href.startsWith('#')) {
                                    e.preventDefault();
                                  }
                                  sub.onClick(e);
                                }
                              }}
                              className={cn(
                                'flex flex-col gap-0.5 px-3 py-2.5 rounded-sm transition-colors cursor-pointer select-none text-start',
                                isSubActive
                                  ? 'bg-primary-container text-on-primary-container font-semibold'
                                  : 'text-on-surface hover:bg-state-hover focus:bg-state-hover'
                              )}
                            >
                              <div className="flex items-center gap-2 font-sans text-sm font-semibold">
                                {sub.icon && (
                                  <Icon
                                    name={sub.icon}
                                    size="sm"
                                    className={cn(
                                      'leading-none',
                                      isSubActive ? 'text-primary' : 'text-on-surface-variant'
                                    )}
                                  />
                                )}
                                <span>{sub.label}</span>
                                {isSubActive && (
                                  <Icon name="check" size="sm" className="ms-auto text-primary leading-none" />
                                )}
                              </div>
                              {sub.description && (
                                <span
                                  className={cn(
                                    'font-sans text-sm leading-relaxed',
                                    sub.icon ? 'ps-6' : '',
                                    isSubActive ? 'text-on-primary-container/85' : 'text-on-surface-variant'
                                  )}
                                >
                                  {sub.description}
                                </span>
                              )}
                            </NavigationMenuLink>
                          );
                        })}
                      </div>
                    </NavigationMenuContent>
                  </BaseNavigationMenu.Item>
                );
              }

              return (
                <BaseNavigationMenu.Item key={item.id} data-slot="navigation-menu-item" value={item.id as Value} className="h-full shrink-0">
                  <NavigationMenuLink
                    href={item.href || `#${item.id}`}
                    variant="bar"
                    active={isActive}
                    onClick={(e) => {
                      if (item.onClick) {
                        if (!item.href || item.href === '#' || item.href.startsWith('#')) {
                          e.preventDefault();
                        }
                        item.onClick(e);
                      }
                    }}
                  >
                    {item.icon && (
                      <Icon name={item.icon} size="sm" className="leading-none" />
                    )}
                    <span className={cn(item.shortLabel && 'hidden @5xl:inline')}>{item.label}</span>
                    {item.shortLabel && (
                      <span className="inline @5xl:hidden whitespace-nowrap">{item.shortLabel}</span>
                    )}
                  </NavigationMenuLink>
                </BaseNavigationMenu.Item>
              );
            })}
          </NavigationMenuList>

          <BaseNavigationMenu.Portal container={container} keepMounted={keepMounted}>
            <NavigationMenuPositioner
              side={side}
              align={align}
              sideOffset={sideOffset}
              alignOffset={alignOffset}
              collisionPadding={collisionPadding}
            >
              <NavigationMenuPopup>
                <NavigationMenuArrow />
                <NavigationMenuViewport />
              </NavigationMenuPopup>
            </NavigationMenuPositioner>
          </BaseNavigationMenu.Portal>
        </>
      )}
    </NavigationMenuRoot>
  );
}

export const NavigationMenuBackdrop = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Backdrop> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseNavigationMenu.Backdrop
    ref={ref}
    data-slot="navigation-menu-backdrop"
    className={composeClassName(
      'fixed inset-0 min-h-dvh supports-[-webkit-touch-callout:none]:absolute z-50 bg-on-surface/30 overscroll-contain transition-opacity duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 ease-[var(--ease-standard)] motion-reduce:transition-none',
      className
    )}
    {...props}
  />
);
NavigationMenuBackdrop.displayName = 'NavigationMenuBackdrop';

// Compound export mapping Base UI primitives
export const NavigationMenu = Object.assign(NavigationMenuComponent, {
  Root: NavigationMenuRoot,
  List: NavigationMenuList,
  Item: NavigationMenuItemComponent,
  Trigger: NavigationMenuTrigger,
  Portal: BaseNavigationMenu.Portal,
  Positioner: NavigationMenuPositioner,
  Popup: NavigationMenuPopup,
  Content: NavigationMenuContent,
  Link: NavigationMenuLink,
  Viewport: NavigationMenuViewport,
  Backdrop: NavigationMenuBackdrop,
  Arrow: NavigationMenuArrow,
  Icon: NavigationMenuIcon,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseNavigationMenu };
export const NavigationMenuItem = NavigationMenuItemComponent;
export const NavigationMenuPortal = BaseNavigationMenu.Portal;

export default NavigationMenu;
