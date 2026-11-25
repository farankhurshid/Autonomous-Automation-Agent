// Assessor: generated from the test case sheet. Runs in the HHD Android app.
// To automate a test case: fill in its steps, then change `it.skip(` to `it(`.
// Until then it is reported as "Not run" on the dashboard.
const { loginAs } = require('../helpers/login');

describe("Assessor", () => {
  it.skip("AS-001 Login into the HHD application and start the shift for the assessor", async () => {
    // Precondition: Navigate to DA application in HHD
    await loginAs("ASSESSOR");

    // Step 1: Enter credentials of the assessor user in login screen
    // TODO: add the actions and checks for this step

    // Step 2: Enter the OTP sent on the phone number
    // TODO: add the actions and checks for this step

    // Step 3: Click on the assigned cases tab
    // TODO: add the actions and checks for this step

    // Step 4: Click on start shift button
    // Expected: The shift of assessor will be started and it will show to other users for case re-assignment and to accept and work on the cases
    // TODO: add the actions and checks for this step

  });

  it.skip("AS-002 Complete assessment of the case without spare part", async () => {
    // Precondition: Navigate to DA application in HHD
    // Precondition: Login with authorized assessor user
    await loginAs("ASSESSOR");

    // Step 1: Select the cases shown to the user under assigned tab with status "new", "under progress" or "re-assessment"
    // TODO: add the actions and checks for this step

    // Step 2: Click on start case button
    // TODO: add the actions and checks for this step

    // Step 3: Enter/ edit or review all mandatory information in the case info section
    // TODO: add the actions and checks for this step

    // Step 4: Enter/ edit or review all mandatory information in the damage info section
    // TODO: add the actions and checks for this step

    // Step 5: Select case path as "repair without spare part" in damage info section
    // TODO: add the actions and checks for this step

    // Step 6: Enter/ upload all mandatory pictures in the photo info section
    // Expected: If the case stage is "re-assessment", then user can proceed with the old images. If it is a new case then user will enter new images
    // TODO: add the actions and checks for this step

    // Step 7: Enter all mandatory information in the spare part section
    // TODO: add the actions and checks for this step

    // Step 8: Click on reiew spare parts and labor info button
    // TODO: add the actions and checks for this step

    // Step 9: Review all the information added and then click on the finish assessment button
    // Expected: Once the user clicks on the finish assessment button, the case stage will change from assessment in progress to case completed
    // TODO: add the actions and checks for this step

  });

  it.skip("AS-003 Complete assessment of the case with spare part", async () => {
    // Precondition: Navigate to DA application in HHD
    // Precondition: Login with authorized assessor user
    await loginAs("ASSESSOR");

    // Step 1: Select the cases shown to the user under assigned tab with status "new", "under progress" or "re-assessment"
    // TODO: add the actions and checks for this step

    // Step 2: Click on start case button
    // TODO: add the actions and checks for this step

    // Step 3: Enter/ edit or review all mandatory information in the case info section
    // TODO: add the actions and checks for this step

    // Step 4: Enter/ edit or review all mandatory information in the damage info section
    // TODO: add the actions and checks for this step

    // Step 5: Select case path as "repair with spare part" in damage info section
    // TODO: add the actions and checks for this step

    // Step 6: Enter/ upload all mandatory pictures in the photo info section
    // Expected: If the case stage is "re-assessment", then user can proceed with the old images. If it is a new case then user will enter new images
    // TODO: add the actions and checks for this step

    // Step 7: Enter all mandatory information in the spare part section
    // Expected: If the case path is "repair with spare part", then it is mandatory for the user to select atleast one repair type as "replace"
    // TODO: add the actions and checks for this step

    // Step 8: Click on reiew spare parts and labor info button
    // TODO: add the actions and checks for this step

    // Step 9: Review all the information added and then click on the finish assessment button
    // Expected: Once the user clicks on the finish assessment button, the case will be assigned to the Spare part user for further assessment
    // TODO: add the actions and checks for this step

  });

  it.skip("AS-004 Complete assessment of the case with evaluation where damage type is (Minor, Moderate or Major)", async () => {
    // Precondition: Navigate to DA application in HHD
    // Precondition: Login with authorized assessor user
    await loginAs("ASSESSOR");

    // Step 1: Select the cases shown to the user under assigned tab with status "new", "under progress" or "re-assessment"
    // TODO: add the actions and checks for this step

    // Step 2: Click on start case button
    // TODO: add the actions and checks for this step

    // Step 3: Enter/ edit or review all mandatory information in the case info section
    // TODO: add the actions and checks for this step

    // Step 4: Enter/ edit or review all mandatory information in the damage info section
    // TODO: add the actions and checks for this step

    // Step 5: Select damage type as "minor", "moderate" or "major" in damage info section
    // TODO: add the actions and checks for this step

    // Step 6: Select case path as "evaluation" in damage info section
    // TODO: add the actions and checks for this step

    // Step 7: Enter/ upload all mandatory pictures in the photo info section
    // Expected: If the case stage is "re-assessment", then user can proceed with the old images. If it is a new case then user will enter new images
    // TODO: add the actions and checks for this step

    // Step 8: Enter all mandatory information in the evaluation section
    // TODO: add the actions and checks for this step

    // Step 9: Review all the information added and then click on the finish assessment button
    // Expected: Once the user clicks on the finish assessment button, the case will be assigned to the evaluator/ sc user for further assessment
    // TODO: add the actions and checks for this step

  });

  it.skip("AS-005 Complete assessment of the case with evaluation where damage type is (Severe)", async () => {
    // Precondition: Navigate to DA application in HHD
    // Precondition: Login with authorized assessor user
    await loginAs("ASSESSOR");

    // Step 1: Select the cases shown to the user under assigned tab with status "new", "under progress" or "re-assessment"
    // TODO: add the actions and checks for this step

    // Step 2: Click on start case button
    // TODO: add the actions and checks for this step

    // Step 3: Enter/ edit or review all mandatory information in the case info section
    // TODO: add the actions and checks for this step

    // Step 4: Enter/ edit or review all mandatory information in the damage info section
    // TODO: add the actions and checks for this step

    // Step 5: Select damage type as "severe" in damage info section
    // TODO: add the actions and checks for this step

    // Step 6: Select case path as "evaluation" in damage info section
    // Expected: If the damage type is selected as "severe" than only evaluation will show in the case path
    // TODO: add the actions and checks for this step

    // Step 7: Enter/ upload all mandatory pictures in the photo info section
    // Expected: If the case stage is "re-assessment", then user can proceed with the old images. If it is a new case then user will enter new images
    // TODO: add the actions and checks for this step

    // Step 8: Enter all mandatory information in the evaluation section
    // TODO: add the actions and checks for this step

    // Step 9: Review all the information added and then click on the finish assessment button
    // Expected: Once the user clicks on the finish assessment button, the case will be assigned to the evaluator/ sc user for further assessment
    // TODO: add the actions and checks for this step

  });

});
