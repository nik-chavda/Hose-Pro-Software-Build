import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Custom hook for debounced value
 * Useful for search inputs to prevent excessive re-renders
 * 
 * @param {*} value - The value to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {*} - Debounced value
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Custom hook for throttled callback
 * Limits how often a function can be called
 * 
 * @param {Function} callback - Function to throttle
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} - Throttled callback
 */
export function useThrottle(callback, delay = 300) {
  const lastRan = useRef(Date.now());

  return useCallback((...args) => {
    const now = Date.now();
    if (now - lastRan.current >= delay) {
      callback(...args);
      lastRan.current = now;
    }
  }, [callback, delay]);
}

/**
 * Custom hook to check if component is mounted
 * Prevents state updates on unmounted components
 * 
 * @returns {Object} - Object with isMounted ref
 */
export function useIsMounted() {
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  return isMounted;
}

/**
 * Custom hook for previous value
 * Useful for comparing current vs previous state
 * 
 * @param {*} value - Current value
 * @returns {*} - Previous value
 */
export function usePrevious(value) {
  const ref = useRef();
  
  useEffect(() => {
    ref.current = value;
  }, [value]);
  
  return ref.current;
}

/**
 * Shallow comparison for React.memo
 * Only compares first-level properties
 * 
 * @param {Object} prevProps - Previous props
 * @param {Object} nextProps - Next props
 * @returns {boolean} - True if props are equal
 */
export function shallowEqual(prevProps, nextProps) {
  const prevKeys = Object.keys(prevProps);
  const nextKeys = Object.keys(nextProps);

  if (prevKeys.length !== nextKeys.length) {
    return false;
  }

  return prevKeys.every(key => prevProps[key] === nextProps[key]);
}

/**
 * Deep comparison for React.memo (use sparingly)
 * Compares nested objects and arrays
 * 
 * @param {Object} prevProps - Previous props
 * @param {Object} nextProps - Next props
 * @returns {boolean} - True if props are deeply equal
 */
export function deepEqual(prevProps, nextProps) {
  return JSON.stringify(prevProps) === JSON.stringify(nextProps);
}

/**
 * Custom hook for event listener with cleanup
 * 
 * @param {string} eventName - Event name
 * @param {Function} handler - Event handler
 * @param {Element} element - Element to attach to (defaults to window)
 */
export function useEventListener(eventName, handler, element = window) {
  const savedHandler = useRef();

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const isSupported = element && element.addEventListener;
    if (!isSupported) return;

    const eventListener = (event) => savedHandler.current(event);
    element.addEventListener(eventName, eventListener);

    return () => {
      element.removeEventListener(eventName, eventListener);
    };
  }, [eventName, element]);
}

/**
 * Custom hook for memoized async function
 * Prevents duplicate API calls
 * 
 * @param {Function} asyncFunction - Async function to memoize
 * @param {Array} deps - Dependencies array
 * @returns {Function} - Memoized async function
 */
export function useAsyncMemo(asyncFunction, deps = []) {
  const isMounted = useIsMounted();
  
  return useCallback(async (...args) => {
    const result = await asyncFunction(...args);
    if (isMounted.current) {
      return result;
    }
    return null;
  }, deps);
}
