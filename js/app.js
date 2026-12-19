// ============================================
// Volleyball Scout v1
// ============================================

let pendingDeleteRow = null;
let currentMatchId = null;
let matchDirty = false;
let titleTapCount = 0;
let titleTapTimer = null;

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
  // if (
  //   getOpponents().length === 0
  // ) {

  //   saveOpponents([
  //     "Maverick Broncos",
  //     "Titans Ice",
  //     "Smash Raiders Ignite",
  //     "FCVC Helios"
  //   ]);

  // }

  refreshOpponentSelect();

  updateAllCalculations();

  if (
      document.getElementById(
        "opponentSelect"
      ).options.length > 0
    ) {

      loadRoster();

    }

  renderOpponentMTPCard();
  renderBackupStatus();
  renderSeasonDashboard();
  renderMatchHistory();
  initializeAccordion();
  updateMatchStatus();  
  initializeNumericInputs();
  initializeStatInputValidation();
  initializeRosterClickers();
  initializeMtpEvents();
  initializeCoachMenu();
  initializeClearDataDialog();
  showUpdateSuccessMessage();
  initializeVersionTracking();
  displayAppVersion();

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
    "doneJerseyBtn"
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

  document
  .getElementById(
    "exportSeasonBtn"
  )
  .addEventListener(
    "click",
    openExportModal
  );

document
  .getElementById(
    "cancelExportBtn"
  )
  .addEventListener(
    "click",
    closeExportModal
  );

document
  .getElementById(
    "confirmExportBtn"
  )
  .addEventListener(
    "click",
    exportSeason
  );

document
  .getElementById(
    "importSeasonBtn"
  )
  .addEventListener(
    "click",
    () => {

      document
        .getElementById(
          "importSeasonFile"
        )
        .click();

    }
  );

document
  .getElementById(
    "importSeasonFile"
  )
  .addEventListener(
    "change",
    importSeason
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
// Refresh Application
// ============================================

function refreshApp() {

  // Close the Coach Tools menu
  closeCoachMenu();

  // Reload the current application
  window.location.reload();

}

// ============================================
// Coach Tools Update Status
// ============================================

function showCoachUpdateStatus(
  message,
  type = "info"
) {

  const status =
    document.getElementById(
      "coachUpdateStatus"
    );

  if (!status) {
    return;
  }

  status.className =
    `coach-update-status ${type}`;

  status.textContent = message;

}

// ============================================
// Check For Updates
// ============================================

async function checkForUpdates() {

  const button =
    document.getElementById("checkUpdatesBtn");

  const installButton =
    document.getElementById("installUpdateBtn");

  if (installButton) {
    installButton.classList.add("hidden");
  }

  if (button) {
    button.disabled = true;
    button.textContent = "🔍 Checking...";
  }

  showCoachUpdateStatus(
    "🔍 Checking for updates...",
    "checking"
  );

  try {

    if (!("serviceWorker" in navigator)) {

      showCoachUpdateStatus(
        "Updates aren't supported by this browser.",
        "error"
      );

      return;
    }

    const registration =
      await navigator.serviceWorker.getRegistration();

    if (!registration) {

      showCoachUpdateStatus(
        "No service worker is registered.",
        "error"
      );

      return;
    }

    // Check for an updated service worker
    await registration.update();

    // Check for a waiting update
    if (registration.waiting) {

      showCoachUpdateStatus(
        "✅ An update is ready to install.",
        "success"
      );

      if (installButton) {
        installButton.classList.remove("hidden");
      }

      return;
    }

    // Check whether an update is installing
    if (registration.installing) {

      const worker = registration.installing;

      await new Promise(resolve => {

        if (
          worker.state === "installed" ||
          worker.state === "redundant"
        ) {
          resolve();
          return;
        }

        const timeout = setTimeout(
          resolve,
          10000
        );

        worker.addEventListener(
          "statechange",
          () => {

            if (
              worker.state === "installed" ||
              worker.state === "redundant"
            ) {

              clearTimeout(timeout);
              resolve();

            }

          }
        );

      });

      if (registration.waiting) {

        showCoachUpdateStatus(
          "✅ An update is ready to install.",
          "success"
        );

        if (installButton) {
          installButton.classList.remove("hidden");
        }

        return;
      }

      if (registration.installing) {

        showCoachUpdateStatus(
          "Update still downloading. Try again shortly.",
          "info"
        );

        return;
      }

    }

    // No update found
    showCoachUpdateStatus(
      "✅ App is up to date.",
      "success"
    );

  }
  catch (error) {

    console.error(
      "Update check failed:",
      error
    );

    showCoachUpdateStatus(
      "⚠️ Unable to check for updates. Check your connection.",
      "error"
    );

  }
  finally {

    if (button) {

      button.disabled = false;

      button.textContent =
        "📥 Check For Updates";

    }

  }

}

// ============================================
// Install Update Dialog
// ============================================

function openInstallUpdateDialog() {

  const dialog =
    document.getElementById("installUpdateDialog");

  closeCoachMenu();

  dialog.showModal();

}

function closeInstallUpdateDialog() {

  const dialog =
    document.getElementById("installUpdateDialog");

  dialog.close();

}

// ============================================
// Install Application Update
// ============================================

async function installApplicationUpdate() {

  const registration =
    await navigator.serviceWorker.getRegistration();

  if (!registration || !registration.waiting) {

    closeInstallUpdateDialog();

    showStatus(
      "No update is waiting to install.",
      "info"
    );

    return;
  }

  // Close confirmation dialog
  closeInstallUpdateDialog();

  // Reload when the new worker takes control
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {

      // Remember that an update just completed
      sessionStorage.setItem(
        "vb_update_success",
        "true"
      );

      // Reload with the new application version
      window.location.reload();

    },
    { once: true }
  );

  // Tell waiting worker to activate
  registration.waiting.postMessage({
    type: "SKIP_WAITING"
  });

}

// ============================================
// Show Update Success Message
// ============================================

function showUpdateSuccessMessage() {

  const updated =
    sessionStorage.getItem(
      "vb_update_success"
    );

  if (updated !== "true") {
    return;
  }

  // Clear the flag so it only displays once
  sessionStorage.removeItem(
    "vb_update_success"
  );

  showStatus(
    "✅ Volleyball Scout updated successfully!",
    "success"
  );

}

// ============================================
// Display Application Version
// ============================================

// ============================================
// Display Application Version
// ============================================

async function displayAppVersion() {

  const versionElement =
    document.getElementById("appVersion");

  if (!versionElement) {
    return;
  }

  versionElement.textContent = "v...";

  if (!("serviceWorker" in navigator)) {
    versionElement.textContent = "Version unavailable";
    return;
  }

  try {

    // Wait until a service worker is active.
    const registration =
      await navigator.serviceWorker.ready;

    // Prefer the worker controlling this page.
    // On first load, the controller may be null.
    const worker =
      navigator.serviceWorker.controller ||
      registration.active;

    if (!worker) {
      versionElement.textContent = "Version unavailable";
      return;
    }

    const channel = new MessageChannel();

    const version = await new Promise(
      (resolve, reject) => {

        const timeout = setTimeout(() => {
          reject(new Error("Version request timed out"));
        }, 3000);

        channel.port1.onmessage = event => {

          clearTimeout(timeout);

          resolve(event.data?.version);

        };

        worker.postMessage(
          { type: "GET_VERSION" },
          [channel.port2]
        );

      }
    );

    versionElement.textContent =
      version ? `v${version}` : "Version unavailable";

  }
  catch (error) {

    console.warn(
      "Unable to retrieve application version:",
      error
    );

    versionElement.textContent =
      "Version unavailable";

  }

}

// ============================================
// Update Version When Worker Changes
// ============================================

function initializeVersionTracking() {

  if (!("serviceWorker" in navigator)) {
    return;
  }

  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {

      displayAppVersion();

    }
  );

}

// ============================================
// Coach Menu Modal
// ============================================

function initializeCoachMenu() {

  const title =
    document.getElementById("appTitle");

  const menu =
    document.getElementById("coachMenu");

  if (!title || !menu) {
    console.error("Coach menu elements not found.");
    return;
  }

  // =====================================
  // Desktop: Double-click title
  // =====================================
  title.addEventListener("dblclick", (event) => {

    event.stopPropagation();

    titleTapCount = 0;
    clearTimeout(titleTapTimer);

    menu.classList.toggle("hidden");

  });

  // =====================================
  // iPad: Five taps on title
  // =====================================
  title.addEventListener("pointerup", (event) => {

    // Only count actual touch interactions
    if (event.pointerType !== "touch") {
      return;
    }

    titleTapCount++;

    clearTimeout(titleTapTimer);

    titleTapTimer = setTimeout(() => {
      titleTapCount = 0;
    }, 1500);

    if (titleTapCount >= 5) {

      titleTapCount = 0;

      clearTimeout(titleTapTimer);

      menu.classList.toggle("hidden");

    }

  });

  // =====================================
  // Click outside to close
  // =====================================
  document.addEventListener("click", (event) => {

    if (menu.classList.contains("hidden")) {
      return;
    }

    if (title.contains(event.target)) {
      return;
    }

    if (menu.contains(event.target)) {
      return;
    }

    menu.classList.add("hidden");

  });

  // =====================================
  // Clear Local Data
  // =====================================
  const clearButton =
    document.getElementById("clearLocalDataBtn");

  if (clearButton) {

    clearButton.addEventListener(
      "click",
      openClearLocalDataModal
    );

  }

  // =====================================
  // Refresh App Button
  // =====================================

  const refreshButton =
    document.getElementById("refreshAppBtn");

  if (refreshButton) {

    refreshButton.addEventListener(
      "click",
      refreshApp
    );

  }

  // =====================================
  // Check For Updates Button
  // =====================================

  const updateButton =
    document.getElementById("checkUpdatesBtn");

  if (updateButton) {

    updateButton.addEventListener(
      "click",
      checkForUpdates
    );

  }

  // =====================================
  // Install Update Controls
  // =====================================

  const installButton =
    document.getElementById("installUpdateBtn");

  const cancelInstallButton =
    document.getElementById("cancelInstallUpdateBtn");

  const confirmInstallButton =
    document.getElementById("confirmInstallUpdateBtn");

  if (installButton) {

    installButton.addEventListener(
      "click",
      openInstallUpdateDialog
    );

  }

  if (cancelInstallButton) {

    cancelInstallButton.addEventListener(
      "click",
      closeInstallUpdateDialog
    );

  }

  if (confirmInstallButton) {

    confirmInstallButton.addEventListener(
      "click",
      installApplicationUpdate
    );

  }

}

function openCoachMenu() {

  document
    .getElementById(
      "coachMenu"
    )
    .classList.remove(
      "hidden"
    );

}

function closeCoachMenu() {

  document
    .getElementById(
      "coachMenu"
    )
    .classList.add(
      "hidden"
    );

}

// ============================================
// Clear Local Data Dialog
// ============================================

function openClearLocalDataModal() {

  const dialog =
    document.getElementById("clearDataDialog");

  const checkbox =
    document.getElementById("confirmClearData");

  const confirmButton =
    document.getElementById("confirmClearDataBtn");

  const matchCount =
    document.getElementById("clearDataMatchCount");

  // Reset confirmation state
  checkbox.checked = false;
  confirmButton.disabled = true;

  // Display current match count
  matchCount.textContent = getMatches().length;

  // Close Coach Tools menu
  closeCoachMenu();

  // Show confirmation dialog
  dialog.showModal();

}

function closeClearLocalDataModal() {

  const dialog =
    document.getElementById("clearDataDialog");

  dialog.close();

}

function clearLocalData() {

  const checkbox =
    document.getElementById("confirmClearData");

  // Safety check
  if (!checkbox.checked) {
    return;
  }

  const keysToRemove = [
    STORAGE_KEYS.MATCHES,
    STORAGE_KEYS.ROSTERS,
    STORAGE_KEYS.OPPONENTS,
    STORAGE_KEYS.SETTINGS,
    "vb_last_backup",
    "vb_match_count_backup",
    "vb_last_backup_file"
  ];

  // Remove Volleyball Scout data only
  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
  });

  // Reload application
  window.location.reload();

}

function initializeClearDataDialog() {

  const checkbox =
    document.getElementById("confirmClearData");

  const confirmButton =
    document.getElementById("confirmClearDataBtn");

  const cancelButton =
    document.getElementById("cancelClearDataBtn");

  // Enable deletion only after acknowledgement
  checkbox.addEventListener("change", () => {

    confirmButton.disabled = !checkbox.checked;

  });

  // Cancel
  cancelButton.addEventListener(
    "click",
    closeClearLocalDataModal
  );

  // Confirm deletion
  confirmButton.addEventListener(
    "click",
    clearLocalData
  );

}

function toggleCoachMenu() {

  const menu =
    document.getElementById(
      "coachMenu"
    );

  menu.classList.toggle(
    "hidden"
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

  const input =
    document.getElementById(
      "newJerseyInput"
    );

  const title =
    document.getElementById(
      "addJerseyTitle"
    );

  const opponent =
    document.getElementById(
      "opponentSelect"
    ).value;

  // Update title
  if (opponent) {

    title.textContent =
      `Add Jersey - ${opponent}`;

  }
  else {

    title.textContent =
      "Add Jersey";

  }

  // Clear previous value
  input.value = "";

  modal.classList.remove(
    "hidden"
  );

  input.focus();

}

function closeAddJerseyModal() {

  const modal =
    document.getElementById(
      "addJerseyModal"
    );

  const input =
    document.getElementById(
      "newJerseyInput"
    );

  const title =
    document.getElementById(
      "addJerseyTitle"
    );

  // Reset input
  if (input) {

    input.value = "";

  }

  // Reset title
  if (title) {

    title.textContent =
      "Add Jersey";

  }

  // Hide modal
  if (modal) {

    modal.classList.add(
      "hidden"
    );

  }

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

  // Prevent duplicates
  const existingJerseys =
    [
      ...document.querySelectorAll(
        "#rosterTable tbody tr"
      )
    ].map(
      row =>
        row.children[0]
          .textContent
          .replace("#", "")
          .trim()
    );

  if (
    existingJerseys.includes(
      jersey
    )
  ) {

    showStatus(
      `#${jersey} already exists.`,
      "error"
    );

    input.select();

    return;

  }

  createRosterRow(
    jersey
  );

  saveCurrentRoster();

  updateAllCalculations();

  updateScoutingPreview();

  renderOpponentScout();

  renderOpponentMTPCard();

  showStatus(
    `#${jersey} added.`,
    "success"
  );

  // Keep modal open for next entry
  input.value = "";

  input.focus();

}

// ============================================
// Opponent Select
// ============================================

function refreshOpponentSelect() {

  const select =
    document.getElementById(
      "opponentSelect"
    );

  if (!select) {
    return;
  }

  const currentValue =
    select.value;

  const opponents =
    getOpponents()
      .slice()
      .sort((a, b) =>
        a.localeCompare(
          b,
          undefined,
          {
            sensitivity: "base"
          }
        )
      );

  // Clear existing options
  select.innerHTML = "";

  // =====================================
  // Placeholder
  // =====================================

  const placeholder =
    document.createElement(
      "option"
    );

  placeholder.value = "";

  placeholder.textContent =
    "Select Opponent...";

  select.appendChild(
    placeholder
  );

  // =====================================
  // Saved Opponents
  // =====================================

  opponents.forEach(opponent => {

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

  });

  // =====================================
  // Restore Previous Selection
  // =====================================

  if (
    currentValue &&
    opponents.includes(
      currentValue
    )
  ) {

    select.value =
      currentValue;

  }
  else {

    select.value = "";

  }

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

  const input =
    document.getElementById(
      "newOpponentInput"
    );

  const name =
    input.value.trim();

  if (!name) {

    showStatus(
      "Opponent name is required.",
      "error"
    );

    return;

  }

  const opponents =
    getOpponents();

  const exists =
    opponents.some(
      opponent =>
        opponent.toLowerCase() ===
        name.toLowerCase()
    );

  if (exists) {

    showStatus(
      `${name} already exists.`,
      "error"
    );

    return;

  }

  opponents.push(
    name
  );

  saveOpponents(
    opponents
  );

  refreshOpponentSelect();

  const select =
    document.getElementById(
      "opponentSelect"
    );

  select.value =
    name;

  // Clear modal input
  input.value = "";

  closeAddOpponentModal();

  // Load new opponent profile
  loadRoster();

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

function loadRoster() {

  const opponent =
    document.getElementById(
      "opponentSelect"
    ).value;

  const tbody =
    document.querySelector(
      "#rosterTable tbody"
    );

  // Always start clean
  tbody.innerHTML = "";

  // Exit historical match mode
  currentMatchId = null;

  matchDirty = false;

  // Reset match date to today
  document.getElementById(
    "matchDate"
  ).value =
    getTodayDateString();

  // Reset MTP inputs
  clearMtpInputs();

  // No opponent selected
  if (!opponent) {

    renderOpponentScout();

    renderOpponentMTPCard();

    updateMatchStatus();

    showStatus(
      "Select an opponent to begin.",
      "info"
    );

    return;

  }

  const rosters =
    getRosters();

  const roster =
    rosters[opponent];

  // No roster exists yet
  if (
    !roster ||
    roster.length === 0
  ) {

    renderOpponentScout();

    renderOpponentMTPCard();

    updateMatchStatus();

    showStatus(
      `No saved roster found for ${opponent}.`,
      "info"
    );

    return;

  }

  // Rebuild roster
  roster.forEach(player => {

    createRosterRow(
      player.jersey
    );

  });

  updateAllCalculations();

  updateScoutingPreview();

  renderOpponentScout();

  renderOpponentMTPCard();

  updateMatchStatus();

}

function createRosterRow(
  jersey,
  data = {}
) {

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
        type="text"
        inputmode="numeric"
        value="${data.r0 ?? 0}">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="text"
        inputmode="numeric"
        value="${data.r1 ?? 0}">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="text"
        inputmode="numeric"
        value="${data.r2 ?? 0}">
    </td>

    <td>
      <input
        class="stat-input rating"
        type="text"
        inputmode="numeric"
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

  const ratings =
    row.querySelectorAll(".rating");

  const attemptsCell =
    row.querySelector(".attempts");

  const averageCell =
    row.querySelector(".average");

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

  const MIN_ATTEMPTS = 2;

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

        This opponent has no
        historical match data.

        <br><br>

        Add jerseys and
        save your first match
        to begin scouting.

      </div>
    `;

    freeformOrder.textContent = "Add jerseys to build your prep sheet";

    serveTarget.textContent = "NEW";

    serveSummary.innerHTML = `New opponent
            <br>
            No scouting data available`;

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

  const opponent =
    document.getElementById(
      "opponentSelect"
    ).value;

  // =====================================
  // Validation
  // =====================================

  if (!opponent) {

    showStatus(
      "Please select an opponent before saving a match.",
      "error"
    );

    return;

  }

  const match =
    buildMatchObject();

  saveMatchRecord(
    match
  );

  currentMatchId =
    match.id;

  matchDirty = false;

  // Refresh UI
  renderMatchHistory();

  renderOpponentScout();

  renderOpponentMTPCard();

  updateMatchStatus();

  renderSeasonDashboard();

  renderBackupStatus();

  // Reload saved match so UI
  // reflects the persisted version
  loadMatch(
    match.id
  );

  showStatus(
    "✅ Match saved successfully.",
    "success"
  );

}

function saveCurrentRoster() {

  const opponent =
    document.getElementById(
      "opponentSelect"
    ).value;

  // Don't save if no opponent selected
  if (!opponent) {

    return;

  }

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
    !percentElement ||
    !summaryElement ||
    !card
  ) {
    return;
  }

  // =====================================
  // Current Match MTP
  // =====================================

  const current =
    calculateCurrentMatchMTP();

  // =====================================
  // Historical Opponent MTP
  // =====================================

  const matches =
    getMatches().filter(
      match =>
        match.opponent === opponent
    );

  let historicalAttacks = 0;
  let historicalReceives = 0;

  matches.forEach(match => {

    match.mtp?.sets?.forEach(set => {

      historicalAttacks +=
        Number(
          set.attacksIn || 0
        );

      historicalReceives +=
        Number(
          set.srAttempts || 0
        );

    });

  });

  const historicalMTP =
    historicalReceives > 0
      ? (
          historicalAttacks /
          historicalReceives
        ) * 100
      : null;

  // =====================================
  // No Current Match Data
  // =====================================

  if (
    current.percent === null
  ) {

    percentElement.textContent =
      "--";

    summaryElement.innerHTML =
      historicalMTP !== null
        ? `
          Historical Avg:
          ${historicalMTP.toFixed(1)}%
        `
        : `
          No historical match data
        `;

    card.classList.remove(
      "mtp-excellent",
      "mtp-good",
      "mtp-average",
      "mtp-needs-work"
    );

    return;

  }

  // =====================================
  // Current Match Display
  // =====================================

  percentElement.textContent =
    `${current.percent.toFixed(1)}%`;

  summaryElement.innerHTML = `

    Current Match

    <br>

    ${current.attacks} / ${current.receives}

    <br><br>

    ${
      historicalMTP !== null
        ? `
          Historical Avg:
          ${historicalMTP.toFixed(1)}%
        `
        : `
          No historical data
        `
    }

  `;

  // =====================================
  // Card Color
  // =====================================

  card.classList.remove(
    "mtp-excellent",
    "mtp-good",
    "mtp-average",
    "mtp-needs-work"
  );

  const value =
    current.percent;

  if (value >= 80) {

    card.classList.add(
      "mtp-excellent"
    );

  }
  else if (value >= 70) {

    card.classList.add(
      "mtp-good"
    );

  }
  else if (value >= 60) {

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
 
  document
    .getElementById(
      "seasonDashboardToggle"
    )
    ?.addEventListener(
      "click",
      toggleSeasonDashboard
    );   

  document
    .getElementById(
      "databaseToggle"
    )
    ?.addEventListener(
      "click",
      toggleDatabase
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

  if (
    !container
  ) {
    return;
  }

  if (
    matches.length === 0
  ) {

    container.innerHTML =
      "<div class='helper'>No matches saved</div>";

    return;

  }

  const sortedMatches =
    matches

      .slice()

      .map(
        (match, index) => ({

          ...match,

          originalIndex:
            index

        })
      )

      .sort(
        (a, b) => {

          const dateDiff =
            new Date(
              b.date
            ) -
            new Date(
              a.date
            );

          // Newest date first

          if (dateDiff !== 0) {

            return dateDiff;

          }

          // Same date:
          // newest saved first

          return (
            b.originalIndex -
            a.originalIndex
          );

        }
      );

  container.innerHTML =
    sortedMatches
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

        const formattedDate =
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

              ${formattedDate}

            </span>

          </div>

        `;

      })
      .join("");

  // Restore selected match

  if (
    currentMatchId
  ) {

    document
      .querySelector(
        `[data-id="${currentMatchId}"]`
      )
      ?.classList.add(
        "active"
      );

  }

}

// ============================================
// Database
// ============================================

function toggleDatabase() {

  const wrapper =
    document.getElementById(
      "databaseWrapper"
    );

  const button =
    document.getElementById(
      "databaseToggle"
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

  }
  else {

    wrapper.classList.remove(
      "hidden"
    );

    button.setAttribute(
      "aria-expanded",
      "true"
    );

  }

}

function buildBackupObject() {

  return {

    version: 1,

    exportedAt:
      new Date()
        .toISOString(),

    opponents:
      getOpponents(),

    rosters:
      getRosters(),

    matches:
      getMatches()

  };

}

function exportSeason() {

  const filename =
    document.getElementById(
      "exportFilename"
    ).value
      .trim();

  const backup =
    buildBackupObject();

  const json =
    JSON.stringify(
      backup,
      null,
      2
    );

  const blob =
    new Blob(
      [json],
      {
        type:
          "application/json"
      }
    );

  const url =
    URL.createObjectURL(
      blob
    );

  const link =
    document.createElement(
      "a"
    );

  link.href = url;

  link.download =
    `${filename}.json`;

  link.click();

  markBackupComplete(
    `${filename}.json`
  );

  renderBackupStatus();
  
  document.getElementById(
    "lastExportInfo"
  ).textContent =
    `${filename}.json exported`;
    
  URL.revokeObjectURL(
    url
  );

  closeExportModal();

  showStatus(
    "✅ Season exported successfully.",
    "success"
  );
  
}

function openExportModal() {

  document
    .getElementById(
      "exportModal"
    )
    .classList.remove(
      "hidden"
    );

  document
    .getElementById(
      "exportFilename"
    )
    .select();

}

function closeExportModal() {

  document
    .getElementById(
      "exportModal"
    )
    .classList.add(
      "hidden"
    );

}

function renderBackupStatus() {

  const container =
    document.getElementById(
      "backupStatus"
    );

  const indicator =
    document.getElementById(
      "databaseStatusIndicator"
    );

  const exportInfo =
    document.getElementById(
      "lastExportInfo"
    );

  if (
    !container ||
    !indicator
  ) {
    return;
  }

  const lastBackup =
    getLastBackupDate();

  const lastBackupFile =
    localStorage.getItem(
      "vb_last_backup_file"
    );

  // =====================================
  // Never Backed Up
  // =====================================

  if (!lastBackup) {

    indicator.textContent =
      "🟡 Backup Needed";

    indicator.className =
      "database-status database-status-warning";

    container.innerHTML = `

      <strong>
        Never backed up
      </strong>

      <br><br>

      Export a season backup
      to protect your scouting
      data.

    `;

    if (exportInfo) {

      exportInfo.innerHTML = "";

    }

    return;

  }

  const date =
    new Date(
      lastBackup
    );

  const backedUpMatches =
    getMatchCountAtBackup();

  const newMatches =
    getMatches().length -
    backedUpMatches;

  const daysSinceBackup =
    Math.floor(
      (
        Date.now() -
        date.getTime()
      ) /
      (1000 * 60 * 60 * 24)
    );

  const backupNeeded =
    daysSinceBackup > 30 ||
    newMatches > 25;

  // =====================================
  // Accordion Header Status
  // =====================================

  if (backupNeeded) {

    indicator.textContent =
      "🟡 Backup Needed";

    indicator.className =
      "database-status database-status-warning";

  }
  else {

    indicator.textContent =
      "🟢 Protected";

    indicator.className =
      "database-status database-status-good";

  }

  // =====================================
  // Expanded Details
  // =====================================

  container.innerHTML = `

    <strong>

      ${
        backupNeeded
          ? "⚠ Backup Recommended"
          : "✅ Protected"
      }

    </strong>

    <br><br>

    Last Backup:

    <br>

    ${date.toLocaleString()}

    <br><br>

    Days Since Backup:

    ${daysSinceBackup}

    <br>

    New Matches Since Backup:

    ${newMatches}

  `;

  // =====================================
  // Export File Information
  // =====================================

  if (
    exportInfo &&
    lastBackupFile
  ) {

  exportInfo.innerHTML = `

    <strong>
      Last Backup File
    </strong>

    <br><br>

    ${lastBackupFile}

    <br>

    ${date.toLocaleString()}

  `;

  }

}

function backupIsHealthy() {

  const lastBackup =
    getLastBackupDate();

  if (!lastBackup) {

    return false;

  }

  const daysSinceBackup =
    (
      Date.now() -
      new Date(lastBackup)
        .getTime()
    ) /
    (1000 * 60 * 60 * 24);

  const matchesSinceBackup =
    getMatches().length -
    getMatchCountAtBackup();

  if (
    daysSinceBackup > 30
  ) {

    return false;

  }

  if (
    matchesSinceBackup > 25
  ) {

    return false;

  }

  return true;

}

// =====================================
// Import Season File
// =====================================

function importSeason(event) {

  const file =
    event.target.files[0];

  if (!file) {
    return;
  }

  const reader =
    new FileReader();

  reader.onload =
    function(evt) {

      try {

        const data =
          JSON.parse(
            evt.target.result
          );

        importSeasonData(
          data
        );

        markBackupComplete(
          file.name,
          data.matches?.length || 0
        );

        refreshOpponentSelect();

        renderMatchHistory();

        renderSeasonDashboard();

        renderBackupStatus();

        loadRoster();

        showStatus(
          "✅ Season imported successfully.",
          "success"
        );

      }
      catch {

        showStatus(
          "Invalid backup file.",
          "error"
        );

      }

    };

  reader.readAsText(
    file
  );

}

// ============================================
// Season Dashboard
// ============================================

function toggleSeasonDashboard() {

  const wrapper =
    document.getElementById(
      "seasonDashboardWrapper"
    );

  const button =
    document.getElementById(
      "seasonDashboardToggle"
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

  }
  else {

    wrapper.classList.remove(
      "hidden"
    );

    button.setAttribute(
      "aria-expanded",
      "true"
    );

  }

}

function renderSeasonDashboard() {

  const container =
    document.getElementById(
      "seasonDashboard"
    );

  const summary =
    document.getElementById(
      "seasonDashboardSummary"
    );  
    
  const matches =
    getMatches();

  if (summary) {

    summary.textContent =
      `${matches.length} Matches`;

  }

  if (
    !container
  ) {
    return;
  }

  if (
    matches.length === 0
  ) {

    container.innerHTML =
      "No season data available.";

    return;

  }

  const opponents =
    new Set(
      matches.map(
        m => m.opponent
      )
    );

  let attacks = 0;
  let receives = 0;

  matches.forEach(match => {

    match.mtp?.sets?.forEach(set => {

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

  const avgMTP =
    receives > 0
      ? (
          attacks /
          receives
        ) * 100
      : 0;

  // Most studied opponent

  const counts = {};

  matches.forEach(match => {

    counts[
      match.opponent
    ] =
      (
        counts[
          match.opponent
        ] || 0
      ) + 1;

  });

  let mostStudied =
    "-";

  let mostMatches =
    0;

  Object.entries(
    counts
  ).forEach(
    ([opponent, count]) => {

      if (
        count > mostMatches
      ) {

        mostMatches =
          count;

        mostStudied =
          opponent;

      }

    }
  );

  container.innerHTML = `

    Matches Saved:
    ${matches.length}

    <br><br>

    Opponents Tracked:
    ${opponents.size}

    <br><br>

    Average MTP:
    ${avgMTP.toFixed(1)}%

    <br><br>

    Most Studied Opponent:

    <br>

    ${mostStudied}

    (${mostMatches} matches)

  `;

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

function calculateCurrentMatchMTP() {

  let attacks = 0;
  let receives = 0;

  document
    .querySelectorAll(
      ".mtp-table tbody tr"
    )
    .forEach(row => {

      const inputs =
        row.querySelectorAll(
          "input"
        );

      attacks +=
        Number(
          inputs[0].value || 0
        );

      receives +=
        Number(
          inputs[1].value || 0
        );

    });

  return {

    attacks,
    receives,

    percent:
      receives > 0
        ? (
            attacks /
            receives
          ) * 100
        : null

  };

}

function initializeNumericInputs() {

  document.addEventListener(
    "click",
    event => {

      if (
        event.target.matches(
          ".stat-input"
        )
      ) {

        const input =
          event.target;

        setTimeout(
          () => {

            input.setSelectionRange(
              0,
              input.value.length
            );

          },
          0
        );

      }

    }
  );

}

// ============================================
// Stat Input Validation
// ============================================

function initializeStatInputValidation() {

  // Validate roster and MTP inputs
  document.addEventListener(
    "input",
    (event) => {

      const input = event.target;

      if (
        !input.matches(
          "#rosterTable .rating, .mtp-table .stat-input"
        )
      ) {
        return;
      }

      const originalValue = input.value;

      // Allow digits 0-9 only
      const cleanValue =
        originalValue.replace(/\D/g, "");

      if (originalValue !== cleanValue) {

        // Preserve cursor position
        const cursorPosition =
          input.selectionStart ?? originalValue.length;

        const cleanedBeforeCursor =
          originalValue
            .slice(0, cursorPosition)
            .replace(/\D/g, "");

        input.value = cleanValue;

        input.setSelectionRange(
          cleanedBeforeCursor.length,
          cleanedBeforeCursor.length
        );

      }

    },
    true
  );

  // Normalise empty values when editing ends
  document.addEventListener(
    "focusout",
    (event) => {

      const input = event.target;

      if (
        !input.matches(
          "#rosterTable .rating, .mtp-table .stat-input"
        )
      ) {
        return;
      }

      if (input.value.trim() === "") {

        input.value = "0";

        // Notify existing calculations
        input.dispatchEvent(
          new Event("input", {
            bubbles: true
          })
        );

      }

    }
  );

}

// ============================================
// Roster Scout Clickers
// ============================================

// ============================================
// Roster Scout Clickers
// ============================================

// ============================================
// Roster Scout Clickers
// ============================================

// ============================================
// Scout Clickers: Roster and MTP
// ============================================

function initializeRosterClickers() {

  const DOUBLE_TAP_MS = 300;
  const MOVE_TOLERANCE = 12;

  const CLICKER_SELECTOR =
    "#rosterTable input.rating, " +
    ".mtp-table input.stat-input";

  let activeTouch = null;
  let pendingTap = null;

  // =====================================
  // Change Statistic
  // =====================================

  function changeStat(input, amount) {

    const current =
      Number.parseInt(input.value, 10) || 0;

    const next =
      Math.max(0, current + amount);

    if (next === current) {
      return;
    }

    input.value = String(next);

    input.dispatchEvent(
      new Event("input", {
        bubbles: true
      })
    );

    flashStat(input, amount);
  }

  // =====================================
  // Visual Feedback
  // =====================================

  function flashStat(input, amount) {

    input.classList.remove(
      "stat-increment",
      "stat-decrement"
    );

    void input.offsetWidth;

    const flashClass =
      amount > 0
        ? "stat-increment"
        : "stat-decrement";

    input.classList.add(flashClass);

    clearTimeout(input._flashTimer);

    input._flashTimer = setTimeout(() => {

      input.classList.remove(
        "stat-increment",
        "stat-decrement"
      );

    }, 450);
  }

  // =====================================
  // Complete Pending Single Tap
  // =====================================

  function completePendingTap() {

    if (!pendingTap) {
      return;
    }

    const tap = pendingTap;

    clearTimeout(tap.timer);
    pendingTap = null;

    changeStat(tap.input, 1);
  }

  // =====================================
  // Touch Begins
  // =====================================

  document.addEventListener(
    "touchstart",
    event => {

      if (event.touches.length !== 1) {
        activeTouch = null;
        return;
      }

      const input =
        event.target.closest(CLICKER_SELECTOR);

      if (!input) {
        return;
      }

      // Prevent the iPad keyboard
      input.readOnly = true;

      const touch = event.touches[0];

      activeTouch = {
        input,
        identifier: touch.identifier,
        startX: touch.clientX,
        startY: touch.clientY
      };

    },
    { passive: true }
  );

  // =====================================
  // Detect Scrolling
  // =====================================

  document.addEventListener(
    "touchmove",
    event => {

      if (!activeTouch) {
        return;
      }

      const touch =
        Array.from(event.touches).find(
          t => t.identifier === activeTouch.identifier
        );

      if (!touch) {
        activeTouch = null;
        return;
      }

      const distanceX =
        Math.abs(
          touch.clientX - activeTouch.startX
        );

      const distanceY =
        Math.abs(
          touch.clientY - activeTouch.startY
        );

      if (
        distanceX > MOVE_TOLERANCE ||
        distanceY > MOVE_TOLERANCE
      ) {
        activeTouch = null;
      }

    },
    { passive: true }
  );

  // =====================================
  // Touch Ends
  // =====================================

  document.addEventListener(
    "touchend",
    event => {

      if (!activeTouch) {
        return;
      }

      const touch =
        Array.from(event.changedTouches).find(
          t => t.identifier === activeTouch.identifier
        );

      if (!touch) {
        return;
      }

      const state = activeTouch;
      activeTouch = null;

      const distanceX =
        Math.abs(touch.clientX - state.startX);

      const distanceY =
        Math.abs(touch.clientY - state.startY);

      if (
        distanceX > MOVE_TOLERANCE ||
        distanceY > MOVE_TOLERANCE
      ) {
        return;
      }

      // Prevent synthetic click and focus
      if (event.cancelable) {
        event.preventDefault();
      }

      // =================================
      // Double Tap: Decrement
      // =================================

      if (
        pendingTap &&
        pendingTap.input === state.input
      ) {

        clearTimeout(pendingTap.timer);
        pendingTap = null;

        changeStat(state.input, -1);

        return;
      }

      // Finish pending tap on another field
      if (pendingTap) {
        completePendingTap();
      }

      // =================================
      // Single Tap: Increment
      // =================================

      const tap = {
        input: state.input,
        timer: null
      };

      pendingTap = tap;

      tap.timer = setTimeout(() => {

        if (pendingTap !== tap) {
          return;
        }

        pendingTap = null;

        changeStat(tap.input, 1);

      }, DOUBLE_TAP_MS);

    },
    { passive: false }
  );

  // =====================================
  // Interrupted Touch
  // =====================================

  document.addEventListener(
    "touchcancel",
    () => {
      activeTouch = null;
    }
  );

  // =====================================
  // Prevent Touch Context Menu
  // =====================================

  document.addEventListener(
    "contextmenu",
    event => {

      if (
        event.target.closest(CLICKER_SELECTOR)
      ) {
        event.preventDefault();
      }

    }
  );

}

// ============================================
// MTP Input Events
// ============================================

// ============================================
// MTP Input Events
// ============================================

function initializeMtpEvents() {

  const mtpTable =
    document.querySelector(".mtp-table");

  if (!mtpTable) {
    console.warn("MTP table not found.");
    return;
  }

  mtpTable.addEventListener(
    "input",
    event => {

      const input = event.target;

      if (!input.matches("input")) {
        return;
      }

      // Refresh current-match MTP card
      renderOpponentMTPCard();

      // Track historical match changes
      if (currentMatchId) {

        matchDirty = true;
        updateMatchStatus();

      }

    }
  );

}