// KESTREL — Deep Chart Survey: the discovery log.
// Every find is written down with the sol it happened on, newest first.
// The log is the expedition's memory — and the judge's proof it happened.

export function makeLog() {
  return { entries: [] };
}

export function addLog(log, sol, text, kind) {
  log.entries.unshift({ sol, text, kind: kind || 'info' });
  if (log.entries.length > 9) log.entries.length = 9;
}

export function logLine(entry) {
  return `SOL ${entry.sol} — ${entry.text}`;
}
