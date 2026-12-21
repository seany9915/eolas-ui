'use client';

import * as React from 'react';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { Icon } from './icon';
import { ScrollArea } from './scroll-area';
import { cn, composeClassName, resolveNativeButton, sanitizeUrl } from '@/lib/utils';

const MenuFilterScopeContext = React.createContext(false);
const MenuConfigContext = React.createContext<{
  openOnHover?: boolean;
  delay?: number;
  closeDelay?: number;
}>({});

export interface MenuItemData {
  id: string;
  label: string;
  icon?: string;
  destructive?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface MenuItemProps extends React.ComponentPropsWithoutRef<typeof BaseMenu.Item> {
  destructive?: boolean;
  icon?: string;
}

export const MenuItem = ({ className, destructive, icon, children, ref, ...props }: MenuItemProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseMenu.Item
      ref={ref}
      data-slot="menu-item"
      className={composeClassName(
        cn(
          'flex items-center gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none',
          destructive
            ? 'text-error hover:bg-error/10 focus:bg-error/10 data-[highlighted]:bg-error/10 data-[highlighted]:text-error'
            : 'text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface',
          'data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none'
        ),
        className
      )}
      {...props}
    >
      {icon && <Icon name={icon} size="md" className="shrink-0" aria-hidden="true" />}
      <span className="truncate flex-1">{children}</span>
    </BaseMenu.Item>
  );
MenuItem.displayName = 'MenuItem';

export interface MenuArrowProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Arrow> {}

export const MenuArrow = ({ className, children, ref, ...props }: MenuArrowProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseMenu.Arrow
      ref={ref}
      data-slot="menu-arrow"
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
    </BaseMenu.Arrow>
  );
MenuArrow.displayName = 'MenuArrow';

const basePositionerClasses =
  'z-50 max-w-[min(var(--available-width),calc(100vw-1rem))] outline-none transition-[top,left,right,bottom,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)] data-[instant]:transition-none motion-reduce:transition-none';

const basePopupClasses =
  'relative flex flex-col min-w-[200px] max-w-[min(var(--available-width),calc(100vw-1rem))] max-h-[min(24rem,var(--available-height))] rounded bg-surface border border-outline-variant shadow-ambient outline-none transition-[opacity,scale,width,height] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] origin-[var(--transform-origin)] data-[starting-style]:opacity-0 data-[starting-style]:scale-[var(--scale-medium)] data-[ending-style]:opacity-0 data-[ending-style]:scale-[var(--scale-medium)] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:scale-100 data-[instant]:transition-none data-[instant]:scale-100';

export const MenuBackdrop = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.Backdrop> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseMenu.Backdrop
    ref={ref}
    data-slot="menu-backdrop"
    className={composeClassName(
      'fixed inset-0 min-h-dvh supports-[-webkit-touch-callout:none]:absolute z-50 bg-on-surface/30 overscroll-contain transition-opacity duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 ease-[var(--ease-standard)] motion-reduce:transition-none',
      className
    )}
    {...props}
  />
);
MenuBackdrop.displayName = 'MenuBackdrop';

export const MenuPositioner = ({ className, sideOffset = 4, collisionPadding = 8, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.Positioner> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseMenu.Positioner
    ref={ref}
    data-slot="menu-positioner"
    sideOffset={sideOffset}
    collisionPadding={collisionPadding}
    className={composeClassName(basePositionerClasses, className)}
    {...props}
  />
);
MenuPositioner.displayName = 'MenuPositioner';

export const MenuPopup = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.Popup> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseMenu.Popup
    ref={ref}
    data-slot="menu-content"
    className={composeClassName(basePopupClasses, className)}
    {...props}
  />
);
MenuPopup.displayName = 'MenuPopup';

export const MenuViewport = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.Viewport> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseMenu.Viewport
    ref={ref}
    data-slot="menu-viewport"
    className={composeClassName(
      'relative size-full overflow-hidden rounded-[inherit]',
      className
    )}
    {...props}
  />
);
MenuViewport.displayName = 'MenuViewport';

export interface MenuContentProps extends React.ComponentPropsWithoutRef<typeof BaseMenu.Popup> {
  side?: BaseMenu.Positioner.Props['side'];
  align?: BaseMenu.Positioner.Props['align'];
  sideOffset?: BaseMenu.Positioner.Props['sideOffset'];
  alignOffset?: BaseMenu.Positioner.Props['alignOffset'];
  anchor?: BaseMenu.Positioner.Props['anchor'];
  positionMethod?: BaseMenu.Positioner.Props['positionMethod'];
  sticky?: BaseMenu.Positioner.Props['sticky'];
  collisionPadding?: BaseMenu.Positioner.Props['collisionPadding'];
  collisionBoundary?: BaseMenu.Positioner.Props['collisionBoundary'];
  collisionAvoidance?: BaseMenu.Positioner.Props['collisionAvoidance'];
  arrowPadding?: BaseMenu.Positioner.Props['arrowPadding'];
  disableAnchorTracking?: BaseMenu.Positioner.Props['disableAnchorTracking'];
  container?: BaseMenu.Portal.Props['container'];
  containerClassName?: BaseMenu.Positioner.Props['className'];
  keepMounted?: boolean;
  showArrow?: boolean;
  scrollable?: boolean;
}

export const MenuContent = (
    {
      className,
      children,
      side,
      align,
      sideOffset = 4,
      alignOffset,
      anchor,
      positionMethod,
      sticky,
      collisionPadding = 8,
      collisionBoundary,
      collisionAvoidance,
      arrowPadding,
      disableAnchorTracking,
      container,
      containerClassName,
      keepMounted,
      showArrow = false,
      scrollable = true,
      ref,
      ...props
    }: MenuContentProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const isFilterable = React.useContext(MenuFilterScopeContext);
    const childList = React.Children.toArray(children);
    const arrowChildren: React.ReactNode[] = [];
    const bodyChildren: React.ReactNode[] = [];

    for (const child of childList) {
      if (React.isValidElement(child) && (child.type === MenuArrow || child.type === BaseMenu.Arrow)) {
        arrowChildren.push(child);
      } else {
        bodyChildren.push(child);
      }
    }

    const useOuterScroll = scrollable && !isFilterable;

    return (
      <BaseMenu.Portal container={container} keepMounted={keepMounted}>
        <MenuPositioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          anchor={anchor}
          positionMethod={positionMethod}
          sticky={sticky}
          collisionPadding={collisionPadding}
          collisionBoundary={collisionBoundary}
          collisionAvoidance={collisionAvoidance}
          arrowPadding={arrowPadding}
          disableAnchorTracking={disableAnchorTracking}
          className={containerClassName}
        >
          <MenuPopup ref={ref} className={className} {...props}>
            {arrowChildren.length > 0 ? arrowChildren : showArrow ? <MenuArrow /> : null}
            {useOuterScroll ? (
              <ScrollArea
                className="min-h-0 flex-[0_1_auto]"
                viewportClassName="overscroll-contain scroll-py-1"
                viewportProps={{
                  tabIndex: -1,
                  onMouseDown: (e) => {
                    const target = e.target as HTMLElement | null;
                    if (target?.closest('input, textarea, [contenteditable]')) return;
                    e.preventDefault();
                  },
                }}
                contentClassName="p-1"
              >
                {bodyChildren}
              </ScrollArea>
            ) : (
              bodyChildren
            )}
          </MenuPopup>
        </MenuPositioner>
      </BaseMenu.Portal>
    );
  };
MenuContent.displayName = 'MenuContent';

export const MenuSeparator = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.Separator> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseMenu.Separator
    ref={ref}
    data-slot="menu-separator"
    className={composeClassName('h-px my-1 bg-outline-variant/60 -mx-1', className)}
    {...props}
  />
);
MenuSeparator.displayName = 'MenuSeparator';

export const MenuShortcut = ({ className, ref, ...props }: React.HTMLAttributes<HTMLSpanElement> & { ref?: React.Ref<HTMLSpanElement> }) => (
  <span
    ref={ref}
    data-slot="menu-shortcut"
    className={cn('font-mono text-xs text-on-surface-variant font-medium tracking-wider ms-auto', className)}
    {...props}
  />
);
MenuShortcut.displayName = 'MenuShortcut';

export interface MenuTriggerProps<Payload = unknown>
  extends BaseMenu.Trigger.Props<Payload> {
  size?: 'sm' | 'md' | 'lg';
}

const menuTriggerSizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-11 px-4 min-h-[44px] text-sm',
  md: 'h-12 px-4 min-h-[48px] text-sm',
  lg: 'h-14 px-5 min-h-[56px] text-base',
};

export function MenuTrigger<Payload = unknown>(
  { className, children, size = 'sm', openOnHover, delay, closeDelay, render, nativeButton, ref, ...props }: MenuTriggerProps<Payload> & { ref?: React.Ref<HTMLButtonElement> }
) {
  const menuConfig = React.useContext(MenuConfigContext);
  const resolvedOpenOnHover = openOnHover ?? menuConfig.openOnHover;
  const resolvedDelay = delay ?? menuConfig.delay;
  const resolvedCloseDelay = closeDelay ?? menuConfig.closeDelay;

  return (
    <BaseMenu.Trigger
      ref={ref}
      data-slot="menu-trigger"
      openOnHover={resolvedOpenOnHover}
      {...(resolvedDelay !== undefined ? { delay: resolvedDelay } : {})}
      {...(resolvedCloseDelay !== undefined ? { closeDelay: resolvedCloseDelay } : {})}
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      className={
        render
          ? className
          : composeClassName(
              cn(
                'inline-flex items-center justify-between gap-2 rounded border border-outline bg-surface text-on-surface font-label font-semibold hover:bg-state-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring transition-colors motion-reduce:transition-none cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed',
                menuTriggerSizeClasses[size]
              ),
              className
            )
      }
      {...props}
    >
      {children}
    </BaseMenu.Trigger>
  );
}
MenuTrigger.displayName = 'MenuTrigger';

export interface MenuCheckboxItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.CheckboxItem> {
  icon?: string;
}

export const MenuCheckboxItem = ({ className, children, icon, ref, ...props }: MenuCheckboxItemProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseMenu.CheckboxItem
      ref={ref}
      data-slot="menu-checkbox-item"
      className={composeClassName(
        'flex items-center justify-between gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface data-[checked]:font-semibold data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
        className
      )}
      {...props}
    >
      <div className="flex flex-1 min-w-0 items-center gap-2.5 truncate">
        {icon && <Icon name={icon} size="md" className="shrink-0" aria-hidden="true" />}
        <span className="truncate flex-1">{children}</span>
      </div>
      <BaseMenu.CheckboxItemIndicator className="shrink-0 text-primary flex items-center justify-center">
        <Icon name="check" size="sm" aria-hidden="true" />
      </BaseMenu.CheckboxItemIndicator>
    </BaseMenu.CheckboxItem>
  );
MenuCheckboxItem.displayName = 'MenuCheckboxItem';

export interface MenuRadioItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.RadioItem> {
  icon?: string;
}

export const MenuRadioItem = ({ className, children, icon, ref, ...props }: MenuRadioItemProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseMenu.RadioItem
      ref={ref}
      data-slot="menu-radio-item"
      className={composeClassName(
        'flex items-center justify-between gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface data-[checked]:font-semibold data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
        className
      )}
      {...props}
    >
      <div className="flex flex-1 min-w-0 items-center gap-2.5 truncate">
        {icon && <Icon name={icon} size="md" className="shrink-0" aria-hidden="true" />}
        <span className="truncate flex-1">{children}</span>
      </div>
      <BaseMenu.RadioItemIndicator className="shrink-0 text-primary flex items-center justify-center">
        <Icon name="radio_button_checked" size="sm" aria-hidden="true" />
      </BaseMenu.RadioItemIndicator>
    </BaseMenu.RadioItem>
  );
MenuRadioItem.displayName = 'MenuRadioItem';

export interface MenuSubmenuTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.SubmenuTrigger> {
  icon?: string;
}

export const MenuSubmenuTrigger = ({ className, children, icon, ref, ...props }: MenuSubmenuTriggerProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseMenu.SubmenuTrigger
      ref={ref}
      data-slot="menu-sub-trigger"
      className={composeClassName(
        'flex items-center justify-between gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface data-[popup-open]:bg-state-hover data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
        className
      )}
      {...props}
    >
      <div className="flex flex-1 min-w-0 items-center gap-2.5 truncate">
        {icon && <Icon name={icon} size="md" className="shrink-0" aria-hidden="true" />}
        <span className="truncate flex-1">{children}</span>
      </div>
      <Icon name="chevron_right" size="sm" directional className="text-on-surface-variant shrink-0" aria-hidden="true" />
    </BaseMenu.SubmenuTrigger>
  );
MenuSubmenuTrigger.displayName = 'MenuSubmenuTrigger';

export const MenuGroupLabel = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.GroupLabel> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseMenu.GroupLabel
    ref={ref}
    data-slot="menu-label"
    className={composeClassName('px-3 py-1.5 font-label text-xs font-semibold text-on-surface-variant select-none', className)}
    {...props}
  />
);
MenuGroupLabel.displayName = 'MenuGroupLabel';

export const MenuGroup = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.Group> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseMenu.Group ref={ref} data-slot="menu-group" className={composeClassName('py-1', className)} {...props} />
);
MenuGroup.displayName = 'MenuGroup';

export function MenuRadioGroup<Value = unknown>({ className, ref, ...props }: BaseMenu.RadioGroup.Props<Value> & { ref?: React.Ref<HTMLDivElement> }) {
  return <BaseMenu.RadioGroup ref={ref} data-slot="menu-radio-group" className={composeClassName('py-1', className)} {...props} />;
}
MenuRadioGroup.displayName = 'MenuRadioGroup';

export const MenuLinkItem = ({ className, href, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.LinkItem> & { ref?: React.Ref<HTMLAnchorElement> }) => (
  <BaseMenu.LinkItem
    ref={ref}
    data-slot="menu-link-item"
    href={href === undefined ? undefined : sanitizeUrl(href)}
    className={composeClassName(
      'flex items-center gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
      className
    )}
    {...props}
  />
);
MenuLinkItem.displayName = 'MenuLinkItem';

export interface MenuProps<Payload = unknown> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  triggerLabel?: string;
  trigger?: React.ReactNode;
  items?: MenuItemData[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails: BaseMenu.Root.ChangeEventDetails) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  onItemHighlighted?: BaseMenu.Root.Props<Payload>['onItemHighlighted'];
  modal?: boolean;
  loopFocus?: boolean;
  highlightItemOnHover?: boolean;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  closeParentOnEsc?: boolean;
  openOnHover?: boolean;
  delay?: number;
  closeDelay?: number;
  actionsRef?: React.RefObject<BaseMenu.Root.Actions | null>;
  handle?: BaseMenu.Handle<Payload>;
  triggerId?: string | null;
  defaultTriggerId?: string | null;
  finalFocus?: BaseMenu.Popup.Props['finalFocus'];
  keepMounted?: boolean;
  showArrow?: boolean;
  container?: BaseMenu.Portal.Props['container'];
  side?: BaseMenu.Positioner.Props['side'];
  align?: BaseMenu.Positioner.Props['align'];
  sideOffset?: BaseMenu.Positioner.Props['sideOffset'];
  alignOffset?: BaseMenu.Positioner.Props['alignOffset'];
  collisionPadding?: BaseMenu.Positioner.Props['collisionPadding'];
  fullWidth?: boolean;
  triggerClassName?: BaseMenu.Trigger.Props['className'];
  popupClassName?: BaseMenu.Popup.Props['className'];
  className?: BaseMenu.Popup.Props['className'];
  children?: BaseMenu.Root.Props<Payload>['children'];
}

function MenuComponent<Payload = unknown>({
  label,
  description,
  triggerLabel = 'Menu',
  trigger,
  items,
  open,
  defaultOpen,
  onOpenChange,
  onOpenChangeComplete,
  onItemHighlighted,
  modal = true,
  loopFocus = true,
  highlightItemOnHover = true,
  orientation = 'vertical',
  disabled = false,
  closeParentOnEsc = false,
  openOnHover,
  delay,
  closeDelay,
  actionsRef,
  handle,
  triggerId,
  defaultTriggerId,
  finalFocus,
  keepMounted,
  showArrow = false,
  container,
  side,
  align,
  sideOffset = 4,
  alignOffset,
  collisionPadding = 8,
  fullWidth = true,
  triggerClassName,
  popupClassName,
  className,
  children,
}: MenuProps<Payload>): React.JSX.Element {
  const generatedId = React.useId();
  const menuId = `menu-${generatedId}`;
  const triggerElementId =
    React.isValidElement<{ id?: string }>(trigger) && typeof trigger.props.id === 'string'
      ? trigger.props.id
      : undefined;
  const resolvedTriggerId = triggerElementId ?? (label ? menuId : undefined);

  const menuConfigValue = React.useMemo(
    () => ({ openOnHover, delay, closeDelay }),
    [openOnHover, delay, closeDelay]
  );

  // If used as composable compound root (<Menu open={...}><MenuTrigger /><MenuContent /></Menu>)
  if (!trigger && !items && !label && !description) {
    return (
      <MenuConfigContext.Provider value={menuConfigValue}>
        <BaseMenu.Root<Payload>
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          onItemHighlighted={onItemHighlighted}
          modal={modal}
          loopFocus={loopFocus}
          highlightItemOnHover={highlightItemOnHover}
          orientation={orientation}
          disabled={disabled}
          closeParentOnEsc={closeParentOnEsc}
          actionsRef={actionsRef}
          handle={handle}
          triggerId={triggerId}
          defaultTriggerId={defaultTriggerId}
        >
          {children}
        </BaseMenu.Root>
      </MenuConfigContext.Provider>
    );
  }

  const renderChildren = (renderProps: { payload: Payload | undefined }) => {
    if (typeof children === 'function') {
      return children(renderProps);
    }
    return children;
  };

  const hasCompoundPopupChild =
    typeof children !== 'function' &&
    React.Children.toArray(children).some(
      (child) =>
        React.isValidElement(child) &&
        (child.type === MenuContent ||
          child.type === BaseMenu.Portal ||
          child.type === MenuPositioner ||
          child.type === MenuPopup)
    );

  const combinedPopupClassName: BaseMenu.Popup.Props['className'] =
    typeof className === 'function' || typeof popupClassName === 'function'
      ? (state) =>
          cn(
            typeof className === 'function' ? className(state) : className,
            typeof popupClassName === 'function' ? popupClassName(state) : popupClassName
          )
      : cn(className, popupClassName) || undefined;

  const menuTree = (
    <BaseMenu.Root<Payload>
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      onItemHighlighted={onItemHighlighted}
      modal={modal}
      loopFocus={loopFocus}
      highlightItemOnHover={highlightItemOnHover}
      orientation={orientation}
      disabled={disabled}
      closeParentOnEsc={closeParentOnEsc}
      actionsRef={actionsRef}
      handle={handle}
      triggerId={triggerId}
      defaultTriggerId={defaultTriggerId}
    >
      {(renderProps) => (
        <>
          {trigger ? (
            <BaseMenu.Trigger
              id={resolvedTriggerId}
              data-slot="menu-trigger"
              openOnHover={openOnHover}
              delay={delay}
              closeDelay={closeDelay}
              render={React.isValidElement(trigger) ? trigger : undefined}
              nativeButton={resolveNativeButton(trigger)}
            >
              {!React.isValidElement(trigger) ? trigger : undefined}
            </BaseMenu.Trigger>
          ) : (
            <BaseMenu.Trigger
              id={menuId}
              data-slot="menu-trigger"
              openOnHover={openOnHover}
              delay={delay}
              closeDelay={closeDelay}
              className={composeClassName(
                cn(
                  'inline-flex items-center justify-between gap-2 h-11 px-4 min-h-[44px] rounded border border-outline bg-surface text-on-surface font-label text-sm font-semibold hover:bg-state-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring transition-colors motion-reduce:transition-none cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed',
                  fullWidth ? 'w-full' : 'w-max'
                ),
                triggerClassName
              )}
            >
              <span>{triggerLabel}</span>
              <Icon name="arrow_drop_down" size="md" className="text-on-surface-variant" aria-hidden="true" />
            </BaseMenu.Trigger>
          )}
          {hasCompoundPopupChild ? (
            renderChildren(renderProps)
          ) : (
            <BaseMenu.Portal container={container} keepMounted={keepMounted}>
              <MenuPositioner
                side={side}
                align={align}
                sideOffset={sideOffset}
                alignOffset={alignOffset}
                collisionPadding={collisionPadding}
              >
                <MenuPopup finalFocus={finalFocus} className={combinedPopupClassName}>
                  {showArrow && <MenuArrow />}
                  <ScrollArea
                    className="min-h-0 flex-[0_1_auto]"
                    viewportClassName="overscroll-contain scroll-py-1"
                    viewportProps={{
                      tabIndex: -1,
                      onMouseDown: (e) => {
                        const target = e.target as HTMLElement | null;
                        if (target?.closest('input, textarea, [contenteditable]')) return;
                        e.preventDefault();
                      },
                    }}
                    contentClassName="p-1"
                  >
                    {children ? (
                      renderChildren(renderProps)
                    ) : items ? (
                      <MenuGroup>
                        {items.map((item) => (
                          <MenuItem
                            key={item.id}
                            onClick={item.onClick}
                            disabled={item.disabled}
                            destructive={item.destructive}
                            icon={item.icon}
                          >
                            {item.label}
                          </MenuItem>
                        ))}
                      </MenuGroup>
                    ) : null}
                  </ScrollArea>
                </MenuPopup>
              </MenuPositioner>
            </BaseMenu.Portal>
          )}
        </>
      )}
    </BaseMenu.Root>
  );

  if (label || description) {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={triggerElementId ?? menuId} className="font-label text-xs font-semibold text-on-surface-variant cursor-pointer select-none">
            {label}
          </label>
        )}
        {description && (
          <span className="font-sans text-sm text-on-surface-variant">
            {description}
          </span>
        )}
        {menuTree}
      </div>
    );
  }

  return menuTree;
}

export interface MenuInputProps extends React.ComponentPropsWithoutRef<typeof BaseMenu.Input> {
  showClear?: boolean;
  endAddon?: React.ReactNode;
}

export const MenuInput = ({ className, enterKeyHint = 'search', showClear = false, endAddon, ref, ...props }: MenuInputProps & { ref?: React.Ref<HTMLInputElement> }) => (
    <div className="flex items-center gap-2 px-3 py-2 border-b border-outline-variant shrink-0 transition-colors duration-[var(--duration-quick)] motion-reduce:transition-none has-[input[data-highlighted]]:border-b-primary">
      <Icon name="search" size="md" className="text-on-surface-variant shrink-0 select-none" aria-hidden="true" />
      <BaseMenu.Input
        ref={ref}
        data-slot="menu-input"
        enterKeyHint={enterKeyHint}
        className={composeClassName(
          'w-full min-w-0 bg-transparent font-sans text-base sm:text-sm text-on-surface placeholder:text-on-surface-variant/80 outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      />
      {endAddon ?? (showClear ? <MenuClear /> : null)}
    </div>
  );
MenuInput.displayName = 'MenuInput';

export interface MenuListProps extends React.ComponentPropsWithoutRef<typeof BaseMenu.List> {}

export const MenuList = ({ className, ref, ...props }: MenuListProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <ScrollArea
      className="min-h-0 flex-[0_1_auto] max-h-[min(300px,var(--available-height))]"
      viewportClassName="overscroll-contain scroll-py-1"
      viewportProps={{
        tabIndex: -1,
        onMouseDown: (e) => e.preventDefault(),
      }}
      contentClassName="p-1"
    >
      <BaseMenu.List
        ref={ref}
        data-slot="menu-list"
        className={composeClassName('outline-none', className)}
        {...props}
      />
    </ScrollArea>
  );
MenuList.displayName = 'MenuList';

export interface MenuClearProps extends React.ComponentPropsWithoutRef<typeof BaseMenu.Clear> {}

export const MenuClear = ({ className, children, render, nativeButton, 'aria-label': ariaLabel, ref, ...props }: MenuClearProps & { ref?: React.Ref<HTMLButtonElement> }) => (
    <BaseMenu.Clear
      ref={ref}
      data-slot="menu-clear"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      aria-label={ariaLabel ?? (children ? undefined : 'Clear filter')}
      className={composeClassName(
        "relative inline-flex items-center justify-center size-6 shrink-0 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-state-hover transition-colors motion-reduce:transition-none cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring after:absolute after:-inset-2.5 after:content-[''] data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent",
        className
      )}
      {...props}
    >
      {children || <Icon name="close" size="sm" aria-hidden="true" />}
    </BaseMenu.Clear>
  );
MenuClear.displayName = 'MenuClear';

export interface MenuEmptyProps extends React.ComponentPropsWithoutRef<typeof BaseMenu.Empty> {}

export const MenuEmpty = ({ className, ref, ...props }: MenuEmptyProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseMenu.Empty
      ref={ref}
      data-slot="menu-empty"
      className={composeClassName('py-4 px-3 text-center font-sans text-sm text-on-surface-variant select-none', className)}
      {...props}
    />
  );
MenuEmpty.displayName = 'MenuEmpty';

export function MenuFilterProvider({ children, ...props }: BaseMenu.FilterProvider.Props): React.JSX.Element {
  return (
    <MenuFilterScopeContext.Provider value={true}>
      <BaseMenu.FilterProvider {...props}>{children}</BaseMenu.FilterProvider>
    </MenuFilterScopeContext.Provider>
  );
}
export const useMenuFilter = BaseMenu.useFilter;

export const MenuCheckboxItemIndicator = ({ className, children, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.CheckboxItemIndicator> & { ref?: React.Ref<HTMLSpanElement> }) => (
  <BaseMenu.CheckboxItemIndicator
    ref={ref}
    data-slot="menu-checkbox-item-indicator"
    className={composeClassName('shrink-0 text-primary flex items-center justify-center', className)}
    {...props}
  >
    {children ?? <Icon name="check" size="sm" aria-hidden="true" />}
  </BaseMenu.CheckboxItemIndicator>
);
MenuCheckboxItemIndicator.displayName = 'MenuCheckboxItemIndicator';

export const MenuRadioItemIndicator = ({ className, children, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseMenu.RadioItemIndicator> & { ref?: React.Ref<HTMLSpanElement> }) => (
  <BaseMenu.RadioItemIndicator
    ref={ref}
    data-slot="menu-radio-item-indicator"
    className={composeClassName('shrink-0 text-primary flex items-center justify-center', className)}
    {...props}
  >
    {children ?? <Icon name="radio_button_checked" size="sm" aria-hidden="true" />}
  </BaseMenu.RadioItemIndicator>
);
MenuRadioItemIndicator.displayName = 'MenuRadioItemIndicator';

// Compound export mapping Base UI primitives and styled composites
export const Menu = Object.assign(MenuComponent, {
  Root: BaseMenu.Root,
  Trigger: MenuTrigger,
  Portal: BaseMenu.Portal,
  Positioner: MenuPositioner,
  Popup: MenuPopup,
  Content: MenuContent,
  Item: MenuItem,
  LinkItem: MenuLinkItem,
  Separator: MenuSeparator,
  Shortcut: MenuShortcut,
  Group: MenuGroup,
  GroupLabel: MenuGroupLabel,
  SubmenuRoot: BaseMenu.SubmenuRoot,
  SubmenuTrigger: MenuSubmenuTrigger,
  CheckboxItem: MenuCheckboxItem,
  CheckboxItemIndicator: MenuCheckboxItemIndicator,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  RadioItemIndicator: MenuRadioItemIndicator,
  Arrow: MenuArrow,
  Backdrop: MenuBackdrop,
  Viewport: MenuViewport,
  createHandle: BaseMenu.createHandle,
  Handle: BaseMenu.Handle,
  Input: MenuInput,
  List: MenuList,
  Clear: MenuClear,
  Empty: MenuEmpty,
  FilterProvider: MenuFilterProvider,
  useFilter: BaseMenu.useFilter,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseMenu };
export const MenuRoot = BaseMenu.Root;
export const MenuPortal = BaseMenu.Portal;
export const MenuSubmenuRoot = BaseMenu.SubmenuRoot;
export const createMenuHandle = BaseMenu.createHandle;
export const MenuHandle = BaseMenu.Handle;

export default Menu;
