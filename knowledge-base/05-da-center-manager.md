# DA Center Manager

Approves or rejects cases the Evaluator marked as **Severe**. Works on web and HHD.

Account: `DACenterManHamzaNew` (`DA_CENTER_MANAGER_*`). Test cases: DA-Cen-Man-01 (login), 02 (approve), 03 (reject).

## Approve or reject (web)

1. Log in. ([image2](images/image2.png), [image151](images/image151.png), [image152](images/image152.png), [image5](images/image5.png), [image7](images/image7.png))
2. Side menu > **Damage Assessment** > **Severe Damage Classification Evaluation**. ([image153](images/image153.png))
3. The list shows cases with status **Pending for Approval**. The Action column has **Approve** and **Reject**. ([image154](images/image154.png))
4. **Approve**: click **Confirm**, enter an approval reason, click **Yes, Approve**. Status becomes **Approved** and the case is completed. ([image155](images/image155.png), [image156](images/image156.png))
5. **Reject**: click **Confirm**, enter a rejection reason, click **Yes, Reject**. Status becomes **Rejected** and the case goes back to the Assessor for **Re-Assessment**. ([image157](images/image157.png) to [image159](images/image159.png))

## Approve or reject (HHD)

1. Launch the app and log in. ([image160](images/image160.jpeg) to [image165](images/image165.jpeg))
2. The first screen after login is **Severe Damage Classification Approval**. ([image166](images/image166.jpeg))
3. It lists cases with status **Pending for Approval**. ([image167](images/image167.jpeg))
4. Tap a case number. The **Details for** pop-up has **Approve** and **Reject**. ([image168](images/image168.jpeg))
5. **Approve**: a confirmation pop-up opens ([image169](images/image169.jpeg)). Enter the approval reason, tap **Yes, Approve**. A success message is shown with **Show all cases**. ([image170](images/image170.jpeg), [image171](images/image171.jpeg))
6. **Reject**: a confirmation pop-up opens ([image172](images/image172.jpeg), [image173](images/image173.jpeg)). Enter the rejection reason, tap **Yes, Reject**. **Rejection Successful** is shown with **Show all cases**, and the case goes back to the Assessor for Re-Assessment. ([image174](images/image174.jpeg), [image175](images/image175.jpeg))

## Things to test

- Approve or reject with an empty reason.
- After a reject, the case appears on the Assessor's list with the **Re-assessment** badge.
