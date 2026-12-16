// ============================================
// Storage
// ============================================

const STORAGE_KEYS = {

  MATCHES:
    "vb_matches",

  ROSTERS:
    "vb_rosters",

  OPPONENTS:
    "vb_opponents",

  SETTINGS:
    "vb_settings"

};

function getOpponents() {

  return JSON.parse(
    localStorage.getItem(
      STORAGE_KEYS.OPPONENTS
    ) || "[]"
  );

}

function saveOpponents(
  opponents
) {

  localStorage.setItem(
    STORAGE_KEYS.OPPONENTS,
    JSON.stringify(
      opponents
    )
  );

}

function getMatches() {

  return JSON.parse(
    localStorage.getItem(
      STORAGE_KEYS.MATCHES
    ) || "[]"
  );

}

function saveMatchRecord(
  match
) {

  const matches =
    getMatches();

  const existingIndex =
    matches.findIndex(
      m => m.id === match.id
    );

  if (
    existingIndex >= 0
  ) {

    matches[
      existingIndex
    ] = match;

  }
  else {

    matches.push(
      match
    );

  }

  saveMatches(
    matches
  );

}

function saveMatches(
  matches
) {

  localStorage.setItem(
    STORAGE_KEYS.MATCHES,
    JSON.stringify(matches)
  );

}

function addMatch(
  match
) {

  const matches =
    getMatches();

  matches.push(
    match
  );

  saveMatches(
    matches
  );

}

function getRosters() {

  return JSON.parse(
    localStorage.getItem(
      STORAGE_KEYS.ROSTERS
    ) || "{}"
  );

}

function saveRosters(
  rosters
) {

  localStorage.setItem(
    STORAGE_KEYS.ROSTERS,
    JSON.stringify(rosters)
  );

}

function markBackupComplete(
  filename,
  matchCount = null
) {

  localStorage.setItem(
    "vb_last_backup",
    new Date().toISOString()
  );

  localStorage.setItem(
    "vb_match_count_backup",
    matchCount ??
    getMatches().length
  );

  localStorage.setItem(
    "vb_last_backup_file",
    filename
  );

}

function getLastBackupDate() {

  return localStorage.getItem(
    "vb_last_backup"
  );

}

function getMatchCountAtBackup() {

  return Number(
    localStorage.getItem(
      "vb_match_count_backup"
    ) || 0
  );

}

function importSeasonData(data) {

  localStorage.setItem(
    STORAGE_KEYS.MATCHES,
    JSON.stringify(
      data.matches || []
    )
  );

  localStorage.setItem(
    STORAGE_KEYS.ROSTERS,
    JSON.stringify(
      data.rosters || {}
    )
  );

  localStorage.setItem(
    STORAGE_KEYS.OPPONENTS,
    JSON.stringify(
      data.opponents || []
    )
  );

}