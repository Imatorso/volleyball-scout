// ============================================
// Volleyball Scout v1
// ============================================

let pendingDeleteRow = null;
let currentMatchId = null;
let matchDirty = false;

document.addEventListener(
  "DOMContentLoaded",
  init
);

function init() {

  initializeTheme();

  initializeButtons();

  initializeRosterEvents();

  initializeKeyboardSupport();

  updateAllCalculations();

  updateDatabaseSummary();

  loadRoster();

  renderMatchHistory();

  initializeAccordion();

  /*setEditMode("Editing Roster");*/

  updateMatchStatus();  

}

// ============================================
// Theme
// ============================================

function initializeTheme() {

  const toggle =
    document.getElementById(
      "themeToggle"
    );

  toggle.addEventListener(
    "click",
    toggleTheme
  );

}

function toggleTheme() {

  const html =
    document.documentElement;

  const current =
    html.getAttribute(
      "data-theme"
    );

  const next =
    current === "dark"
      ? "light"
      : "dark";

  html.setAttribute(
    "data-theme",
    next
  );

  document.getElementById(
    "themeToggle"
  ).textContent =
    next === "dark"
      ? "☀️ Light Mode"
      : "🌙 Dark Mode";

}

// ============================================
// Buttons
// ============================================

function initializeButtons() {

  document
    .getElementById(
      "addJerseyBtn"
    )
    .addEventListener(
      "click",
      openAddJerseyModal
    );

  document
    .getElementById(
      "cancelJerseyBtn"
    )
    .addEventListener(
      "click",
      closeAddJerseyModal
    );

  document
    .getElementById(
      "saveJerseyBtn"
    )
    .addEventListener(
      "click",
      saveJerseyFromModal
    );

  document
    .getElementById(
      "cancelDeleteBtn"
    )
    .addEventListener(
      "click",
      closeDeleteModal
    );

  document
    .getElementById(
      "confirmDeleteBtn"
    )
    .addEventListener(
      "click",
      confirmDeleteRow
    );

  document
    .getElementById(
      "dismissBackupBtn"
    )
    .addEventListener(
      "click",
      () => {
        document
          .getElementById(
            "backupBanner"
          )
          .style.display = "none";
      });

  document
    .getElementById(
      "saveMatchBtn"
    )
    .addEventListener(
      "click",
      saveMatch
    );

  document
    .getElementById(
        "opponentSelect"
    )
    .addEventListener(
        "change",
        loadRoster
    );  

  document
    .getElementById(
        "matchHistory"
    )
    .addEventListener(
        "click",
        handleMatchHistoryClick
    );  

}

// ============================================
// Keyboard Support
// ============================================

function initializeKeyboardSupport() {

  document.addEventListener(
    "keydown",
    (event) => {

      if (
        event.key === "Escape"
      ) {

        closeAddJerseyModal();

        closeDeleteModal();

      }

    }
  );

  document
    .getElementById(
      "newJerseyInput"
    )
    .addEventListener(
      "keydown",
      (event) => {

        if (
          event.key === "Enter"
        ) {

          saveJerseyFromModal();

        }

      }
    );

}

// ============================================
// Add Jersey Modal
// ============================================

function openAddJerseyModal() {

  const modal =
    document.getElementById(
      "addJerseyModal"
    );

  modal.classList.remove(
    "hidden"
  );

  const input =
    document.getElementById(
      "newJerseyInput"
    );

  input.value = "";

  input.focus();

}

function closeAddJerseyModal() {

  document
    .getElementById(
      "addJerseyModal"
    )
    .classList.add(
      "hidden"
    );

}

function saveJerseyFromModal() {

  const jersey =
    document
      .getElementById(
        "newJerseyInput"
      )
      .value
      .trim();

  if (!jersey) {

    showStatus(
      "Please enter a jersey number.",
      "error"
    );

    return;

  }

  createRosterRow(
    jersey
  );

  saveCurrentRoster();

  closeAddJerseyModal();

}

// ============================================
// Delete Modal
// ============================================

function openDeleteModal(
  jersey
) {

  document
    .getElementById(
      "deleteJerseyMessage"
    )
    .textContent =
    `Remove ${jersey} from this match?`;

  document
    .getElementById(
      "deleteJerseyModal"
    )
    .classList.remove(
      "hidden"
    );

}

function closeDeleteModal() {

  document
    .getElementById(
      "deleteJerseyModal"
    )
    .classList.add(
      "hidden"
    );

}

function confirmDeleteRow() {

    console.log(
    "Delete Confirmed"
    );

  if (!pendingDeleteRow) {
    return;
  }

  const jersey =
    pendingDeleteRow
      .querySelector("td")
      .textContent;

  pendingDeleteRow.remove();

  saveCurrentRoster();

  closeDeleteModal();

  pendingDeleteRow = null;

  updateAllCalculations();

  showStatus(
    `${jersey} removed.`,
    "success"
  );

}

// ============================================
// Roster
// ============================================

function initializeRosterEvents() {

  const tbody =
    document.querySelector(
      "#rosterTable tbody"
    );

  tbody.addEventListener(
    "input",
    () => {

        updateAllCalculations();

        saveCurrentRoster();

        if (currentMatchId) {

        matchDirty = true;

        updateMatchStatus();

        }

    }
    );

  tbody.addEventListener(
    "click",
    handleRosterTableClick
  );

}

/*function setEditMode(mode) {

  const badge =
    document.getElementById(
      "editMode"
    );

  if (!badge) {
    return;
  }

  badge.textContent = mode;

}*/

function loadRoster() {

  const opponent =
    document.getElementById(
      "opponentSelect"
    ).value;

  const rosters =
    getRosters();

  const roster =
    rosters[opponent];

  const tbody =
    document.querySelector(
      "#rosterTable tbody"
    );

  // Always clear current rows first
  tbody.innerHTML = "";

  // Nothing saved yet for this opponent
  if (
    !roster ||
    roster.length === 0
  ) {

    showStatus(
      `No saved roster found for ${opponent}.`,
      "info"
    );

    updateScoutingPreview();
   
 console.log(
  "Roster loaded:",
  JSON.stringify(roster, null, 2)
);   

    return;

  }

  // Rebuild roster from storage
  roster.forEach(player => {

    console.log(
    "Loading player:",
    player
  );

    createRosterRow(
      player.jersey,
      player
    );

  });

  updateAllCalculations();

}

function createRosterRow(
  jersey,
  data = {}
) {
console.log(
  "Creating row:",
  jersey,
  data
);
  const tbody =
    document.querySelector(
      "#rosterTable tbody"
    );

  const row =
    document.createElement(
      "tr"
    );

  row.innerHTML = `
    <td>#${jersey}</td>

    <td>
      <input
        class="stat-input rating"
        type="number"
        min="0"
        value="${data.r0 ?? 0}">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="number"
        min="0"
        value="${data.r1 ?? 0}">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="number"
        min="0"
        value="${data.r2 ?? 0}">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="number"
        min="0"
        value="${data.r3 ?? 0}">
    </td>

    <td class="attempts">
      0
    </td>

    <td class="average">
      0.00
    </td>

    <td>
      <button
        class="delete-row-btn"
        type="button"
        aria-label="Delete player #${jersey}">
        🗑️
      </button>
    </td>
  `;

  tbody.appendChild(
    row
  );

  calculateRow(
    row
  );

}

function handleRosterTableClick(
  event
) {

  const button =
    event.target.closest(
      ".delete-row-btn"
    );

  if (!button) {
    return;
  }

  const row =
    button.closest(
      "tr"
    );

  pendingDeleteRow =
    row;

  const jersey =
    row
      .querySelector("td")
      .textContent;

  openDeleteModal(
    jersey
  );

}

// ============================================
// Calculations
// ============================================

function updateDatabaseSummary() {

  const total =
    getMatches().length;

  document
    .getElementById(
      "databaseSummary"
    )
    .textContent =
    `Matches Saved: ${total}`;

}

function updateAllCalculations() {

  const rows =
    document.querySelectorAll(
      "#rosterTable tbody tr"
    );

  rows.forEach(
    calculateRow
  );

  updateScoutingPreview();

}

function calculateRow(row) {

  console.log("Row:", row);

  const ratings =
    row.querySelectorAll(".rating");

  const attemptsCell =
    row.querySelector(".attempts");

  const averageCell =
    row.querySelector(".average");

  console.log(
    ratings.length,
    attemptsCell,
    averageCell
  );

  if (
    ratings.length !== 4 ||
    !attemptsCell ||
    !averageCell
  ) {

    console.error(
      "Bad row detected",
      row
    );

    return;

  }

  const r0 =
    Number(ratings[0].value || 0);

  const r1 =
    Number(ratings[1].value || 0);

  const r2 =
    Number(ratings[2].value || 0);

  const r3 =
    Number(ratings[3].value || 0);

  const attempts =
    r0 + r1 + r2 + r3;

  const average =
    attempts > 0
      ? (
          r1 +
          r2 * 2 +
          r3 * 3
        ) / attempts
      : 0;

  attemptsCell.textContent =
    attempts;

  averageCell.textContent =
    average.toFixed(2);

}

// ============================================
// Scouting
// ============================================

function updateScoutingPreview() {

  const rows =
    [
      ...document.querySelectorAll(
        "#rosterTable tbody tr"
      )
    ];

  const players =
    rows.map(row => {

      return {

        jersey:
          row.children[0]
            .textContent,

        attempts:
          parseInt(
            row.querySelector(
              ".attempts"
            ).textContent,
            10
          ),

        average:
          parseFloat(
            row.querySelector(
              ".average"
            ).textContent
          )

      };

    });

  const valid =
    players
      .filter(
        p =>
          p.attempts > 0
      )
      .sort(
        (a, b) =>
          a.average - b.average
      );

  if (
    valid.length === 0
  ) return;

  const target =
    valid[0];

  document.getElementById(
    "serveTarget"
  ).textContent =
    target.jersey;

  document.getElementById(
    "serveSummary"
  ).textContent =
    `Avg ${target.average.toFixed(2)} • Attempts ${target.attempts}`;

  document.getElementById(
    "freeformOrder"
  ).textContent =
    valid.map(
      p =>
        p.jersey
    ).join("\n");

}

// ============================================
// Save
// ============================================

function saveMatch() {

  const match =
    buildMatchObject();

  saveMatchRecord(
    match
  );

  matchDirty = false;

  updateMatchStatus();

  renderMatchHistory();

  updateDatabaseSummary();

  currentMatchId = match.id;

  loadMatch(match.id);

  showStatus(
    "✅ Match saved.",
    "success"
  );

}

function saveCurrentRoster() {

    console.log(
  "Saving roster..."
);

  const opponent =
    document.getElementById(
      "opponentSelect"
    ).value;

  const rows =
    document.querySelectorAll(
      "#rosterTable tbody tr"
    );

  const roster =
    [...rows]
      .map(row => {

        const jerseyCell =
          row.querySelector(
            "td:first-child"
          );

        const ratings =
          row.querySelectorAll(
            ".rating"
          );

        // Skip malformed rows
        if (
          !jerseyCell ||
          ratings.length !== 4
        ) {

          console.warn(
            "Skipping invalid roster row",
            row
          );

          return null;

        }

        const jersey =
          jerseyCell
            .textContent
            .replace("#", "")
            .trim();

        if (!jersey) {

          console.warn(
            "Skipping row with empty jersey",
            row
          );

          return null;

        }

        return {

          jersey,

          r0:
            Number(
              ratings[0].value || 0
            ),

          r1:
            Number(
              ratings[1].value || 0
            ),

          r2:
            Number(
              ratings[2].value || 0
            ),

          r3:
            Number(
              ratings[3].value || 0
            )

        };

      })
      .filter(Boolean);

  const rosters =
    getRosters();

  rosters[opponent] =
    roster;

  saveRosters(
    rosters
  );

  console.log(
    "Roster Saved:",
    opponent,
    roster
  );

}


function buildMatchObject() {

  const rows =
    document.querySelectorAll(
      "#rosterTable tbody tr"
    );

  const players =
    [];

  rows.forEach(
    row => {

      const ratings =
        row.querySelectorAll(
          ".rating"
        );

      players.push({

        jersey:
          row.children[0]
            .textContent
            .replace(
              "#",
              ""
            ),

        r0:
          Number(
            ratings[0].value
          ),

        r1:
          Number(
            ratings[1].value
          ),

        r2:
          Number(
            ratings[2].value
          ),

        r3:
          Number(
            ratings[3].value
          )

      });

    }
  );

  return {

    id:
        currentMatchId ?? 
        crypto.randomUUID(),    

    date:
      document
        .getElementById(
          "matchDate"
        )
        .value,

    opponent:
      document
        .getElementById(
          "opponentSelect"
        )
        .value,

    players

  };

}

function updateMatchStatus() {

  const status =
    document.getElementById(
      "matchEditStatus"
    );

  const saveButton =
    document.getElementById(
      "saveMatchBtn"
    );

  if (
    !status ||
    !saveButton
  ) {
    return;
  }

  // Opponent Profile
  if (!currentMatchId) {

    status.className =
      "match-status match-status-profile";

    status.textContent =
      "👥 Opponent profile changes are auto-saved.";

    saveButton.textContent =
      "💾 Save Match";

    return;

  }

  saveButton.textContent =
    "💾 Update Match";

  if (matchDirty) {

    status.className =
      "match-status match-status-unsaved";

    status.textContent =
      "⚠ Historical match has unsaved changes.";

  }
  else {

    status.className =
      "match-status match-status-saved";

    status.textContent =
      "✅ Historical match saved.";

  }

}

// ============================================
// Match History
// ============================================

function initializeAccordion() {

  document
    .getElementById(
      "matchHistoryToggle"
    )
    .addEventListener(
      "click",
      toggleMatchHistory
    );

}

function toggleMatchHistory() {

  const content =
    document.getElementById(
      "matchHistoryWrapper"
    );

  const button =
    document.getElementById(
      "matchHistoryToggle"
    );

  const expanded =
    button.getAttribute(
      "aria-expanded"
    ) === "true";

  if (expanded) {

    content.classList.add(
      "hidden"
    );

    button.setAttribute(
      "aria-expanded",
      "false"
    );

    button.textContent =
      "📁 Match History";

  }
  else {

    content.classList.remove(
      "hidden"
    );

    button.setAttribute(
      "aria-expanded",
      "true"
    );

    button.textContent =
      "📂 Match History";

  }

}

function handleMatchHistoryClick(event) {

  const item =
    event.target.closest(
      ".match-history-item"
    );

  if (!item) {
    return;
  }

  const matchId =
    item.dataset.id;

  console.log(
    "Loading Match:",
    matchId
  );

  showStatus(
    `Loading match ${matchId}`,
    "info"
  );

  loadMatch(
    matchId
  );

}


function loadMatch(matchId) {

  const matches =
    getMatches();

  const match =
    matches.find(
      m => m.id === matchId
    );

  if (!match) {

    showStatus(
      "Match not found.",
      "error"
    );

    return;

  }

  currentMatchId =
    match.id;

  updateMatchStatus();  

  /*setEditMode(
    "Editing Historical Match"
    );*/

  document.getElementById(
    "matchDate"
  ).value =
    match.date || "";

  document.getElementById(
    "opponentSelect"
  ).value =
    match.opponent || "";

  const tbody =
    document.querySelector(
      "#rosterTable tbody"
    );

  tbody.innerHTML = "";

  match.players.forEach(
    player => {

      createRosterRow(
        player.jersey,
        player
      );

    }
  );

  updateAllCalculations();

  document
    .querySelectorAll(
      ".match-history-item"
    )
    .forEach(item =>
      item.classList.remove(
        "active"
      )
    );

  document
    .querySelector(
      `[data-id="${matchId}"]`
    )
    ?.classList.add(
      "active"
    );

  showStatus(
    `Loaded ${match.opponent}`,
    "success"
  );

}


function saveMatchRecord(match) {

  const matches =
    getMatches();

  const existing =
    matches.findIndex(
      m => m.id === match.id
    );

  if (existing >= 0) {

    matches[existing] =
      match;

  }
  else {

    matches.push(
      match
    );

  }

  saveMatches(matches);

}

// ============================================
// Status Messages
// ============================================

let statusTimeout = null;

function showStatus(
  message,
  type = "info"
) {

  const banner =
    document.getElementById(
      "statusBanner"
    );

  const text =
    document.getElementById(
      "statusMessage"
    );

  if (
    !banner ||
    !text
  ) {
    return;
  }

  // Remove hidden state
  banner.classList.remove(
    "hidden"
  );

  // Apply status styling
  banner.className =
    `status status-${type}`;

  // Set message
  text.textContent =
    message;

  // Clear existing timer
  if (
    statusTimeout
  ) {

    clearTimeout(
      statusTimeout
    );

  }

  // Info messages stay longer
  const delay =
    type === "info"
      ? 6000
      : 4000;

  statusTimeout =
    setTimeout(
      () => {

        banner.classList.add(
          "hidden"
        );

      },
      delay
    );

}

function renderMatchHistory() {

  const matches =
    getMatches();

  const container =
    document.getElementById(
      "matchHistory"
    );

  if (matches.length === 0) {

    container.innerHTML =
      "<div class='helper'>No matches saved</div>";

    return;

  }

  container.innerHTML =
    matches
      .slice()
      .reverse()
      .map(match => {

        const date =
          new Date(
            match.date
          );

        const formatted =
          date.toLocaleDateString(
            undefined,
            {
              year: "numeric",
              month: "short",
              day: "numeric"
            }
          );

        return `
          <div
            class="match-history-item"
            data-id="${match.id}">

            <span>
              📝 ${match.opponent}
            </span>

            <span
              class="match-history-meta">

              ${formatted}

            </span>

          </div>
        `;

      })
      .join("");

}
