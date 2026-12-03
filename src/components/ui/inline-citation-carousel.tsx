'use client';

/**
 * Inline Citation Carousel primitive.
 *
 * Companion carousel subcomponents for multi-source `<InlineCitation>` popovers,
 * split out from `inline-citation.tsx` so single-source citations do not bundle
 * Embla Carousel (`embla-carousel-react`).
 *
 * TAXONOMY & USAGE:
 * - Use inside `<InlineCitationCard>` when displaying swipeable multi-source citation decks.
 * - Single-source citations and `<InlineCitation.Badge sources={[...]} />` do not require this module.
 */
import * as React from 'react';
import { Button } from './button';
import { Icon } from './icon';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from './carousel';
import { cn } from '@/lib/utils';

export interface InlineCitationCarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

const InlineCitationCarouselRoot = React.forwardRef<HTMLDivElement, InlineCitationCarouselProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <Carousel ref={ref} opts={{ loop: false }} className={cn('w-full', className)} {...props}>
        {children}
      </Carousel>
    );
  }
);
InlineCitationCarouselRoot.displayName = 'InlineCitationCarousel';

const InlineCitationCarouselContent = CarouselContent;
const InlineCitationCarouselItem = CarouselItem;

export interface InlineCitationCarouselHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

const InlineCitationCarouselHeader = React.forwardRef<HTMLDivElement, InlineCitationCarouselHeaderProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('flex items-center justify-between gap-2 pb-2 mb-2 border-b border-outline-variant/60', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
InlineCitationCarouselHeader.displayName = 'InlineCitationCarouselHeader';

export interface InlineCitationCarouselIndexProps extends React.HTMLAttributes<HTMLSpanElement> {
  total: number;
  className?: string;
}

const InlineCitationCarouselIndex = React.forwardRef<HTMLSpanElement, InlineCitationCarouselIndexProps>(
  ({ total, className, ...props }, ref) => {
    const { selectedIndex } = useCarousel();

    return (
      <span
        ref={ref}
        className={cn('font-mono text-xs tabular-nums text-on-surface-variant font-medium', className)}
        {...props}
      >
        Source {selectedIndex + 1} of {total}
      </span>
    );
  }
);
InlineCitationCarouselIndex.displayName = 'InlineCitationCarouselIndex';

export interface InlineCitationCarouselNavProps
  extends Omit<React.ComponentPropsWithoutRef<typeof Button>, 'size' | 'variant' | 'colorRole'> {
  className?: string;
}

const InlineCitationCarouselPrev = React.forwardRef<HTMLButtonElement, InlineCitationCarouselNavProps>(
  ({ className, onClick, ...props }, ref) => {
    const { scrollPrev, canScrollPrev } = useCarousel();

    return (
      <Button
        ref={ref}
        variant="ghost"
        colorRole="neutral"
        size="sm"
        disabled={!canScrollPrev}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) scrollPrev();
        }}
        aria-label="Previous citation"
        className={cn(
          "relative size-8 p-0 min-h-[32px] min-w-[32px] rounded-full after:absolute after:-inset-1.5 after:content-['']",
          className
        )}
        {...props}
      >
        <Icon name="chevron_left" size="xs" directional aria-hidden="true" />
      </Button>
    );
  }
);
InlineCitationCarouselPrev.displayName = 'InlineCitationCarouselPrev';

const InlineCitationCarouselNext = React.forwardRef<HTMLButtonElement, InlineCitationCarouselNavProps>(
  ({ className, onClick, ...props }, ref) => {
    const { scrollNext, canScrollNext } = useCarousel();

    return (
      <Button
        ref={ref}
        variant="ghost"
        colorRole="neutral"
        size="sm"
        disabled={!canScrollNext}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) scrollNext();
        }}
        aria-label="Next citation"
        className={cn(
          "relative size-8 p-0 min-h-[32px] min-w-[32px] rounded-full after:absolute after:-inset-1.5 after:content-['']",
          className
        )}
        {...props}
      >
        <Icon name="chevron_right" size="xs" directional aria-hidden="true" />
      </Button>
    );
  }
);
InlineCitationCarouselNext.displayName = 'InlineCitationCarouselNext';

export const InlineCitationCarousel = Object.assign(InlineCitationCarouselRoot, {
  Content: InlineCitationCarouselContent,
  Item: InlineCitationCarouselItem,
  Header: InlineCitationCarouselHeader,
  Index: InlineCitationCarouselIndex,
  Prev: InlineCitationCarouselPrev,
  Next: InlineCitationCarouselNext,
});

export {
  InlineCitationCarouselContent,
  InlineCitationCarouselItem,
  InlineCitationCarouselHeader,
  InlineCitationCarouselIndex,
  InlineCitationCarouselPrev,
  InlineCitationCarouselNext,
};

export default InlineCitationCarousel;
