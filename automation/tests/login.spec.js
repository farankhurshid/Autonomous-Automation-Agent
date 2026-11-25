// Login (HHD): test cases HHD-LOG-01 to HHD-LOG-03 from the mobile test tracker.
// OTPs are read from the DA database (DA_DB_* in automation/.env); without it a tester types them on the phone.
const { SELECTORS, freshStart, submitCredentials, typeOtp, fetchOtp, completeOtp } = require('../helpers/login');
const otpDb = require('../helpers/otp-db');

const ROLE = process.env.LOGIN_ROLE || 'ASSESSOR';

describe('Login (HHD)', () => {
  beforeEach(async () => {
    await freshStart();
  });

  it('HHD-LOG-01 Log in to the HHD app with valid credentials and OTP', async () => {
    // Step 1: login screen shows its fields and controls
    await expect($(SELECTORS.username)).toBeDisplayed();
    await expect($(SELECTORS.password)).toBeDisplayed();
    await expect($('~Remember me')).toBeDisplayed();
    await expect($(SELECTORS.forgotPassword)).toBeDisplayed();
    await expect($(SELECTORS.loginButton)).toBeDisplayed();
    await expect($('android=new UiSelector().descriptionStartsWith("Version number")')).toBeDisplayed();

    // Steps 2-3: valid credentials, Login opens Login Verification with six boxes and a countdown
    const session = await submitCredentials(ROLE);
    await expect($('~Verification Code')).toBeDisplayed();
    await expect($$(SELECTORS.otpBoxes)).toBeElementsArrayOfSize(6);
    await expect($('android=new UiSelector().descriptionStartsWith("Code will expire in")')).toBeDisplayed();

    // Step 4: correct OTP opens Home
    await completeOtp(session);
  });

  it('HHD-LOG-02 Wrong OTP, expired OTP and Resend OTP on the HHD app', async () => {
    const session = await submitCredentials(ROLE);

    // Step 2: a wrong OTP shows the error. The wrong code is the real one with its last digit changed.
    const real = otpDb.enabled() ? await fetchOtp(session) : '';
    const wrong = real ? real.slice(0, 5) + String((Number(real[5]) + 1) % 10) : '111111';
    await typeOtp(wrong);
    await $(SELECTORS.otpError).waitForDisplayed({ timeout: 20000 });

    // Steps 3-4: after the 5:00 countdown, Resend OTP appears and sends a new code
    // Resend Code is on screen throughout, so wait for the countdown itself to run out.
    console.log('\n>>> Waiting for the OTP to expire (about 5 minutes)...\n');
    const countdown = 'android=new UiSelector().descriptionStartsWith("Code will expire in")';
    await driver.waitUntil(async () => {
      const c = await $(countdown);
      if (!(await c.isExisting())) return true;
      return /00:00/.test(await c.getAttribute('content-desc') || '');
    }, { timeout: 6 * 60 * 1000, interval: 5000, timeoutMsg: 'The OTP countdown did not finish within 6 minutes' });
    await expect($(SELECTORS.resendOtp)).toBeDisplayed();
    await $(SELECTORS.resendOtp).click();
    // A new code restarts the countdown.
    await driver.waitUntil(async () => {
      const c = await $(countdown);
      return (await c.isExisting()) && !/00:00/.test(await c.getAttribute('content-desc') || '');
    }, { timeout: 30000, timeoutMsg: 'The countdown did not restart after Resend Code' });

    // Step 5: the new OTP opens Home
    await completeOtp(session, { resent: true });
  });

  // Skipped on purpose: it changes the shared test account's password.
  // Run it only with a throwaway account and an agreed new password.
  it.skip('HHD-LOG-03 Reset a forgotten password from the HHD app', async () => {});
});
