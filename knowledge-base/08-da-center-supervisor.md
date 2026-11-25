# DA Center Supervisor (web)

Accepts or rejects inquiries raised by Spare Part users. Also does Case Adjustment ([09](09-case-adjustment.md)).

Account: `DACenterSupHamzaNew` (`DA_CENTER_SUPERVISOR_*`). Test cases: DA-CEN-SUP-01 to 05.

URL in this section of the manual: https://damageassessmenttest.najmis.sa/

## Open Spare Part Inquiries, DA-CEN-SUP-01

1. Open the URL and log in with OTP. The Dashboard opens. ([image232](images/image232.jpeg) to [image236](images/image236.jpeg))
2. Side menu > **Damage Assessment** > **Spare Part Inquiries**. ([image237](images/image237.jpeg))
3. The list shows cases with an inquiry. ([image238](images/image238.jpeg))
4. The **Eye icon** opens **Complaint Details** with the inquiry history. ([image239](images/image239.jpeg))

## Accept an inquiry, DA-CEN-SUP-03

1. Click the **green tick**. Confirmation: *"You are about to accept complaint for Complaint no {no} and for case no {DA Case Number}. Do you want to continue?"* ([image240](images/image240.jpeg))
2. Click **Confirm**. The **Accept Complaint** pop-up opens: enter a comment, upload an attachment, click **Submit**. ([image241](images/image241.jpeg))
3. Success: *"Complaint for {DACaseNumber} has been accepted successfully"*. ([image242](images/image242.jpeg))
4. Click **OK**. The case stage goes back to **Assigned to Spare Part User**. ([image243](images/image243.jpeg))

## Reject an inquiry, DA-CEN-SUP-04

1. Click the **red cross**. Confirmation: *"You are about to reject complaint for Complaint no {no} and for case no {DACaseNumber}. Do you want to continue?"* ([image244](images/image244.jpeg), [image245](images/image245.jpeg))
2. Click **Confirm**. The **Reject Complaint** pop-up opens: choose a **Response Reason**, add a comment, upload an attachment, click **Submit**. ([image246](images/image246.jpeg), [image247](images/image247.jpeg))
3. Success: *"Complaint for {DACaseNumber} has been rejected successfully."* ([image248](images/image248.jpeg))
4. Click **OK**. The case stage goes to **Assigned to Spare Part User**. ([image249](images/image249.jpeg), [image250](images/image250.jpeg))

Both accept and reject end in the same stage. The manual doesn't say what else differs between them; confirm with the team (see [coverage-and-gaps.md](coverage-and-gaps.md)).

## Not in the manual

- DA-CEN-SUP-02: register a new DA case from Case Listing. It is probably the same as the RO web flow ([02](02-registration-officer.md)).
