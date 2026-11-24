# Case Adjustment Search (web)

Lets an authorized user (the test case uses the DA Center Supervisor) lock a case and edit its sections, with every change logged. Test case: DA-CEN-SUP-05.

URL: https://damageassessmenttest.najmis.sa/

## Steps

1. Log in. ([image251](images/image251.png))
2. Side menu > **Case Listing**. Each case shows its **Lock State** (Locked or Unlocked), who locked it and when. ([image252](images/image252.png), [image253](images/image253.png))
3. Click **Action** > **Adjustment**. ([image254](images/image254.png))
4. Lock check:
   - **Locked by another user**: editing is disabled, with the message *"This case is currently locked by [Username]. Please contact the user to unlock it"*. ([image255](images/image255.png))
   - **Locked by you**: editing is enabled. ([image256](images/image256.png))
   - **Unlocked**: you are asked to lock the case before editing. ([image257](images/image257.png))
5. Click the **pencil icon** on a section to edit it. Which sections can be edited depends on your permissions. Each section has an **Update** button. ([image258](images/image258.png))
6. **Update** asks for a mandatory **Adjustment Reason**. ([image259](images/image259.png))
7. Click **Submit**. If validation passes, the section is saved and the change logged, with *"DA Case Adjustment done Successfully"*. The case stage and workflow update if the change affects them. ([image260](images/image260.png), [image261](images/image261.png))

## Validation

- Every edited field is validated against the system rules.
- Invalid or missing values are flagged with messages. ([image262](images/image262.png) to [image264](images/image264.png))

## Things to test

- Two users: lock with user A, then open Adjustment with user B. B must see the locked message.
- Update with an empty Adjustment Reason.
- Sections the user is not allowed to edit have no pencil icon.
- The adjustment is logged (check the case history).
