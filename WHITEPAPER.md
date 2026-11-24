# QA Agent for Manual Testing on Web, Android and iOS

**A guide for testers and QA leads**

---

## 1. What is the QA Agent?

The QA Agent helps a QA team run **manual** test cycles on web applications and on mobile apps for Android and iOS.

You give it your test cases and tell it two things:

- **the environment** to test in, such as Test, UAT, Staging or Production;
- **the platforms** to test on: Web, Android, iOS, or any combination.

The agent then does the bookkeeping for you:

- it loads the test cases into a shared tracker;
- it creates one test run for each platform you chose;
- it can walk a tester through each test case step by step and record the results;
- it produces a report that compares the platforms.

Testers still do the testing themselves, on real devices and browsers. The agent organises the work, keeps the results in one place, and makes sure nothing is missed.

---

## 2. The parts of the agent

| Part | What it is | Who uses it |
|---|---|---|
| **The agent** | Claude Code, opened on the `QA-Agent` folder. You talk to it in plain language. | QA lead, testers |
| **The tracker** | A shared web page: https://claude.ai/artifact/SyUQ3yfSyuhiep1fwmtxrH. It holds the test suites, the runs, the results and the evidence. | Everyone on the team |
| **The importer** | `agent/import-cases.js`. It reads test case sheets (.xlsx, .csv, pasted rows, .json). The agent runs it for you. | The agent |
| **The knowledge base** | `knowledge-base/`. Background on the product under test, such as roles, flows, test data and environments. | The agent, testers |
| **The agent's instructions** | `CLAUDE.md`. The workflow the agent follows in every session. | The agent |

### What is the tracker?

The tracker is the team's shared test execution page, opened in a browser at https://claude.ai/artifact/SyUQ3yfSyuhiep1fwmtxrH. It replaces the usual test execution spreadsheet: instead of each tester filling in their own copy, everyone records results on the same live page, and the agent reads and writes the same data.

It keeps four things:

- **Test suites:** the test cases you imported, with their steps and expected results.
- **Runs:** one run per platform per cycle, for example "24 Nov · Android · UAT · Regression".
- **Results:** Passed, Failed, Blocked or Not run for each test case in each run, with the defect ID and notes.
- **Evidence:** the screen recordings, screenshots and links attached to each result.

On the page, from top to bottom, you see:

1. **Platform, Environment and Run** pickers, to choose the run you are working on.
2. **Selected run:** how many cases passed, failed, were blocked or are still to run, the build and device, and the same cycle's results on the other platforms.
3. **Daily runs:** a chart with one column per run, to compare days and platforms.
4. **By module:** progress for each module or user role.
5. **Test cases:** the list of cases. Click one to see its steps and to record its result and evidence.

Results are saved as soon as you click **Save result**, and everyone with the page open sees them immediately. Only people the owner has shared the page with can open it.

---

## 3. Before you start

1. **Get access to the tracker.** The owner shares it with you from the page's **Share** menu. You need Editor or Contributor access to record results; Viewers can only read. Only Editors can upload evidence files; everyone else can paste a link to the evidence instead.
2. **To talk to the agent**, open the `QA-Agent` folder in Claude Code (VS Code extension, desktop app or terminal).
3. **Have your test devices ready:**
   - **Web:** the browser and operating system you will test on.
   - **Android:** a physical phone. Some apps, the Najm DA HHD app among them, refuse to run on emulators.
   - **iOS:** a physical iPhone or iPad with the build installed, for example from TestFlight.

---

## 4. How a test cycle works

```
 You give test cases      The agent imports        The agent creates       Testers execute         The agent reports
 + environment       ──►  them as a suite     ──►  one run per        ──►  and record results ──►  per platform
 + platforms              in the tracker           platform                on the tracker
                                                   (one "cycle")           or in chat
```

### Step 1: Give the agent your test cases

Attach or point to the file, and say where and how to run it. For example:

> Here are the login test cases (`Login_TCs.xlsx`). Run them on **UAT** on **Android and iOS**. Build 2.4.0. Devices: Samsung A54 on Android 14, iPhone 15 on iOS 18.

> Import `checkout-cases.csv` as the suite "Shop checkout" for **Web**. Run it on **Staging** in Chrome 131 on Windows 11.

> Start a regression run of the **Najm DA HHD app** suite on **Test**, Android only, Assessor and Login modules only.

If you leave out the environment or the platforms, the agent asks for them. You can also add the build and devices later.

The agent replies with what it found, for example *"42 test cases in 5 modules; 2 warnings: duplicate ID LG-04 renamed to LG-04-2"*, and then saves the suite.

### Step 2: The agent creates the runs

For each platform you chose, the agent creates **one run**. The runs of one request share a **cycle**, so you can compare them side by side. Each run records:

- the suite and the modules included;
- the environment;
- the platform;
- the build or app version;
- the device and OS version, or the browser and OS for web;
- the date and an optional label, such as "Regression" or "Smoke".

### Step 3: Execute the tests

You have two ways to execute. You can mix them.

**A. On the tracker page**

1. Open the tracker and pick the run. Use the **Platform** and **Environment** filters at the top to find it quickly.
2. Open a test case. You see its preconditions, test data, and numbered steps with expected results.
3. Do the steps on the device or browser.
4. Choose **Passed**, **Failed** or **Blocked**. For a failure, pick the step that failed and enter the defect ID and notes.
5. Attach evidence: a screen recording or screenshots.
6. Click **Save result**. Everyone looking at the tracker sees it straight away.

**B. Guided by the agent in chat**

Say *"Guide me through the Android run"*. The agent shows one test case at a time, waits for your outcome, and saves it to the tracker before moving to the next. This is useful when you have the device in one hand and only want to read the next step.

> Agent: **LG-02 · Invalid password** (Android · UAT). Step 1: Enter a valid username and a wrong password. Expected: "Invalid credentials" error. Result?
> You: Fail at step 1, the app crashes. Defect NAJM-1432.
> Agent: Saved as Failed at step 1 with defect NAJM-1432. Next: LG-03…

### Step 4: Review and report

- On the tracker, each run shows how many cases passed, failed, were blocked or are still to run. It also breaks these numbers down per module, and has a **Daily runs** chart to compare days and platforms.
- **Same cycle on other platforms** shows the Web, Android and iOS runs of one cycle next to each other.
- Ask the agent for a report:

> Give me a report of today's UAT cycle.

The report includes:

- the totals for each platform;
- every failure, with its step, defect and notes;
- cases that **pass on one platform and fail on another**;
- what is still not run.

The agent saves HTML reports in `reports/`.

---

## 5. Preparing your test case sheet

The agent reads most common test case layouts. It needs a header row with a **Test Case ID** column and either a **Scenario** or **Test Step** column. These columns are read when present:

| Column (any of these names) | Used for |
|---|---|
| Test Case ID, TC ID, Case ID, ID | The test case's ID (required) |
| Scenario, Title, Summary, Test Case Name, Description | What the case checks |
| Priority, Severity | Priority |
| Preconditions, Prerequisites | What must be true before starting |
| Test Data, Data | Accounts, URLs, values to use |
| Test Step, Steps, Action | The steps |
| Expected Result | The expected result of each step |
| Module, Feature, Role, Section, Area | The module the case belongs to |
| Platform | Limits a case to Web, Android and/or iOS |

Two layouts work:

**One row per step.** Write the ID only on the first row of each case; the rows below it are more steps of the same case.

| Test Case ID | Scenario | Step # | Test Step | Expected Result |
|---|---|---|---|---|
| LG-01 | Valid login | 1 | Open the app | Login screen shows |
| | | 2 | Enter username and password, tap Login | Home screen opens |

**All steps in one cell.** Number the steps in the cell (1., 2., 3.); number the expected results the same way.

**Other things to know:**

- Each **sheet** in an Excel workbook becomes a **module**. Sheets without a test case header, such as a summary sheet, are skipped.
- A **Platform** column with "Web", "Android", "iOS", "Mobile" (Android and iOS) or "Both" limits a case to those platforms. Cases without one run on every platform in the suite.
- Duplicate IDs are renamed (LG-04 → LG-04-2) and reported to you.
- You can also upload the sheet yourself with **Add test cases** on the tracker, or copy the rows in Excel and paste them there.

---

## 6. Platform guidance

| | Web | Android | iOS |
|---|---|---|---|
| **Test on** | The browser named on the run | A physical phone or tablet | A physical iPhone or iPad |
| **Record on the run** | Browser and version, OS | Device model, Android version | Device model, iOS version |
| **Capture evidence** | Win+Alt+R (Xbox Game Bar), Snipping Tool, or screenshots | The phone's built-in screen recorder | Screen Recording in Control Center |
| **Build** | Portal release or version | APK or app build name | TestFlight or build number |

**Evidence files:**

- File types: MP4, WebM, MOV, PNG and JPG.
- Size: up to 20 MB per file, and up to 6 files per test case.
- For larger recordings, upload them to SharePoint or OneDrive and paste the link in **Evidence link**.

---

## 7. Results and what they mean

| Result | Use it when |
|---|---|
| **Passed** | Every step behaved as expected. |
| **Failed** | A step did not give the expected result. Record the step, the defect ID and what happened. |
| **Blocked** | The case could not be completed for a reason outside it, such as missing test data, the environment being down, or an earlier defect. Record the step and the reason. |
| **Not run** | Not executed yet. This is the default. |

Results are kept **per platform**: a case can pass on Web and fail on iOS in the same cycle. Never copy a result from one platform to another; each platform is tested on its own.

---

## 8. Useful requests to the agent

| You want to… | Say something like… |
|---|---|
| Import a new suite | "Import `Payments.xlsx` as the suite Payments, for web and Android." |
| Update a suite | "Replace the Payments suite with this new version of the sheet." |
| Start a cycle | "Start a smoke run of Payments on UAT, web and iOS, build 3.1.0." |
| Run only some cases | "Only the Refund module" or "only PAY-01 to PAY-10." |
| Be guided through testing | "Guide me through the iOS run, starting from PAY-05." |
| Record a result quickly | "Mark PAY-07 as blocked on Android: test card was declined, no defect." |
| Check progress | "How far are we on today's UAT cycle?" |
| Compare platforms | "Which cases pass on web but fail on mobile?" |
| Get a report | "Write the execution report for the 24 Nov UAT cycle." |

---

## 9. Data and security

- **Passwords are never stored in the tracker.** When test cases are imported, passwords in the Test Data column are hidden (`user / ••••••`). Usernames are kept so testers know which account to use. Credentials are kept privately by the team, for example in `automation/.env`.
- Never type OTPs, passwords or personal customer data into notes or results.
- The tracker is private. Only people the owner shares it with can open it.

---

## 10. Questions and troubleshooting

**The agent said "No header row found".** Make sure the first rows of the sheet include a column named like *Test Case ID* and one named like *Scenario* or *Test Step*.

**A module is missing from my run.** When the run was created, that module may have been left out. Start a new run and include it, or ask the agent to add it.

**A test case doesn't appear on the iOS run.** Its Platform column probably excludes iOS. Check the sheet and re-import it.

**I can't upload a recording.** Only Editors can upload files. Paste a link to the recording in **Evidence link** instead, or ask the tracker owner for Editor access. Also check that the file is under 20 MB and is MP4, WebM, MOV, PNG or JPG.

**The Android app shows a Security Alert.** You are probably on an emulator. Use a physical device.

**I saved the wrong result.** Open the case again, change it and save. The newest result replaces the old one.

---

## 11. Glossary

| Term | Meaning |
|---|---|
| **Suite** | A named set of test cases, such as "Najm DA HHD app". |
| **Module** | A group of test cases inside a suite, usually one sheet or one user role. |
| **Environment** | Where the app under test runs: Test, UAT, Staging, Production. |
| **Platform** | Web, Android or iOS. |
| **Run** | One execution of a suite on one platform in one environment. |
| **Cycle** | The runs created together from one request, one per platform. |
| **Evidence** | Screen recordings, screenshots or links that show what happened. |
| **Build** | The version of the app or portal being tested. |
