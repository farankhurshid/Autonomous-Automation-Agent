# Coverage and Gaps

How the user manual lines up with the test cases in `dashboard/cases.json`.

## Covered by the manual

| Test cases | Manual section | Page |
|---|---|---|
| Login (all roles' -01 cases) | 1.1, 1.2 | [01](01-login-and-forgot-password.md) |
| RO-001, Comp-002 | RO (web and HHD) | [02](02-registration-officer.md) |
| AS-001 to AS-005, Comp-003 to Comp-007 | Assessor | [03](03-assessor.md) |
| SC-001, SC-002, Comp-009, Comp-010 | Evaluator (web and HHD) | [04](04-evaluator.md) |
| DA-Cen-Man-01 to 03 | DA Center Manager (web and HHD) | [05](05-da-center-manager.md) |
| SP-01 to SP-04 | Spare Part user, Raise Inquiry | [06](06-spare-part-user.md) |
| SP-SUP-01 to SP-SUP-05 | Spare Part Supervisor | [07](07-spare-part-supervisor.md) |
| DA-CEN-SUP-01, 03, 04 | DA Center Supervisor | [08](08-da-center-supervisor.md) |
| DA-CEN-SUP-05 | Case Adjustment Search | [09](09-case-adjustment.md) |

## Not covered by the manual

| Test cases | What's missing |
|---|---|
| RO-002, Comp-008 | High-cost case payment ("waiting for payment" stage) |
| RO-003, RO-004, RO-005 | Assign or reassign to Assessor, Spare Part user, Evaluator |
| RO-006 | Download final report and receipts |
| DA-CEN-SUP-02 | Case registration by the DA Center Supervisor |
| IC-001 to IC-004 | Insurance company objections (raise, accept, reject) |
| TAQ-01, TAQ-02 | Taqeem: create a company (Workshop, SP Shop, Showroom) |
| DA-MAN-01 to 05 | DA Manager: branch settings, holidays, activate/deactivate |
| DA-PROD-OWN-01 to 05 | Product Owner: appointment calendar and adjustments |
| DA-ADMIN-01 to 08 | DA Admin: DA centers, vehicle specifications, historical spare part prices, cities |

There are test accounts for DA Admin (`DAAdminHamza`) and Taqeem (`TaqeemHamza`), but none for IC, DA Manager or Product Owner.

## Inconsistencies to confirm with the team

1. **Two web URLs.** Most sections use `taqdeerloginhatest.najmis.sa`, but DA Center Supervisor and Case Adjustment use `damageassessmenttest.najmis.sa`.
2. **Two APKs.** The manual links `DA-HHD-NAJMIS.apk` on hhduat.najm.sa; the current build is "Revamp Test Env Build 12-Nov-2026".
3. **Forgot password label.** The steps say "Forget Password?" but the HHD screen shows "Forget my password".
4. **Cash payment field.** Web says "Received from Requester", HHD says "Received from Customer".
5. **Evaluator Vehicle Specification button.** Web says **Next**, HHD says **Continue**.
6. **Inquiry accept vs reject.** Both end with the case at "Assigned to Spare Part User". What else is different (cost, history, notifications)?
7. **Spare Part user in a Repair without Spare Parts case.** The Assessor still enters spare part details (name, quantity, labor cost), but the case completes without a Spare Part user. Confirm this is intended.
8. **Password rules.** Reset password says "meets the mentioned requirements" but doesn't list them.
9. **Shift for the Spare Part Supervisor.** The Spare Part user needs Start Shift; the Supervisor's steps don't mention it, but test case SP-SUP-02 says "turning on the shift".
