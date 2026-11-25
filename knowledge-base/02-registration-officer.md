# Registration Officer (RO)

Registers a new DA case, takes the assessment fee and assigns an Assessor. Works on web and HHD.

Account: `ROHamzaNew` (`DA_RO_*`). Test cases: RO-001 to RO-006.

## Register a case (web), RO-001

1. Log in (see [login](01-login-and-forgot-password.md)).
2. Side menu > **Damage Assessment** > **Case listing**. ([image32](images/image32.png))
3. Click **Register New Case**. ([image33](images/image33.png))
4. **Case Registration** screen: fill in the **Case Information** section, click **Continue**. ([image34](images/image34.png), [image35](images/image35.png))
5. **Parties Detail** pop-up: select one party, click **Next**. ([image36](images/image36.png), [image37](images/image37.png))
6. **Vehicle Information**: filled in automatically from the LD system. Fill in anything missing, click **Continue**. ([image38](images/image38.png), [image39](images/image39.png))
7. **Owner and Insurance Information**: fill in the mandatory fields, click **Pay and Assign**. ([image40](images/image40.png))
8. Payment pop-up: ([image41](images/image41.png), [image42](images/image42.png))
   - Payment method dropdown: **Cash** or **POS**.
   - POS: enter **Transaction No**. Cash: enter the amount in **Received from Requester**.
   - Select an active Assessor from the dropdown and click **Pay and Assign**.
9. Success message; the case is assigned to the Assessor. ([image43](images/image43.png))

Rule from the test sheet: if the liability is 0%, the insurance company pays and the Cash/POS options are not shown.

Stage after this: *Case registered* > *Waiting for assessor* or *Assigned to assessor*.

## Register a case (HHD)

1. Launch the app and log in. Home opens. ([image44](images/image44.jpeg) to [image49](images/image49.jpeg))
2. Tap **Register New Case**. ([image50](images/image50.png))
3. **Create New Case** screen: fill in **Case Information**, tap **Next**. ([image51](images/image51.jpeg) to [image53](images/image53.jpeg))
4. Either **scan the QR code** to start registering, or type the **Case Reference Number** manually. Tap **Next**. ([image54](images/image54.jpeg) to [image56](images/image56.jpeg))
5. **Parties Detail** pop-up: tap **Choose Party** on one party. ([image57](images/image57.jpeg), [image58](images/image58.jpeg))
6. **Vehicle Information**: filled in from the LD system and can be edited. Tap **Next**. ([image59](images/image59.jpeg), [image60](images/image60.jpeg))
7. **Vehicle Owner type** pop-up: choose an option, tap **Next**. ([image61](images/image61.jpeg))
8. **Vehicle Owner** screen: enter or edit details and upload the required documents. Tap **Pay Assessment Fees**. ([image62](images/image62.jpeg))
9. **Fees Payment** screen: choose **Cash** or **POS**. POS needs **Transaction No**; Cash needs **Received from Customer**. ([image63](images/image63.jpeg) to [image67](images/image67.jpeg))
10. Tap **End and confirm the Payment**. ([image68](images/image68.jpeg), [image69](images/image69.jpeg))
11. **Thank you** screen: tap **Assign Assessor**. ([image70](images/image70.jpeg))
12. Choose an active Assessor from the list, tap **Confirm Assign Assessor**. ([image71](images/image71.jpeg))
13. **Thank you** screen with **Print Receipt**. ([image72](images/image72.jpeg))
14. **Print Receipt** opens a preview; tap **Done**. ([image73](images/image73.jpeg))
15. *"The invoice has been printed successfully"* screen with **View All Cases**. ([image74](images/image74.jpeg))

## Other RO test cases (not in the manual)

| ID | Scenario |
|---|---|
| RO-002 | Pay a high-cost case: Case listing > Action on a *waiting for payment* case > Payment > **Move to payment** > **End and confirm payment**. The case then goes to an Evaluator. |
| RO-003 | Assign or reassign a case to an Assessor |
| RO-004 | Assign or reassign a case to a Spare Part user |
| RO-005 | Assign or reassign a case to an Evaluator (SC) |
| RO-006 | Download the final report, high-cost receipts and customer receipts |
