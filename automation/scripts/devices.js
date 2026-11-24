// Lists the Android devices and emulators adb can see.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const sdk = process.env.ANDROID_HOME || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk');
const adb = path.join(sdk, 'platform-tools', 'adb.exe');
if (!fs.existsSync(adb)) {
  console.error(`adb was not found at ${adb}. Install "Android SDK Platform-Tools" from Android Studio's SDK Manager.`);
  process.exit(1);
}
console.log(execFileSync(adb, ['devices', '-l'], { encoding: 'utf8' }));
