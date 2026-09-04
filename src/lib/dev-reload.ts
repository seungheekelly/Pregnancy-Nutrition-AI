import { DevSettings } from 'react-native';

/** Hermes Fast Refresh often throws this instead of a normal ReferenceError. */
const HMR_GLITCH = /Property '.+' doesn't exist|is not defined/;

let lastMessage = '';
let lastReloadAt = 0;

export function isFastRefreshGlitch(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return HMR_GLITCH.test(message);
}

/**
 * Hot updates on iOS Hermes can evaluate a module before its imports exist.
 * A full reload clears that; skip if the same error comes back immediately
 * so a real missing binding does not loop.
 */
export function tryDevReload(error: unknown) {
  if (!__DEV__ || !isFastRefreshGlitch(error)) return false;
  const message = error instanceof Error ? error.message : String(error);
  const now = Date.now();
  if (message === lastMessage && now - lastReloadAt < 8000) return false;
  lastMessage = message;
  lastReloadAt = now;
  DevSettings.reload();
  return true;
}

if (__DEV__) {
  const errorUtils = (globalThis as {
    ErrorUtils?: {
      getGlobalHandler: () => (error: Error, isFatal?: boolean) => void;
      setGlobalHandler: (handler: (error: Error, isFatal?: boolean) => void) => void;
    };
  }).ErrorUtils;

  if (errorUtils) {
    const previous = errorUtils.getGlobalHandler();
    errorUtils.setGlobalHandler((error, isFatal) => {
      if (tryDevReload(error)) return;
      previous(error, isFatal);
    });
  }
}
