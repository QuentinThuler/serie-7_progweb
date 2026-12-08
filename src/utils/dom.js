/**
 * Find the first matching element within a root.
 * @param {string} selector - A CSS selector.
 * @param {Document|Element|DocumentFragment} [dom=document] - The search root.
 * @returns {Element|null} The matching element, or null.
 */
export function getNode(selector, dom = document) {
  return dom.querySelector(selector);
}

/**
 * Find all matching elements within a root.
 * @param {string} selector - A CSS selector.
 * @param {Document|Element|DocumentFragment} [dom=document] - The search root.
 * @returns {NodeListOf<Element>} The matching elements.
 */
export function getNodes(selector, dom = document) {
  return dom.querySelectorAll(selector);
}

/**
 * Deep-clone the first element of an HTML template.
 * @param {string} selector - A CSS selector targeting a template.
 * @param {Document|Element|DocumentFragment} [dom=document] - The search root.
 * @returns {Element} The cloned element.
 */
export function cloneTemplate(selector, dom = document) {
  return getNode(selector, dom).content.firstElementChild.cloneNode(true);
}

/**
 * Run a callback for each matching element.
 * @param {string} selector - A CSS selector.
 * @param {(node: Element) => void} callback - The callback to run.
 * @param {Document|Element|DocumentFragment} [dom=document] - The search root.
 * @returns {void}
 */
export function forEach(selector, callback, dom = document) {
  for (const node of getNodes(selector, dom)) callback(node);
}

/**
 * Register an event listener on each matching element.
 * @param {string} selector - A CSS selector.
 * @param {string} event - The event type.
 * @param {(node: Element, event: Event) => void} callback - The event handler.
 * @param {boolean|AddEventListenerOptions} [options] - Listener options.
 * @param {Document|Element|DocumentFragment} [dom=document] - The search root.
 * @returns {void}
 */
export function on(selector, event, callback, options, dom = document) {
  forEach(selector, node => node.addEventListener(event, evt => callback(node, evt), options), dom);
}

/**
 * Delegate events from matching descendants to their container.
 * @param {string} selector - A CSS selector for the containers.
 * @param {string} childSelector - A CSS selector for the descendants.
 * @param {string} event - The event type.
 * @param {(child: Element, container: EventTarget, event: Event) => void} callback - The event handler.
 * @param {boolean|AddEventListenerOptions} [options] - Listener options.
 * @param {Document|Element|DocumentFragment} [dom=document] - The search root.
 * @returns {void}
 */
export function delegateOn(selector, childSelector, event, callback, options, dom = document) {
  forEach(selector, node => node.addEventListener(event, evt => {
    const closest = evt.target.closest(childSelector);
    if (!closest || !node.contains(closest)) return;
    callback(closest, evt.currentTarget, evt);
  }, options), dom);
}

/**
 * Swap the positions of two distinct nodes attached to the DOM.
 * @param {Element} el1 - The first element.
 * @param {Element} el2 - The second element.
 * @returns {void}
 */
export function swapNodes(el1, el2) {
  const placeholder = document.createComment('swap');

  el1.replaceWith(placeholder);
  el2.replaceWith(el1);
  placeholder.replaceWith(el2);
}
