# Najm DA Knowledge Base

Reference for testing **Najm DA (Damage Assessment, branded "Taqdeer")**. It is built from `Najm_DA_User_Manual.docx` (v1.0, 14/04/2026, author Hamza Ahmed, approved by Qasim Ali Bajwa) and cross-checked against the test case sheet in `dashboard/cases.json`.

Screenshots from the manual are in [images/](images/). Each page links the ones that matter for each step.

## Pages

| Page | What it covers |
|---|---|
| [case-lifecycle.md](case-lifecycle.md) | How a DA case moves between roles, every case stage, and which path a case takes |
| [01-login-and-forgot-password.md](01-login-and-forgot-password.md) | Login, OTP and forgot password, on web and HHD |
| [02-registration-officer.md](02-registration-officer.md) | RO: register a case, take payment, assign an assessor (web and HHD) |
| [03-assessor.md](03-assessor.md) | Assessor (HHD only): start shift, assess a case, the four case paths |
| [04-evaluator.md](04-evaluator.md) | Evaluator / SC: evaluate high-cost cases (web and HHD) |
| [05-da-center-manager.md](05-da-center-manager.md) | DA Center Manager: approve or reject severe damage cases (web and HHD) |
| [06-spare-part-user.md](06-spare-part-user.md) | Spare Part user: estimate spare parts, raise an inquiry (web) |
| [07-spare-part-supervisor.md](07-spare-part-supervisor.md) | Spare Part Supervisor: double estimation, user assignment, cancel inquiries (web) |
| [08-da-center-supervisor.md](08-da-center-supervisor.md) | DA Center Supervisor: accept or reject spare part inquiries (web) |
| [09-case-adjustment.md](09-case-adjustment.md) | Case Adjustment Search: lock, edit and log changes to a case (web) |
| [mobile-hhd-app.md](mobile-hhd-app.md) | HHD app screens, labels seen in the screenshots, and notes for WebdriverIO automation |
| [test-data.md](test-data.md) | Test data each mobile test case needs, what the test database has, and the run order |
| [coverage-and-gaps.md](coverage-and-gaps.md) | Which test cases the manual covers, what it doesn't, and inconsistencies to confirm |

## Environments

| What | Where |
|---|---|
| Web portal (login) | https://taqdeerloginhatest.najmis.sa/ |
| Web portal (DA, used in the DA Center Supervisor and Case Adjustment sections) | https://damageassessmenttest.najmis.sa/ |
| HHD Android app (manual's link) | https://hhduat.najm.sa/da-hhd-new/DA-HHD-NAJMIS.apk |
| HHD Android app (current local build) | `automation/app/Revamp Test Env Build 12-Nov-2026.apk` |
| HHD app package / activity | `najm.shams.damageassessment` / `.MainActivity` |

All logins need an OTP sent to the user's registered mobile number.

## Roles and test accounts

Test center: **Truck Center Light**. Passwords are kept in `automation/.env` only, never in this folder.

| Role | Username | Platform | Key in `automation/.env` | Test case IDs |
|---|---|---|---|---|
| Registration Officer (RO) | ROHamzaNew | Web + HHD | `DA_RO_*` | RO-001 to RO-006 |
| Assessor | AssrHamzaNew | HHD only | `DA_ASSESSOR_*` | AS-001 to AS-005 |
| Evaluator (SC) | SCHamzaNew | Web + HHD | `DA_SC_*` | SC-001, SC-002 |
| DA Center Manager | DACenterManHamzaNew | Web + HHD | `DA_CENTER_MANAGER_*` | DA-Cen-Man-01 to 03 |
| DA Center Supervisor | DACenterSupHamzaNew | Web | `DA_CENTER_SUPERVISOR_*` | DA-CEN-SUP-01 to 05 |
| Spare Part user | SPHamzaNew | Web | `DA_SP_*` | SP-01 to SP-04 |
| Spare Part Supervisor | SPSupHamzaNew | Web | `DA_SP_SUPERVISOR_*` | SP-SUP-01 to 05 |
| DA Admin | DAAdminHamza | Web | `DA_ADMIN_*` | DA-ADMIN-01 to 08 (not in manual) |
| Taqeem | TaqeemHamza | Web | `DA_TAQEEM_*` | TAQ-01, TAQ-02 (not in manual) |

"SC" is the Evaluator: test case RO-005 says "evaluator/ SC user".

## Glossary

| Term | Meaning |
|---|---|
| DA | Damage Assessment |
| HHD | Hand-held device: the Android app used in the field |
| RO | Registration Officer |
| SC | Evaluator user |
| LD system | Source system that fills in vehicle details when a case is registered |
| IC | Insurance company |
| POS | Card payment terminal; the other payment method is Cash |
| Case Path | Assessor's choice that decides where a case goes next (see [case-lifecycle.md](case-lifecycle.md)) |
| High-cost case | Case that needs extra payment and goes to an Evaluator |
| Shift | Users must Start Shift before assigned cases are shown or assigned to them |
| DA case number | Case ID in the form `DA0803262` |
