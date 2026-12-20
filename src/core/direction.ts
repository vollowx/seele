import { isServer } from 'lit';

export type Direction = 'ltr' | 'rtl';
export type Orientation = 'vertical' | 'horizontal';

export function isRTL(element?: Element | null): boolean {
  if (isServer) return false;
  return (element ?? document.documentElement).matches(':dir(rtl)');
}

export function getDirection(element?: Element | null): Direction {
  return isRTL(element) ? 'rtl' : 'ltr';
}

/**
 * Converts an arrow key to a direction step (-1 for previous, 1 for next, and 0
 * if the key should not lead to a movement).
 */
export function getDirectionStep(
  key: string,
  orientation: Orientation = 'vertical',
  element?: Element | null
): -1 | 1 | 0 {
  if (orientation === 'vertical') {
    return key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0;
  }
  const sign = isRTL(element) ? -1 : 1;
  if (key === 'ArrowLeft') return (-1 * sign) as -1 | 1;
  if (key === 'ArrowRight') return (1 * sign) as -1 | 1;
  return 0;
}
