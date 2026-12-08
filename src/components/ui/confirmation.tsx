'use client';

/**
 * Confirmation primitive.
 *
 * Base UI Integration: Consumes Base UI Button primitive and Icon primitive.
 *
 * TAXONOMY & USAGE:
 * - Dual-purpose component:
 *   1. AI Tool Approval Gate: Conforms to shadcn AI Elements confirmation lifecycle
 *      (approval-requested -> approved / denied) for Human-in-the-Loop tool execution.
 *   2. Clinical Decision Gate: Structured inline consent, prescription verification, order
 *      sign-off, or risk acknowledgment card in clinical workflows and dashboards.
 * - Conforms to shadcn AI Elements Confirmation specification and DESIGN.md:
 *   - High-contrast visual structure with calm clinical amber/neutral tokens.
 *   - Clear distinction between pending, approved, and denied states.
 *   - WCAG 2.2 compliant 44x44px touch targets on decision buttons.
 *   - Floating 2px focus rings (`outline-offset: 2px`).
 *   - Concentric radius hierarchy (`rounded-lg` container with `rounded` buttons).
 */
import * as React from 'react';
import { Button } from './button';
import { Icon } from './icon';
import { Badge } from './badge';
import { useChatMessageContext } from './chat-message-context';
import { cn } from '@/lib/utils';

export type ConfirmationStatus =
  | 'pending'
  | 'approved'
  | 'denied'
  | 'approval-requested'
  | 'approval-responded'
  | 'output-available'
  | 'output-denied';

function resolveApproved(status: ConfirmationStatus, approved?: boolean) {
  if (status === 'approval-responded') return approved === true;
  return status === 'approved' || status === 'output-available';
}

function resolveDenied(status: ConfirmationStatus, approved?: boolean) {
  if (status === 'approval-responded') return approved === false;
  return status === 'denied' || status === 'output-denied';
}

interface ConfirmationContextValue {
  status: ConfirmationStatus;
  approved?: boolean;
}

const ConfirmationContext = React.createContext<ConfirmationContextValue | null>(null);

export interface ConfirmationRootProps extends React.HTMLAttributes<HTMLDivElement> {
  status?: ConfirmationStatus;
  /** Decision for approval-responded; without it the response is shown as neither approved nor denied. */
  approved?: boolean;
  variant?: 'card' | 'embedded' | 'ghost' | 'unboxed';
  children?: React.ReactNode;
  className?: string;
}

const ConfirmationRoot = ({ status = 'pending', approved, variant, children, className, ref, ...props }: ConfirmationRootProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const chatContext = useChatMessageContext();
    const resolvedVariant = variant ?? (chatContext.inMessage ? 'ghost' : 'card');
    const isApproved = resolveApproved(status, approved);
    const isDenied = resolveDenied(status, approved);

    const confirmationContextValue = React.useMemo(
      () => ({ status, approved }),
      [status, approved]
    );

    return (
      <ConfirmationContext.Provider value={confirmationContextValue}>
        <div
          ref={ref}
          data-slot="confirmation-root"
          data-status={status}
          className={cn(
            'w-full transition-[border-color,background-color] duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none',
            (resolvedVariant === 'ghost' || resolvedVariant === 'unboxed')
              ? 'rounded-none border-none bg-transparent p-0'
              : cn(
                  'rounded-lg border p-4',
                  !isApproved && !isDenied && 'bg-surface border-outline-variant/80',
                  isApproved && 'bg-surface-container-low border-transparent forced-colors:border-[CanvasText]',
                  isDenied && 'bg-surface-container-low border-transparent opacity-80 forced-colors:border-[CanvasText]'
                ),
            className
          )}
          {...props}
        >
          {children}
        </div>
      </ConfirmationContext.Provider>
    );
  };
ConfirmationRoot.displayName = 'Confirmation.Root';

export interface ConfirmationMediaProps extends React.HTMLAttributes<HTMLDivElement> {
  status?: ConfirmationStatus;
  approved?: boolean;
  variant?: 'badge' | 'ghost';
  children?: React.ReactNode;
  className?: string;
}

const ConfirmationMedia = ({ status: statusProp, approved: approvedProp, variant = 'badge', children, className, ref, ...props }: ConfirmationMediaProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const ctx = React.useContext(ConfirmationContext);
    const status = statusProp ?? ctx?.status ?? 'pending';
    const approved = approvedProp ?? ctx?.approved;
    const isApproved = resolveApproved(status, approved);
    const isDenied = resolveDenied(status, approved);

    return (
      <div
        ref={ref}
        data-slot="confirmation-media"
        className={cn(
          'shrink-0 flex items-center justify-center select-none mt-0.5 transition-colors motion-reduce:transition-none',
          variant === 'badge'
            ? cn(
                'size-7 rounded-md text-xs',
                isApproved && 'bg-success text-on-success font-semibold',
                isDenied && 'bg-surface-container-high text-on-surface-variant',
                !isApproved && !isDenied && 'bg-warning-container text-on-warning-container'
              )
            : cn(
                'size-5 text-xs',
                isApproved && 'text-success',
                isDenied && 'text-on-surface-variant',
                !isApproved && !isDenied && 'text-warning'
              ),
          className
        )}
        aria-hidden="true"
        {...props}
      >
        {children || (
          <Icon
            name={
              isApproved
                ? 'check_circle'
                : isDenied
                ? 'block'
                : 'shield'
            }
            size="xs"
          />
        )}
      </div>
    );
  };
ConfirmationMedia.displayName = 'Confirmation.Media';

export interface ConfirmationHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

const ConfirmationHeader = ({ children, className, ref, ...props }: ConfirmationHeaderProps & { ref?: React.Ref<HTMLDivElement> }) => {
    return (
      <div
        ref={ref}
        data-slot="confirmation-header"
        className={cn('flex items-start justify-between gap-3 mb-2', className)}
        {...props}
      >
        {children}
      </div>
    );
  };
ConfirmationHeader.displayName = 'Confirmation.Header';

export interface ConfirmationTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div';
  children?: React.ReactNode;
  className?: string;
}

const ConfirmationTitle = ({ as: Heading = 'h4', children, className, ref, ...props }: ConfirmationTitleProps & { ref?: React.Ref<HTMLHeadingElement> }) => {
    return (
      <Heading
        ref={ref}
        data-slot="confirmation-title"
        className={cn('font-heading text-sm font-semibold text-on-surface leading-snug', className)}
        {...props}
      >
        {children}
      </Heading>
    );
  };
ConfirmationTitle.displayName = 'Confirmation.Title';

export interface ConfirmationDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode;
  className?: string;
}

const ConfirmationDescription = ({ children, className, ref, ...props }: ConfirmationDescriptionProps & { ref?: React.Ref<HTMLParagraphElement> }) => {
    return (
      <p
        ref={ref}
        data-slot="confirmation-description"
        className={cn('font-sans text-sm text-on-surface-variant leading-relaxed mt-1', className)}
        {...props}
      >
        {children}
      </p>
    );
  };
ConfirmationDescription.displayName = 'Confirmation.Description';

export interface ConfirmationDetailsProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

const ConfirmationDetails = ({ children, className, ref, ...props }: ConfirmationDetailsProps & { ref?: React.Ref<HTMLDivElement> }) => {
    return (
      <div
        ref={ref}
        data-slot="confirmation-details"
        className={cn(
          'mt-2.5 p-2.5 rounded-sm bg-surface-container-low font-mono text-xs text-on-surface-variant overflow-x-auto',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  };
ConfirmationDetails.displayName = 'Confirmation.Details';

export interface ConfirmationChangesProps extends React.HTMLAttributes<HTMLDivElement> {
  changes?: Record<string, { from?: unknown; to?: unknown }> | Array<{ label: string; from?: unknown; to?: unknown }>;
  children?: React.ReactNode;
}

const ConfirmationChanges = ({ changes, children, className, ref, ...props }: ConfirmationChangesProps & { ref?: React.Ref<HTMLDivElement> }) => {
    if (children) {
      return (
        <div
          ref={ref}
          data-slot="confirmation-changes"
          className={cn('mt-2 text-xs font-mono flex flex-col gap-1', className)}
          {...props}
        >
          {children}
        </div>
      );
    }

    if (!changes) return null;

    const items = Array.isArray(changes)
      ? changes
      : Object.entries(changes).map(([key, val]) => ({ label: key, from: val.from, to: val.to }));

    return (
      <div
        ref={ref}
        data-slot="confirmation-changes"
        className={cn('mt-2.5 p-2 rounded-md bg-surface-container-low font-mono text-xs flex flex-col gap-1.5', className)}
        {...props}
      >
        {items.map((item, idx) => (
          <div key={item.label || idx} className="flex flex-wrap items-center justify-between gap-2 min-w-0 border-b border-outline-variant/30 last:border-0 pb-1 last:pb-0">
            <span className="text-on-surface-variant font-semibold">{item.label}:</span>
            <div className="flex items-center gap-1.5 min-w-0 max-w-full truncate">
              {item.from !== undefined && (
                <span className="text-error line-through truncate max-w-[120px]">{String(item.from)}</span>
              )}
              {item.from !== undefined && item.to !== undefined && (
                <Icon name="arrow_forward" size="xs" directional className="text-on-surface-variant/60 shrink-0" />
              )}
              {item.to !== undefined && (
                <span className="text-success font-semibold truncate max-w-[140px]">{String(item.to)}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };
ConfirmationChanges.displayName = 'Confirmation.Changes';

export interface ConfirmationActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

const ConfirmationActions = ({ children, className, ref, ...props }: ConfirmationActionsProps & { ref?: React.Ref<HTMLDivElement> }) => {
    return (
      <div
        ref={ref}
        data-slot="confirmation-actions"
        className={cn('flex flex-wrap items-center justify-end gap-2.5 mt-3 pt-2.5 border-t border-outline-variant/40', className)}
        {...props}
      >
        {children}
      </div>
    );
  };
ConfirmationActions.displayName = 'Confirmation.Actions';

export interface ConfirmationApproveProps
  extends Omit<React.ComponentPropsWithoutRef<typeof Button>, 'loading' | 'children'> {
  onApprove?: () => void;
  label?: string;
  isLoading?: boolean;
  children?: React.ReactNode;
}

const ConfirmationApprove = ({ onApprove, onClick, label = 'Approve', disabled = false, isLoading = false, className, children, ref, ...props }: ConfirmationApproveProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    return (
      <Button
        ref={ref}
        data-slot="confirmation-approve"
        variant="filled"
        colorRole="primary"
        size="sm"
        disabled={disabled}
        loading={isLoading}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) onApprove?.();
        }}
        expandedTouchTarget
        className={cn('min-h-[44px] px-3.5 text-xs font-semibold gap-1.5', className)}
        {...props}
      >
        {children ?? (
          <>
            <Icon name="check" size="xs" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </Button>
    );
  };
ConfirmationApprove.displayName = 'Confirmation.Approve';

export interface ConfirmationDenyProps
  extends Omit<React.ComponentPropsWithoutRef<typeof Button>, 'children'> {
  onDeny?: () => void;
  label?: string;
  children?: React.ReactNode;
}

const ConfirmationDeny = ({ onDeny, onClick, label = 'Deny', disabled = false, className, children, ref, ...props }: ConfirmationDenyProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    return (
      <Button
        ref={ref}
        data-slot="confirmation-deny"
        variant="outline"
        colorRole="neutral"
        size="sm"
        disabled={disabled}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) onDeny?.();
        }}
        expandedTouchTarget
        className={cn('min-h-[44px] px-3.5 text-xs font-semibold gap-1.5', className)}
        {...props}
      >
        {children ?? (
          <>
            <Icon name="close" size="xs" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </Button>
    );
  };
ConfirmationDeny.displayName = 'Confirmation.Deny';

export interface ConfirmationActionProps extends React.ComponentPropsWithoutRef<typeof Button> {
  children: React.ReactNode;
}

export const ConfirmationAction = ({ children, className, variant = 'outline', colorRole = 'neutral', size = 'sm', ref, ...props }: ConfirmationActionProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        colorRole={colorRole}
        size={size}
        expandedTouchTarget
        className={cn('min-h-[44px] px-3.5 text-xs font-semibold gap-1.5', className)}
        {...props}
      >
        {children}
      </Button>
    );
  };
ConfirmationAction.displayName = 'Confirmation.Action';

export interface ConfirmationOutcomeProps extends React.HTMLAttributes<HTMLDivElement> {
  status?: ConfirmationStatus;
  approved?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export const ConfirmationRequest = ({ status, approved, children, className, ref, ...props }: ConfirmationOutcomeProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const ctx = React.useContext(ConfirmationContext);
    const resolvedStatus = status ?? ctx?.status;
    const resolvedApproved = approved ?? ctx?.approved;

    if (
      resolvedStatus !== undefined &&
      (resolveApproved(resolvedStatus, resolvedApproved) ||
        resolveDenied(resolvedStatus, resolvedApproved))
    ) {
      return null;
    }

    return (
      <div
        ref={ref}
        data-slot="confirmation-request"
        className={className}
        {...props}
      >
        {children}
      </div>
    );
  };
ConfirmationRequest.displayName = 'Confirmation.Request';

const ConfirmationAccepted = ({ status, approved, children, className, ref, ...props }: ConfirmationOutcomeProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const ctx = React.useContext(ConfirmationContext);
    const resolvedStatus = status ?? ctx?.status;
    const resolvedApproved = approved ?? ctx?.approved;

    if (resolvedStatus !== undefined && !resolveApproved(resolvedStatus, resolvedApproved)) {
      return null;
    }

    return (
      <div
        ref={ref}
        data-slot="confirmation-accepted"
        role="status"
        className={cn('flex items-center gap-2 text-xs font-sans text-success', className)}
        {...props}
      >
        {children ?? (
          <>
            <Icon name="check_circle" size="xs" aria-hidden="true" />
            <span>Approved</span>
          </>
        )}
      </div>
    );
  };
ConfirmationAccepted.displayName = 'Confirmation.Accepted';

const ConfirmationRejected = ({ status, approved, children, className, ref, ...props }: ConfirmationOutcomeProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const ctx = React.useContext(ConfirmationContext);
    const resolvedStatus = status ?? ctx?.status;
    const resolvedApproved = approved ?? ctx?.approved;

    if (resolvedStatus !== undefined && !resolveDenied(resolvedStatus, resolvedApproved)) {
      return null;
    }

    return (
      <div
        ref={ref}
        data-slot="confirmation-rejected"
        role="status"
        className={cn('flex items-center gap-2 text-xs font-sans text-on-surface-variant', className)}
        {...props}
      >
        {children ?? (
          <>
            <Icon name="block" size="xs" aria-hidden="true" />
            <span>Denied</span>
          </>
        )}
      </div>
    );
  };
ConfirmationRejected.displayName = 'Confirmation.Rejected';

/* -------------------------------------------------------------------------------------------------
 * Full Confirmation Composition Component
 * -----------------------------------------------------------------------------------------------*/
export interface ConfirmationProps {
  title: string;
  description?: string;
  details?: React.ReactNode;
  riskLevel?: 'low' | 'medium' | 'high';
  status?: ConfirmationStatus;
  approved?: boolean;
  variant?: 'card' | 'embedded' | 'ghost' | 'unboxed';
  onApprove?: () => void;
  onDeny?: () => void;
  approveLabel?: string;
  denyLabel?: string;
  isLoading?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const ConfirmationComponent = (
    {
      title,
      description,
      details,
      riskLevel = 'medium',
      status = 'pending',
      approved,
      variant,
      onApprove,
      onDeny,
      approveLabel = 'Approve',
      denyLabel = 'Deny',
      isLoading = false,
      className,
      children,
      ref,
      ...props
    }: ConfirmationProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const chatContext = useChatMessageContext();
    const resolvedVariant = variant ?? (chatContext.inMessage ? 'ghost' : 'card');
    const isApproved = resolveApproved(status, approved);
    const isDenied = resolveDenied(status, approved);
    const isPending = !isApproved && !isDenied;

    return (
      <ConfirmationRoot ref={ref} status={status} approved={approved} variant={resolvedVariant} className={className} {...props}>
        {children ? (
          children
        ) : (
          <>
            <ConfirmationHeader>
              <div className="flex items-start gap-2.5 min-w-0">
                <ConfirmationMedia status={status} approved={approved} />
                <div className="min-w-0">
                  <ConfirmationTitle>{title}</ConfirmationTitle>
                  {description && <ConfirmationDescription>{description}</ConfirmationDescription>}
                </div>
              </div>

              {/* Status or Risk Badge */}
              <div className="shrink-0">
                {isApproved ? (
                  <Badge size="sm" variant="filled" colorRole="success">
                    Approved
                  </Badge>
                ) : isDenied ? (
                  <Badge size="sm" variant="outline" colorRole="neutral">
                    Denied
                  </Badge>
                ) : riskLevel === 'high' ? (
                  <Badge size="sm" variant="filled" colorRole="warning">
                    Action Required
                  </Badge>
                ) : (
                  <Badge size="sm" variant="outline" colorRole="neutral">
                    Confirmation
                  </Badge>
                )}
              </div>
            </ConfirmationHeader>

            {details && <ConfirmationDetails>{details}</ConfirmationDetails>}

            {isPending && (onApprove || onDeny) && (
              <ConfirmationActions>
                {onDeny && (
                  <ConfirmationDeny
                    onDeny={onDeny}
                    label={denyLabel}
                    disabled={isLoading}
                  />
                )}
                {onApprove && (
                  <ConfirmationApprove
                    onApprove={onApprove}
                    label={approveLabel}
                    isLoading={isLoading}
                  />
                )}
              </ConfirmationActions>
            )}
          </>
        )}
      </ConfirmationRoot>
    );
  };
ConfirmationComponent.displayName = 'Confirmation';

/* -------------------------------------------------------------------------------------------------
 * Compound Export
 * -----------------------------------------------------------------------------------------------*/
export const Confirmation = Object.assign(ConfirmationComponent, {
  Root: ConfirmationRoot,
  Header: ConfirmationHeader,
  Media: ConfirmationMedia,
  Title: ConfirmationTitle,
  Description: ConfirmationDescription,
  Details: ConfirmationDetails,
  Changes: ConfirmationChanges,
  Diff: ConfirmationChanges,
  Actions: ConfirmationActions,
  Action: ConfirmationAction,
  Approve: ConfirmationApprove,
  Deny: ConfirmationDeny,
  Request: ConfirmationHeader,
  Accepted: ConfirmationAccepted,
  Rejected: ConfirmationRejected,
});

export {
  ConfirmationRoot,
  ConfirmationHeader,
  ConfirmationMedia,
  ConfirmationTitle,
  ConfirmationDescription,
  ConfirmationDetails,
  ConfirmationChanges,
  ConfirmationActions,
  ConfirmationApprove,
  ConfirmationDeny,
  ConfirmationAccepted,
  ConfirmationRejected,
};

export default Confirmation;
