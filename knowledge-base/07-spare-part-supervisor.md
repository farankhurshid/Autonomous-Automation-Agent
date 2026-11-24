# Spare Part Supervisor (web)

Double-checks the Spare Part user's estimate, assigns cases to Spare Part users, and can cancel their inquiries.

Account: `SPSupHamzaNew` (`DA_SP_SUPERVISOR_*`). Test cases: SP-SUP-01 to SP-SUP-05.

## Double estimation, SP-SUP-01 to 03

1. Log in at https://taqdeerloginhatest.najmis.sa/. ([image176](images/image176.png), [image200](images/image200.png) to [image204](images/image204.png))
2. Side menu > **Damage Assessment** > **Case Listing**. ([image205](images/image205.png))
3. **Spare Part Cases** opens on **Assigned Cases**, listing the supervisor's cases. ([image206](images/image206.png), [image207](images/image207.png))
4. Click a case. **Case Details** shows the parts submitted by the Spare Part user. ([image208](images/image208.png))
5. Review or edit **spare part reference number**, **spare part cost** and **discount percentage**. **Total Cost** is recalculated. ([image209](images/image209.png))
6. Click **Submit**, then **Confirm**. ([image210](images/image210.png), [image211](images/image211.png))
7. The **Completed Cases** tab opens with *"Spare Part has been submitted successfully"*. ([image212](images/image212.png))
8. The case stage becomes **DA Case Completed**. ([image213](images/image213.png))

## Assign a Spare Part user, SP-SUP-04

1. Side menu > **Spare Part User Assignment**. ([image214](images/image214.png))
2. **Spare Part Case Assignment** lists cases for the supervisor's spare part company. ([image215](images/image215.png))
3. Assignable stages: *waiting for spare part*, *assigned to spare part user*, *case accepted by spare part user*. ([image216](images/image216.png))
4. Click **Action**. The assignment pop-up opens with **Submit** and **Cancel**. ([image217](images/image217.png))
5. Open the **Spare Part Users** dropdown. It lists users from the same spare part company. ([image218](images/image218.png))
6. Choose a user and click **Submit**. ([image219](images/image219.png))
7. Success: *"Spare Part user has been successfully assigned to Case {DA case number}."* ([image220](images/image220.png))
8. The case stage updates and the user stays on the assignment screen. ([image221](images/image221.png))

## Cancel a spare part inquiry, SP-SUP-05

1. Side menu > **Spare Part Inquiries**. ([image222](images/image222.png))
2. The list shows cases with an inquiry from a Spare Part user. ([image223](images/image223.png))
3. Filters: who raised it, reason, complaint date, complaint status. ([image224](images/image224.png))
4. **Eye icon** (Action column): the **Complaint Details** pop-up shows the inquiry history for the case. ([image225](images/image225.png))
5. **Red cross** (Action column): cancel the complaint. ([image226](images/image226.png))
6. Confirmation: *"You are about to Cancel complaint for Complaint no {no} and for case no {DA Case Number}. Do you want to continue?"* Click **Confirm**. ([image227](images/image227.png))
7. **Cancel Complaint** pop-up: choose a **Cancel Reason**, add comments, click **Submit**. ([image228](images/image228.png), [image229](images/image229.png))
8. Success: *"Complaint for {DA Case Number} has been canceled successfully"*. ([image230](images/image230.png))
9. Click **OK**. The complaint is removed from the list. ([image231](images/image231.png))
