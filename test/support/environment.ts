import { afterEach, beforeEach } from 'vitest';
import {
  assertTimeZone,
  installClock,
  installViewport,
  type Viewport
} from '@aehrc/questionnaire-test-toolkit';

export const FIXED_NOW = '2026-08-17T12:00:00+10:00';
export const DESKTOP: Viewport = { width: 1280, height: 900 };
export const SMALL_SCREEN: Viewport = { width: 600, height: 900 };

/** Apply the same anchored calendar and explicit viewport to each form suite. */
export function useFormEnvironment(viewport: Viewport = DESKTOP) {
  let restoreClock: (() => void) | undefined;
  let restoreViewport: (() => void) | undefined;
  beforeEach(() => {
    assertTimeZone('Australia/Sydney');
    restoreClock = installClock(FIXED_NOW).restore;
    restoreViewport = installViewport(viewport).restore;
  });
  afterEach(() => {
    restoreViewport?.();
    restoreClock?.();
  });
}
