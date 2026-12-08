'use client';

import * as React from 'react';
import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import { Icon } from './icon';
import { ScrollArea } from './scroll-area';
import { cn, composeClassName, sanitizeUrl } from '@/lib/utils';

export interface ContextMenuItemData {
  id: string;
  label: string;
  icon?: string;
  destructive?: boolean;
  disabled?: boolean;
  shortcut?: string;
  action?: () => void;
  onClick?: () => void;
}

export interface ContextMenuItemProps extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Item> {
  destructive?: boolean;
  icon?: string;
  shortcut?: string;
}

export const ContextMenuItem = ({ className, destructive, icon, shortcut, children, ref, ...props }: ContextMenuItemProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseContextMenu.Item
      ref={ref}
      data-slot="context-menu-item"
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
      {shortcut && (
        <span data-slot="context-menu-shortcut" className="font-mono text-xs text-on-surface-variant font-medium tracking-wider ms-auto">
          {shortcut}
        </span>
      )}
    </BaseContextMenu.Item>
  );
ContextMenuItem.displayName = 'ContextMenuItem';

export const ContextMenuShortcut = ({ className, ref, ...props }: React.HTMLAttributes<HTMLSpanElement> & { ref?: React.Ref<HTMLSpanElement> }) => (
  <span
    ref={ref}
    data-slot="context-menu-shortcut"
    className={cn('font-mono text-xs text-on-surface-variant font-medium tracking-wider ms-auto', className)}
    {...props}
  />
);
ContextMenuShortcut.displayName = 'ContextMenuShortcut';

export interface ContextMenuArrowProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Arrow> {}

export const ContextMenuArrow = ({ className, children, ref, ...props }: ContextMenuArrowProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseContextMenu.Arrow
      ref={ref}
      data-slot="context-menu-arrow"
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
    </BaseContextMenu.Arrow>
  );
ContextMenuArrow.displayName = 'ContextMenuArrow';

const basePositionerClasses =
  'z-50 max-w-[min(var(--available-width),calc(100vw-1rem))] outline-none';

const basePopupClasses =
  'relative flex flex-col min-w-[200px] max-w-[min(var(--available-width),calc(100vw-1rem))] max-h-[min(24rem,var(--available-height))] rounded bg-surface border border-outline-variant shadow-ambient outline-none transition-[opacity,scale] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] origin-[var(--transform-origin)] data-[starting-style]:opacity-0 data-[starting-style]:scale-[var(--scale-medium)] data-[ending-style]:opacity-0 data-[ending-style]:scale-[var(--scale-medium)] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:scale-100 data-[instant]:transition-none data-[instant]:scale-100';

export const ContextMenuBackdrop = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.Backdrop> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseContextMenu.Backdrop
    ref={ref}
    data-slot="context-menu-backdrop"
    className={composeClassName(
      'fixed inset-0 min-h-dvh supports-[-webkit-touch-callout:none]:absolute z-50 bg-on-surface/30 overscroll-contain transition-opacity duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 ease-[var(--ease-standard)] motion-reduce:transition-none',
      className
    )}
    {...props}
  />
);
ContextMenuBackdrop.displayName = 'ContextMenuBackdrop';

export const ContextMenuPositioner = ({ className, collisionPadding = 8, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.Positioner> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseContextMenu.Positioner
    ref={ref}
    data-slot="context-menu-positioner"
    collisionPadding={collisionPadding}
    className={composeClassName(basePositionerClasses, className)}
    {...props}
  />
);
ContextMenuPositioner.displayName = 'ContextMenuPositioner';

export const ContextMenuPopup = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.Popup> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseContextMenu.Popup
    ref={ref}
    data-slot="context-menu-content"
    className={composeClassName(basePopupClasses, className)}
    {...props}
  />
);
ContextMenuPopup.displayName = 'ContextMenuPopup';

export interface ContextMenuContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Popup> {
  side?: BaseContextMenu.Positioner.Props['side'];
  align?: BaseContextMenu.Positioner.Props['align'];
  sideOffset?: BaseContextMenu.Positioner.Props['sideOffset'];
  alignOffset?: BaseContextMenu.Positioner.Props['alignOffset'];
  anchor?: BaseContextMenu.Positioner.Props['anchor'];
  positionMethod?: BaseContextMenu.Positioner.Props['positionMethod'];
  arrowPadding?: BaseContextMenu.Positioner.Props['arrowPadding'];
  sticky?: BaseContextMenu.Positioner.Props['sticky'];
  collisionPadding?: BaseContextMenu.Positioner.Props['collisionPadding'];
  collisionBoundary?: BaseContextMenu.Positioner.Props['collisionBoundary'];
  collisionAvoidance?: BaseContextMenu.Positioner.Props['collisionAvoidance'];
  disableAnchorTracking?: BaseContextMenu.Positioner.Props['disableAnchorTracking'];
  containerClassName?: BaseContextMenu.Positioner.Props['className'];
  container?: BaseContextMenu.Portal.Props['container'];
  keepMounted?: boolean;
  showArrow?: boolean;
  scrollable?: boolean;
}

export const ContextMenuContent = (
    {
      className,
      children,
      side,
      align,
      sideOffset,
      alignOffset,
      anchor,
      positionMethod,
      arrowPadding,
      sticky,
      collisionPadding = 8,
      collisionBoundary,
      collisionAvoidance,
      disableAnchorTracking,
      containerClassName,
      container,
      keepMounted,
      showArrow = false,
      scrollable = true,
      ref,
      ...props
    }: ContextMenuContentProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const childList = React.Children.toArray(children);
    const arrowChildren: React.ReactNode[] = [];
    const bodyChildren: React.ReactNode[] = [];

    for (const child of childList) {
      if (React.isValidElement(child) && (child.type === ContextMenuArrow || child.type === BaseContextMenu.Arrow)) {
        arrowChildren.push(child);
      } else {
        bodyChildren.push(child);
      }
    }

    return (
      <BaseContextMenu.Portal container={container} keepMounted={keepMounted}>
        <ContextMenuPositioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          anchor={anchor}
          positionMethod={positionMethod}
          arrowPadding={arrowPadding}
          sticky={sticky}
          collisionPadding={collisionPadding}
          collisionBoundary={collisionBoundary}
          collisionAvoidance={collisionAvoidance}
          disableAnchorTracking={disableAnchorTracking}
          className={containerClassName}
        >
          <ContextMenuPopup ref={ref} className={className} {...props}>
            {arrowChildren.length > 0 ? arrowChildren : showArrow ? <ContextMenuArrow /> : null}
            {scrollable ? (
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
          </ContextMenuPopup>
        </ContextMenuPositioner>
      </BaseContextMenu.Portal>
    );
  };
ContextMenuContent.displayName = 'ContextMenuContent';

export const ContextMenuSeparator = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.Separator> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseContextMenu.Separator
    ref={ref}
    data-slot="context-menu-separator"
    className={composeClassName('h-px my-1 bg-outline-variant/60 -mx-1', className)}
    {...props}
  />
);
ContextMenuSeparator.displayName = 'ContextMenuSeparator';

export const ContextMenuTrigger = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.Trigger> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseContextMenu.Trigger ref={ref} data-slot="context-menu-trigger" className={className} {...props} />
);
ContextMenuTrigger.displayName = 'ContextMenuTrigger';

export interface ContextMenuCheckboxItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.CheckboxItem> {
  icon?: string;
}

export const ContextMenuCheckboxItem = ({ className, children, icon, ref, ...props }: ContextMenuCheckboxItemProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseContextMenu.CheckboxItem
      ref={ref}
      data-slot="context-menu-checkbox-item"
      className={composeClassName(
        'flex items-center justify-between gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface data-[checked]:font-semibold data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
        className
      )}
      {...props}
    >
      <div className="flex flex-1 min-w-0 items-center gap-2.5 truncate">
        {icon && <Icon name={icon} size="md" className="shrink-0" aria-hidden="true" />}
        <span className="truncate">{children}</span>
      </div>
      <BaseContextMenu.CheckboxItemIndicator className="shrink-0 text-primary flex items-center justify-center">
        <Icon name="check" size="sm" aria-hidden="true" />
      </BaseContextMenu.CheckboxItemIndicator>
    </BaseContextMenu.CheckboxItem>
  );
ContextMenuCheckboxItem.displayName = 'ContextMenuCheckboxItem';

export interface ContextMenuRadioItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.RadioItem> {
  icon?: string;
}

export const ContextMenuRadioItem = ({ className, children, icon, ref, ...props }: ContextMenuRadioItemProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseContextMenu.RadioItem
      ref={ref}
      data-slot="context-menu-radio-item"
      className={composeClassName(
        'flex items-center justify-between gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface data-[checked]:font-semibold data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
        className
      )}
      {...props}
    >
      <div className="flex flex-1 min-w-0 items-center gap-2.5 truncate">
        {icon && <Icon name={icon} size="md" className="shrink-0" aria-hidden="true" />}
        <span className="truncate">{children}</span>
      </div>
      <BaseContextMenu.RadioItemIndicator className="shrink-0 text-primary flex items-center justify-center">
        <Icon name="radio_button_checked" size="sm" aria-hidden="true" />
      </BaseContextMenu.RadioItemIndicator>
    </BaseContextMenu.RadioItem>
  );
ContextMenuRadioItem.displayName = 'ContextMenuRadioItem';

export interface ContextMenuSubmenuTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.SubmenuTrigger> {
  icon?: string;
}

export const ContextMenuSubmenuTrigger = ({ className, children, icon, ref, ...props }: ContextMenuSubmenuTriggerProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseContextMenu.SubmenuTrigger
      ref={ref}
      data-slot="context-menu-sub-trigger"
      className={composeClassName(
        'flex items-center justify-between gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface data-[popup-open]:bg-state-hover data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
        className
      )}
      {...props}
    >
      <div className="flex flex-1 min-w-0 items-center gap-2.5 truncate">
        {icon && <Icon name={icon} size="md" className="shrink-0" aria-hidden="true" />}
        <span className="truncate">{children}</span>
      </div>
      <Icon name="chevron_right" size="sm" directional className="text-on-surface-variant shrink-0" aria-hidden="true" />
    </BaseContextMenu.SubmenuTrigger>
  );
ContextMenuSubmenuTrigger.displayName = 'ContextMenuSubmenuTrigger';

export const ContextMenuGroupLabel = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.GroupLabel> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseContextMenu.GroupLabel
    ref={ref}
    data-slot="context-menu-label"
    className={composeClassName('px-3 py-1.5 font-label text-xs font-semibold text-on-surface-variant select-none', className)}
    {...props}
  />
);
ContextMenuGroupLabel.displayName = 'ContextMenuGroupLabel';

export const ContextMenuGroup = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.Group> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseContextMenu.Group ref={ref} data-slot="context-menu-group" className={composeClassName('py-1', className)} {...props} />
);
ContextMenuGroup.displayName = 'ContextMenuGroup';

export const ContextMenuRadioGroup = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.RadioGroup> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseContextMenu.RadioGroup ref={ref} data-slot="context-menu-radio-group" className={composeClassName('py-1', className)} {...props} />
);
ContextMenuRadioGroup.displayName = 'ContextMenuRadioGroup';

export const ContextMenuLinkItem = ({ className, href, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseContextMenu.LinkItem> & { ref?: React.Ref<HTMLAnchorElement> }) => (
  <BaseContextMenu.LinkItem
    ref={ref}
    data-slot="context-menu-link-item"
    href={href === undefined ? undefined : sanitizeUrl(href)}
    className={composeClassName(
      'flex items-center gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium cursor-pointer outline-none transition-colors motion-reduce:transition-none select-none text-on-surface hover:bg-state-hover focus:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
      className
    )}
    {...props}
  />
);
ContextMenuLinkItem.displayName = 'ContextMenuLinkItem';

export interface ContextMenuProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Root> {
  items?: ContextMenuItemData[];
  container?: BaseContextMenu.Portal.Props['container'];
  side?: BaseContextMenu.Positioner.Props['side'];
  align?: BaseContextMenu.Positioner.Props['align'];
  sideOffset?: BaseContextMenu.Positioner.Props['sideOffset'];
  alignOffset?: BaseContextMenu.Positioner.Props['alignOffset'];
  collisionPadding?: BaseContextMenu.Positioner.Props['collisionPadding'];
  keepMounted?: boolean;
  finalFocus?: BaseContextMenu.Popup.Props['finalFocus'];
  showArrow?: boolean;
  popupClassName?: BaseContextMenu.Popup.Props['className'];
  className?: BaseContextMenu.Trigger.Props['className'];
}

const ContextMenuComponent = (
    {
      children,
      items,
      container,
      side,
      align,
      sideOffset,
      alignOffset,
      collisionPadding = 8,
      keepMounted,
      finalFocus,
      showArrow = false,
      popupClassName,
      open,
      defaultOpen,
      onOpenChange,
      onOpenChangeComplete,
      disabled = false,
      loopFocus = true,
      actionsRef,
      className,
      ref,
      ...props
    }: ContextMenuProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    // If used as composable compound root (<ContextMenu><ContextMenuTrigger>...</ContextMenuTrigger><ContextMenuContent>...</ContextMenuContent></ContextMenu>)
    if (!items) {
      return (
        <BaseContextMenu.Root
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          disabled={disabled}
          loopFocus={loopFocus}
          actionsRef={actionsRef}
          {...props}
        >
          {children}
        </BaseContextMenu.Root>
      );
    }

    return (
      <BaseContextMenu.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        disabled={disabled}
        loopFocus={loopFocus}
        actionsRef={actionsRef}
        {...props}
      >
        <BaseContextMenu.Trigger ref={ref} data-slot="context-menu-trigger" className={composeClassName('w-full', className)}>
          {children}
        </BaseContextMenu.Trigger>
        <BaseContextMenu.Portal container={container} keepMounted={keepMounted}>
          <ContextMenuPositioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
          >
            <ContextMenuPopup finalFocus={finalFocus} className={popupClassName}>
              {showArrow && <ContextMenuArrow />}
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
                <ContextMenuGroup>
                  {items.map((item) => (
                    <ContextMenuItem
                      key={item.id}
                      onClick={item.onClick ?? item.action}
                      disabled={item.disabled}
                      destructive={item.destructive}
                      icon={item.icon}
                      shortcut={item.shortcut}
                    >
                      {item.label}
                    </ContextMenuItem>
                  ))}
                </ContextMenuGroup>
              </ScrollArea>
            </ContextMenuPopup>
          </ContextMenuPositioner>
        </BaseContextMenu.Portal>
      </BaseContextMenu.Root>
    );
  };

ContextMenuComponent.displayName = 'ContextMenu';

// Compound export mapping Base UI primitives
export const ContextMenu = Object.assign(ContextMenuComponent, {
  Root: BaseContextMenu.Root,
  Trigger: ContextMenuTrigger,
  Portal: BaseContextMenu.Portal,
  Positioner: ContextMenuPositioner,
  Popup: ContextMenuPopup,
  Content: ContextMenuContent,
  Item: ContextMenuItem,
  LinkItem: ContextMenuLinkItem,
  Separator: ContextMenuSeparator,
  Shortcut: ContextMenuShortcut,
  Group: ContextMenuGroup,
  GroupLabel: ContextMenuGroupLabel,
  CheckboxItem: ContextMenuCheckboxItem,
  CheckboxItemIndicator: BaseContextMenu.CheckboxItemIndicator,
  RadioGroup: ContextMenuRadioGroup,
  RadioItem: ContextMenuRadioItem,
  RadioItemIndicator: BaseContextMenu.RadioItemIndicator,
  SubmenuRoot: BaseContextMenu.SubmenuRoot,
  SubmenuTrigger: ContextMenuSubmenuTrigger,
  Backdrop: ContextMenuBackdrop,
  Arrow: ContextMenuArrow,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseContextMenu };
export const ContextMenuRoot = BaseContextMenu.Root;
export const ContextMenuPortal = BaseContextMenu.Portal;
export const ContextMenuCheckboxItemIndicator = BaseContextMenu.CheckboxItemIndicator;
export const ContextMenuRadioItemIndicator = BaseContextMenu.RadioItemIndicator;
export const ContextMenuSubmenuRoot = BaseContextMenu.SubmenuRoot;

export default ContextMenu;
