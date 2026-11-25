// WebdriverIO + Appium configuration for the DA HHD Android app.
// Results and recordings are exported to automation/runs/<date_time>/,
// ready for the dashboard's "Import automated run".
const fs = require('fs');
const os = require('os');
const path = require('path');

// Settings and test accounts live in automation/.env.
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch (e) { /* no .env yet */ }

// Appium needs the Android SDK and Java. Fall back to the copies that ship with Android Studio.
const sdk = path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk');
if (!process.env.ANDROID_HOME && fs.existsSync(sdk)) process.env.ANDROID_HOME = sdk;
const jbr = 'C:\\Program Files\\Android\\Android Studio\\jbr';
if (!process.env.JAVA_HOME && fs.existsSync(jbr)) process.env.JAVA_HOME = jbr;

const pad = (n) => String(n).padStart(2, '0');
const STATUS = { passed: 'pass', failed: 'fail', skipped: 'notrun' };
const idOf = (title) => String(title).trim().split(/\s+/)[0];
const safe = (id) => id.replace(/[^A-Za-z0-9_.-]/g, '_');

const apk = process.env.DA_APK_PATH;
const app = {
  // With an APK, Appium installs it when the device has no copy or an older one.
  ...(apk ? { 'appium:app': path.resolve(__dirname, apk) } : {}),
  ...(process.env.DA_APP_PACKAGE ? { 'appium:appPackage': process.env.DA_APP_PACKAGE } : {}),
  ...(process.env.DA_APP_ACTIVITY ? { 'appium:appActivity': process.env.DA_APP_ACTIVITY } : {}),
  // The app may open on a splash or login screen, so accept any first screen.
  'appium:appWaitActivity': '*',
};

exports.config = {
  runner: 'local',
  specs: ['./tests/**/*.spec.js'],
  maxInstances: 1,
  capabilities: [{
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.DA_ANDROID_DEVICE || 'Android',
    ...(process.env.DA_ANDROID_UDID ? { 'appium:udid': process.env.DA_ANDROID_UDID } : {}),
    // If the emulator is not running, Appium starts this one itself.
    ...(process.env.DA_ANDROID_AVD ? { 'appium:avd': process.env.DA_ANDROID_AVD, 'appium:avdLaunchTimeout': 240000, 'appium:avdReadyTimeout': 240000 } : {}),
    ...app,
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': 300,
    // Slow or freshly booted devices need longer than Appium's defaults to start its helper service.
    'appium:uiautomator2ServerLaunchTimeout': 120000,
    'appium:uiautomator2ServerInstallTimeout': 120000,
    'appium:adbExecTimeout': 60000,
  }],
  logLevel: 'warn',
  waitforTimeout: 20000,
  connectionRetryTimeout: 180000,
  connectionRetryCount: 1,
  services: [['appium', { args: { relaxedSecurity: true }, logPath: path.join(__dirname, 'logs') }]],
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: { ui: 'bdd', timeout: 15 * 60 * 1000 },

  // Launcher process: pick the export folder once, so every worker writes into it.
  onPrepare() {
    // Stop the whole run when there is no app to test, instead of reporting an empty run.
    const stop = (msg) => { console.error(`\n${msg}\n`); process.exit(1); };
    if (apk && !fs.existsSync(path.resolve(__dirname, apk))) {
      stop(`DA_APK_PATH points to a file that does not exist: ${path.resolve(__dirname, apk)}`);
    }
    if (!apk && !(process.env.DA_APP_PACKAGE && process.env.DA_APP_ACTIVITY)) {
      stop('No app to test. In automation/.env set DA_APK_PATH to the HHD APK, or set DA_APP_PACKAGE and DA_APP_ACTIVITY for an app already installed on the device.');
    }
    const d = new Date();
    const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const dir = path.join(__dirname, 'runs', `${date}_${pad(d.getHours())}${pad(d.getMinutes())}`);
    fs.mkdirSync(path.join(dir, '.parts'), { recursive: true });
    process.env.DA_RUN_DIR = dir;
    process.env.DA_RUN_DATE = date;
    process.env.DA_RUN_STARTED = d.toISOString();
  },

  // Worker process: record the device screen for every test.
  async beforeTest() {
    await require('./helpers/recording').startMobileRecording();
  },

  async afterTest(test, context, result) {
    const id = idOf(test.title);
    const entry = {
      status: result.passed ? 'pass' : (STATUS[result.status] || 'fail'),
      notes: result.error && result.error.message ? String(result.error.message).replace(/\u001b\[[0-9;]*m/g, '').trim().slice(0, 1500) : '',
      durationMs: result.duration,
    };
    // On failure keep the screen's layout: the app blocks screenshots, but its layout is still readable.
    if (!result.passed) {
      try { fs.writeFileSync(path.join(process.env.DA_RUN_DIR, `${safe(id)}.xml`), await driver.getPageSource()); } catch (e) { /* session gone */ }
    }
    try {
      const b64 = await driver.stopRecordingScreen();
      if (b64) {
        const name = `${safe(id)}.mp4`;
        fs.writeFileSync(path.join(process.env.DA_RUN_DIR, name), Buffer.from(b64, 'base64'));
        entry.video = name;
      }
    } catch (e) {
      console.warn(`Recording for ${id} could not be saved: ${e.message}`);
    }
    fs.writeFileSync(path.join(process.env.DA_RUN_DIR, '.parts', `${safe(id)}.json`), JSON.stringify({ id, entry }));
  },

  // Worker process: close the OTP database connection so the worker can exit.
  async after() {
    await require('./helpers/otp-db').close().catch(() => {});
  },

  // Launcher process: merge every test's result into run.json.
  onComplete() {
    const dir = process.env.DA_RUN_DIR;
    if (!dir || !fs.existsSync(dir)) return; // the run stopped before it started
    const parts = path.join(dir, '.parts');
    const results = {};
    for (const f of fs.readdirSync(parts)) {
      const { id, entry } = JSON.parse(fs.readFileSync(path.join(parts, f), 'utf8'));
      results[id] = entry;
    }
    fs.rmSync(parts, { recursive: true, force: true });
    if (!Object.keys(results).length) { fs.rmSync(dir, { recursive: true, force: true }); return; }
    fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({
      format: 'najm-da-run-v1',
      date: process.env.DA_RUN_DATE,
      label: process.env.RUN_LABEL || 'Automated run',
      startedAt: process.env.DA_RUN_STARTED,
      results,
    }, null, 2));
    console.log(`\nDashboard export written to ${dir}`);
    console.log('Open the dashboard, choose "Import automated run", and select every file in that folder.');
  },
};
