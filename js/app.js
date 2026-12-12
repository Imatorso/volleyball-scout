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

  // Seed default opponents once
  if (
    getOpponents().length === 0
  ) {

    saveOpponents([
      "Maverick Broncos",
      "Titans Ice",
      "Smash Raiders Ignite",
      "FCVC Helios"
    ]);

  }

  refreshOpponentSelect();

  updateAllCalculations();

  updateDatabaseSummary();

  if (
      document.getElementById(
        "opponentSelect"
      ).options.length > 0
    ) {

      loadRoster();

    }

  renderOpponentMTPCard();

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
      "newMatchBtn"
    )
    .addEventListener(
      "click",
      newMatch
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

  document
  .getElementById(
    "addOpponentBtn"
  )
  .addEventListener(
    "click",
    openAddOpponentModal
  );

document
  .getElementById(
    "cancelOpponentBtn"
  )
  .addEventListener(
    "click",
    closeAddOpponentModal
  );

document
  .getElementById(
    "saveOpponentBtn"
  )
  .addEventListener(
    "click",
    saveOpponent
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

  document
    .getElementById(
      "newOpponentInput"
    )
    .addEventListener(
      "keydown",
      (event) => {

        if (
          event.key === "Enter"
        ) {

          saveOpponent();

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
// Opponent Select
// ============================================

function refreshOpponentSelect() {

  const select =
    document.getElementById(
      "opponentSelect"
    );

  const opponents =
    getOpponents();

  select.innerHTML = "";

  opponents.forEach(
    opponent => {

      const option =
        document.createElement(
          "option"
        );

      option.value =
        opponent;

      option.textContent =
        opponent;

      select.appendChild(
        option
      );

    }
  );

}

function openAddOpponentModal() {

  const modal =
    document.getElementById(
      "addOpponentModal"
    );

  const input =
    document.getElementById(
      "newOpponentInput"
    );

  input.value = "";

  modal.classList.remove(
    "hidden"
  );

  input.focus();

}

function closeAddOpponentModal() {

  const modal =
    document.getElementById(
      "addOpponentModal"
    );

  const input =
    document.getElementById(
      "newOpponentInput"
    );

  input.value = "";

  modal.classList.add(
    "hidden"
  );

}

function saveOpponent() {

  const name =
    document
      .getElementById(
        "newOpponentInput"
      )
      .value
      .trim();

  if (!name) {

    showStatus(
      "Opponent name required.",
      "error"
    );

    return;

  }

  const opponents =
    getOpponents();

  if (
    !opponents.includes(
      name
    )
  ) {

    opponents.push(
      name
    );

    saveOpponents(
      opponents
    );

  }

  refreshOpponentSelect();

  document
    .getElementById(
      "opponentSelect"
    )
    .value = name;
  
  refreshOpponentView() 
  closeAddOpponentModal();

  showStatus(
    `${name} added.`,
    "success"
  );

}

function refreshOpponentView() {

  loadRoster();

  renderOpponentScout();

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
  renderOpponentScout();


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

  console.log(
    "loadRoster called"
  );

  const opponent =
    document.getElementById(
      "opponentSelect"
    ).value;

  const rosters =
    getRosters();

  const roster =
    rosters[opponent];

  console.log(
    "Roster loaded:",
    roster
  );

  const tbody =
    document.querySelector(
      "#rosterTable tbody"
    );

  // Clear current table
  tbody.innerHTML = "";

  // Exit historical match mode
  currentMatchId = null;

  matchDirty = false;

  // Reset date to today
  document.getElementById(
    "matchDate"
  ).valueAsDate = 
    getTodayDateString();
    
  // Reset MTP
  document
    .querySelectorAll(
      ".mtp-table input"
    )
    .forEach(input => {

      input.value = 0;

    });

  // No roster yet
  if (
    !roster ||
    roster.length === 0
  ) {

    updateAllCalculations();

    updateMatchStatus();

    renderOpponentScout();
    
    renderOpponentMTPCard();

    showStatus(
      `No saved roster found for ${opponent}.`,
      "info"
    );

    return;

  }

  // Load jerseys only
  roster.forEach(player => {

    createRosterRow(
      player.jersey
    );

  });

  updateAllCalculations();

  updateScoutingPreview();

  renderOpponentScout();

  updateMatchStatus();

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

  renderOpponentScout();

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

function newMatch() {

  currentMatchId = null;

  matchDirty = false;

  document.getElementById(
      "matchDate"
    ).value =
      getTodayDateString();

  loadRoster();

  clearMtpInputs();

  updateAllCalculations();

  updateScoutingPreview();

  renderOpponentScout();

  renderOpponentMTPCard();

  updateMatchStatus();

  showStatus(
    "Ready for a new match.",
    "success"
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

function renderOpponentScout() {

  const opponent =
    document.getElementById(
      "opponentSelect"
    ).value;

  const matches =
    getMatches().filter(
      match =>
        match.opponent === opponent
    );

  const players = {};

  matches.forEach(match => {

    match.players.forEach(player => {

      if (
        !players[player.jersey]
      ) {

        players[player.jersey] = {

          attempts: 0,

          weightedPoints: 0

        };

      }

      const attempts =
        player.r0 +
        player.r1 +
        player.r2 +
        player.r3;

      const weightedPoints =
        player.r1 +
        (player.r2 * 2) +
        (player.r3 * 3);

      players[
        player.jersey
      ].attempts += attempts;

      players[
        player.jersey
      ].weightedPoints +=
        weightedPoints;

    });

  });

  const MIN_ATTEMPTS = 5;

  const rankings =
    Object.entries(players)

      .map(
        ([jersey, data]) => {

          return {

            jersey,

            attempts:
              data.attempts,

            average:
              data.attempts > 0
                ? data.weightedPoints /
                  data.attempts
                : 0

          };

        }
      )

      .filter(
        player =>
          player.attempts >=
          MIN_ATTEMPTS
      )

      .sort(
        (a, b) => {

          const diff =
            a.average -
            b.average;

          // If averages are close,
          // trust the larger sample.

          if (
            Math.abs(diff) < 0.10
          ) {

            return (
              b.attempts -
              a.attempts
            );

          }

          return diff;

        }
      );

  console.log(
    "Scout Rankings",
    rankings
  );

  buildScoutUI(
    rankings
  );

}

function buildScoutUI(rankings) {

  const scoutContainer =
    document.getElementById(
      "opponentScout"
    );

  const freeformOrder =
    document.getElementById(
      "freeformOrder"
    );

  const serveTarget =
    document.getElementById(
      "serveTarget"
    );

  const serveSummary =
    document.getElementById(
      "serveSummary"
    );

  if (
    !scoutContainer ||
    !freeformOrder ||
    !serveTarget ||
    !serveSummary
  ) {
    return;
  }

  // No data available
  if (
    rankings.length === 0
  ) {

    scoutContainer.innerHTML = `
      <div class="helper">
        No scouting data available.
      </div>
    `;

    freeformOrder.textContent = "No scouting data available";

    serveTarget.textContent = "NEW";

    serveSummary.textContent = "No scouting data available";

    return;

  }

  const primary =
    rankings[0];

  const secondary =
    rankings.length > 1
      ? rankings[1]
      : null;

  const avoid =
    rankings[
      rankings.length - 1
    ];

  // =====================================
  // Update Serve Card
  // =====================================

  serveTarget.textContent =
    `#${primary.jersey}`;

 const confidence =
  primary.attempts >= 100
    ? "Very High"
    : primary.attempts >= 50
    ? "High"
    : primary.attempts >= 20
    ? "Medium"
    : "Low";

serveSummary.innerHTML = `
  Avg ${primary.average.toFixed(2)}
  <br>
  ${primary.attempts} Receptions
  <br>
  Confidence: ${confidence}
`;

  // =====================================
  // Update Freeform Order
  // =====================================

  freeformOrder.textContent =
    rankings
      .map(
        player =>
          `#${player.jersey}`
      )
      .join("\n");

  // =====================================
  // Build Opponent Scout HTML
  // =====================================

  scoutContainer.innerHTML = `

    <div class="good">

      🟢 Primary Target

      <br><br>

      <strong>
        #${primary.jersey}
      </strong>

      <br>

      Avg:
      ${primary.average.toFixed(2)}

      <br>

      Attempts:
      ${primary.attempts}

    </div>

    ${
      secondary
        ? `
        <div class="panel-section">

          <strong>
            Secondary Target
          </strong>

          <br>

          #${secondary.jersey}

          <br>

          Avg:
          ${secondary.average.toFixed(2)}

          <br>

          Attempts:
          ${secondary.attempts}

        </div>
        `
        : ""
    }

    <div class="panel-section">

      <strong>
        🔴 Avoid
      </strong>

      <br>

      #${avoid.jersey}

      <br>

      Avg:
      ${avoid.average.toFixed(2)}

      <br>

      Attempts:
      ${avoid.attempts}

    </div>

    <div class="panel-section">

      <strong>
        Scouting Pool
      </strong>

      <br>

      ${rankings.length} players with valid data

    </div>

  `;

}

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

  renderOpponentScout();

  renderOpponentMTPCard();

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

        if (!jerseyCell) {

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

          return null;

        }

        return {

          jersey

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

  const players = [];

  rows.forEach(row => {

    const ratings =
      row.querySelectorAll(
        ".rating"
      );

    players.push({

      jersey:
        row.children[0]
          .textContent
          .replace("#", "")
          .trim(),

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

    });

  });

  // =====================================
  // Capture MTP
  // =====================================

  const mtpRows =
    document.querySelectorAll(
      ".mtp-table tbody tr"
    );

  const mtpSets = [];

  mtpRows.forEach(row => {

    const inputs =
      row.querySelectorAll(
        "input"
      );

    mtpSets.push({

      attacksIn:
        Number(
          inputs[0].value || 0
        ),

      srAttempts:
        Number(
          inputs[1].value || 0
        )

    });

  });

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

    players,

    mtp: {

      sets:
        mtpSets

    }

  };

}

function clearMtpInputs() {

  document
    .querySelectorAll(
      ".mtp-table input"
    )
    .forEach(input => {

      input.value = 0;

    });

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
// Season MTB
// ============================================

function loadMtpData(mtp) {

  const rows =
    document.querySelectorAll(
      ".mtp-table tbody tr"
    );

  // Always clear first
  rows.forEach(row => {

    const inputs =
      row.querySelectorAll(
        "input"
      );

    inputs[0].value = 0;
    inputs[1].value = 0;

  });

  // Nothing saved
  if (
    !mtp ||
    !mtp.sets
  ) {
    return;
  }

  // Load saved values
  mtp.sets.forEach(
    (setData, index) => {

      const row =
        rows[index];

      if (!row) {
        return;
      }

      const inputs =
        row.querySelectorAll(
          "input"
        );

      inputs[0].value =
        setData.attacksIn ?? 0;

      inputs[1].value =
        setData.srAttempts ?? 0;

    }
  );

}

function calculateSeasonMTP() {

  const matches =
    getMatches();

  let attacks = 0;
  let receives = 0;

  matches.forEach(match => {

    if (
      !match.mtp
    ) {
      return;
    }

    match.mtp.sets.forEach(set => {

      attacks +=
        set.attacksIn;

      receives +=
        set.srAttempts;

    });

  });

  if (
    receives === 0
  ) {

    return null;

  }

  return (
    attacks /
    receives
  ) * 100;

}

function renderOpponentMTPCard() {

  const opponent =
  document.getElementById(
    "opponentSelect"
  ).value;

  const matches =
    getMatches().filter(
      match =>
        match.opponent === opponent
    );

  let attacks = 0;
  let receives = 0;

  matches.forEach(match => {

    if (
      !match.mtp?.sets
    ) {
      return;
    }

    match.mtp.sets.forEach(set => {

      attacks +=
        Number(
          set.attacksIn || 0
        );

      receives +=
        Number(
          set.srAttempts || 0
        );

    });

  });

  const percentElement =
    document.getElementById(
      "mtpPercent"
    );

  const summaryElement =
    document.getElementById(
      "mtpSummary"
    );

  const card =
    document.getElementById(
      "mtpCard"
    );

  if (
    receives === 0
  ) {

    percentElement.textContent =
      "--";

    summaryElement.textContent =
      "No match data available";

    return;

  }

  const mtp =
    (
      attacks /
      receives
    ) * 100;

  percentElement.textContent =
    `${mtp.toFixed(1)}%`;

  summaryElement.textContent =
  `${attacks} attacks from ${receives} opportunities vs ${opponent}`;

  card.classList.remove(
    "mtp-excellent",
    "mtp-good",
    "mtp-average",
    "mtp-needs-work"
  );

  if (mtp >= 80) {

    card.classList.add(
      "mtp-excellent"
    );

  }
  else if (mtp >= 70) {

    card.classList.add(
      "mtp-good"
    );

  }
  else if (mtp >= 60) {

    card.classList.add(
      "mtp-average"
    );

  }
  else {

    card.classList.add(
      "mtp-needs-work"
    );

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
    ?.addEventListener(
      "click",
      toggleMatchHistory
    );

  document
    .getElementById(
      "scoutingToggle"
    )
    ?.addEventListener(
      "click",
      toggleOpponentScout
    );
 
}

function toggleOpponentScout() {

  const wrapper =
    document.getElementById(
      "scoutingWrapper"
    );

  const button =
    document.getElementById(
      "scoutingToggle"
    );

  const expanded =
    button.getAttribute(
      "aria-expanded"
    ) === "true";

  if (expanded) {

    wrapper.classList.add(
      "hidden"
    );

    button.setAttribute(
      "aria-expanded",
      "false"
    );

    button.textContent =
      "🎯 Scouting Report";

  }
  else {

    wrapper.classList.remove(
      "hidden"
    );

    button.setAttribute(
      "aria-expanded",
      "true"
    );

    button.textContent =
      "📊 Scouting Report";

  }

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

  console.log(
    "Loaded Match:",
    match
  );

  // =====================================
  // Enter Historical Match Mode
  // =====================================

  currentMatchId =
    match.id;

  matchDirty = false;

  // =====================================
  // Update Header Fields
  // =====================================

  document.getElementById(
    "matchDate"
  ).value =
    match.date || "";

  document.getElementById(
    "opponentSelect"
  ).value =
    match.opponent || "";

  // =====================================
  // Clear Existing Roster
  // =====================================

  const tbody =
    document.querySelector(
      "#rosterTable tbody"
    );

  tbody.innerHTML = "";

  // =====================================
  // Rebuild Roster + Ratings
  // =====================================

  match.players.forEach(
    player => {

      createRosterRow(
        player.jersey,
        player
      );

    }
  );

  // =====================================
  // Restore MTP
  // =====================================

  loadMtpData(
    match.mtp
  );
  
  renderOpponentMTPCard();


  // =====================================
  // Refresh UI
  // =====================================

  updateAllCalculations();

  updateScoutingPreview();

  renderOpponentScout();

  updateMatchStatus();

  // =====================================
  // Highlight History Item
  // =====================================

  document
    .querySelectorAll(
      ".match-history-item"
    )
    .forEach(item =>
      item.classList.remove(
        "active"
      )
    );

  const selected =
    document.querySelector(
      `[data-id="${matchId}"]`
    );

  if (selected) {

    selected.classList.add(
      "active"
    );

  }

  // =====================================
  // Notify User
  // =====================================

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

        const [
          year,
          month,
          day
        ] =
          match.date
            .split("-")
            .map(Number);

        const date =
          new Date(
            year,
            month - 1,
            day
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

// ============================================
// Helpers
// ============================================

function getTodayDateString() {

  const today =
    new Date();

  const year =
    today.getFullYear();

  const month =
    String(
      today.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      today.getDate()
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;

}