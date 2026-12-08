import { API_URL } from './config.js';
import { getNode, getNodes, cloneTemplate, forEach, on, delegateOn } from "./utils/dom.js";
import { loadJson } from './utils/fetch.js';
import { showMessage } from './utils/messages.js';
import { renderPoll, renderPolls } from './utils/polls.js';

function hideLoader() {
  document.querySelector('#loader-fetch').setAttribute('hidden', true);
}

function showLoader() {
  document.querySelector('#loader-fetch').removeAttribute('hidden');
}

async function loadPolls() {
  showLoader();
  try {
    const polls = await loadJson(API_URL + '/api/polls');
    return polls;
  } catch (e) {
    showMessage('#message-error');
    return [];
  } finally {
    hideLoader();
  }
}

const polls = await loadPolls();
renderPolls(polls);

async function loadPoll() {
    showLoader();
    try {
        const poll = await loadJson(API_URL + '/api/polls/{id}');
        return poll;
    } catch (e) {
        showMessage('#message-error');
        return [];
    } finally {
        hideLoader();
    }
}

const poll = await loadPoll();
renderPoll(poll)

delegateOn(".poll-card", ".btn-details", 'click', (Event) => {
    renderPoll(poll);
})