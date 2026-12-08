import { getNode, cloneTemplate } from './dom.js';

/**
 * Populate a poll heading, status badge and end date.
 * @param {object} poll - A poll returned by the API.
 * @param {Element} pollDom - The poll card or details element.
 */
function renderSummary(poll, pollDom) {
  getNode('.poll-question', pollDom).textContent = poll.question;
  const statusDom = getNode('.poll-status', pollDom);
  statusDom.textContent = poll.status === 'active' ? 'Open' : 'Closed';
  statusDom.dataset.status = poll.status;
  getNode('.poll-ends-at', pollDom).textContent = new Date(poll.endsAt).toLocaleString();
}

/**
 * Render poll cards, with each poll ID stored in data-id.
 * @param {object[]} polls - The polls returned by the API.
 */
export function renderPolls(polls) {
  const pollsDom = [];
  for (const poll of polls) {
    const tmpl = cloneTemplate('#template-poll');
    renderSummary(poll, tmpl);
    tmpl.dataset.id = poll.id;
    pollsDom.push(tmpl);
  }
  getNode('#list-polls').replaceChildren(...pollsDom);
}

/** Disable voting in the current details view without hiding its results. */
export function disableVote() {
  const form = getNode('#form-vote');
  getNode('fieldset', form).disabled = true;
  getNode('button[type="submit"]', form).setAttribute('hidden', '');
}

/**
 * Update the displayed poll without rebuilding its form or changing its selection.
 * Closed polls are automatically made unavailable for voting.
 * @param {object} poll - Updated data for the currently displayed poll.
 */
export function updatePoll(poll) {
  const pollDom = getNode('.poll-detail');
  renderSummary(poll, pollDom);
  let total = 0;
  for (const option of poll.options) {
    const optionDom = getNode(`[data-id="${option.id}"]`, pollDom);
    getNode('.option-votes', optionDom).textContent = option.votes;
    total += option.votes;
  }
  getNode('.poll-total-votes', pollDom).textContent = total;
  if (poll.status === 'inactive') {
    disableVote();
    getNode('.poll-closed-message', pollDom).removeAttribute('hidden');
  }
}

/**
 * Render a poll and its options in the details container.
 * This function does not change views, fetch data or start a timer.
 * @param {object} poll - The poll returned by the API.
 */
export function renderPoll(poll) {
  const tmpl = cloneTemplate('#template-details-poll');
  const optionsDom = [];
  for (const option of poll.options) {
    const optionDom = cloneTemplate('#template-option-poll');
    optionDom.dataset.id = option.id;
    getNode('input', optionDom).value = option.id;
    getNode('.option-label', optionDom).textContent = option.label;
    optionsDom.push(optionDom);
  }
  getNode('.poll-options', tmpl).replaceChildren(...optionsDom);
  getNode('#container-details-poll').replaceChildren(tmpl);
  updatePoll(poll);
}
