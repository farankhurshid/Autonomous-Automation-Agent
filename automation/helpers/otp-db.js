// Reads login OTPs from the DA SQL Server database (table otptransaction), so login tests
// need no one at the phone. Connection settings live in automation/.env (DA_DB_*).
const sql = require('mssql');

function config() {
  const server = process.env.DA_DB_SERVER;
  if (!server) return null;
  // "host\\INSTANCE" is a named instance; otherwise host plus optional port.
  const [host, instance] = server.split('\\');
  return {
    server: host,
    ...(process.env.DA_DB_PORT ? { port: Number(process.env.DA_DB_PORT) } : {}),
    database: process.env.DA_DB_NAME || 'NajmDamageAssessment',
    user: process.env.DA_DB_USER,
    password: process.env.DA_DB_PASS,
    options: {
      ...(instance ? { instanceName: instance } : {}),
      encrypt: process.env.DA_DB_ENCRYPT !== 'false',
      trustServerCertificate: process.env.DA_DB_TRUST_CERT !== 'false',
    },
    connectionTimeout: 20000,
    requestTimeout: 20000,
  };
}

const enabled = () => !!process.env.DA_DB_SERVER;

let poolPromise = null;
function pool() {
  const cfg = config();
  if (!cfg) throw new Error('DA_DB_SERVER is not set in automation/.env');
  if (!poolPromise) poolPromise = new sql.ConnectionPool(cfg).connect().catch((e) => { poolPromise = null; throw e; });
  return poolPromise;
}

/** Latest row of otptransaction (the query the team uses by hand). */
async function latestOtpRow() {
  const p = await pool();
  const r = await p.request().query('select top 1 * from otptransaction order by 1 desc');
  return r.recordset[0] || null;
}

/** Highest OTPTransactionId right now; take it before triggering a new OTP. */
async function latestOtpId() {
  const p = await pool();
  const r = await p.request().query('select isnull(max(OTPTransactionId), 0) as id from otptransaction');
  return Number(r.recordset[0].id);
}

/**
 * Waits for an OTP sent to a mobile number ending in `mobileEnding`, newer than `afterId`.
 * A resend may reuse the same row with a new code, so a row whose OTP differs from `notOtp` also counts.
 */
async function waitForOtp({ afterId = 0, mobileEnding = '', notOtp = null, timeoutMs = 60000 } = {}) {
  const p = await pool();
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const req = p.request()
      .input('after', sql.BigInt, afterId)
      .input('mobile', sql.NVarChar, `%${mobileEnding}`)
      .input('notOtp', sql.NVarChar, notOtp || '');
    const r = await req.query(`
      select top 1 OTPTransactionId, OTP, MobileNo from otptransaction
      where MobileNo like @mobile and (OTPTransactionId > @after or (@notOtp <> '' and OTP <> @notOtp and OTPTransactionId >= @after))
      order by OTPTransactionId desc`);
    const row = r.recordset[0];
    if (row && row.OTP) return { id: Number(row.OTPTransactionId), otp: String(row.OTP).trim(), mobile: row.MobileNo };
    await new Promise((res) => setTimeout(res, 2000));
  }
  throw new Error(`No OTP for a mobile number ending in ${mobileEnding || '(any)'} appeared in otptransaction within ${timeoutMs / 1000}s`);
}

async function close() {
  if (poolPromise) { const p = await poolPromise.catch(() => null); poolPromise = null; if (p) await p.close(); }
}

module.exports = { enabled, config, latestOtpRow, latestOtpId, waitForOtp, close };
