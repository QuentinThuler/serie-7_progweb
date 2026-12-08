import { getNode, getNodes } from './dom.js';

/** Hide all feedback messages, leaving poll status information visible. */
export function hideMessages() {
  for (const message of getNodes('.feedback-message')) {
    message.setAttribute('hidden', '');
  }
}

/**
 * Hide other feedback messages and reveal an existing HTML message.
 * @param {string} selector - A CSS selector identifying the message to display.
 */
export function showMessage(selector) {
  hideMessages();
  getNode(selector).removeAttribute('hidden');
}
