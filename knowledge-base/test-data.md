# Test Data for the Mobile (HHD) Test Cases

What each of the 20 mobile test cases in the tracker needs before it can run, and what the test database had on 2026-11-18.

## Data every test needs

| Item | Status |
|---|---|
| Physical Android phone with the current build (`Revamp Test Env Build 12-Nov-2026`, shows V80) | Ready: vivo V2310, Android 15 |
| Network access to the test environment (GlobalProtect) | Ready |
| Accounts for each role (Truck Center Light) | Ready: in `automation/.env` |
| OTP for each login | Ready: read from `otptransaction` in the DA database |

## Data per test case

Rule of thumb: **every test case that finishes a case uses that case up.** Each run needs a new case in the right stage.

| Test cases | Data needed | Consumed per run | Who creates it |
|---|---|---|---|
| HHD-LOG-01, HHD-LOG-02 | Assessor account and its OTP | Nothing | Ready |
| HHD-LOG-03 Forgot password | A **spare account** with a registered email we can read, plus an agreed new password. Running it changes the account's password. | The password | Team to provide |
| HHD-RO-01, HHD-RO-02 Register a case | Accident **Case Reference Number or QR code** that exists in the LD (Najm accident) system, a party to choose, vehicle data from LD, owner details (name, ID, mobile), **owner documents to upload** (images or PDF), payment details (Cash amount, or POS Transaction No) and an assessor **on shift** to assign | One case reference number, or one party of it | Team: list of valid case reference numbers |
| HHD-RO-03 Print receipt | A case just registered and paid in HHD-RO-01 or 02 | – | Chained after RO-01 |
| AS-001 / Comp-003 Start shift | Assessor or comprehensive account with **no open shift** (logging in again seems to close the previous shift) | Nothing | Ready |
| AS-002 to AS-005 / Comp-004 to Comp-007 Assess a case | **One case per test** assigned to the assessor in stage *New* (Waiting for Assessor / Assigned to Assessor), *Assessment in Progress* or *Re-assessment*. Also: **vehicle and damage photos** on the phone (each mandatory photo slot), spare part names, quantities, repair types and labor costs. AS-003 needs at least one part with repair type **Replace**. | One case each, so 4 cases per run (8 with the Comp set) | RO registers them first (web or HHD-RO-01) |
| HHD-SC-01 Evaluate Minor/Moderate/Major | Case assigned to the SC (Evaluator) user in *Assigned to Evaluator*, after AS-004 or a high-cost payment. Also vehicle photos if no old images. | One case | Chained after AS-004 |
| HHD-SC-02 Evaluate Severe | Case marked **Severe**, assigned to SC, after AS-005 | One case | Chained after AS-005 |
| HHD-MGR-01 / HHD-MGR-02 Approve or reject | Case in *Waiting for DA center manager approval*, after HHD-SC-02. Approve and reject each need their own case. Also an approval or rejection reason. | One case each | Chained after HHD-SC-02 (twice) |
| Comp-003 to Comp-007 | A **comprehensive role account** (not in the credentials list we have) | As for AS-* | Team to provide |

## What the database had (read-only check, 2026-11-18)

Cases where the assessor account used by the login tests (user id 124534) is assigned:

| Stage | Cases |
|---|---|
| Assessment in Progress | 9 (newest DA0908262, 9 Aug 2026) |
| Waiting for Photo Upload | 9 (Nov–Dec 2025) |
| Assigned to Assessor | 3 (newest Oct 2025) |
| Assigned to Evaluator | 3 |
| Evaluation in Progress | 10 |
| DA Case Completed | 64 |

Across the whole environment in the last 90 days: 15 *Waiting for Assessor*, 13 *Assessment in Progress*, 2 *Assigned to Assessor*, 3 *Assigned to Evaluator*, **0 Waiting for DA center manager approval**.

So:
- Assessor tests can start on the **old in-progress cases**, but these are months old and may carry stale data. Fresh cases registered for each run are more reliable.
- DA Center Manager tests have **no data at all**. A Severe case has to go through Assessor, then Evaluator, first.
- Case paths in the system: Repair without Spare Parts, Repair with Spare Parts, Evaluation.

## Recommended run order (one cycle)

1. RO registers **6 cases** (HHD-RO-01 and HHD-RO-02, or on the web).
2. Assessor: AS-001, then AS-002 to AS-005 on 4 of them. 2 spare cases go down the Severe path for the manager tests.
3. SC: HHD-SC-01 on the AS-004 case, then HHD-SC-02 on the Severe cases.
4. DA Center Manager: HHD-MGR-01 approves one Severe case, HHD-MGR-02 rejects the other. The rejected case comes back to the assessor as *Re-assessment*, which can be used for an AS re-assessment check.

## Still needed from the team

1. Valid **accident case reference numbers / QR codes** in the LD test system, for registration.
2. **Sample photos and documents** to keep on the test phone (vehicle angles, damage close-ups, owner ID or registration).
3. A **comprehensive role account** for Comp-003 to Comp-007.
4. A **spare account** with a readable email for the forgot-password test.
5. Confirmation that the same SC and DA Center Manager accounts (SCHamzaNew, DACenterManHamzaNew) receive cases from AssrHamzaNew, i.e. they're all in Truck Center Light.
