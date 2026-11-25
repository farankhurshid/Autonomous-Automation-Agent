// Login helper for the DA HHD Android app.
// Selectors confirmed on a vivo V2310 (Android 15), app version V80. The app is built with Flutter:
// labels are exposed as content-desc (accessibility ids) and the text fields are plain EditTexts.
const otpDb = require('./otp-db');

const SELECTORS = {
  username: 'android=new UiSelector().className("android.widget.EditText").instance(0)',
  password: 'android=new UiSelector().className("android.widget.EditText").instance(1)',
  loginButton: 'android=new UiSelector().description("Login").clickable(true)',
  forgotPassword: '~Forget my password',
  otpScreen: '~Login Verification',
  otpSentTo: 'android=new UiSelector().descriptionContains("mobile number ending with")',
  otpBoxes: 'android=new UiSelector().className("android.widget.EditText")',
  otpError: 'android=new UiSelector().descriptionMatches("(?is).*incorrect.*")',
  resendOtp: '~Resend Code',
  validateOtp: '~Validate code',
  // Something that is only on screen after a successful login.
  home: 'android=new UiSelector().descriptionMatches("(?is).*(Completed Cases|Assigned Cases|My Cases|Register New Case|Severe Damage).*")',
};

const OTP_WAIT = 3 * 60 * 1000;

/** Restarts the app with its data cleared, so every test starts logged out on the login screen. */
async function freshStart() {
  const appId = process.env.DA_APP_PACKAGE;
  await driver.terminateApp(appId);
  await driver.execute('mobile: clearApp', { appId });
  await driver.activateApp(appId);
  await $(SELECTORS.username).waitForDisplayed({ timeout: 60000 });
}

/** Last digits of the mobile number the OTP screen says the code was sent to ("...ending with XXXXX1000"). */
async function otpMobileEnding() {
  const el = await $(SELECTORS.otpSentTo);
  if (!(await el.isExisting())) return '';
  const m = /(\d+)\s*$/.exec(await el.getAttribute('content-desc') || '');
  return m ? m[1] : '';
}

/**
 * Types username and password for a role (the .env prefix, e.g. 'ASSESSOR') and taps Login.
 * Returns what later OTP steps need: the user, the mobile ending and the OTP row id before Login.
 */
async function submitCredentials(roleKey) {
  const user = process.env[`DA_${roleKey}_USER`];
  const pass = process.env[`DA_${roleKey}_PASS`];
  if (!user || !pass) throw new Error(`Missing DA_${roleKey}_USER / DA_${roleKey}_PASS in automation/.env`);
  const afterId = otpDb.enabled() ? await otpDb.latestOtpId() : 0;
  const u = await $(SELECTORS.username);
  await u.click(); await u.setValue(user);
  const p = await $(SELECTORS.password);
  await p.click(); await p.setValue(pass);
  if (await driver.isKeyboardShown()) await driver.hideKeyboard();
  await $(SELECTORS.loginButton).click();
  await $(SELECTORS.otpScreen).waitForDisplayed({ timeout: 60000 });
  return { user, afterId, mobileEnding: await otpMobileEnding() };
}

/** Types a 6-digit code into the OTP boxes. */
async function typeOtp(code) {
  const boxes = await $$(SELECTORS.otpBoxes);
  const digits = String(code).split('');
  for (let i = 0; i < digits.length && i < boxes.length; i++) {
    await boxes[i].click();
    await boxes[i].setValue(digits[i]);
  }
  if (await driver.isKeyboardShown()) await driver.hideKeyboard().catch(() => {});
  // The code is submitted with Validate code; it may already be gone if the app auto-submitted.
  const validate = await $(SELECTORS.validateOtp);
  if (await validate.isExisting().catch(() => false)) await validate.click().catch(() => {});
}

/** Gets the OTP for this login from the database. */
async function fetchOtp(session, notOtp) {
  const { otp, id } = await otpDb.waitForOtp({ afterId: session.afterId, mobileEnding: session.mobileEnding, notOtp });
  session.afterId = id;
  session.lastOtp = otp;
  return otp;
}

/**
 * OTP step. Order of preference: read it from the database (DA_DB_* in .env), use DA_OTP,
 * or wait up to three minutes for a tester to type it on the phone.
 */
async function completeOtp(session, { resent = false } = {}) {
  if (otpDb.enabled()) await typeOtp(await fetchOtp(session, resent ? session.lastOtp : null));
  else if (process.env.DA_OTP) await typeOtp(process.env.DA_OTP);
  else console.log(`\n>>> Type the OTP for ${session.user} on the phone. Waiting up to 3 minutes...\n`);
  await waitForHome(OTP_WAIT);
}

// Android asks for permissions (e.g. notifications) right after login; clearing app data resets them.
const ALLOW = 'android=new UiSelector().resourceIdMatches(".*permission_allow.*button")';
const ALLOW_TEXT = 'android=new UiSelector().className("android.widget.Button").textMatches("(?i)allow|while using the app")';

/** Waits for Home, tapping Allow on any Android permission prompt on the way. */
async function waitForHome(timeout) {
  await driver.waitUntil(async () => {
    if (await $(SELECTORS.home).isDisplayed().catch(() => false)) return true;
    for (const sel of [ALLOW, ALLOW_TEXT]) {
      const b = await $(sel);
      if (await b.isExisting().catch(() => false)) { await b.click().catch(() => {}); break; }
    }
    return false;
  }, { timeout, interval: 1500, timeoutMsg: 'Home screen did not appear after the OTP was entered' });
}

/** Full login as the given role. */
async function loginAs(roleKey) {
  const session = await submitCredentials(roleKey);
  await completeOtp(session);
}

module.exports = { SELECTORS, freshStart, submitCredentials, typeOtp, fetchOtp, completeOtp, loginAs };
