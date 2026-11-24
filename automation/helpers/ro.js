// Registration Officer (HHD) flow: register a Najm case, pay, assign an assessor, print the receipt.
// Screens and labels confirmed on app V80 (2026-11-18). See knowledge-base/02-registration-officer.md.
const photos = require('./photos');

const by = {
  desc: (d) => `android=new UiSelector().description("${d}")`,
  descStarts: (d) => `android=new UiSelector().descriptionStartsWith("${d}")`,
  clickable: (d) => `android=new UiSelector().description("${d}").clickable(true)`,
  edit: (i) => `android=new UiSelector().className("android.widget.EditText").instance(${i})`,
};
const TEST_MOBILE = process.env.DA_TEST_CUSTOMER_MOBILE || '566011000';

// Polls with a fresh lookup each time; the app's slow screens can take minutes to appear.
async function waitFor(sel, timeout = 60000) {
  const end = Date.now() + timeout;
  for (;;) {
    const el = await $(sel);
    if (await el.isExisting().catch(() => false)) return el;
    if (Date.now() > end) throw new Error(`Timed out after ${timeout / 1000}s waiting for ${sel}`);
    await driver.pause(1500);
  }
}
async function tap(sel, timeout) { await (await waitFor(sel, timeout)).click(); }
async function scrollDown(times = 1) {
  for (let i = 0; i < times; i++) {
    await driver.execute('mobile: swipeGesture', { left: 60, top: 450, width: 600, height: 750, direction: 'up', percent: 0.8 });
    await driver.pause(600);
  }
}
async function typeInto(sel, value) {
  const f = await waitFor(sel);
  await f.click();
  await f.clearValue();
  await f.setValue(value);
  await driver.execute('mobile: performEditorAction', { action: 'done' }).catch(() => {});
  await driver.pause(600);
}
async function chooseFromSheet(openSel, option, search) {
  await tap(openSel);
  if (search) await typeInto(by.edit(0), search);
  await tap(by.clickable(option));
  await driver.pause(1200);
}
async function allowPermissionIfAsked() {
  const b = await $('android=new UiSelector().resourceIdMatches(".*permission_allow_foreground_only_button|.*permission_allow_button")');
  if (await b.isExisting()) await b.click();
}

/** Home > Register New Case > case type, vehicle type, location > Next. */
async function startRegistration({ caseType = 'Najm', vehicle = 'Car', location = 'Inside DA Center' } = {}) {
  await tap(by.descStarts('Register New Case'));
  await tap(by.desc(caseType));
  await tap(by.desc(vehicle));
  await tap(by.desc(location));
  await scrollDown(1);
  await tap(by.clickable('Next'));
  await driver.pause(2000);
  await allowPermissionIfAsked(); // camera, for the QR scanner
}

/** Types the case reference number and lists the accident's parties. */
async function enterReference(ref) {
  await typeInto(by.edit(0), ref);
  await tap(by.clickable('Next'));
  await waitFor(by.descStarts('Select the party'), 180000); // the accident lookup can take minutes
}

/** Reads the parties shown for the reference: label and whether it is already registered. */
async function readParties() {
  const out = [];
  for (const el of await $$('android=new UiSelector().descriptionContains("%")')) {
    const d = (await el.getAttribute('content-desc')) || '';
    if (!/^[^\n]+\n\d{4}\n/.test(d)) continue;
    out.push({ label: d.split('\n').slice(0, 3).join(' '), registered: /already registered/i.test(d), el });
  }
  return out;
}

/** Expands party `index` (0-based), checks it is free, and taps Choose Party. */
async function chooseParty(index) {
  const parties = await readParties();
  const p = parties[index];
  if (!p) throw new Error(`Party ${index + 1} not found (the reference lists ${parties.length})`);
  if (p.registered) throw new Error(`Party ${index + 1} (${p.label}) is already registered`);
  const btn = await p.el.$$('.//android.widget.ImageView[@clickable="true"]');
  if (btn.length) await btn[0].click();
  else { const r = await p.el.getElementRect(p.el.elementId); await driver.execute('mobile: clickGesture', { x: r.x + r.width - 100, y: r.y + r.height / 2 }); }
  await driver.pause(2500);
  const details = await waitFor(by.descStarts('Driver Name'));
  const info = (await details.getAttribute('content-desc')).replace(/\n/g, ' | ');
  await driver.execute('mobile: scrollGesture', { left: 40, top: 520, width: 640, height: 900, direction: 'down', percent: 1.0 });
  await tap(by.desc('Choose Party'));
  return info;
}

/** Payment Calculation sheet > Next, then fixes missing vehicle data and continues to Vehicle Owner. */
async function completeVehicleInfo({ plateNumber = '7701', plateLetter = 'B' } = {}) {
  await tap(by.clickable('Next'), 90000); // Payment Calculation
  await waitFor(by.descStarts('Vehicle Information'), 90000);
  await scrollDown(4);
  await tap(by.desc('Edit Vehicle Information'));
  await driver.pause(2000);
  await scrollDown(5);
  // Fill whatever the accident record left empty.
  const plateType = await $('//*[@content-desc="Plate Type"]/following-sibling::*[1][@content-desc="Choose"]');
  if (await plateType.isExisting()) { await chooseFromSheet('//*[@content-desc="Plate Type"]/following-sibling::*[1]', 'Saudi Plate Number'); await scrollDown(3); }
  const reg = await $('//*[@content-desc="Reg.Type"]/following-sibling::*[1][@content-desc="Choose"]');
  if (await reg.isExisting()) { await chooseFromSheet('//*[@content-desc="Reg.Type"]/following-sibling::*[1]', 'Private', 'Private'); await scrollDown(3); }
  const chars = await $('//*[@content-desc="Plate Number of Characters"]/following-sibling::*[1][@content-desc="Choose"]');
  if (await chars.isExisting()) { await chooseFromSheet('//*[@content-desc="Plate Number of Characters"]/following-sibling::*[1]', 'One Character'); await scrollDown(3); }
  await finishPlate({ plateNumber, plateLetter });
  await tap(by.desc('Save'));
  await driver.pause(3000);
  await tap(by.clickable('Next'));
}

/** Plate number (second text field of the sheet) and plate letter, when the record has none. */
async function finishPlate({ plateNumber = '7701', plateLetter = 'B' } = {}) {
  const plate = await $(by.edit(1));
  if ((await plate.isExisting()) && !(await plate.getText()).replace(/Plate Number/, '').trim()) {
    await plate.click(); await plate.setValue(plateNumber);
    await driver.execute('mobile: performEditorAction', { action: 'done' }).catch(() => {});
    await driver.pause(600);
  }
  const letter = await $(by.desc('Choose'));
  if (await letter.isExisting()) { await letter.click(); await tap(by.clickable(plateLetter)); await driver.pause(1000); }
}

/** Owner type, owner mobile (set to the team's test number), and the two required documents. */
async function completeOwner({ ownerType = 'Saudi' } = {}) {
  await tap(by.clickable(ownerType), 90000);
  await tap(by.desc('Next'));
  await waitFor(by.descStarts('Vehicle Owner Information'), 90000);
  const owner = await waitFor('android=new UiSelector().descriptionContains("ID Number")');
  const info = (await owner.getAttribute('content-desc')).replace(/\n/g, ' | ');
  await scrollDown(3);
  // Accident records often hold invalid or real customer numbers: use the team's test number.
  await tap(by.desc('Edit Owner Information'));
  await typeInto(by.edit(2), TEST_MOBILE);
  await tap(by.desc('Save'));
  await driver.pause(3000);
  return info;
}

/** Vehicle Registration and Damage Report Photo, from the DATest album only (system photo picker). */
async function uploadOwnerDocsFromGallery() {
  for (const offset of [0, 10]) {
    await driver.pause(2500); // let the owner sheet close fully
    const row = await waitFor(by.descStarts('Vehicle Registration'));
    const icons = await row.$$('.//android.widget.ImageView[@clickable="true"]');
    if (!icons.length) break; // both uploaded
    await icons[0].click();
    await tap(by.desc('Gallery'), 20000);
    await driver.waitUntil(async () => (await driver.getCurrentPackage()).includes('photopicker'),
      { timeout: 45000, interval: 1000, timeoutMsg: 'The photo picker did not open after tapping Gallery' });
    await photos.openTestAlbum();
    await photos.pickFromAlbum(1, offset);
    await driver.waitUntil(async () => (await driver.getCurrentPackage()) === process.env.DA_APP_PACKAGE, { timeout: 30000 });
    await driver.pause(3000);
  }
  await assertDocsUploaded();
}

async function assertDocsUploaded() {
  const left = await (await $(by.descStarts('Vehicle Registration'))).$$('.//android.widget.ImageView[@clickable="true"]');
  if (left.length) throw new Error('A required owner document was not uploaded');
}

/** Fees Payment: reads the amounts, pays by cash or POS, and confirms. */
async function pay({ method = 'Cash', cashReceived = '320', transactionNo = '' } = {}) {
  await tap(by.desc('Pay Assessment Fees'));
  await waitFor(by.descStarts('Fees Payment'), 90000);
  const read = async (label) => {
    const lab = await $(by.desc(label));
    const r = await lab.getElementRect(lab.elementId);
    for (const v of await $$('android=new UiSelector().descriptionMatches("[0-9]+\\.[0-9]{2}")')) {
      const vr = await v.getElementRect(v.elementId);
      if (Math.abs(vr.y - r.y) < 20) return Number(await v.getAttribute('content-desc'));
    }
    return null;
  };
  const fees = { fee: await read('Assessment Fees'), vat: await read('VAT (15%)'), total: await read('Total Amount') };
  await tap(by.clickable(method));
  await tap(by.clickable('Next'));
  await driver.pause(2500);
  if (method === 'Cash') {
    await typeInto(by.edit(0), cashReceived);
    await tap(by.desc('Calculate'));
    await driver.pause(1500);
  } else {
    await typeInto(by.edit(0), transactionNo);
  }
  await tap(by.desc('End and confirm the payment'));
  await waitFor(by.desc('Payment and registration were completed successfully'), 120000);
  return fees;
}

/** Assigns an available assessor and returns the confirmation message. */
async function assignAssessor(namePrefix) {
  await tap(by.desc('Assign Assessor'));
  await tap(by.descStarts(namePrefix), 90000);
  await tap(by.desc('Confirm assign assessor'));
  const msg = await waitFor('android=new UiSelector().descriptionContains("This case has been assigned to")', 120000);
  return msg.getAttribute('content-desc');
}

/** Print Receipt > preview > Done > success message. */
async function printReceipt() {
  await tap(by.desc('Print Receipt'));
  await waitFor(by.desc('Receipt'), 90000);
  await tap(by.desc('Done'));
  await waitFor(by.desc('The invoice has been printed successfully'), 90000);
}

module.exports = { startRegistration, enterReference, readParties, chooseParty, completeVehicleInfo, finishPlate, completeOwner, uploadOwnerDocsFromGallery, assertDocsUploaded, pay, assignAssessor, printReceipt, TEST_MOBILE };
