'use client';

/**
 * Plan primitive.
 *
 * Layer: Primitive (`src/components/ui/`)
 * Foundation: Built strictly from `Trace` primitives (`src/components/ui/trace.tsx`)
 *             and `Progress` primitive (`src/components/ui/progress.tsx`).
 *
 * Specification & Reference:
 * - https://ui.shadcn.com/docs/ai-elements
 * - https://ui.shadcn.com/docs/ai-elements/plan
 *
 * TAXONOMY & USAGE:
 * - Displays an AI agent's multi-step plan determined up-front before execution
 *   (e.g., a 4-stage minimal pair therapy drill, clinical phonological assessment plan).
 * - Tracks progress with a progress bar and completion counter (e.g. "2 of 4 done").
 * - Supports both prop-driven array usage:
 *     <Plan title="..." steps={[...]} />
 *   and declarative compound composition:
 *     <Plan defaultOpen>
 *       <PlanHeader>
 *         <PlanTitle>Assessment Plan</PlanTitle>
 *         <PlanDescription>2 of 4 done</PlanDescription>
 *         <PlanTrigger />
 *       </PlanHeader>
 *       <PlanContent>...</PlanContent>
 *     </Plan>
 * - WCAG 2.2 SC 2.5.8 compliant: 44px minimum touch targets on all interactive triggers.
 */
import * as React from 'react';
import {
  Trace,
  TraceLine,
  TraceIcon,
  TraceTitle,
  TraceDescription,
  TraceCollapsible,
  TraceCollapsibleTrigger,
  TraceCollapsibleContent,
  TraceAction,
  TraceActions,
  TraceBadge,
  type TraceStatus,
} from './trace';
import { Progress } from '@/components/ui/progress';
import { useChatMessageContext } from './chat-message-context';
import { cn } from '@/lib/utils';

export interface PlanStepItem {
  id: string;
  title: string;
  description?: string;
  status: 'complete' | 'running' | 'pending';
  duration?: string | number;
  details?: React.ReactNode;
  content?: React.ReactNode;
}

/* -------------------------------------------------------------------------------------------------
 * Context
 * -----------------------------------------------------------------------------------------------*/
export interface PlanContextValue {
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  overallStatus: TraceStatus;
}

const PlanContext = React.createContext<PlanContextValue | null>(null);

export function usePlan() {
  const ctx = React.useContext(PlanContext);
  if (!ctx) {
    throw new Error('Plan compound subcomponents must be used within a <Plan> parent.');
  }
  return ctx;
}

/* -------------------------------------------------------------------------------------------------
 * PlanTitle, PlanDescription, PlanTrigger, PlanHeader, PlanContent
 * -----------------------------------------------------------------------------------------------*/
export interface PlanTitleProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode;
  className?: string;
}

export const PlanTitle = ({ children, className, ref, ...props }: PlanTitleProps & { ref?: React.Ref<HTMLSpanElement> }) => {
    return (
      <TraceTitle ref={ref} className={className} {...props}>
        {children}
      </TraceTitle>
    );
  };
PlanTitle.displayName = 'PlanTitle';

export interface PlanDescriptionProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode;
  className?: string;
}

export const PlanDescription = ({ children, className, ref, ...props }: PlanDescriptionProps & { ref?: React.Ref<HTMLSpanElement> }) => {
    return (
      <TraceDescription ref={ref} className={className} {...props}>
        {children}
      </TraceDescription>
    );
  };
PlanDescription.displayName = 'PlanDescription';

export interface PlanTriggerProps
  extends Omit<React.ComponentPropsWithoutRef<typeof TraceCollapsibleTrigger>, 'children'> {
  title?: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export const PlanTrigger = ({ title = 'Execution Plan', description, children, className, ref, ...props }: PlanTriggerProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const { completedCount, totalCount, progressPercent, overallStatus } = usePlan();

    return (
      <TraceCollapsibleTrigger ref={ref} className={className} {...props}>
        {children ?? (
          <TraceLine render={<span />} status={overallStatus} className={description ? 'items-start py-2' : 'items-center'}>
            <TraceIcon name="route" status="default" className={description ? 'mt-0.5' : undefined} />
            <span className="flex flex-col min-w-0 flex-1 text-start leading-tight">
              <TraceTitle className="truncate">{title}</TraceTitle>
              {description && (
                <span className="font-sans text-xs text-on-surface-variant truncate mt-0.5 leading-normal">
                  {description}
                </span>
              )}
            </span>
            <TraceDescription className="ms-auto shrink-0 ps-2">
              <span className="flex items-center gap-2">
                <span className="font-mono tabular-nums">
                  {completedCount} of {totalCount} done
                </span>
                {totalCount > 0 && (
                  <span className="w-12 h-1.5 bg-surface-container-high rounded-full overflow-hidden inline-flex" aria-hidden="true">
                    <span
                      className="h-full bg-primary rounded-full transition-[width] duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </span>
                )}
              </span>
            </TraceDescription>
          </TraceLine>
        )}
      </TraceCollapsibleTrigger>
    );
  };
PlanTrigger.displayName = 'PlanTrigger';

export const PlanHeader = ({ className, ref, ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div
      ref={ref}
      data-slot="plan-header"
      className={cn('flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] w-full', className)}
      {...props}
    />
  );
PlanHeader.displayName = 'PlanHeader';
export const PlanAction = TraceAction;
export const PlanActions = TraceActions;

export interface PlanContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

export const PlanContent = ({ children, className, ref, ...props }: PlanContentProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const { progressPercent } = usePlan();

    return (
      <TraceCollapsibleContent ref={ref} variant="flush" className={className} {...props}>
        <div>
          {/* Progress Track */}
          <div className="px-3.5 py-2.5 bg-surface-container-low border-b border-outline-variant/30 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-sans text-on-surface-variant">
              <span className="font-medium">Plan Progress</span>
              <span className="font-mono tabular-nums font-semibold">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} size="sm" aria-label="Plan progress" />
          </div>

          <div className="divide-y divide-outline-variant/30">{children}</div>
        </div>
      </TraceCollapsibleContent>
    );
  };
PlanContent.displayName = 'PlanContent';

/* -------------------------------------------------------------------------------------------------
 * PlanStep
 * -----------------------------------------------------------------------------------------------*/
export interface PlanStepProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  status?: TraceStatus;
  stepNumber?: number | string;
  duration?: string | number;
  details?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const PlanStep = ({ title, description, status = 'pending', stepNumber, duration, details, children, className, ref, ...props }: PlanStepProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const formattedDuration =
      typeof duration === 'number' ? `${duration.toFixed(1)}s` : duration;

    const stepContent = children ?? details;
    const isCollapsible = Boolean(stepContent);

    const stepLine = (
      <TraceLine
        ref={ref}
        render={isCollapsible ? <span /> : undefined}
        status={status}
        className={className}
        {...props}
      >
        <TraceIcon status={status} stepNumber={status === 'pending' ? stepNumber : undefined} />
        <TraceTitle>{title}</TraceTitle>
        {(description || formattedDuration) && (
          <TraceDescription>
            <span className="flex items-center gap-2">
              {description && <span>{description}</span>}
              {formattedDuration && (
                <span className="font-mono text-xs tabular-nums text-on-surface-variant/80">
                  {formattedDuration}
                </span>
              )}
            </span>
          </TraceDescription>
        )}
      </TraceLine>
    );

    if (isCollapsible) {
      return (
        <TraceCollapsible defaultOpen={status === 'running'}>
          <TraceCollapsibleTrigger>
            {stepLine}
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent unstyled className="px-3.5 pb-2.5 pt-1 ps-11 text-sm font-sans text-on-surface-variant leading-relaxed">
            {typeof stepContent === 'string' ? (
              <p>
                {stepContent}
              </p>
            ) : (
              stepContent
            )}
          </TraceCollapsibleContent>
        </TraceCollapsible>
      );
    }

    return stepLine;
  };
PlanStep.displayName = 'PlanStep';

/* -------------------------------------------------------------------------------------------------
 * Plan (Root Container)
 * -----------------------------------------------------------------------------------------------*/
export interface PlanProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: string;
  description?: string;
  steps?: PlanStepItem[];
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: 'default' | 'card' | 'embedded' | 'ghost' | 'unboxed';
  children?: React.ReactNode;
  className?: string;
}

// Declarative Plan.Step children also count toward progress when no steps prop is given.
function collectStepStatuses(children: React.ReactNode): TraceStatus[] {
  const statuses: TraceStatus[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<{ status?: TraceStatus; children?: React.ReactNode }>(child)) return;
    if (child.type === PlanStep) {
      statuses.push(child.props.status ?? 'pending');
    } else if (child.props.children) {
      statuses.push(...collectStepStatuses(child.props.children));
    }
  });
  return statuses;
}

export const PlanRoot = (
    {
      title = 'Execution Plan',
      description,
      steps = [],
      defaultOpen = true,
      open,
      onOpenChange,
      variant,
      children,
      className,
      ref,
      ...props
    }: PlanProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const chatContext = useChatMessageContext();
    const resolvedVariant = variant ?? (chatContext.inMessage ? 'ghost' : 'embedded');
    const statuses = steps.length > 0 ? steps.map((s) => s.status) : collectStepStatuses(children);
    const completedCount = statuses.filter((s) => s === 'complete').length;
    const runningCount = statuses.filter((s) => s === 'running').length;
    const totalCount = statuses.length;
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const overallStatus: TraceStatus =
      runningCount > 0 ? 'running' : completedCount === totalCount && totalCount > 0 ? 'complete' : 'default';

    const isCompound = React.Children.toArray(children).some(
      (child) =>
        React.isValidElement(child) &&
        (child.type === PlanTrigger ||
          child.type === PlanHeader ||
          child.type === PlanContent ||
          (child.type as { displayName?: string })?.displayName === 'PlanTrigger' ||
          (child.type as { displayName?: string })?.displayName === 'PlanHeader' ||
          (child.type as { displayName?: string })?.displayName === 'PlanContent')
    );

    return (
      <PlanContext.Provider
        value={{
          completedCount,
          totalCount,
          progressPercent,
          overallStatus,
        }}
      >
        <div ref={ref} data-slot="plan" className={cn('w-full', className)} {...props}>
          <Trace variant={resolvedVariant}>
            <TraceCollapsible
              defaultOpen={defaultOpen}
              open={open}
              onOpenChange={onOpenChange}
            >
              {isCompound ? (
                children
              ) : (
                <>
                  <PlanTrigger title={title} description={description} />
                  <PlanContent>
                    {steps.map((step, idx) => {
                      const stepContent = step.content ?? step.details;
                      const formattedDuration = step.duration
                        ? (typeof step.duration === 'number' ? `${step.duration}s` : step.duration)
                        : null;

                      const renderStepLine = (
                        <TraceLine
                          render={stepContent ? <span /> : undefined}
                          status={step.status}
                          className={step.description ? 'items-start py-2' : 'items-center'}
                        >
                          <TraceIcon
                            status={step.status}
                            stepNumber={step.status === 'pending' ? idx + 1 : undefined}
                            className={step.description ? 'mt-0.5' : undefined}
                          />
                          <span className="flex flex-col min-w-0 flex-1 leading-tight text-start">
                            <TraceTitle className="truncate">{step.title}</TraceTitle>
                            {step.description && (
                              <span className="font-sans text-xs text-on-surface-variant truncate mt-0.5 leading-normal">
                                {step.description}
                              </span>
                            )}
                          </span>
                          {formattedDuration && (
                            <TraceDescription className="ms-auto shrink-0 ps-2">
                              <span className="font-mono text-xs tabular-nums text-on-surface-variant/80">
                                {formattedDuration}
                              </span>
                            </TraceDescription>
                          )}
                        </TraceLine>
                      );

                      if (stepContent) {
                        return (
                          <TraceCollapsible key={step.id} defaultOpen={step.status === 'running'}>
                            <TraceCollapsibleTrigger>
                              {renderStepLine}
                            </TraceCollapsibleTrigger>
                            <TraceCollapsibleContent unstyled className="px-3.5 pb-2.5 pt-1 ps-11 text-sm font-sans text-on-surface-variant leading-relaxed">
                              {typeof stepContent === 'string' ? (
                                <p>
                                  {stepContent}
                                </p>
                              ) : (
                                stepContent
                              )}
                            </TraceCollapsibleContent>
                          </TraceCollapsible>
                        );
                      }

                      return (
                        <React.Fragment key={step.id}>
                          {renderStepLine}
                        </React.Fragment>
                      );
                    })}
                  </PlanContent>
                </>
              )}
            </TraceCollapsible>
          </Trace>
        </div>
      </PlanContext.Provider>
    );
  };
PlanRoot.displayName = 'Plan';

/* -------------------------------------------------------------------------------------------------
 * Compound Export
 * -----------------------------------------------------------------------------------------------*/
export const Plan = Object.assign(PlanRoot, {
  Header: PlanHeader,
  Title: PlanTitle,
  Description: PlanDescription,
  Trigger: PlanTrigger,
  Content: PlanContent,
  Step: PlanStep,
  Action: PlanAction,
  Actions: PlanActions,
  Badge: TraceBadge,
  Status: TraceBadge,
});

export default Plan;
