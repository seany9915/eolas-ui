'use client';

/**
 * Inline Citation primitive.
 *
 * Base UI Integration: Built on Base UI PreviewCard (@base-ui/react/preview-card),
 * Button (UnstyledButton), and Carousel primitives.
 *
 * Conforms to shadcn AI Elements specification:
 * https://ui.shadcn.com/docs/ai-elements/base/inline-citation
 *
 * TAXONOMY & USAGE:
 * - Use InlineCitation to embed source references, RAG grounding passages, and web search
 *   literature directly inside prose or assistant messages.
 * - Conforms to DESIGN.md:
 *   - Pattern 2 high-contrast citation pill (neutral surface fill, outline-secondary border, Rich Emerald text).
 *   - WCAG 2.2 SC 2.5.8 compliant 44x44px touch target on interactive triggers.
 *   - Floating 2px focus ring with 2px offset (outline-primary).
 *   - Single-source preview or multi-source Carousel with tabular navigation.
 *   - Full keyboard accessibility and prefers-reduced-motion safety.
 */
import * as React from 'react';
import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card';
import { Popover as BasePopover } from '@base-ui/react/popover';
import { UnstyledButton, Button } from './button';
import { Icon } from './icon';
import { ScrollArea } from './scroll-area';
import { Skeleton } from './skeleton';
import { cn, composeClassName, resolveNativeButton, sanitizeUrl, useMergedRefs } from '@/lib/utils';

export interface CitationSourceItem {
  id?: string | number;
  title: string;
  url: string;
  domain?: string;
  quote?: string;
  snippet?: string;
  authorOrDate?: string;
  icon?: string;
  favicon?: string;
}

/* -------------------------------------------------------------------------------------------------
 * Context
 * -----------------------------------------------------------------------------------------------*/
interface InlineCitationContextValue {
  mode: 'preview' | 'popover';
  delay?: number;
  closeDelay?: number;
}

const InlineCitationContext = React.createContext<InlineCitationContextValue | null>(null);

function useInlineCitation() {
  const ctx = React.useContext(InlineCitationContext);
  return ctx;
}

/* -------------------------------------------------------------------------------------------------
 * InlineCitation (Root)
 * -----------------------------------------------------------------------------------------------*/
export type InlineCitationHandle<Payload = unknown> =
  | BasePreviewCard.Handle<Payload>
  | BasePopover.Handle<Payload>;

export type InlineCitationChangeEventDetails =
  | BasePreviewCard.Root.ChangeEventDetails
  | BasePopover.Root.ChangeEventDetails;

function isPopoverHandle<Payload>(
  handle: InlineCitationHandle<Payload> | undefined
): handle is BasePopover.Handle<Payload> {
  if (!handle) return false;
  if (handle instanceof BasePopover.Handle) return true;
  return Reflect.get(handle, 'componentName') === 'Popover';
}

function isPreviewCardHandle<Payload>(
  handle: InlineCitationHandle<Payload> | undefined
): handle is BasePreviewCard.Handle<Payload> {
  if (!handle) return false;
  if (handle instanceof BasePreviewCard.Handle) return true;
  return Reflect.get(handle, 'componentName') === 'PreviewCard';
}

export function createInlineCitationHandle<Payload = unknown>(options: {
  interactive: true;
}): BasePopover.Handle<Payload>;
export function createInlineCitationHandle<Payload = unknown>(options?: {
  interactive?: false;
}): BasePreviewCard.Handle<Payload>;
export function createInlineCitationHandle<Payload = unknown>(options?: {
  interactive?: boolean;
}): InlineCitationHandle<Payload>;
export function createInlineCitationHandle<Payload = unknown>(options?: {
  interactive?: boolean;
}): InlineCitationHandle<Payload> {
  return options?.interactive
    ? BasePopover.createHandle<Payload>()
    : BasePreviewCard.createHandle<Payload>();
}

export interface InlineCitationProps<Payload = unknown>
  extends Omit<BasePreviewCard.Root.Props<Payload>, 'handle' | 'onOpenChange'> {
  children?: BasePreviewCard.Root.Props<Payload>['children'];
  handle?: InlineCitationHandle<Payload>;
  onOpenChange?: (open: boolean, eventDetails: InlineCitationChangeEventDetails) => void;
  delay?: number;
  closeDelay?: number;
  /**
   * When true, renders via Base UI Popover with `openOnHover` so button-triggered citations
   * (such as multi-source carousels without an `href`) open reliably on tap on touch devices
   * as well as on desktop hover.
   */
  interactive?: boolean;
}

function InlineCitationRoot<Payload = unknown>({
  children,
  delay = 200,
  closeDelay = 150,
  interactive = false,
  handle,
  onOpenChange,
  ...props
}: InlineCitationProps<Payload>): React.JSX.Element {
  const mode = interactive ? 'popover' : 'preview';
  const contextValue = React.useMemo<InlineCitationContextValue>(
    () => ({ mode, delay, closeDelay }),
    [mode, delay, closeDelay]
  );

  if (interactive) {
    const {
      open,
      defaultOpen,
      onOpenChangeComplete,
      actionsRef,
      triggerId,
      defaultTriggerId,
    } = props;
    return (
      <InlineCitationContext.Provider value={contextValue}>
        <BasePopover.Root<Payload>
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          actionsRef={actionsRef}
          handle={isPopoverHandle(handle) ? handle : undefined}
          triggerId={triggerId}
          defaultTriggerId={defaultTriggerId}
        >
          {children}
        </BasePopover.Root>
      </InlineCitationContext.Provider>
    );
  }

  return (
    <InlineCitationContext.Provider value={contextValue}>
      <BasePreviewCard.Root<Payload>
        {...props}
        handle={isPreviewCardHandle(handle) ? handle : undefined}
        onOpenChange={onOpenChange}
      >
        {children}
      </BasePreviewCard.Root>
    </InlineCitationContext.Provider>
  );
}
InlineCitationRoot.displayName = 'InlineCitation';

/* -------------------------------------------------------------------------------------------------
 * InlineCitationText (Cited text / claim wrapper)
 * -----------------------------------------------------------------------------------------------*/
export interface InlineCitationTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode;
  className?: string;
}

const InlineCitationText = ({ children, className, ref, ...props }: InlineCitationTextProps & { ref?: React.Ref<HTMLSpanElement> }) => {
    return (
      <span
        ref={ref}
        className={cn(
          'underline decoration-secondary/40 decoration-dotted underline-offset-4 hover:decoration-secondary transition-colors duration-micro motion-reduce:transition-none',
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  };
InlineCitationText.displayName = 'InlineCitationText';

/* -------------------------------------------------------------------------------------------------
 * InlineCitationCardTrigger (Interactive citation pill)
 * -----------------------------------------------------------------------------------------------*/
type AnchorOnlyTriggerPropKey = Exclude<
  keyof React.AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof React.ButtonHTMLAttributes<HTMLButtonElement>
>;

const ANCHOR_ONLY_TRIGGER_PROP_KEYS: Record<AnchorOnlyTriggerPropKey, true> = {
  download: true,
  href: true,
  hrefLang: true,
  media: true,
  ping: true,
  referrerPolicy: true,
  target: true,
};

type PopoverTriggerRestProps<Payload> = Omit<
  BasePopover.Trigger.Props<Payload>,
  'ref' | 'style' | 'className' | 'render' | 'nativeButton' | 'openOnHover' | 'delay' | 'closeDelay' | 'children' | 'handle'
>;

function extractPopoverTriggerProps<Payload>(
  props: Omit<InlineCitationCardTriggerProps<Payload>, 'children' | 'index' | 'label' | 'href' | 'delay' | 'closeDelay' | 'className' | 'render' | 'handle'>
): PopoverTriggerRestProps<Payload> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (key in ANCHOR_ONLY_TRIGGER_PROP_KEYS) continue;
    if (key === 'style') continue;
    if (key === 'type' && value !== 'button' && value !== 'submit' && value !== 'reset') continue;
    out[key] = value;
  }
  return out as PopoverTriggerRestProps<Payload>;
}

export interface InlineCitationCardTriggerProps<Payload = unknown>
  extends Omit<BasePreviewCard.Trigger.Props<Payload>, 'children' | 'ref' | 'handle'> {
  handle?: InlineCitationHandle<Payload>;
  children?: React.ReactNode;
  index?: number | string;
  label?: string;
  delay?: number;
  closeDelay?: number;
  /** Source URL. When set, the trigger is a real link so keyboard and screen-reader users can reach the source without the hover card. */
  href?: string;
}

function InlineCitationCardTrigger<Payload = unknown>(
  {
    children,
    index,
    label,
    href,
    handle,
    delay: propDelay,
    closeDelay: propCloseDelay,
    className,
    render,
    ref,
    ...props
  }: InlineCitationCardTriggerProps<Payload> & { ref?: React.Ref<HTMLElement> }
) {
  const context = useInlineCitation();
  const isPopover = context?.mode === 'popover';
  const delay = propDelay ?? context?.delay ?? 200;
  const closeDelay = propCloseDelay ?? context?.closeDelay ?? 150;
  const defaultLabel = label || (index !== undefined ? `Citation [${index}]` : 'Citation');
  const safeHref = sanitizeUrl(href);

  const setTriggerRef = useMergedRefs<HTMLElement>(ref);

  const baseTriggerClassName = cn(
    'group relative inline-flex items-center align-baseline -top-[0.25em] p-0.5 rounded cursor-pointer touch-target-expanded',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'
  );

  const triggerContent = children || (
    <span
      className={cn(
        'inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded font-mono text-xs tabular-nums font-semibold',
        'bg-surface text-secondary border border-secondary group-hover:bg-secondary-container/40',
        'transition-[color,background-color] duration-micro motion-reduce:transition-none'
      )}
    >
      {index !== undefined ? `[${index}]` : '[*]'}
    </span>
  );

  if (isPopover) {
    const popoverClassName = className as BasePopover.Trigger.Props['className'];
    const popoverStyle = props.style as BasePopover.Trigger.Props['style'];
    const popoverRestProps = extractPopoverTriggerProps<Payload>(props);
    return (
      <BasePopover.Trigger<Payload>
        {...popoverRestProps}
        ref={setTriggerRef}
        handle={isPopoverHandle(handle) ? handle : undefined}
        style={popoverStyle}
        openOnHover
        delay={delay}
        closeDelay={closeDelay}
        aria-label={props['aria-label'] ?? defaultLabel}
        render={render as BasePopover.Trigger.Props['render']}
        nativeButton={resolveNativeButton(render)}
        className={
          render
            ? popoverClassName
            : composeClassName(baseTriggerClassName, popoverClassName)
        }
      >
        {triggerContent}
      </BasePopover.Trigger>
    );
  }

  return (
    <BasePreviewCard.Trigger
      ref={setTriggerRef}
      handle={isPreviewCardHandle(handle) ? handle : undefined}
      delay={delay}
      closeDelay={closeDelay}
      aria-label={defaultLabel}
      {...(safeHref
        ? { href: safeHref, target: '_blank', rel: 'noopener noreferrer' }
        : {})}
      render={render ?? (safeHref ? undefined : <UnstyledButton />)}
      className={render ? className : composeClassName(baseTriggerClassName, className)}
      {...props}
    >
      {triggerContent}
    </BasePreviewCard.Trigger>
  );
}
InlineCitationCardTrigger.displayName = 'InlineCitationCardTrigger';

/* -------------------------------------------------------------------------------------------------
 * InlineCitationCard (Popup container)
 * -----------------------------------------------------------------------------------------------*/
export interface InlineCitationCardProps
  extends React.ComponentPropsWithoutRef<typeof BasePreviewCard.Popup> {
  children?: React.ReactNode;
  container?: BasePreviewCard.Portal.Props['container'];
  keepMounted?: BasePreviewCard.Portal.Props['keepMounted'];
  anchor?: BasePreviewCard.Positioner.Props['anchor'];
  side?: BasePreviewCard.Positioner.Props['side'];
  align?: BasePreviewCard.Positioner.Props['align'];
  sideOffset?: BasePreviewCard.Positioner.Props['sideOffset'];
  alignOffset?: BasePreviewCard.Positioner.Props['alignOffset'];
  collisionPadding?: BasePreviewCard.Positioner.Props['collisionPadding'];
  collisionBoundary?: BasePreviewCard.Positioner.Props['collisionBoundary'];
  collisionAvoidance?: BasePreviewCard.Positioner.Props['collisionAvoidance'];
  arrowPadding?: BasePreviewCard.Positioner.Props['arrowPadding'];
  sticky?: BasePreviewCard.Positioner.Props['sticky'];
  disableAnchorTracking?: BasePreviewCard.Positioner.Props['disableAnchorTracking'];
  positionerClassName?: BasePreviewCard.Positioner.Props['className'];
  hasArrow?: boolean;
}

const InlineCitationCard = (
    {
      children,
      className,
      container,
      keepMounted,
      anchor,
      side,
      align,
      sideOffset = 8,
      alignOffset,
      collisionPadding = 8,
      collisionBoundary,
      collisionAvoidance,
      arrowPadding,
      sticky,
      disableAnchorTracking,
      positionerClassName,
      hasArrow = false,
      ref,
      ...props
    }: InlineCitationCardProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const isPopover = useInlineCitation()?.mode === 'popover';
    const positionerBaseClasses =
      'z-50 outline-none max-w-[min(var(--available-width),calc(100vw-1rem))] transition-[top,left,right,bottom,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)] data-[instant]:transition-none motion-reduce:transition-none';
    const popupBaseClasses = cn(
      'flex flex-col w-80 max-w-full max-h-[var(--available-height)] rounded bg-surface border border-outline-variant shadow-ambient text-on-surface',
      'transition-[opacity,scale] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] ease-standard origin-[var(--transform-origin)]',
      'data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.98]',
      'data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.98]',
      'motion-reduce:transition-none motion-reduce:scale-100 data-[instant]:transition-none data-[instant]:scale-100'
    );
    const arrowClasses =
      'z-10 data-[side=top]:bottom-[-5px] data-[side=bottom]:top-[-5px] data-[side=left]:right-[-7.5px] data-[side=right]:left-[-7.5px] data-[side=inline-start]:end-[-7.5px] data-[side=inline-end]:start-[-7.5px] data-[side=top]:rotate-180 data-[side=left]:rotate-90 data-[side=right]:-rotate-90 data-[side=inline-start]:rotate-90 rtl:data-[side=inline-start]:-rotate-90 data-[side=inline-end]:-rotate-90 rtl:data-[side=inline-end]:rotate-90';
    const arrowSvg = (
      <svg
        width="10"
        height="5"
        viewBox="0 0 10 5"
        className="block fill-surface stroke-outline-variant"
        aria-hidden="true"
      >
        <path d="M0 5 L5 0 L10 5" />
      </svg>
    );
    const scrollBody = (
      <ScrollArea
        className="min-h-0 flex-[0_1_auto]"
        viewportClassName="overscroll-contain"
        contentClassName="p-3.5"
      >
        {children}
      </ScrollArea>
    );

    if (isPopover) {
      const popoverPositionerClassName =
        positionerClassName as BasePopover.Positioner.Props['className'];
      const popoverPopupClassName = className as BasePopover.Popup.Props['className'];
      const popoverPopupProps = props as Omit<
        BasePopover.Popup.Props,
        'ref' | 'className' | 'children'
      >;
      return (
        <BasePopover.Portal container={container} keepMounted={keepMounted}>
          <BasePopover.Positioner
            anchor={anchor}
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            collisionBoundary={collisionBoundary}
            collisionAvoidance={collisionAvoidance}
            arrowPadding={arrowPadding}
            sticky={sticky}
            disableAnchorTracking={disableAnchorTracking}
            className={composeClassName(positionerBaseClasses, popoverPositionerClassName)}
          >
            <BasePopover.Popup
              {...popoverPopupProps}
              ref={ref}
              className={composeClassName(popupBaseClasses, popoverPopupClassName)}
            >
              {hasArrow && (
                <BasePopover.Arrow className={arrowClasses}>
                  {arrowSvg}
                </BasePopover.Arrow>
              )}
              {scrollBody}
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      );
    }

    return (
      <BasePreviewCard.Portal container={container} keepMounted={keepMounted}>
        <BasePreviewCard.Positioner
          anchor={anchor}
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          collisionBoundary={collisionBoundary}
          collisionAvoidance={collisionAvoidance}
          arrowPadding={arrowPadding}
          sticky={sticky}
          disableAnchorTracking={disableAnchorTracking}
          className={composeClassName(positionerBaseClasses, positionerClassName)}
        >
          <BasePreviewCard.Popup
            ref={ref}
            className={composeClassName(popupBaseClasses, className)}
            {...props}
          >
            {hasArrow && (
              <BasePreviewCard.Arrow className={arrowClasses}>
                {arrowSvg}
              </BasePreviewCard.Arrow>
            )}
            {scrollBody}
          </BasePreviewCard.Popup>
        </BasePreviewCard.Positioner>
      </BasePreviewCard.Portal>
    );
  };
InlineCitationCard.displayName = 'InlineCitationCard';

/* -------------------------------------------------------------------------------------------------
 * InlineCitationCardBody
 * -----------------------------------------------------------------------------------------------*/
export interface InlineCitationCardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

const InlineCitationCardBody = ({ children, className, ref, ...props }: InlineCitationCardBodyProps & { ref?: React.Ref<HTMLDivElement> }) => {
    return (
      <div ref={ref} className={cn('flex flex-col gap-2.5 text-xs', className)} {...props}>
        {children}
      </div>
    );
  };
InlineCitationCardBody.displayName = 'InlineCitationCardBody';

/* -------------------------------------------------------------------------------------------------
 * InlineCitationIcon / InlineCitationFavicon
 * -----------------------------------------------------------------------------------------------*/
export interface InlineCitationIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  name?: string;
  src?: string;
  alt?: string;
  className?: string;
}

const InlineCitationIcon = ({ name = 'menu_book', src, alt = '', className, ref, ...props }: InlineCitationIconProps & { ref?: React.Ref<HTMLSpanElement> }) => {
    const safeSrc = sanitizeUrl(src);
    if (safeSrc) {
      return (
        <span
          ref={ref}
          className={cn('size-3.5 inline-flex items-center justify-center shrink-0 rounded-sm overflow-hidden', className)}
          {...props}
        >
          <img src={safeSrc} alt={alt} className="size-full object-contain" />
        </span>
      );
    }

    return (
      <Icon
        ref={ref}
        name={name}
        size="xs"
        className={cn('shrink-0 text-secondary', className)}
        aria-hidden="true"
        {...props}
      />
    );
  };
InlineCitationIcon.displayName = 'InlineCitation.Icon';

/* -------------------------------------------------------------------------------------------------
 * InlineCitationSource (Title, domain, link)
 * -----------------------------------------------------------------------------------------------*/
export interface InlineCitationSourceProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  url: string;
  domain?: string;
  authorOrDate?: string;
  icon?: string;
  favicon?: string;
  className?: string;
}

const InlineCitationSource = ({ title, url, domain, authorOrDate, icon, favicon, className, ref, ...props }: InlineCitationSourceProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const safeUrl = sanitizeUrl(url);
    const safeFavicon = sanitizeUrl(favicon);
    const displayDomain =
      domain ||
      (() => {
        if (!safeUrl) return undefined;
        try {
          return new URL(safeUrl).hostname.replace(/^www\./, '');
        } catch {
          return undefined;
        }
      })();

    return (
      <div ref={ref} className={cn('flex flex-col gap-1 min-w-0', className)} {...props}>
        {safeUrl ? (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open source: ${title}`}
            className="group/link flex items-start justify-between gap-2 text-on-surface hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded"
          >
            <span className="font-heading font-semibold text-sm leading-snug line-clamp-2">
              {title}
            </span>
            <Icon
              name="open_in_new"
              size="xs"
              directional
              className="text-on-surface-variant/70 group-hover/link:text-secondary shrink-0 mt-0.5 transition-colors motion-reduce:transition-none"
              aria-hidden="true"
            />
          </a>
        ) : (
          <span className="font-heading font-semibold text-sm leading-snug line-clamp-2 text-on-surface">
            {title}
          </span>
        )}
        {(displayDomain || authorOrDate || icon || safeFavicon) && (
          <div className="flex flex-wrap items-center gap-1.5 min-w-0 font-mono text-xs text-on-surface-variant">
            {(safeFavicon || icon) && <InlineCitationIcon src={safeFavicon} name={icon} />}
            {displayDomain && <span className="truncate max-w-full">{displayDomain}</span>}
            {displayDomain && authorOrDate && <span>•</span>}
            {authorOrDate && <span className="truncate max-w-full">{authorOrDate}</span>}
          </div>
        )}
      </div>
    );
  };
InlineCitationSource.displayName = 'InlineCitationSource';

/* -------------------------------------------------------------------------------------------------
 * InlineCitationQuote (Highlighted citation excerpt)
 * -----------------------------------------------------------------------------------------------*/
export interface InlineCitationQuoteProps extends React.HTMLAttributes<HTMLQuoteElement> {
  children?: React.ReactNode;
  className?: string;
}

const InlineCitationQuote = ({ children, className, ref, ...props }: InlineCitationQuoteProps & { ref?: React.Ref<HTMLQuoteElement> }) => {
    return (
      <blockquote
        ref={ref}
        className={cn(
          'border-s-2 border-secondary ps-2.5 py-1 text-xs font-normal text-on-surface-variant bg-surface-container-low rounded-none leading-relaxed',
          className
        )}
        {...props}
      >
        &ldquo;{children}&rdquo;
      </blockquote>
    );
  };
InlineCitationQuote.displayName = 'InlineCitationQuote';

/* -------------------------------------------------------------------------------------------------
 * InlineCitationSkeleton (Loading state placeholder)
 * -----------------------------------------------------------------------------------------------*/
export interface InlineCitationSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const InlineCitationSkeleton = ({ className, ref, ...props }: InlineCitationSkeletonProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <div ref={ref} className={cn('flex flex-col gap-2 p-1', className)} {...props}>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
InlineCitationSkeleton.displayName = 'InlineCitationSkeleton';

/* -------------------------------------------------------------------------------------------------
 * Lightweight Multi-Source Pager for InlineCitationBadge (zero Embla dependency)
 * -----------------------------------------------------------------------------------------------*/
function MultiSourceCitationCardBody({ items }: { items: CitationSourceItem[] }) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
  const current = items[safeIndex];
  const canPrev = safeIndex > 0;
  const canNext = safeIndex < items.length - 1;

  if (!current) return null;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-outline-variant/60">
        <span className="font-mono text-xs tabular-nums text-on-surface-variant font-medium">
          Source {safeIndex + 1} of {items.length}
        </span>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            colorRole="neutral"
            size="sm"
            disabled={!canPrev}
            onClick={() => setActiveIndex((idx) => Math.max(0, idx - 1))}
            aria-label="Previous citation"
            className="relative size-8 p-0 min-h-[32px] min-w-[32px] rounded-full after:absolute after:-inset-1.5 after:content-['']"
          >
            <Icon name="chevron_left" size="xs" directional aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            colorRole="neutral"
            size="sm"
            disabled={!canNext}
            onClick={() => setActiveIndex((idx) => Math.min(items.length - 1, idx + 1))}
            aria-label="Next citation"
            className="relative size-8 p-0 min-h-[32px] min-w-[32px] rounded-full after:absolute after:-inset-1.5 after:content-['']"
          >
            <Icon name="chevron_right" size="xs" directional aria-hidden="true" />
          </Button>
        </div>
      </div>
      <InlineCitationCardBody>
        <InlineCitationSource
          title={current.title}
          url={current.url}
          domain={current.domain}
          authorOrDate={current.authorOrDate}
          icon={current.icon}
          favicon={current.favicon}
        />
        {current.quote ? (
          <InlineCitationQuote>{current.quote}</InlineCitationQuote>
        ) : current.snippet ? (
          <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-3">
            {current.snippet}
          </p>
        ) : null}
      </InlineCitationCardBody>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Convenient all-in-one component: InlineCitationBadge
 * -----------------------------------------------------------------------------------------------*/
export interface InlineCitationBadgeProps {
  index?: number | string;
  source?: CitationSourceItem;
  sources?: CitationSourceItem[];
  label?: string;
  className?: string;
}

export const InlineCitationBadge = ({ index, source, sources, label, className, ref }: InlineCitationBadgeProps & { ref?: React.Ref<HTMLElement> }) => {
    const items = sources && sources.length > 0 ? sources : source ? [source] : [];

    if (items.length === 0) return null;

    if (items.length === 1) {
      const single = items[0];
      return (
        <InlineCitationRoot interactive={!sanitizeUrl(single.url)}>
          <InlineCitationCardTrigger
            ref={ref}
            index={index}
            label={label || single.title}
            href={single.url}
            className={className}
          />
          <InlineCitationCard>
            <InlineCitationCardBody>
              <InlineCitationSource
                title={single.title}
                url={single.url}
                domain={single.domain}
                authorOrDate={single.authorOrDate}
                icon={single.icon}
                favicon={single.favicon}
              />
              {single.quote ? (
                <InlineCitationQuote>{single.quote}</InlineCitationQuote>
              ) : single.snippet ? (
                <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-3">
                  {single.snippet}
                </p>
              ) : null}
            </InlineCitationCardBody>
          </InlineCitationCard>
        </InlineCitationRoot>
      );
    }

    return (
      <InlineCitationRoot interactive>
        <InlineCitationCardTrigger
          ref={ref}
          index={index}
          label={label || `${items.length} citations`}
          className={className}
        />
        <InlineCitationCard>
          <MultiSourceCitationCardBody items={items} />
        </InlineCitationCard>
      </InlineCitationRoot>
    );
  };
InlineCitationBadge.displayName = 'InlineCitationBadge';

/* -------------------------------------------------------------------------------------------------
 * Compound Object and Named Exports
 * -----------------------------------------------------------------------------------------------*/
export const InlineCitation = Object.assign(InlineCitationRoot, {
  Text: InlineCitationText,
  Trigger: InlineCitationCardTrigger,
  CardTrigger: InlineCitationCardTrigger,
  Card: InlineCitationCard,
  Body: InlineCitationCardBody,
  Content: InlineCitationCardBody,
  Source: InlineCitationSource,
  Icon: InlineCitationIcon,
  Favicon: InlineCitationIcon,
  Quote: InlineCitationQuote,
  Badge: InlineCitationBadge,
  Skeleton: InlineCitationSkeleton,
  createHandle: createInlineCitationHandle,
});

export {
  InlineCitationRoot,
  InlineCitationText,
  InlineCitationCardTrigger,
  InlineCitationCardTrigger as InlineCitationTrigger,
  InlineCitationCard,
  InlineCitationCardBody,
  InlineCitationCardBody as InlineCitationContent,
  InlineCitationSource,
  InlineCitationIcon,
  InlineCitationIcon as InlineCitationFavicon,
  InlineCitationQuote,
  InlineCitationSkeleton,
};
