import React, { useState, useEffect, useRef, useMemo, type RefObject, type CSSProperties } from 'react';

export interface ResponsiveChartConfig {
  width: number;
  height: number;
  isCompact: boolean; // width < 400px
  tickInterval: number; // 1 when compact (skip alternate ticks), 0 when wide (show all)
  tickFontSize: number;
  legendLayout: 'horizontal' | 'vertical';
  legendAlign: 'center' | 'left' | 'right';
  legendVerticalAlign: 'top' | 'middle' | 'bottom';
  legendWrapperStyle: CSSProperties;
  chartMargin: { top: number; right: number; left: number; bottom: number };
}

/**
 * Custom responsive hook that observes the container width of a chart
 * and automatically computes optimal tick interval, legend layout, font sizes,
 * and margins when container width drops below the specified threshold (default 400px).
 */
export function useResponsiveChart(
  customRef?: RefObject<HTMLDivElement | null>,
  breakpoint = 400
): {
  containerRef: RefObject<HTMLDivElement | null>;
  config: ResponsiveChartConfig;
} {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const targetRef = customRef || internalRef;

  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 500,
    height: 300,
  });

  useEffect(() => {
    const element = targetRef.current;
    if (!element) return;

    // Initial measurement
    const rect = element.getBoundingClientRect();
    if (rect.width > 0) {
      setDimensions({
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    }

    // Set up ResizeObserver for real-time element resize tracking
    let animationFrameId: number;
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const entry = entries[0];
      const newWidth = Math.round(entry.contentRect.width);
      const newHeight = Math.round(entry.contentRect.height);

      if (newWidth > 0) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(() => {
          setDimensions((prev) => {
            if (prev.width === newWidth && prev.height === newHeight) return prev;
            return { width: newWidth, height: newHeight };
          });
        });
      }
    });

    resizeObserver.observe(element);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, [targetRef]);

  const config: ResponsiveChartConfig = useMemo(() => {
    const isCompact = dimensions.width > 0 && dimensions.width < breakpoint;

    return {
      width: dimensions.width,
      height: dimensions.height,
      isCompact,
      // Below 400px: adjust tick interval to 1 (alternating) to prevent label crowding
      tickInterval: isCompact ? 1 : 0,
      tickFontSize: isCompact ? 8.5 : 10,
      // Below 400px: adjust legend layout to vertical/compact horizontal layout
      legendLayout: isCompact ? 'vertical' : 'horizontal',
      legendAlign: isCompact ? 'left' : 'center',
      legendVerticalAlign: 'bottom',
      legendWrapperStyle: {
        fontSize: isCompact ? '9px' : '10px',
        fontWeight: 600,
        color: '#475569',
        paddingTop: isCompact ? '6px' : '10px',
        maxHeight: isCompact ? '80px' : 'auto',
        overflowY: isCompact ? 'auto' : 'visible',
      },
      chartMargin: {
        top: 10,
        right: isCompact ? 5 : 10,
        left: isCompact ? -25 : -15,
        bottom: isCompact ? 10 : 0,
      },
    };
  }, [dimensions.width, dimensions.height, breakpoint]);

  return {
    containerRef: targetRef,
    config,
  };
}
