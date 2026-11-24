# Spare Part User (web)

Estimates spare part costs for cases the Assessor sent down **Repair with Spare Parts**, and can raise an inquiry about a case.

Account: `SPHamzaNew` (`DA_SP_*`). Test cases: SP-01 to SP-04.

## Estimate spare parts, SP-01 to SP-03

1. Log in at https://taqdeerloginhatest.najmis.sa/. ([image176](images/image176.png) to [image180](images/image180.png))
2. Side menu > **Damage Assessment** > **Case Listing**. ([image181](images/image181.png))
3. **Spare Part Cases** opens on the **Assigned Cases** tab with a **Start Shift** button. ([image182](images/image182.png))
4. Click **Start Shift**. Assigned cases appear in the grid. ([image183](images/image183.png))
5. Click a case with status **New**. **Case Details** opens. ([image184](images/image184.png), [image185](images/image185.png))
6. For each part, enter **spare part reference number**, **spare part cost** and **discount percentage**. ([image186](images/image186.png))
7. **Total Cost** is calculated from all parts. ([image187](images/image187.png))
8. Click **Submit**, then **Confirm** in the pop-up. ([image188](images/image188.png), [image189](images/image189.png))
9. The **Completed Cases** tab opens with *"Spare Part has been submitted successfully"*. ([image190](images/image190.png))
10. The case moves to the **Spare Part Supervisor**. ([image191](images/image191.png))

## Raise an inquiry, SP-04

1. Open an assigned case and start the estimation. ([image192](images/image192.png))
2. Click **Raise Inquiry**. ([image193](images/image193.png))
3. The **Raise Inquiry - {DA Case Number}** pop-up opens. ([image194](images/image194.png))
4. Select a **Complaint Reason** and enter a **Comment**. ([image195](images/image195.png))
5. Click **Submit**. ([image196](images/image196.png))
6. Success: *"Complaint for {DA Case Number} has been submitted successfully"*. ([image197](images/image197.jpeg))
7. Click **OK**. Back on Case Details, the spare part estimation section is hidden while the inquiry is open. ([image198](images/image198.png))
8. The case stage becomes **Waiting for Clarification**. The DA Center Supervisor then accepts or rejects it ([08](08-da-center-supervisor.md)), or the Spare Part Supervisor cancels it ([07](07-spare-part-supervisor.md)). ([image199](images/image199.png))

## Things to test

- Total Cost with discounts of 0%, 100% and decimals.
- Submit with a missing reference number or cost.
- The estimation section is hidden while an inquiry is open, and comes back once the inquiry is resolved.
