// Checks the database connection and prints the latest otptransaction row.
// Usage (from automation/): npm run db:check
const path = require('path');
try { process.loadEnvFile(path.join(__dirname, '..', '.env')); } catch (e) { /* no .env */ }
const { config, latestOtpRow, close } = require('../helpers/otp-db');

(async () => {
  const cfg = config();
  if (!cfg) { console.error('Set DA_DB_SERVER, DA_DB_USER and DA_DB_PASS in automation/.env first.'); process.exit(1); }
  console.log(`Connecting to ${process.env.DA_DB_SERVER}, database ${cfg.database}, as ${cfg.user || '(no user)'}...`);
  try {
    const row = await latestOtpRow();
    console.log('Connected.');
    if (!row) console.log('otptransaction has no rows.');
    else { console.log('Latest otptransaction row:'); console.table(Object.entries(row).map(([column, value]) => ({ column, value: value instanceof Date ? value.toISOString() : value }))); }
  } catch (e) {
    console.error(`Failed: ${e.code || ''} ${e.message}`);
    process.exitCode = 1;
  } finally {
    await close().catch(() => {});
  }
})();
