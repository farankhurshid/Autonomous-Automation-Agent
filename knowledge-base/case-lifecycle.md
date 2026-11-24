# Case Lifecycle

A DA case is registered by an RO, assessed in the field by an Assessor on the HHD app, and then finished along one of four paths chosen by the Assessor.

```mermaid
flowchart TD
    RO["RO registers case<br/>(web or HHD)"] --> PAY["RO takes payment<br/>Cash or POS"]
    PAY --> AS["Assessor (HHD)<br/>Start Shift, Start Case"]
    AS --> CP{"Case Path"}

    CP -->|Repair without Spare Parts| DONE1["Case completed"]

    CP -->|Repair with Spare Parts| SP["Spare Part user<br/>estimates parts"]
    SP -->|Raise Inquiry| INQ["Waiting for Clarification"]
    INQ -->|DA Center Supervisor accepts or rejects| SP
    INQ -->|SP Supervisor cancels| SP
    SP --> SPS["Spare Part Supervisor<br/>double estimation"]
    SPS --> DONE2["DA Case Completed"]

    CP -->|"Evaluation<br/>Minor / Moderate / Major"| EV1["Evaluator (web or HHD)"]
    EV1 --> DONE3["Case completed"]

    CP -->|"Evaluation<br/>Severe"| EV2["Evaluator (web or HHD)"]
    EV2 --> MGR{"DA Center Manager<br/>Pending for Approval"}
    MGR -->|Approve| DONE4["Approved, case completed"]
    MGR -->|Reject| REASS["Re-assessment<br/>back to Assessor"]
    REASS --> AS
```

## Case paths (Assessor's choice on the Damage Info screen)

| Case Path | Damage Type | Assessor's next screen | Goes to | Test case |
|---|---|---|---|---|
| Repair without Spare Parts | any | Spare Parts (no depreciation fields) | Completed straight away | AS-002 |
| Repair with Spare Parts | any | Spare Parts (with Depreciation and Reason of Depreciation) | Spare Part user | AS-003 |
| Evaluation | Minor, Moderate or Major | Evaluation (Classification, Reason, Comments) | Evaluator, then completed | AS-004 |
| Evaluation | Severe | Evaluation (adds Severe Damage Category) | Evaluator, then DA Center Manager approval | AS-005 |

## Case stages seen in the manual and test cases

| Stage | Set when | Next actor |
|---|---|---|
| Case registered | RO saves case information | RO (payment) |
| Waiting for payment | High-cost case needs payment (RO-002) | RO |
| Waiting for assessor / Assigned to assessor | RO pays and assigns an assessor | Assessor |
| New, Re-assessment (labels on the Assessor's case list) | New case, or one the DA Center Manager rejected | Assessor |
| Waiting for spare part / Assigned to spare part user / Case accepted by spare part user | Assessor finishes with Repair with Spare Parts | Spare Part user |
| Waiting for Clarification | Spare Part user raises an inquiry | DA Center Supervisor, or SP Supervisor to cancel |
| Waiting for evaluator / Assigned to evaluator | Assessor finishes with Evaluation, or after high-cost payment | Evaluator |
| Pending for Approval | Evaluator submits a Severe case | DA Center Manager |
| Approved | DA Center Manager approves | Done |
| Rejected | DA Center Manager rejects (case goes back for re-assessment) | Assessor |
| DA Case Completed | Spare Part Supervisor submits double estimation, or another path finishes | Done |

## Locking (Case Adjustment)

Any case can be locked by one user for editing through Case Adjustment Search. While it is locked, other users see "This case is currently locked by [Username]. Please contact the user to unlock it". See [09-case-adjustment.md](09-case-adjustment.md).
