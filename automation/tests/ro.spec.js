// Registration Officer (HHD): HHD-RO-01 to HHD-RO-03 from the mobile test tracker.
// Every run registers a real DA case, so it needs fresh test data and is skipped without it:
//   RO_CASE_REF   accident reference (e.g. RY18112632) with an unregistered party
//   RO_PARTY      1-based party number to register for HHD-RO-01 (default 1)
//   RO_POS_PARTY  party number for HHD-RO-02 (POS); leave empty to skip RO-02
//   RO_POS_TXN    POS transaction number for HHD-RO-02
//   RO_ASSESSOR   assessor to assign, prefix of the list label (default AssrHamzaNew); must be on shift
// Owner documents come from the DATest album on the phone (generated test images only).
const { freshStart, loginAs } = require('../helpers/login');
const ro = require('../helpers/ro');

const REF = process.env.RO_CASE_REF;
const PARTY = Number(process.env.RO_PARTY || 1);
const POS_PARTY = Number(process.env.RO_POS_PARTY || 0);
const ASSESSOR = process.env.RO_ASSESSOR || 'AssrHamzaNew';
const run = REF ? it : it.skip;

async function registerAndPay(party, payment) {
  await ro.startRegistration();
  await ro.enterReference(REF);
  await ro.chooseParty(party - 1);
  await ro.completeVehicleInfo();
  await ro.completeOwner();
  await ro.uploadOwnerDocsFromGallery();
  const fees = await ro.pay(payment);
  // Assessment fee plus 15% VAT
  if (fees.fee != null && fees.total != null) expect(Math.round(fees.fee * 115) / 100).toBe(fees.total);
  const msg = await ro.assignAssessor(ASSESSOR);
  expect(msg).toContain(ASSESSOR);
}

describe('Registration Officer (HHD)', () => {
  before(async () => {
    if (!REF) return;
    await freshStart();
    await loginAs('RO');
  });

  run('HHD-RO-01 Register a new DA case on the HHD app, pay by Cash and assign an assessor', async () => {
    await registerAndPay(PARTY, { method: 'Cash', cashReceived: process.env.RO_CASH || '320' });
  });

  run('HHD-RO-03 Print the receipt after registering and assigning a case', async () => {
    await ro.printReceipt();
  });

  (REF && POS_PARTY ? it : it.skip)('HHD-RO-02 Register a new DA case on the HHD app and pay by POS', async () => {
    await $('android=new UiSelector().description("View All Cases")').click();
    await registerAndPay(POS_PARTY, { method: 'POS', transactionNo: process.env.RO_POS_TXN || 'TEST123456' });
  });
});
