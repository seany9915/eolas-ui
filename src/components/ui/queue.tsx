'use client';

/**
 * Queue primitive.
 *
 * Layer: Primitive (`src/components/ui/`)
 * Foundation: Built strictly from `Trace` primitives (`src/components/ui/trace.tsx`).
 *
 * Specification & Reference:
 * - https://ui.shadcn.com/docs/ai-elements
 * - https://ui.shadcn.com/docs/ai-elements/queue
 *
 * TAXONOMY & USAGE:
 * - Displays an AI agent's dynamic queue / to-do list, cleanly partitioned into
 *   remaining tasks ('To do') and finished tasks ('Completed').
 * - As the agent works, tasks transition across sections.
 * - Supports both prop-driven array usage:
 *     <Queue items={[...]} />
 *   and declarative compound composition:
 *     <Queue>
 *       <Queue.Section title="2 to do" status="pending">
 *         <Queue.Item title="Task 1" status="pending" />
 *       </Queue.Section>
 *     </Queue>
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
  type TraceStatus,
} from '@/components/ui/trace';
import { Icon } from './icon';
import { useChatMessageContext } from './chat-message-context';
import { cn } from '@/lib/utils';

export interface QueueItem {
  id: string;
  title: string;
  description?: string;
  status?: 'complete' | 'running' | 'pending';
  isCompleted?: boolean;
  duration?: string | number;
  content?: React.ReactNode;
}

/* -------------------------------------------------------------------------------------------------
 * QueueHeader & QueueTitle
 * -----------------------------------------------------------------------------------------------*/
export interface QueueHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

export const QueueHeader = ({ children, className, ref, ...props }: QueueHeaderProps & { ref?: React.Ref<HTMLDivElement> }) => {
    return (
      <div
        ref={ref}
        data-slot="queue-header"
        className={cn('px-3.5 pt-3 pb-2 border-b border-outline-variant/40', className)}
        {...props}
      >
        {children}
      </div>
    );
  };
QueueHeader.displayName = 'QueueHeader';

export interface QueueTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children?: React.ReactNode;
  className?: string;
}

export const QueueTitle = ({ children, className, ref, ...props }: QueueTitleProps & { ref?: React.Ref<HTMLHeadingElement> }) => {
    return (
      <h5
        ref={ref}
        data-slot="queue-title"
        className={cn('font-heading text-sm font-bold text-on-surface', className)}
        {...props}
      >
        {children}
      </h5>
    );
  };
QueueTitle.displayName = 'QueueTitle';

/* -------------------------------------------------------------------------------------------------
 * QueueItemComponent
 * -----------------------------------------------------------------------------------------------*/
export interface QueueItemComponentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'content'> {
  title: string;
  description?: string;
  status?: TraceStatus;
  duration?: string | number;
  icon?: string;
  /** Extra detail rendered beneath the title and description */
  content?: React.ReactNode;
  className?: string;
}

export const QueueItemComponent = ({ title, description, status = 'pending', duration, icon, content, className, ref, ...props }: QueueItemComponentProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const isCompleted = status === 'complete';
    const isRunning = status === 'running';
    const formattedDuration =
      typeof duration === 'number' ? `${duration.toFixed(1)}s` : duration;

    return (
      <TraceLine
        ref={ref}
        status={status}
        className={cn(
          'bg-surface hover:bg-state-hover transition-colors motion-reduce:transition-none',
          description ? 'items-start py-2.5' : 'items-center py-2.5',
          className
        )}
        {...props}
      >
        <span
          className={cn(
            'flex size-5 shrink-0 items-center justify-center text-xs select-none',
            isRunning && 'text-on-surface-variant animate-spin motion-reduce:animate-none',
            isCompleted && 'text-success',
            status === 'pending' && 'text-on-surface-variant',
            description && 'mt-0.5'
          )}
          aria-hidden="true"
        >
          {icon ? (
            <Icon name={icon} size="xs" />
          ) : isRunning ? (
            <Icon name="progress_activity" size="xs" />
          ) : isCompleted ? (
            <Icon name="check_circle" size="xs" />
          ) : (
            <Icon name="radio_button_unchecked" size="xs" />
          )}
        </span>
        <div className="flex flex-col min-w-0 flex-1 leading-tight text-start">
          <span
            className={cn(
              'font-sans text-xs truncate',
              isCompleted
                ? 'text-on-surface-variant line-through decoration-outline-variant/60'
                : 'text-on-surface font-medium'
            )}
          >
            {title}
          </span>
          <span className="sr-only">{isRunning ? 'Running' : isCompleted ? 'Completed' : 'Pending'}</span>
          {description && (
            <span className="font-sans text-xs text-on-surface-variant truncate mt-0.5 leading-normal">
              {description}
            </span>
          )}
          {content && <div className="mt-1.5 font-sans text-xs text-on-surface-variant">{content}</div>}
        </div>
        {formattedDuration && (
          <TraceDescription className="ms-auto shrink-0 ps-2">
            <span className="font-mono text-xs tabular-nums text-on-surface-variant/80">
              {formattedDuration}
            </span>
          </TraceDescription>
        )}
      </TraceLine>
    );
  };
QueueItemComponent.displayName = 'QueueItem';

/* -------------------------------------------------------------------------------------------------
 * QueueSection
 * -----------------------------------------------------------------------------------------------*/
export interface QueueSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  countLabel?: string;
  status?: TraceStatus;
  icon?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
  className?: string;
}

export const QueueSection = (
    {
      title,
      countLabel,
      status = 'pending',
      icon,
      defaultOpen = true,
      open,
      onOpenChange,
      children,
      className,
      ref,
      ...props
    }: QueueSectionProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const isCompleted = status === 'complete';
    const defaultIcon = isCompleted ? 'task_alt' : 'pending_actions';

    return (
      <div ref={ref} data-slot="queue-section" className={className} {...props}>
        <TraceCollapsible
          defaultOpen={defaultOpen}
          open={open}
          onOpenChange={onOpenChange}
        >
          <TraceCollapsibleTrigger className="bg-surface-container-low hover:bg-state-hover py-2 min-h-[44px]">
            <span className="flex items-center gap-2.5 w-full">
              <span
                className={cn(
                  'flex size-5 shrink-0 items-center justify-center text-xs select-none',
                  isCompleted ? 'text-success' : 'text-on-surface-variant'
                )}
                aria-hidden="true"
              >
                <Icon name={icon ?? defaultIcon} size="xs" />
              </span>
              <span className="font-sans text-xs font-semibold text-on-surface">
                {title}
              </span>
              {countLabel && (
                <TraceDescription>
                  <span className="font-mono text-xs tabular-nums text-on-surface-variant/80">
                    {countLabel}
                  </span>
                </TraceDescription>
              )}
            </span>
          </TraceCollapsibleTrigger>

          <TraceCollapsibleContent variant="flush">
            <div className="divide-y divide-outline-variant/30">{children}</div>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </div>
    );
  };
QueueSection.displayName = 'QueueSection';

/* -------------------------------------------------------------------------------------------------
 * Queue (Root Container)
 * -----------------------------------------------------------------------------------------------*/
export interface QueueProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  items?: QueueItem[];
  title?: string;
  description?: string;
  todoTitle?: string;
  completedTitle?: string;
  defaultTodoOpen?: boolean;
  defaultCompletedOpen?: boolean;
  variant?: 'default' | 'card' | 'embedded' | 'ghost' | 'unboxed';
  children?: React.ReactNode;
  className?: string;
}

export const QueueRoot = (
    {
      items = [],
      title,
      description,
      todoTitle,
      completedTitle,
      defaultTodoOpen = true,
      defaultCompletedOpen = false,
      variant,
      children,
      className,
      ref,
      ...props
    }: QueueProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const chatContext = useChatMessageContext();
    const resolvedVariant = variant ?? (chatContext.inMessage ? 'ghost' : 'embedded');
    const isItemCompleted = (i: QueueItem) => i.isCompleted === true || i.status === 'complete';
    const pendingItems = items.filter((i) => !isItemCompleted(i));
    const completedItems = items.filter((i) => isItemCompleted(i));

    const resolvedTodoTitle = todoTitle ?? `${pendingItems.length} to do`;
    const resolvedCompletedTitle = completedTitle ?? `${completedItems.length} completed`;

    const isCompound = React.Children.toArray(children).some((child) => {
      if (!React.isValidElement(child)) return false;
      const type = child.type;
      const displayName = (type as { displayName?: string })?.displayName;
      return (
        type === QueueSection ||
        type === QueueHeader ||
        type === QueueTitle ||
        type === QueueList ||
        type === QueueItemComponent ||
        type === QueueEmpty ||
        displayName === 'QueueSection' ||
        displayName === 'QueueHeader' ||
        displayName === 'QueueTitle' ||
        displayName === 'QueueList' ||
        displayName === 'QueueItem' ||
        displayName === 'QueueEmpty'
      );
    });

    return (
      <div ref={ref} data-slot="queue" className={cn('w-full', className)} {...props}>
        <Trace variant={resolvedVariant}>
          {(title || description) && (
            <div className="px-3.5 pt-3 pb-2 border-b border-outline-variant/40">
              {title && <h5 className="font-heading text-sm font-bold text-on-surface">{title}</h5>}
              {description && <p className="font-sans text-xs text-on-surface-variant mt-0.5">{description}</p>}
            </div>
          )}

          {isCompound ? (
            children
          ) : (
            <>
              {/* Section 1: Pending To-Do Items */}
              {pendingItems.length > 0 && (
                <QueueSection
                  title={resolvedTodoTitle}
                  countLabel={`${pendingItems.length} remaining`}
                  status="pending"
                  defaultOpen={defaultTodoOpen}
                >
                  {pendingItems.map((item) => {
                    const status = item.status ?? 'pending';
                    return (
                      <QueueItemComponent
                        key={item.id}
                        title={item.title}
                        description={item.description}
                        status={status}
                        duration={item.duration}
                        content={item.content}
                      />
                    );
                  })}
                </QueueSection>
              )}

              {/* Section 2: Completed Items */}
              {completedItems.length > 0 && (
                <QueueSection
                  title={resolvedCompletedTitle}
                  countLabel={`${completedItems.length} finished`}
                  status="complete"
                  defaultOpen={defaultCompletedOpen}
                >
                  {completedItems.map((item) => (
                    <QueueItemComponent
                      key={item.id}
                      title={item.title}
                      description={item.description}
                      status="complete"
                      duration={item.duration}
                      content={item.content}
                    />
                  ))}
                </QueueSection>
              )}

              {items.length === 0 && (
                <TraceLine status="default">
                  <TraceIcon name="inbox" status="default" />
                  <TraceTitle>Queue is empty</TraceTitle>
                  <TraceDescription>No active agent tasks</TraceDescription>
                </TraceLine>
              )}
            </>
          )}
        </Trace>
      </div>
    );
  };
QueueRoot.displayName = 'QueueRoot';

export interface QueueEmptyProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  icon?: string;
  children?: React.ReactNode;
}

export const QueueEmpty = (
    {
      title = 'Queue is empty',
      description = 'No active agent tasks',
      icon = 'inbox',
      children,
      className,
      ref,
      ...props
    }: QueueEmptyProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    return (
      <TraceLine ref={ref} data-slot="queue-empty" status="default" className={className} {...props}>
        <TraceIcon name={icon} status="default" />
        <TraceTitle>{children || title}</TraceTitle>
        {description && <TraceDescription>{description}</TraceDescription>}
      </TraceLine>
    );
  };
QueueEmpty.displayName = 'QueueEmpty';

export const QueueAction = TraceAction;
export const QueueActions = TraceActions;

export interface QueueListProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export const QueueList = ({ children, className, ref, ...props }: QueueListProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <div
      ref={ref}
      data-slot="queue-list"
      className={cn('pt-1 divide-y divide-outline-variant/30', className)}
      {...props}
    >
      {children}
    </div>
  );
QueueList.displayName = 'QueueList';

QueueRoot.displayName = 'Queue';

/* -------------------------------------------------------------------------------------------------
 * Compound Export
 * -----------------------------------------------------------------------------------------------*/
export const Queue = Object.assign(QueueRoot, {
  Header: QueueHeader,
  Title: QueueTitle,
  Section: QueueSection,
  List: QueueList,
  Item: QueueItemComponent,
  Action: QueueAction,
  Actions: QueueActions,
  Empty: QueueEmpty,
});

export {
  QueueItemComponent as QueueItem,
};

export default Queue;
