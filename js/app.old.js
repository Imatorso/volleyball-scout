// ============================================
// Volleyball Scout
// app.js
// ============================================

let pendingDeleteRow = null;

document.addEventListener(
  "DOMContentLoaded",
  initializeApp
);

function initializeApp() {

  initializeTheme();

  initializeRoster();

  initializeButtons();

  initializeMtpRow();

  updateAllCalculations();

}

// ============================================
// Theme
// ============================================

function initializeTheme() {

  const themeButton =
    document.getElementById(
      "themeToggle"
    );

  themeButton.addEventListener(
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

  const nextTheme =
    current === "dark"
      ? "light"
      : "dark";

  html.setAttribute(
    "data-theme",
    nextTheme
  );

  const button =
    document.getElementById(
      "themeToggle"
    );

  button.textContent =
    nextTheme === "dark"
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
      addRosterRow
    );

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
    .querySelector("#rosterTable tbody")
    .addEventListener(
        "click",
        handleRosterTableClick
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
}

document
  .getElementById(
    "newJerseyInput"
  )
  .addEventListener(
    "keydown",
    (e) => {

      if (
        e.key === "Enter"
      ) {

        saveJerseyFromModal();

      }

    }

  );

// ============================================
// Roster
// ============================================

function initializeRoster() {

  const rosterTable =
    document.querySelector(
      "#rosterTable tbody"
    );

  rosterTable.addEventListener(
    "input",
    updateAllCalculations
  );

}

function addRosterRow() {

  openAddJerseyModal();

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

  const input =
    document.getElementById(
      "newJerseyInput"
    );

  const jersey =
    input.value.trim();

  if (!jersey) {

    showStatus(
      "Please enter a jersey number.",
      "error"
    );

    return;

  }

  createRosterRow(jersey);

  closeAddJerseyModal();

  showStatus(
    `Added #${jersey}`,
    "success"
  );

function createRosterRow(jersey) {

  const tbody =
    document.querySelector(
      "#rosterTable tbody"
    );

  const row =
    document.createElement("tr");

  row.innerHTML = `
    <td>#${jersey}</td>

    <td>
      <input
        class="stat-input rating"
        type="number"
        min="0"
        value="0">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="number"
        min="0"
        value="0">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="number"
        min="0"
        value="0">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="number"
        min="0"
        value="0">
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

  tbody.appendChild(row);

  updateAllCalculations();

}

}

function handleRosterTableClick(event) {

  const deleteButton =
    event.target.closest(
      ".delete-row-btn"
    );

  if (!deleteButton) {
    return;
  }

  const row =
    deleteButton.closest("tr");

  const jersey =
    row.querySelector("td")
       .textContent;

  pendingDeleteRow = row;

    openDeleteModal(jersey);

    showStatus(
      `${jersey} removed.`,
      "success"
    );

  }

}


// ============================================
// Calculations
// ============================================

function calculateRow(row) {

  const values =
    row.querySelectorAll(
      ".rating"
    );

  const r0 =
    parseInt(values[0].value || 0);

  const r1 =
    parseInt(values[1].value || 0);

  const r2 =
    parseInt(values[2].value || 0);

  const r3 =
    parseInt(values[3].value || 0);

  const attempts =
    r0 + r1 + r2 + r3;

  let average = 0;

  if (attempts > 0) {

    average =
      (
        r1 +
        r2 * 2 +
        r3 * 3
      ) / attempts;

  }

  row.querySelector(
    ".attempts"
  ).textContent =
    attempts;

  row.querySelector(
    ".average"
  ).textContent =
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
            ).textContent
          ),

        average:
          parseFloat(
            row.querySelector(
              ".average"
            ).textContent
          )

      };

    });

  players.sort(
    (a, b) =>
      a.average - b.average
  );

  if (
    players.length === 0
  ) return;

  const target =
    players[0];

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
    players
      .map(
        p => p.jersey
      )
      .join("\\n");

}

// ============================================
// MTP
// ============================================

function initializeMtpRow() {

  updateMtp();

}

function updateMtp() {

  // Placeholder

}

// ============================================
// Save Match
// ============================================

function saveMatch() {

  showStatus(
    "✅ Match saved successfully.",
    "success"
  );

}

// ============================================
// Status Messages
// ============================================

function showStatus(
  message,
  type
) {

  const banner =
    document.getElementById(
      "statusBanner"
    );

  const text =
    document.getElementById(
      "statusMessage"
    );

  banner.className =
    `status status-${type}`;

  text.textContent =
    message;

  setTimeout(() => {

    banner.classList.add(
      "hidden"
    );

  }, 4000);

}