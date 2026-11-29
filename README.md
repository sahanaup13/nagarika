# 🏙️ Nagarika – Smart Civic Issue Reporting & Grievance Management System

**Making cities better through transparent citizen participation.**

Nagarika is a web-based civic issue reporting and grievance management platform that enables citizens to report public infrastructure problems, track complaint progress, and support existing complaints.

The platform provides a centralized interface for citizens and municipal officers to monitor civic issues, prioritize complaints, and improve accountability in public service delivery.

---

## 📌 1. Project Overview

In many communities, citizens face difficulties reporting everyday civic problems such as:

- Damaged roads and potholes.
- Non-functional streetlights.
- Blocked drainage systems.
- Improper garbage collection.
- Water leakage and supply problems.
- Other public infrastructure issues.

Traditional complaint systems often lack transparency, proper tracking, and public visibility.

**Nagarika addresses these challenges by providing a digital platform where citizens can submit complaints, receive unique complaint IDs, monitor progress, and view community-wide civic issues.**

### 🎯 Main Objectives

1. Simplify civic issue reporting.
2. Improve transparency in complaint management.
3. Enable citizens to track complaints.
4. Help authorities identify high-priority issues.
5. Encourage community participation through complaint support.
6. Monitor departmental performance through public dashboards.

---

## ✨ 2. Key Features

### 👤 A. Citizen Complaint Registration

- Submit civic complaints through an interactive form.
- Select complaint categories.
- Specify ward and nearby landmarks.
- Choose urgency levels.
- Attach supporting photographs.
- Option to submit anonymously.
- Receive a unique complaint ID.

### 🔍 B. Complaint Tracking

- Track complaints using unique complaint IDs.
- View current complaint status.
- Monitor the complaint lifecycle.
- View department assignments.
- Check estimated resolution deadlines.
- Access previous status updates and timestamps.

### 📊 C. Public Dashboard

- View all registered complaints.
- Visualize complaints by category.
- Analyze complaints by ward.
- Filter complaints by status and category.
- Search using complaint IDs, titles, and locations.
- Sort complaints by priority, age, and community support.

### 👍 D. Community Support System

- Citizens can support existing complaints.
- Similar complaints from the same ward are displayed.
- Community support contributes to complaint prioritization.
- Helps reduce duplicate reporting.

### 🏢 E. Municipal Officer Dashboard

- View registered complaints.
- Filter complaints by ward and status.
- Monitor departmental workloads.
- Identify overdue complaints.
- Update complaint statuses.
- Add progress notes.
- Record resolution or rejection reasons.

### ⏱️ F. Priority & SLA Management

The system calculates target resolution periods based on complaint categories and urgency.

| Complaint Category | Normal Target |
|---|---:|
| Pothole / Road Damage | 7 days |
| Streetlight Failure | 3 days |
| Drainage Problem | 5 days |
| Garbage / Waste | 2 days |
| Water Supply | 2 days |
| Other Issues | 7 days |

High-urgency complaints receive shorter target periods.

The dashboard also identifies overdue complaints.

---

## 🛠️ 3. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive interface |
| JavaScript | Application logic and interactivity |
| LocalStorage API | Browser-based data persistence |
| SVG | Icons and interface graphics |
| Google Fonts | Typography |

### Frontend Architecture

- HTML handles the structure and content.
- CSS manages layouts, responsive design, themes, and visual components.
- JavaScript handles complaint registration, validation, tracking, filtering, voting, priority calculations, and status updates.
- LocalStorage maintains application data within the browser.

---

# 🏗️ 4. System Architecture

Nagarika follows a modular frontend architecture.

The application consists of four primary user-facing modules:

1. Citizen Complaint Module
2. Complaint Tracking Module
3. Public Dashboard Module
4. Municipal Officer Module

All modules interact with a shared JavaScript application state and browser-based storage.

### High-Level Architecture Diagram

```mermaid
flowchart TD
    A[Users] --> B[Nagarika Web Application]

    B --> C[Citizen Module]
    B --> D[Complaint Tracking Module]
    B --> E[Public Dashboard]
    B --> F[Officer Dashboard]

    C --> G[JavaScript Application Logic]
    D --> G
    E --> G
    F --> G

    G --> H[Validation and Processing]
    H --> I[Priority and SLA Calculation]
    H --> J[Complaint Status Management]
    H --> K[Community Voting]

    I --> L[Browser LocalStorage]
    J --> L
    K --> L

    L --> M[Updated Application Data]

    M --> D
    M --> E
    M --> F
```

**Architecture explanation:**

- Users interact with the application through different modules.
- JavaScript processes user actions and validates information.
- The application manages complaint records and calculates priorities.
- LocalStorage maintains the complaint information.
- Updated information is displayed across the application modules.

---

# 🔄 5. Complaint Processing Workflow

The complaint lifecycle follows four main stages.

### Complaint Lifecycle Diagram

```mermaid
flowchart TD
    A([Citizen Opens Nagarika]) --> B[Select Issue Category]
    B --> C[Enter Complaint Details]
    C --> D[Select Ward and Location]
    D --> E[Choose Urgency]
    E --> F[Attach Optional Photograph]
    F --> G[Validate Complaint]

    G --> H{Valid Information?}

    H -->|No| C
    H -->|Yes| I[Generate Unique Complaint ID]

    I --> J[Save Complaint]
    J --> K[Submitted]
    K --> L[Verified]
    L --> M[In Progress]
    M --> N[Resolved]

    K --> O[Track Complaint]
    L --> O
    M --> O
    N --> O

    O --> P[Display Status and History]
```

### Complaint Status Definitions

| Status | Description |
|---|---|
| Submitted | Complaint successfully registered |
| Verified | Complaint checked by the authority |
| In Progress | Department is working on the issue |
| Resolved | Issue has been addressed |
| Rejected | Complaint closed with a reason |

---

# 🧩 6. Detailed Module Architecture

### Module 1: Citizen Interface

**Input:**
- Issue category
- Complaint title
- Description
- Ward
- Landmark
- Urgency
- Optional photograph
- Optional citizen name

**Processing:**
- Input validation
- Complaint ID generation
- Department identification
- SLA calculation
- Duplicate complaint suggestions

**Output:**
- Successful complaint registration
- Unique complaint ID
- Department information
- Estimated resolution target

### Module 2: Complaint Tracking

**Input:** Unique complaint ID.

**Processing:**
- Search complaint records.
- Retrieve complaint details.
- Identify current status.
- Calculate SLA information.
- Retrieve complaint history.

**Output:**
- Complaint details
- Status progress indicator
- Timeline of updates
- Resolution deadline

### Module 3: Public Dashboard

**Processing:**
- Category-wise complaint analysis.
- Ward-wise complaint analysis.
- Complaint filtering.
- Search and sorting.
- Community support counting.

**Output:**
- Complaint statistics
- Visual charts
- Public complaint listings
- Priority-based sorting

### Module 4: Officer Dashboard

**Processing:**
- Display complaints.
- Filter by ward and status.
- Calculate departmental workload.
- Identify overdue complaints.
- Update complaint status.
- Record progress notes.

**Output:**
- Updated complaint records.
- Updated status history.
- Departmental workload information.

---

# 🧠 7. Priority Calculation & SLA Logic

Nagarika uses a rule-based prioritization mechanism.

The priority score considers:

- Complaint urgency.
- Number of community supporters.
- Age of the complaint.
- Whether the complaint has exceeded its target resolution period.

### Priority Formula

The implemented scoring logic is:

```text
Priority Score =
(Urgency Weight × 10)
+ Community Votes
+ (Complaint Age in Days × 2)
+ Overdue Bonus
```

Where:

- Low urgency weight = 1
- Medium urgency weight = 2
- High urgency weight = 3
- Overdue bonus = 15 points

### Priority Classification

| Priority Score | Classification |
|---|---|
| 55 or above | P1 – Urgent |
| 32 to 54 | P2 – Soon |
| Below 32 | P3 – Routine |

This rule-based system helps municipal officers identify complaints requiring faster attention.

**Note:** This is a rule-based priority calculation, not a machine-learning prediction model.

---

# 🗂️ 8. Project Directory Structure

```text
nagarika/
│
├── index.html
│
├── style.css
│
├── script.js
│
└── README.md
```

### File Descriptions

**index.html**
- Main application structure.
- Citizen complaint registration form.
- Complaint tracking interface.
- Public dashboard.
- Municipal officer interface.

**style.css**
- Responsive layouts.
- Navigation and dashboard styling.
- Light and dark themes.
- Complaint status indicators.
- Form styling and visual components.

**script.js**
- Application initialization.
- Complaint registration and validation.
- Unique complaint ID generation.
- LocalStorage management.
- Complaint tracking.
- Community voting.
- SLA calculations.
- Priority calculations.
- Public dashboard rendering.
- Officer status updates.

**README.md**
- Project documentation.
- Architecture.
- Features.
- Installation instructions.
- Workflow diagrams.

---

# 💾 9. Data Management Architecture

The current prototype uses browser LocalStorage.

Three primary storage keys are maintained:

| Storage Key | Purpose |
|---|---|
| `nagarika.v1` | Stores complaint records |
| `nagarika.mine` | Stores IDs of complaints filed in the browser |
| `nagarika.voted` | Stores complaint IDs supported by the browser |

### Complaint Data Structure

A complaint record contains:

```json
{
  "id": "NGR-2026-0001",
  "cat": "light",
  "title": "Streetlights not working",
  "desc": "Streetlights are not working near the main road.",
  "ward": "Ward 12 · Station Road",
  "landmark": "Railway underpass",
  "urg": "high",
  "votes": 12,
  "name": "Citizen",
  "photo": null,
  "status": "submitted",
  "created": 1795939200000,
  "history": [
    {
      "s": "submitted",
      "at": 1795939200000,
      "note": "Complaint received and sent to the ward office."
    }
  ]
}
```

The timestamps are represented using JavaScript time values.

---

# 🔐 10. Security & Privacy Considerations

The current implementation is a frontend demonstration.

Important considerations for production deployment:

- Implement secure authentication for citizens and officers.
- Introduce role-based access control.
- Use server-side validation.
- Store complaint records in a secure database.
- Protect uploaded photographs.
- Implement secure API communication.
- Prevent duplicate voting through server-side verification.
- Maintain audit logs for officer actions.
- Protect personally identifiable information.

The current Officer Desk is a demonstration interface without authentication.

---

# 🚀 11. Installation & Execution

### Prerequisites

- Modern web browser.
- Visual Studio Code (recommended).
- Basic understanding of HTML, CSS, and JavaScript.

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/nagarika.git
```

### Step 2: Navigate to the Project

```bash
cd nagarika
```

### Step 3: Open the Project

Open the folder using Visual Studio Code.

### Step 4: Run the Application

Open `index.html` directly in your browser.

Alternatively, use the VS Code Live Server extension.

**No backend server or database installation is required for the current prototype.**

---

# 🔮 12. Future Enhancements

The following features are proposed for future development.

| Enhancement | Purpose |
|---|---|
| Backend Integration | Centralized complaint management |
| Database Integration | Persistent multi-user data storage |
| User Authentication | Secure citizen and officer accounts |
| GPS Integration | Accurate civic issue locations |
| AI-Based Categorization | Automatically classify complaints |
| Image Analysis | Assist in identifying visible civic damage |
| Advanced Analytics | Analyze ward-wise civic performance |
| Notification System | Send complaint status updates |
| Multilingual Support | Support regional languages |
| Mobile Application | Improve accessibility |
| Duplicate Detection | Identify similar complaints across locations |
| Government API Integration | Enable real-world departmental workflows |

### Proposed Future Technology Stack

- Frontend: HTML, CSS, JavaScript / React
- Backend: Python / Django REST Framework
- Database: PostgreSQL
- Authentication: Secure session or token-based authentication
- Maps: Google Maps API / OpenStreetMap
- AI: Python-based machine learning models
- Notifications: Email / SMS integration

These are proposed enhancements and are not part of the current implementation.

---

# 🌍 13. Expected Impact

Nagarika aims to contribute to:

- Better communication between citizens and authorities.
- Improved visibility of civic problems.
- Faster identification of urgent issues.
- Reduced duplicate complaint submissions.
- Greater public participation.
- Improved accountability in municipal administration.

---

# 🎯 14. Project Vision

**Nagarika is built around one simple idea: Every citizen deserves a voice, and every civic issue deserves visibility.**

By bringing complaint reporting, community participation, transparent tracking, and administrative monitoring into one platform, Nagarika aims to create a more responsive and accountable civic ecosystem.

---

## 👩‍💻 15. Developer

**Project Name:** Nagarika  
**Project Category:** Civic Technology / Smart City Solution  
**Project Type:** Web Application Prototype  
**Domain:** Public Grievance Management

---

## 📜 License

This project is developed for educational and demonstration purposes.

A suitable open-source license can be added when the repository is published.
