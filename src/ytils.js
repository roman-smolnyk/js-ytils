// src/ytils.js

/**
 * Throws when a condition is falsy.
 * @param {unknown} condition
 * @param {string} [message]
 * @returns {asserts condition}
 */
const assert = (condition, message = "Assertion failed") => {
  if (!condition) throw new Error(message);
};

/**
 * Resolves with the function result, or null if it rejects or exceeds the timeout.
 * @template T
 * @param {() => T | Promise<T>} fn
 * @param {number} [timeout] - Timeout in milliseconds.
 * @returns {Promise<Awaited<T>|null>}
 */
async function callTimeout(fn, timeout = 5000) {
  return Promise.race([(async () => await fn())().catch(() => null), new Promise((resolve) => setTimeout(() => resolve(null), timeout))]);
}

/**
 * Copies a string to the clipboard
 * @param {string} text
 * @returns {Promise<boolean>} Resolves to `true` if the text was copied successfully, or `false` if it failed.
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;

    // Keep inside viewport to prevent scroll jumps, but invisible & non-interactive
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    textarea.setAttribute("readonly", ""); // Prevents mobile keyboard from popping up

    document.body.appendChild(textarea);
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length); // Extra safety for iOS Safari

    try {
      return Boolean(document.execCommand?.("copy"));
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}

/**
 * Creates a function that runs after calls have stopped for the delay interval.
 * @template {(...args: any[]) => unknown} T
 * @param {T} fn
 * @param {number} delay - Delay in milliseconds.
 * @returns {(...args: Parameters<T>) => void}
 */
function debounce(fn, delay) {
  /** @type {ReturnType<typeof setTimeout>|undefined} */
  let timeoutId;
  return /** @this {ThisParameterType<T>} */ function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

/**
 * Determines whether the current frame is top-level, same-origin, or cross-origin.
 * @returns {"top"|"same-origin"|"cross-origin"}
 */
function getFrameOrigin() {
  if (!isIframe()) {
    return "top";
  }

  try {
    void window.top?.location.href;
    return "same-origin";
  } catch {
    return "cross-origin";
  }
}

/**
 * Checks whether daylight saving time (DST) is active for a given date
 * in the local timezone (works in both Northern and Southern hemispheres).
 *
 * @param {Date} [date=new Date()] - The date to check.
 * @returns {boolean} True if DST is active, false otherwise.
 */
function isDSTActive(date = new Date()) {
  const year = date.getFullYear();
  const janOffset = new Date(year, 0, 1).getTimezoneOffset();
  const julOffset = new Date(year, 6, 1).getTimezoneOffset();
  const standardOffset = Math.max(janOffset, julOffset);

  return date.getTimezoneOffset() < standardOffset;
}

/**
 * Checks whether the current window is running inside an iframe.
 * @returns {boolean} True if in an iframe, false otherwise.
 */
function isIframe() {
  try {
    return window.self !== window.top;
  } catch {
    // Accessing window.top can throw a SecurityError in strict sandboxed frames
    return true;
  }
}

/**
 * Formats a duration in milliseconds as HH:MM:SS.
 * @param {number} ms
 * @returns {string}
 */
function msToHhMmSs(ms) {
  const totalSeconds = Math.floor(ms / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return `${hh}:${mm}:${ss}`;
}

/**
 * Parses an HTML string into a DOM Node.
 * @param {string} htmlString - HTML string to parse.
 * @returns {Node|null} The first child Node of the parsed HTML fragment.
 */
function parseHTMLToDOM(htmlString) {
  const temp = document.createElement("div");
  temp.innerHTML = htmlString.trim();
  return temp.firstChild;
}

/**
 * Finds an element by selector whose text content includes the specified text.
 * @param {string} selector - CSS selector for querySelectorAll.
 * @param {string} text - Text to search for within textContent.
 * @param {ParentNode} [parent=document] - Parent element or document to search within.
 * @returns {Element|undefined} The matching element or undefined.
 */
function querySelectorByText(selector, text, parent = document) {
  return Array.from(parent.querySelectorAll(selector)).find((el) => el.textContent?.includes(text));
}

/**
 * Generates a random integer between min and max (inclusive).
 * @param {number} min - Minimum integer.
 * @param {number} max - Maximum integer.
 * @returns {number} Random integer between min and max.
 */
const randint = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * Opens a URL redirected through Google's safe redirect URL in a new tab.
 * @param {string} url - Target URL to redirect through Google.
 * @returns {Window|null} A reference to the newly opened window, or null if failed.
 */
function redirectThroughGoogle(url) {
  return window.open(`https://www.google.com/url?sa=t&url=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer");
}

/**
 * Runs a callback the specified number of times, waiting between calls.
 * @param {() => unknown} callback
 * @param {number} interval - Delay between calls, in milliseconds.
 * @param {number} count - Number of times to call the callback.
 * @param {number} [_current]
 * @returns {void}
 */
function setIntervalCount(callback, interval, count, _current = 0) {
  if (_current >= count) return;

  setTimeout(() => {
    try {
      callback();
    } catch {}

    setIntervalCount(callback, interval, count, _current + 1);
  }, interval);
}

/**
 * @param {number} ms - Milliseconds to sleep.
 * @returns {Promise<void>} A promise that resolves after the given delay.
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Runs a callback and suppresses any error it throws.
 * @param {() => unknown} callback
 * @returns {void}
 */
const suppress = (callback) => {
  try {
    callback();
  } catch {}
};

/**
 * Creates a function that runs at most once per delay interval.
 * @template {(...args: any[]) => unknown} T
 * @param {T} fn
 * @param {number} delay - Minimum time between calls, in milliseconds.
 * @returns {(...args: Parameters<T>) => void}
 */
function throttle(fn, delay) {
  let lastCall = 0;
  return /** @this {ThisParameterType<T>} */ function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

/**
 * Polls `fn` until it returns a truthy value or `timeout` ms elapses.
 *
 * @template T
 * @param {() => T | Promise<T>} fn
 * @param {{ timeout?: number, interval?: number, ignoreErrors?: boolean }} [options]
 * @returns {Promise<T | undefined>}
 */
async function waitUntil(fn, { timeout = 5000, interval = 250, ignoreErrors = true } = {}) {
  const deadline = Date.now() + timeout;

  while (true) {
    try {
      const result = await fn();
      if (result) return result;
    } catch (err) {
      if (!ignoreErrors) throw err;
    }

    const remaining = deadline - Date.now();
    if (remaining <= 0) return undefined;

    await new Promise((resolve) => setTimeout(resolve, Math.min(interval, remaining)));
  }
}

export {
  assert,
  callTimeout,
  copyToClipboard,
  debounce,
  getFrameOrigin,
  isDSTActive,
  isIframe,
  msToHhMmSs,
  parseHTMLToDOM,
  querySelectorByText,
  randint,
  redirectThroughGoogle,
  setIntervalCount,
  sleep,
  suppress,
  throttle,
  waitUntil,
};
