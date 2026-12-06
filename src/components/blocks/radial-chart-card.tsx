'use client';

/**
 * RadialChartCard block.
 *
 * Controlled presentational semicircle gauge card for capacity monitoring,
 * threshold alerts, and target achievement.
 * The arc color comes from the `value` entry in `config`; without one it falls back to the primary color.
 * Composes ChartCard, Badge, and Chart primitives with a 180° radial arc and high-contrast status tokens.
 */
import * as React from 'react';
import { Label, PolarAngleAxis, PolarRadiusAxis, RadialBar, RadialBarChart } from 'recharts';
import { ChartCard, type ChartCardProps } from '@/components/blocks/chart-card';
import { Badge } from '@/components/ui/badge';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  isTertiaryChartColor,
  usePrefersReducedMotion,
  type ChartConfig,
} from '@/components/ui/chart';

export type RadialChartStatus = 'normal' | 'warning' | 'critical';

export interface RadialChartCardProps
  extends Omit<
    ChartCardProps,
    'children' | 'title' | 'titleBadge' | 'trend' | 'skeletonShape'
  > {
  title: string;
  description?: string;
  value: number;
  total?: number;
  unit?: string;
  /** Text under the value. Defaults to `of <total><unit>`, e.g. "of 100%" or "of 40 sessions". */
  caption?: string;
  status?: RadialChartStatus;
  statusLabel?: string;
  config: ChartConfig;
  /** Accessible chart summary announced to screen readers. Defaults to title + reading. */
  chartLabel?: string;
}

const statusRoleMap: Record<RadialChartStatus, 'success' | 'warning' | 'error'> = {
  normal: 'success',
  warning: 'warning',
  critical: 'error',
};

const statusIconMap: Record<RadialChartStatus, string> = {
  normal: 'check_circle',
  warning: 'warning',
  critical: 'error',
};

const defaultStatusLabelMap: Record<RadialChartStatus, string> = {
  normal: 'On track',
  warning: 'Near limit',
  critical: 'Needs attention',
};

export const RadialChartCard = (
    {
      title,
      description,
      value,
      total = 100,
      unit = '%',
      caption,
      status = 'normal',
      statusLabel,
      config,
      footer,
      action,
      loading,
      isEmpty,
      emptyTitle,
      emptyDescription,
      chartLabel,
      contentClassName = 'h-48 @xs:h-56 w-full',
      className,
      ref,
      ...props
    }: RadialChartCardProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const prefersReducedMotion = usePrefersReducedMotion();
    const valueConfig = config.value;
    const rawValueColor =
      valueConfig && 'color' in valueConfig
        ? valueConfig.color
        : valueConfig && 'theme' in valueConfig
          ? valueConfig.theme?.light
          : undefined;
    const arcColor =
      'value' in config ? 'var(--color-value, var(--color-primary))' : 'var(--color-primary)';
    const isTertiary = isTertiaryChartColor(rawValueColor);
    const clampedValue = total > 0 ? Math.min(Math.max(0, value), total) : 0;
    const chartData = React.useMemo(
      () => [{ value: clampedValue, fill: arcColor }],
      [clampedValue, arcColor]
    );
    const displayValue = `${value}${unit}`;
    const resolvedCaption = caption ?? `of ${total}${unit}`;
    const truncatedCaption =
      resolvedCaption.length > 22
        ? `${resolvedCaption.slice(0, 21).trimEnd()}…`
        : resolvedCaption;
    const resolvedStatusLabel = statusLabel ?? defaultStatusLabelMap[status];
    const resolvedEmpty =
      isEmpty ?? (value === undefined || value === null || Number.isNaN(value) || total <= 0);
    const resolvedChartLabel = chartLabel ?? `${title}: ${displayValue} (${resolvedCaption})`;

    return (
      <ChartCard
        ref={ref}
        title={title}
        titleBadge={
          !loading && !resolvedEmpty ? (
            <Badge
              variant="outline"
              colorRole={statusRoleMap[status]}
              size="sm"
              icon={statusIconMap[status]}
            >
              {resolvedStatusLabel}
            </Badge>
          ) : undefined
        }
        description={description}
        action={action}
        footer={footer}
        loading={loading}
        isEmpty={resolvedEmpty}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        contentClassName={contentClassName}
        skeletonShape="gauge"
        className={className}
        {...props}
      >
        <ChartContainer
          role="figure"
          aria-label={resolvedChartLabel}
          config={config}
          className="aspect-auto size-full"
        >
          <RadialBarChart
            data={chartData}
            startAngle={180}
            endAngle={0}
            cy="70%"
            innerRadius="62%"
            outerRadius="90%"
          >
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <PolarAngleAxis
              type="number"
              domain={[0, total]}
              angleAxisId={0}
              tick={false}
            />
            <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
              <Label
                content={({ viewBox }) => {
                  if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) - 16}
                          className="fill-on-surface text-2xl @xs:text-3xl font-bold font-mono tracking-tight"
                        >
                          {displayValue}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 12}
                          className="fill-on-surface-variant text-xs font-sans font-medium"
                        >
                          {truncatedCaption}
                        </tspan>
                      </text>
                    );
                  }
                  return null;
                }}
              />
            </PolarRadiusAxis>
            <RadialBar
              dataKey="value"
              angleAxisId={0}
              fill={arcColor}
              stroke={isTertiary ? 'var(--color-outline)' : undefined}
              strokeWidth={isTertiary ? 1 : undefined}
              isAnimationActive={!prefersReducedMotion}
              background={{ fill: 'var(--color-surface-container-high)' }}
              cornerRadius={6}
            />
          </RadialBarChart>
        </ChartContainer>
      </ChartCard>
    );
  };
RadialChartCard.displayName = 'RadialChartCard';
