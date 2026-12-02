const fs = require('fs');
const path = require('path');
const os = require('os');

const MAX_CONTEXT_LENGTH = 20000;

function getContextPath() {
  try {
    const { app } = require('electron');
    if (app && typeof app.getPath === 'function') {
      return path.join(app.getPath('userData'), 'personal-profile.txt');
    }
  } catch (_) {
    // Allow this module to be loaded in non-Electron tooling.
  }
  return path.join(os.homedir(), '.Interviewmax', 'personal-profile.txt');
}

function getPersonalContext() {
  try {
    return fs.readFileSync(getContextPath(), 'utf8').slice(0, MAX_CONTEXT_LENGTH).trim();
  } catch (error) {
    if (error.code !== 'ENOENT') console.warn('Could not read personal profile:', error.message);
    return '';
  }
}

function savePersonalContext(value) {
  const context = String(value || '').trim().slice(0, MAX_CONTEXT_LENGTH);
  const filePath = getContextPath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (!context) {
    try { fs.unlinkSync(filePath); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    return '';
  }
  fs.writeFileSync(filePath, context, { encoding: 'utf8', mode: 0o600 });
  try { fs.chmodSync(filePath, 0o600); } catch (_) { /* permissions are not supported on every platform */ }
  return context;
}

module.exports = { getPersonalContext, savePersonalContext, MAX_CONTEXT_LENGTH };
