import { API_URL } from "./config.js";
import {
  getNode,
  getNodes,
  cloneTemplate,
  forEach,
  on,
  delegateOn,
} from "./utils/dom.js";
import { loadJson } from "./utils/fetch.js";
import { showMessage } from "./utils/messages.js";
import { renderPoll, renderPolls, updatePoll } from "./utils/polls.js";

function hideLoader() {
  getNode("#loader-fetch").setAttribute("hidden", "");
}

function showLoader() {
  getNode("#loader-fetch").removeAttribute("hidden");
}

async function loadPolls() {
  showLoader();
  try {
    return await loadJson(`${API_URL}/api/polls`);
  } catch (e) {
    showMessage("#message-error");
    return [];
  } finally {
    hideLoader();
  }
}

async function loadPoll(id) {
  showLoader();
  try {
    return await loadJson(`${API_URL}/api/polls/${id}`);
  } catch (e) {
    showMessage("#message-error");
    return null;
  } finally {
    hideLoader();
  }
}

const polls = await loadPolls();
renderPolls(polls);

let pollTimer = null;

delegateOn("#list-polls", ".btn-details", "click", async (btnDetails) => {
  const card = btnDetails.closest(".poll-card");
  const id = card?.dataset.id;
  if (!id) return;

  const poll = await loadPoll(id);
  if (!poll) return;

  renderPoll(poll);
  getNode("#view-polls").setAttribute("hidden", "");
  getNode("#view-details-poll").removeAttribute("hidden");

  pollTimer = setInterval(async () => {
    try {
      const updatedPoll = await loadJson(`${API_URL}/api/polls/${id}`);
      updatePoll(updatedPoll);
    } catch (e) {
      showMessage("#message-error");
    }
  }, 5000);
});

delegateOn("#view-details-poll", ".back-button", "click", async (btnBack) => {
  clearInterval(pollTimer);
  pollTimer = null;

  getNode("#view-details-poll").setAttribute("hidden", "");
  getNode("#view-polls").removeAttribute("hidden");

  const updatedPolls = await loadPolls();
  renderPolls(updatedPolls);
});
