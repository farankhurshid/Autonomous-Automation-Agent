# HHD Android App

Field app for the RO, Assessor, Evaluator and DA Center Manager roles.

| | |
|---|---|
| Package | `najm.shams.damageassessment` |
| Launch activity | `najm.shams.damageassessment.MainActivity` |
| Current local build | `automation/app/Revamp Test Env Build 12-Nov-2026.apk` |
| Build in the manual | https://hhduat.najm.sa/da-hhd-new/DA-HHD-NAJMIS.apk (login screen shows "Version number: V77") |
| Automation project | `automation/` (WebdriverIO 9 + Appium 2 + UiAutomator2) |

## Which roles use the app

| Role | First screen after login | Main flow |
|---|---|---|
| RO | Home with **Register New Case** | [02](02-registration-officer.md) |
| Assessor | Home: **My Cases** with **Completed Cases** / **Assigned Cases** | [03](03-assessor.md) |
| Evaluator (SC) | Home: **Completed Cases** / **Assigned Cases** | [04](04-evaluator.md) |
| DA Center Manager | **Severe Damage Classification Approval** | [05](05-da-center-manager.md) |

## Screen labels seen in the manual's screenshots

Use these to write selectors and check screens. The words on the device may differ slightly from the manual's step text, so confirm them on a device.

| Screen | Labels |
|---|---|
| Login | TAQDEER logo, "Login", "User name", "Password", "Remember me", "Forget my password", "Login" button, "Version number: V77" |
| OTP | "Login Verification", "Verification Code", "OTP already sent", 6 digit boxes, "Code will expire in : 05:00 seconds" |
| Home (Assessor) | "Home", "My Cases", "Completed Cases", "Assigned Cases", "search by case number", filter icon, "DA case Not found" when empty |
| Bottom bar | "Home", "Case Listing", "More" |
| Start shift sheet | "Start shift" title, "Start shift" button, close (X) |
| Case card | "Case Number: DA0803262", vehicle make/model/year/plate, badge "New" or "Re-assessment" |
| Assessment | "Assessment for DA0803262", "Extensions", "Previous cases", tabs "Case Info", "Photos", "Damage Info" |
| Selection sheets | Title (e.g. "Vehicle Classification"), "Search", radio list, "Save" |

## Confirmed on a real phone (2026-11-18, vivo V2310, Android 15, app V80)

- **Login screen:** "Login", "User name" (field hint "Insert your username"), "Password" (hint "insert your password"), "Remember me" checkbox, "Forget my password", the Login button (a clickable image labelled "Login"), and "Version number: V80".
- **OTP screen:** "Login Verification", "Verification Code", "Please enter the verification code sent to the mobile number ending with XXXXX1000", six single-digit boxes, "Code will expire in : 04:58 seconds", **Resend Code** (shown during the whole countdown, not only after it ends) and a **Validate code** button that submits the code.
- **After login:** Android asks "Allow Damage Assessment to send you notifications?" the first time, or after the app's data is cleared.
- **OTP lookup:** OTPs are stored in `NajmDamageAssessment.dbo.otptransaction` (columns include `OTPTransactionId`, `MobileNo`, `OTP`, `OTPExpireDateTime`, `IsVerified`, `WrongAttempts`, `ResendAttempt`). The tests read the newest row for the mobile number shown on screen. The connection settings are in `automation/.env`.
- **Screen capture:** the app blocks it on real phones too, so screenshots and recordings are black.

## Notes for automation

- **Selectors:** the app has no resource-ids. Its labels are exposed as **content-desc**, so use accessibility id selectors such as `$('~Login')` or `$('~Start shift')`. Text fields are `android.widget.EditText`. This matches what Appium saw on the emulator (`~Security Alert`, `~Exit`).
- **Login helper:** `automation/helpers/login.js`, `loginAs('<ROLE>')`. Role keys: `ASSESSOR`, `RO`, `SC`, `CENTER_MANAGER`, `CENTER_SUPERVISOR`, `SP`, `SP_SUPERVISOR`, `ADMIN`, `TAQEEM`. Its selectors are still placeholders until checked on a real device.
- **OTP:** six separate boxes. If the test environment accepts a fixed OTP, set `DA_OTP` in `automation/.env`; otherwise the run waits up to 3 minutes for someone to type it.
- **Bottom sheets:** Start shift, Vehicle Classification, Damage Location, Damage type and Case Path open as bottom sheets with **Save**. Wait for the sheet before tapping.
- **Photos:** the Assessor and Evaluator must upload photos. Automation will need images pushed to the device (`adb push` into the gallery) or the camera handled.
- **Shifts:** start a shift before Assigned Cases are shown. A test should check whether the shift is already on.
- **Test data:** cases are used up as they move through the workflow. Each Assessor run needs a fresh case registered by an RO (web or HHD) and assigned to `AssrHamzaNew`.

## Known blockers (as of 2026-11-18)

1. **Emulator detection.** On an Android emulator the app shows "Security Alert: An Android emulator was detected... Please use a physical device." with an **Exit** button, and nothing else works. Both the old APK and the 12-Nov-2026 build do this. Use a physical device, or ask the developers for a QA build with the check turned off.
2. **Black screenshots.** The app appears to block screen capture (FLAG_SECURE), so screenshots and recorded videos come out black. A QA build without it would fix the dashboard videos.
3. **VPN.** The emulator uses the PC's network, so the PC's GlobalProtect VPN covers it. A physical phone needs GlobalProtect itself if the test servers are VPN-only.
