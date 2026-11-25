# QA Agent for Manual Testing on Web, Android and iOS

**A guide for testers and QA leads** · Last updated 25 November 2026

---

## 1. What is the QA Agent?

The QA Agent helps a QA team run **manual** test cycles on web applications and on mobile apps for Android and iOS.

You give it your test cases and tell it two things:

- **the environment** to test in, such as Test, UAT, Staging or Production;
- **the platforms** to test on: Web, Android, iOS, or any combination.

The agent then does the bookkeeping for you:

- it loads the test cases into a shared tracker;
- it creates one test run for each platform you chose;
- on **web**, it carries out the test steps in a Chrome window that you can watch, and checks each screen against the expected result;
- on **Android and iOS**, it walks you through each test case step by step while you test on the device;
- it records the results and produces a report that compares the platforms.

A person stays in charge of every result. On web, the agent proposes Pass, Fail or Blocked, and nothing is recorded until the tester confirms it. On mobile, the tester does the testing on a real device.

---

## 2. The parts of the agent

| Part | What it is | Who uses it |
|---|---|---|
| **The agent** | Claude Code, opened on the `QA-Agent` folder. You talk to it in plain language. | QA lead, testers |
| **The tracker** | A shared web page: https://claude.ai/artifact/SyUQ3yfSyuhiep1fwmtxrH. It holds the test suites, the runs, the results and the evidence. | Everyone on the team |
| **The browser tool (Playwright)** | Set up in `.mcp.json`. It lets the agent open Chrome and click, type and take screenshots during web runs. | The agent, watched by the tester |
| **The importer** | `agent/import-cases.js`. It reads test case sheets (.xlsx, .csv, pasted rows, .json). The agent runs it for you. | The agent |
| **The knowledge base** | `knowledge-base/`. Background on the product under test, such as roles, flows, test data and environments. | The agent, testers |
| **The agent's instructions** | `CLAUDE.md`. The workflow the agent follows in every session. | The agent |
| **Android automation** | `automation/`. Automated WebdriverIO + Appium tests for the Najm DA HHD app. Separate from the manual workflow, and only used when you ask for it. | Automation engineers |

### What is the tracker?

The tracker is the team's shared test execution page, opened in a browser at https://claude.ai/artifact/SyUQ3yfSyuhiep1fwmtxrH. It replaces the usual test execution spreadsheet. Instead of each tester filling in their own copy, everyone records results on the same live page, and the agent reads and writes the same data.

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

## 3. Setting up (once per computer)

Do these steps once. Afterwards, each new cycle starts at section 4.

### 3.1 Install the tools

| Tool | Why | Check it is installed |
|---|---|---|
| **Claude Code** (VS Code extension, desktop app or terminal) | This is where you talk to the agent. | It opens and you can sign in. |
| **Node.js 18 or later** | Runs the importer and the browser tool. | `node --version` in a terminal |
| **Git** | Gets the `QA-Agent` repository. | `git --version` |
| **Google Chrome** | The browser the agent uses for web runs. | Chrome opens normally. |

### 3.2 Get the repository

1. Clone the `QA-Agent` repository and open the folder in VS Code (or start Claude Code in that folder).
2. If you will run the Android automation, copy `automation/.env.example` to `automation/.env` and fill it in. You don't need this for manual testing. Never commit `.env`; Git already ignores it.

### 3.3 Turn on the browser tool

1. The first time you open the folder, Claude Code asks whether to allow the project's MCP server called **playwright**. Choose **Allow**.
2. If you missed the prompt, or the agent says it has no browser tools, type `/mcp` in Claude Code, check that `playwright` is listed and connected, then reload the window.
3. To test it, ask the agent: *"Open the Test portal in the browser."* A Chrome window should open on the portal.

The browser starts with a **clean profile** in every session: no saved logins, cookies or history from earlier runs. It is the same as a fresh incognito window.

### 3.4 Get access to the tracker

The owner shares the tracker with you from the page's **Share** menu. You need Editor or Contributor access to record results. Viewers can only read. Only Editors can upload evidence files. Everyone else can paste a link to the evidence instead.

### 3.5 Have your test devices ready

- **Web:** Chrome on your computer. Note the Chrome version and OS for the run.
- **Android:** a physical phone. Some apps, the Najm DA HHD app among them, refuse to run on emulators.
- **iOS:** a physical iPhone or iPad with the build installed, for example from TestFlight.
- **Accounts:** the usernames, passwords and OTP access for the roles your cases need. You type these yourself. The agent never does.

---

## 4. How a test cycle works

```
 You give test cases      The agent imports        The agent creates       Execution               The agent reports
 + environment       ──►  them as a suite     ──►  one run per        ──►  Web: agent drives  ──►  per platform
 + platforms              in the tracker           platform                Chrome, you confirm
                                                   (one "cycle")           Mobile: you test,
                                                                           agent guides
```

### Step 1: Give the agent your test cases

Attach or point to the file, and say where and how to run it. For example:

> Here are the login test cases (`Login_TCs.xlsx`). Run them on **UAT** on **Android and iOS**. Build 2.4.0. Devices: Samsung A54 on Android 14, iPhone 15 on iOS 18.

> Import `checkout-cases.csv` as the suite "Shop checkout" for **Web**. Run it on **Staging** in Chrome 131 on Windows 11.

> Start a regression run of the **Najm DA user journey** suite on **Test**, web, Chrome on Windows 11.

If you leave out the environment or the platforms, the agent asks for them. You can also add the build and devices later.

The agent replies with what it found, for example *"42 test cases in 5 modules; 2 warnings: duplicate ID LG-04 renamed to LG-04-2"*, and then saves the suite. If the suite is already in the tracker, it skips this step.

### Step 2: The agent creates the runs

For each platform you chose, the agent creates **one run**. The runs of one request share a **cycle**, so you can compare them side by side. Each run records:

- the suite and the modules included;
- the environment;
- the platform;
- the build or app version;
- the device and OS version, or the browser and OS for web;
- the date and an optional label, such as "Regression" or "Smoke".

The agent gives you the tracker link when the runs are ready.

### Step 3: Execute the tests

There are three ways to execute. You can mix them within one cycle.

**A. Web: the agent runs the steps in Chrome (Playwright)**

Use this for web runs. Say *"Run the web cases"* or *"Execute the web run on Test"*.

1. The agent opens the environment's portal in a Chrome window on your screen.
2. **At the login page it stops.** You type the username, password and OTP in the browser yourself, then tell the agent you are logged in. When a case needs a different role, the agent asks you to log out and log in as that role.
3. For each case, the agent shows the preconditions and test data. Then it does the steps one at a time: clicking, typing and choosing options. After each step it checks the screen against the expected result.
4. It stops at the first step that doesn't match, or that it can't do, such as a captcha, missing test data or a button it can't find. It shows you what it saw next to what was expected.
5. It proposes **Passed**, **Failed** or **Blocked**. You confirm or correct it and add the defect ID and notes.
6. Only then does it save the result to the tracker, marked as `<your name> + Claude (Playwright)`. Reports can then tell agent-run results from hand-run ones.

> You: Run the Najm DA user journey on web, Test environment. Chrome 131, Windows 11.
> Agent: Run created (66 cases). Chrome is open on the Damage Assessment Test portal. Please log in as the Assessor and tell me when you see the home page.
> You: Logged in.
> Agent: **UJ-01 · Create a new case.** Step 1: Click New Case. Expected: the case form opens. Matches. Step 2: Fill the form and click Save. Expected: "Case saved". Seen: "Server error 500". I propose **Failed at step 2**. Defect ID and notes?
> You: Confirm. Defect NAJM-1501.
> Agent: Saved as Failed at step 2 with defect NAJM-1501. Next: UJ-02…

You can watch the browser the whole time. Say *"stop"*, *"skip this case"* or *"go back to step 3"* at any point. To do a step yourself, say *"I'll do this step"*. The agent waits, then carries on from there.

Screenshots are saved on your computer in `evidence/<run>/<case>/`. Upload the ones you want on the tracker page. This folder is never committed to Git, because screenshots can show real customer data.

**B. Android and iOS: guided by the agent in chat**

Say *"Guide me through the Android run"*. The agent shows one test case at a time, waits for your outcome, and saves it to the tracker before moving to the next. This works well when you are holding the device and only want to read the next step.

> Agent: **LG-02 · Invalid password** (Android · UAT). Step 1: Enter a valid username and a wrong password. Expected: "Invalid credentials" error. Result?
> You: Fail at step 1, the app crashes. Defect NAJM-1432.
> Agent: Saved as Failed at step 1 with defect NAJM-1432. Next: LG-03…

**C. Any platform: on the tracker page**

1. Open the tracker and pick the run. Use the **Platform** and **Environment** filters at the top to find it quickly.
2. Open a test case. You see its preconditions, test data, and numbered steps with expected results.
3. Do the steps on the device or browser.
4. Choose **Passed**, **Failed** or **Blocked**. For a failure, pick the step that failed and enter the defect ID and notes.
5. Attach evidence: a screen recording or screenshots.
6. Click **Save result**. Everyone looking at the tracker sees it straight away.

### Step 4: Review and report

- On the tracker, each run shows how many cases passed, failed, were blocked or are still to run. It also breaks these numbers down per module, and has a **Daily runs** chart to compare days and platforms.
- **Same cycle on other platforms** shows the Web, Android and iOS runs of one cycle next to each other.
- Ask the agent for a report:

> Give me a report of today's UAT cycle.

The report includes:

- the totals for each platform;
- every failure, with its step, defect and notes;
- cases that **pass on one platform and fail on another**;
- which results were run by the agent in Chrome and which by a tester;
- what is still not run.

The agent saves HTML reports in `reports/`.

---

## 5. A full cycle, start to finish

Here is one cycle from request to report: web and Android, on the Test environment.

| # | You do | The agent does |
|---|---|---|
| 1 | Open the `QA-Agent` folder in Claude Code. | Loads its instructions from `CLAUDE.md`. |
| 2 | *"Import `Regression_Nov.xlsx` as the suite Regression Nov. Run it on Test, web and Android. Web: Chrome 131 on Windows 11. Android: Samsung A54, Android 14, build 12-Nov."* | Imports the sheet, reports the case and module counts and any warnings, and saves the suite to the tracker. |
| 3 | Check the counts. | Creates one web run and one Android run in one cycle, and gives you the tracker link. |
| 4 | *"Run the web cases."* | Opens Chrome on the Test portal and waits at login. |
| 5 | Log in yourself, then say *"logged in"*. | Runs each case, proposes a result and waits for you. |
| 6 | Confirm each result. Add defect IDs for failures. | Saves each confirmed result to the web run. |
| 7 | Pick up the Android phone. *"Guide me through the Android run."* | Shows each case's steps and saves your results to the Android run. |
| 8 | Upload the evidence you want to keep on the tracker page. | — |
| 9 | *"Write the report for today's Test cycle."* | Saves an HTML report in `reports/` comparing web and Android. |

You can stop at any point and come back later. Results are saved one by one, so nothing is lost. To continue, say *"Continue the web run from UJ-15"* or *"What's left on the Android run?"*.

---

## 6. Preparing your test case sheet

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

**One row per step.** Write the ID only on the first row of each case. The rows below it are more steps of the same case.

| Test Case ID | Scenario | Step # | Test Step | Expected Result |
|---|---|---|---|---|
| LG-01 | Valid login | 1 | Open the app | Login screen shows |
| | | 2 | Enter username and password, tap Login | Home screen opens |

**All steps in one cell.** Number the steps in the cell (1., 2., 3.). Number the expected results the same way.

**Other things to know:**

- Each **sheet** in an Excel workbook becomes a **module**. Sheets without a test case header, such as a summary sheet, are skipped.
- A **Platform** column with "Web", "Android", "iOS", "Mobile" (Android and iOS) or "Both" limits a case to those platforms. Cases without one run on every platform in the suite.
- Duplicate IDs are renamed (LG-04 → LG-04-2) and reported to you.
- You can also upload the sheet yourself with **Add test cases** on the tracker, or copy the rows in Excel and paste them there.

**Tips for web cases the agent will run in Chrome:**

- Write steps with the words shown on the screen, such as *Click **Submit Claim***, not *Click the blue button*. The agent finds buttons and fields by their labels.
- Make expected results specific: *"Message 'Case saved' appears and the status is Pending"* is easy to check. *"Works correctly"* is not.
- Put the values to enter in **Test Data**, such as plate number, amounts and dates. Put the username there too. Leave out passwords and OTPs; you type those at login.

---

## 7. Platform guidance

| | Web | Android | iOS |
|---|---|---|---|
| **Who does the steps** | The agent, in Chrome, while you watch and confirm | You, guided by the agent | You, guided by the agent |
| **Test on** | Chrome on your computer | A physical phone or tablet | A physical iPhone or iPad |
| **Record on the run** | Browser and version, OS | Device model, Android version | Device model, iOS version |
| **Capture evidence** | Saved automatically in `evidence/`; add more with Win+Shift+S or Win+Alt+R | The phone's built-in screen recorder | Screen Recording in Control Center |
| **Build** | Portal release or version | APK or app build name | TestFlight or build number |

**Evidence files on the tracker:**

- File types: MP4, WebM, MOV, PNG and JPG.
- Size: up to 20 MB per file, and up to 6 files per test case.
- For larger recordings, upload them to SharePoint or OneDrive and paste the link in **Evidence link**.

**If the browser tool isn't available** (not approved, Chrome missing, or you prefer to test by hand), the agent falls back to guiding you through the web cases one at a time, as on mobile.

---

## 8. Results and what they mean

| Result | Use it when |
|---|---|
| **Passed** | Every step behaved as expected. |
| **Failed** | A step did not give the expected result. Record the step, the defect ID and what happened. |
| **Blocked** | The case could not be completed for a reason outside it, such as missing test data, the environment being down, a captcha, or an earlier defect. Record the step and the reason. |
| **Not run** | Not executed yet. This is the default. |

Results are kept **per platform**: a case can pass on Web and fail on iOS in the same cycle. Never copy a result from one platform to another. Each platform is tested on its own.

On web runs, a result marked `+ Claude (Playwright)` means the agent did the steps and the named tester confirmed the outcome.

---

## 9. Useful requests to the agent

| You want to… | Say something like… |
|---|---|
| Import a new suite | "Import `Payments.xlsx` as the suite Payments, for web and Android." |
| Update a suite | "Replace the Payments suite with this new version of the sheet." |
| Start a cycle | "Start a smoke run of Payments on UAT, web and iOS, build 3.1.0." |
| Run only some cases | "Only the Refund module" or "only PAY-01 to PAY-10." |
| Run web cases in Chrome | "Run the web cases on Test." |
| Take over a step yourself | "I'll do this step." Then say "done" when you've finished. |
| Skip or stop | "Skip this case", "stop here", "continue from PAY-12." |
| Be guided on mobile | "Guide me through the iOS run, starting from PAY-05." |
| Record a result quickly | "Mark PAY-07 as blocked on Android: test card was declined, no defect." |
| Check progress | "How far are we on today's UAT cycle?" |
| Compare platforms | "Which cases pass on web but fail on mobile?" |
| Get a report | "Write the execution report for the 24 Nov UAT cycle." |

---

## 10. Data and security

- **Passwords are never stored in the tracker.** When test cases are imported, passwords in the Test Data column are hidden (`user / ••••••`). Usernames are kept so testers know which account to use.
- **You log in yourself.** On web runs, the agent stops at the login page and you type the password and OTP into Chrome. The agent never types, reads or stores them.
- **The browser starts clean.** Each session uses a fresh browser profile, so no login is kept on disk between sessions.
- **Screenshots stay on your computer.** The `evidence/` folder is never committed to Git. Upload only the screenshots that are needed, and only to the tracker.
- Never type OTPs, passwords or personal customer data into notes or results.
- The tracker is private. Only people the owner shares it with can open it.

---

## 11. Questions and troubleshooting

**The agent said "No header row found".** Make sure the first rows of the sheet include a column named like *Test Case ID* and one named like *Scenario* or *Test Step*.

**The agent says it has no browser tools, or Chrome doesn't open.** Type `/mcp` in Claude Code and check that **playwright** is connected. If it isn't listed, reload the window and choose **Allow** when asked. Check that Chrome and Node.js are installed.

**The agent stopped at a step it couldn't do.** This can be a captcha, a file upload from a folder it can't reach, or a button it can't find. Do the step yourself in the browser, say *"done"*, and the agent carries on. If the step can't be completed at all, mark the case Blocked.

**The agent's proposed result is wrong.** Correct it before you confirm, for example *"No, that's a Pass: the message text changed by design."* Nothing is saved until you confirm.

**The browser logged out in the middle of a run.** Log in again in the same window and tell the agent. It continues from the case it was on.

**A module is missing from my run.** When the run was created, that module may have been left out. Start a new run and include it, or ask the agent to add it.

**A test case doesn't appear on the iOS run.** Its Platform column probably excludes iOS. Check the sheet and re-import it.

**I can't upload a recording.** Only Editors can upload files. Paste a link to the recording in **Evidence link** instead, or ask the tracker owner for Editor access. Also check that the file is under 20 MB and is MP4, WebM, MOV, PNG or JPG.

**The Android app shows a Security Alert.** You are probably on an emulator. Use a physical device.

**I saved the wrong result.** Open the case again, change it and save. The newest result replaces the old one. You can also tell the agent: *"Change UJ-07 on web to Passed."*

---

## 12. Glossary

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
| **Playwright** | The browser tool the agent uses to carry out web test steps in Chrome. |
| **MCP server** | A plug-in that gives Claude Code extra tools. The `playwright` server gives it the browser. |
