# Assessor (HHD only)

Assesses the vehicle in the field on the HHD app. The **Case Path** chosen here decides where the case goes next (see [case-lifecycle.md](case-lifecycle.md)).

Account: `AssrHamzaNew` (`DA_ASSESSOR_*`). Test cases: AS-001 to AS-005. Automation spec: `automation/tests/assessor.spec.js`.

## Log in and start the shift, AS-001

1. Launch the app. ([image75](images/image75.jpeg))
2. Enter credentials and tap **Login**. ([image76](images/image76.jpeg))
3. Enter the OTP. ([image77](images/image77.jpeg))
4. **Home** opens with the heading **My Cases**, two tabs **Completed Cases** and **Assigned Cases**, a **search by case number** box and a filter button. The bottom bar has **Home**, **Case Listing** and **More**. An empty list shows "DA case Not found". ([image78](images/image78.jpeg))
5. Tap **Assigned Cases**. A **Start shift** sheet opens; tap **Start shift**. ([image79](images/image79.jpeg))
6. Assigned cases are listed as cards: "Case Number: DA0803262", make, model, year and plate, with a status badge such as **New** or **Re-assessment**. ([image80](images/image80.jpeg))

Expected (test sheet): the shift starts, and the Assessor becomes visible to other users for case reassignment.

## Start a case

1. Tap a case. A pop-up shows the case details and **Start Case**. ([image80](images/image80.jpeg), [image81](images/image81.jpeg))
2. Tap **Start Case**. The **Assessment for DAxxxxxxx** screen opens with tabs **Case Info**, **Photos**, **Damage Info** and buttons **Extensions** and **Previous cases**.
3. **Case Info**: check and fill in the information, tap **Next**. ([image82](images/image82.jpeg))
4. **Photos**: upload all required photos, tap **Next**. ([image83](images/image83.jpeg))
5. **Damage Info**: choose values from these bottom-sheet lists (each has a search box and **Save**): ([image84](images/image84.jpeg) to [image87](images/image87.jpeg))
   - **Vehicle Classification** (Motorcycle, Small Sedan, Coupe, Wagon, Luxury Sedan, Pickup, and more)
   - **Damage Location**
   - **Damage type** (Minor, Moderate, Major, Severe)
   - **Case Path**

## Path A: Repair without Spare Parts, AS-002

1. **Spare Parts** section, enter for each part: Spare Part Name, Quantity, Repair Type, Sub Repair Type, Labor Cost, Damage Photo. ([image88](images/image88.jpeg) to [image92](images/image92.jpeg))
2. Tap **Review spare parts and labor info**. Review or edit. ([image93](images/image93.jpeg))
3. Tap **Finish Assessment**, then **Yes** to confirm. ([image94](images/image94.jpeg))
4. Result: the case is completed.

## Path B: Repair with Spare Parts, AS-003

1. **Spare Parts** section, enter for each part: Spare Part Name, Quantity, Repair Type, **Depreciation**, **Reason of Depreciation**, Sub Repair Type, Labor Cost, Damage Photo. ([image95](images/image95.jpeg) to [image100](images/image100.jpeg))
2. **Review spare parts and labor info**, review or edit. ([image101](images/image101.jpeg))
3. **Finish Assessment**, **Yes**. ([image94](images/image94.jpeg), [image102](images/image102.jpeg))
4. Result: the case goes to the **Spare Part user**.

## Path C: Evaluation, Minor / Moderate / Major, AS-004

1. **Evaluation** section: Evaluation Classification, Reason, Comments. ([image103](images/image103.jpeg) to [image106](images/image106.jpeg))
2. **Finish Assessment**, **Yes**. ([image94](images/image94.jpeg), [image102](images/image102.jpeg))
3. Result: the case goes to the **Evaluator**.

## Path D: Evaluation, Severe, AS-005

1. **Evaluation** section: Evaluation Classification, **Severe Damage Category**, Reason, Comments. ([image107](images/image107.jpeg) to [image112](images/image112.jpeg))
2. **Finish Assessment**, **Yes**. ([image94](images/image94.jpeg), [image102](images/image102.jpeg))
3. Result: the case goes to the **Evaluator**, and after that to the **DA Center Manager** for approval.

## Things to test

- Finish Assessment with a mandatory field or required photo missing.
- Editing a spare part on the review screen.
- A **Re-assessment** case (rejected by the DA Center Manager) shows up and can be assessed again.
- Search by case number and the filter on Home.
- Assigned Cases before Start shift: the sheet must appear.
