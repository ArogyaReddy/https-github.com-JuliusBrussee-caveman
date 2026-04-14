#!/usr/bin/env node
// caveman — shared configuration resolver
//
// Resolution order for default mode:
//   1. CAVEMAN_DEFAULT_MODE environment variable
//   2. Config file defaultMode field:
//      - $XDG_CONFIG_HOME/caveman/config.json (any platform, if set)
//      - ~/.config/caveman/config.json (all platforms fallback)
//      - %APPDATA%\caveman\config.json (Windows fallback if ~/.config missing)
//   3. 'full'

const fs = require('fs');
const path = require('path');
const os = require('os');

const VALID_MODES = [
  'off', 'lite', 'full', 'ultra',
  'wenyan-lite', 'wenyan', 'wenyan-full', 'wenyan-ultra',
  'commit', 'review', 'compress'
];

function getConfigDirs() {
  const dirs = [];

  if (process.env.XDG_CONFIG_HOME) {
    dirs.push(path.join(process.env.XDG_CONFIG_HOME, 'caveman'));
  }

  dirs.push(path.join(os.homedir(), '.config', 'caveman'));

  if (process.platform === 'win32') {
    dirs.push(
      path.join(
        process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'),
        'caveman'
      )
    );
  }

  return [...new Set(dirs)];
}

function getConfigPath() {
  return path.join(getConfigDirs()[0], 'config.json');
}

function getDefaultMode() {
  // 1. Environment variable (highest priority)
  const envMode = process.env.CAVEMAN_DEFAULT_MODE;
  if (envMode && VALID_MODES.includes(envMode.toLowerCase())) {
    return envMode.toLowerCase();
  }

  // 2. Config file
  try {
    for (const configDir of getConfigDirs()) {
      const configPath = path.join(configDir, 'config.json');
      if (!fs.existsSync(configPath)) continue;

      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (config.defaultMode && VALID_MODES.includes(config.defaultMode.toLowerCase())) {
        return config.defaultMode.toLowerCase();
      }
    }
  } catch (e) {
    // Config file doesn't exist or is invalid — fall through
  }

  // 3. Default
  return 'full';
}

module.exports = { getDefaultMode, getConfigDirs, getConfigPath, VALID_MODES };
