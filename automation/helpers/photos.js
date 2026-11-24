// Photo upload helper for the HHD app's Photos tab.
// Photos come only from the "DATest" album on the phone, which holds generated, clearly labelled
// test images (see scripts/push-test-images.ps1). The picker is never used outside that album,
// so the phone owner's own photos are never selected.
const ALBUM = process.env.DA_TEST_ALBUM || 'DATest';

const slotSel = (label) => `android=new UiSelector().descriptionStartsWith("${label}").descriptionContains("Min :")`;

/** Labels of every photo slot on the Photos tab, with their minimum and current count. */
async function readSlots() {
  const seen = new Map();
  for (let i = 0; i < 6; i++) { // back to the top of the list
    const more = await driver.execute('mobile: scrollGesture', { left: 40, top: 680, width: 640, height: 600, direction: 'up', percent: 1.0 });
    if (!more) break;
  }
  for (let i = 0; i < 10; i++) {
    const before = seen.size;
    for (const el of await $$('android=new UiSelector().descriptionContains("Min :")')) {
      const d = (await el.getAttribute('content-desc')) || '';
      const m = /^([\s\S]*?)\s*\(\s*Min\s*:\s*(\d+),\s*Max\s*:\s*(\d+)\)\s*\(\s*Total\s*:\s*(\d+)\s*\)/.exec(d.replace(/\n/g, ' '));
      if (m) seen.set(m[1].trim(), { label: m[1].trim(), min: +m[2], max: +m[3], total: +m[4] });
    }
    if (i > 0 && seen.size === before) break;
    await driver.execute('mobile: scrollGesture', { left: 40, top: 680, width: 640, height: 600, direction: 'down', percent: 1.0 });
    await driver.pause(600);
  }
  return [...seen.values()];
}

// Slots scroll inside the area between the New/Old Photos tabs (y≈650) and the Next button (y≈1330).
async function scrollToSlot(label) {
  let dir = 'up';
  for (let i = 0; i < 24; i++) {
    const el = await $(slotSel(label));
    if (await el.isExisting()) {
      const r = await el.getElementRect(el.elementId);
      if (r.y >= 650 && r.y + r.height <= 1330 && r.height > 120) return el;
      dir = r.y + r.height / 2 < 990 ? 'up' : 'down'; // above the middle of the list: bring it down
    } else if (i === 12) dir = dir === 'up' ? 'down' : 'up';
    await driver.execute('mobile: scrollGesture', { left: 40, top: 680, width: 640, height: 600, direction: dir, percent: 0.35 });
    await driver.pause(500);
  }
  throw new Error(`Photo slot "${label}" not found on screen`);
}

/** In the system photo picker, opens the test album. Throws rather than picking from anywhere else. */
async function openTestAlbum() {
  await driver.waitUntil(async () =>
    (await $('android=new UiSelector().description("Collections").clickable(true)').isExisting())
    || (await $(`android=new UiSelector().packageName("com.google.android.photopicker").text("${ALBUM}")`).isExisting()),
  { timeout: 20000, interval: 700, timeoutMsg: 'The photo picker did not open' });
  const title = await $(`android=new UiSelector().packageName("com.google.android.photopicker").text("${ALBUM}")`);
  const header = await $('android=new UiSelector().text("From this device")');
  if ((await title.isExisting()) && !(await header.isExisting())) {
    const r = await title.getElementRect(title.elementId);
    if (r.y < 260) return; // already inside the album (its name is the page title)
  }
  // The picker sheet slides up as it opens; tapping during the animation can hit the photo grid.
  await driver.pause(2500);
  const clearSelection = async () => {
    const deselect = await $('android=new UiSelector().description("Deselect all")');
    if (await deselect.isExisting()) { await deselect.click(); await driver.pause(800); }
  };
  await clearSelection(); // also clears a selection remembered from an earlier, cancelled pick
  const inCollections = async () => (await $('android=new UiSelector().text("Favourites")').isExisting())
    || (await $('android=new UiSelector().text("From this device")').isExisting());
  for (let attempt = 0; attempt < 3 && !(await inCollections()); attempt++) {
    const tab = await $('android=new UiSelector().description("Collections").clickable(true)');
    const r = await tab.getElementRect(tab.elementId);
    await driver.pause(700);
    const r2 = await tab.getElementRect(tab.elementId);
    if (r.y !== r2.y) continue; // still moving
    await driver.execute('mobile: clickGesture', { x: r2.x + r2.width / 2, y: r2.y + r2.height / 2 });
    await driver.pause(1500);
    await clearSelection();
  }
  if (!(await inCollections())) throw new Error('The photo picker did not switch to Collections');
  // Bring "From this device" well inside the screen before tapping it.
  for (let i = 0; i < 5; i++) {
    const f = await $('android=new UiSelector().text("From this device")');
    if (await f.isExisting()) { const r = await f.getElementRect(f.elementId); if (r.y < 1300) break; }
    await driver.execute('mobile: swipeGesture', { left: 40, top: 700, width: 640, height: 600, direction: 'up', percent: 0.5 });
    await driver.pause(800);
  }
  await $('android=new UiSelector().text("From this device")').click();
  await driver.pause(2000);
  let album = await $(`android=new UiSelector().text("${ALBUM}")`);
  for (let i = 0; i < 4 && !(await album.isExisting()); i++) {
    await driver.execute('mobile: swipeGesture', { left: 40, top: 500, width: 640, height: 800, direction: 'up', percent: 0.5 });
    await driver.pause(800);
    album = await $(`android=new UiSelector().text("${ALBUM}")`);
  }
  if (!(await album.isExisting())) throw new Error(`Album "${ALBUM}" is not on the phone. Run scripts/push-test-images.ps1 first.`);
  await album.click();
  await driver.pause(1500);
  const t = await $(`android=new UiSelector().text("${ALBUM}")`);
  const r = await t.getElementRect(t.elementId);
  if (r.y > 260) throw new Error(`Could not open the "${ALBUM}" album in the photo picker`);
}

/** Picks `count` images (starting at `offset`) from the open test album and confirms. */
async function pickFromAlbum(count = 1, offset = 0) {
  // Safety: only select when the test album is the open page.
  const title = await $(`android=new UiSelector().packageName("com.google.android.photopicker").text("${ALBUM}")`);
  if (!(await title.isExisting()) || (await title.getElementRect(title.elementId)).y > 260) {
    await driver.back();
    throw new Error(`Refusing to select photos: the "${ALBUM}" album is not open`);
  }
  const items = await $$('android=new UiSelector().packageName("com.google.android.photopicker").descriptionStartsWith("Photo taken on")');
  if (!items.length) throw new Error(`The "${ALBUM}" album is empty`);
  for (let i = 0; i < count; i++) await items[(offset + i) % items.length].click();
  // A multi-select picker needs Done; a single-select one returns as soon as a photo is tapped.
  await driver.pause(1000);
  const done = await $('android=new UiSelector().text("Done")');
  if (await done.isExisting()) await done.click();
  await $('android=new UiSelector().packageName("com.google.android.photopicker")').waitForExist({ timeout: 20000, reverse: true });
  await driver.pause(1500);
}

/** Uploads test images from the album to one slot until it holds at least `min`. */
async function fillSlot(label, min, offset) {
  const slot = await scrollToSlot(label);
  const icons = await slot.$$('.//android.widget.ImageView[@clickable="true"]');
  if (!icons.length) throw new Error(`No upload button in photo slot "${label}"`);
  await icons[0].click(); // first icon: gallery; second: camera
  await openTestAlbum();
  await pickFromAlbum(min, offset);
}

/** Fills every photo slot below its minimum. Returns what was uploaded. */
async function fillAllPhotoSlots() {
  const done = [];
  const slots = await readSlots();
  let offset = 0;
  for (const s of slots) {
    if (s.total >= s.min) continue;
    await fillSlot(s.label, s.min - s.total, offset++);
    done.push(s.label);
  }
  return { slots, uploaded: done };
}

module.exports = { readSlots, fillSlot, fillAllPhotoSlots, openTestAlbum, pickFromAlbum };
