import { API_URL } from "./config.js";
import {
  getNode,
  getNodes,
  cloneTemplate,
  forEach,
  on,
  delegateOn,
} from "./utils/dom.js";
import { loadJson, postJson } from "./utils/fetch.js";
import { showMessage, hideMessages } from "./utils/messages.js";
import { uuid } from "./utils/uuid.js";
import {
  disableVote,
  renderPoll,
  renderPolls,
  updatePoll,
} from "./utils/polls.js";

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

let clientId = localStorage.getItem("pollsClientId");

if (!clientId) {
  clientId = uuid();
  localStorage.setItem("pollsClientId", clientId);
}

const polls = await loadPolls();
renderPolls(polls);

let pollTimer = null;
let currentPollId = null;

delegateOn("#list-polls", ".btn-details", "click", async (btnDetails) => {
  const card = btnDetails.closest(".poll-card");
  const id = card?.dataset.id;
  if (!id) return;

  const poll = await loadPoll(id);
  if (!poll) return;

  currentPollId = id;
  hideMessages();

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
  currentPollId = null;
  hideMessages();

  getNode("#view-details-poll").setAttribute("hidden", "");
  getNode("#view-polls").removeAttribute("hidden");

  const updatedPolls = await loadPolls();
  renderPolls(updatedPolls);
});

delegateOn(
  "#container-details-poll",
  "#form-vote",
  "submit",
  async (form, _container, event) => {
    event.preventDefault();

    const data = new FormData(form);
    const optionId = Number(data.get("optionId"));

    const submitBtn = getNode('button[type="submit"]', form);
    submitBtn.disabled = true;
    showLoader();

    try {
      const updatedPoll = await postJson(
        `${API_URL}/api/polls/${currentPollId}/vote`,
        {
          clientId,
          optionId,
        },
      );

      showMessage("#message-vote-success");
      disableVote();
      updatePoll(updatedPoll);
    } catch (error) {
      if (error.code === "ALREADY_VOTED") {
        showMessage("#message-vote-duplicate");
        disableVote();
      } else {
        showMessage("#message-error");
      }
    } finally {
      submitBtn.disabled = false;
      hideLoader();
    }
  },
);

delegateOn(
  ".create-panel",
  "#form-create-poll",
  "submit",
  async (form, _container, event) => {
    event.preventDefault;

    const data = new FormData(form);
    const question = data.get("question").trim();
    const durationMinutes = Number(data.get("durationMinutes"));
    const options = data
      .getAll("options")
      .map((label) => label.trim())
      .filter((label) => label !== "");

    const submitBtn = getNode('button[type="submit"]', form);
    submitBtn.disabled = true;
    showLoader();

    try {
      const updatedPoll = await postJson(`${API_URL}/api/polls`, {
        question,
        durationMinutes,
        options,
      });

      showMessage("#message-vote-success");
      disableVote();
      updatePoll(updatedPoll);
    } catch (error) {
      if (error.code === "ALREADY_VOTED") {
        showMessage("#message-vote-duplicate");
        disableVote();
      } else {
        showMessage("#message-error");
      }
    } finally {
      submitBtn.disabled = false;
      hideLoader();
    }
  },
);
