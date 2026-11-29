Nagarika (ನಾಗರಿಕ)

Public Grievance and Civic Issue Reporting System

A web app where citizens report civic problems (potholes, dead streetlights, blocked drains, garbage, water leaks), follow each complaint through every stage, and see how each ward is performing. Officers get a desk to verify, assign and close complaints.

Live demo: https://sahanaup13.github.io/nagarika/

This is a community project prototype. It runs fully in the browser with no backend. Complaints you file stay in your own browser. Items tagged Sample are placeholder data for the demo.

Table of contents
Problem statement
Proposed solution
Key features
System architecture
Complaint lifecycle
How priority and target dates work
Data model
Project structure
Tech stack
Run locally
Deploy on GitHub Pages
Limitations
Future scope
Author
Problem statement

Citizens face everyday civic problems such as damaged roads, failed streetlights, clogged drains and uncollected garbage. Reporting them today is slow and unclear:

There is no single, simple place to file a complaint.
After filing, the citizen gets no complaint ID and cannot see what happened next.
The same problem is reported many times, while nobody can see which issues are most urgent or how many people are affected.
Complaints reach the wrong department, or sit with no target date.
Officers have no clear view of what is open, overdue or most important.
There is no public view of ward-wise performance, so there is little accountability.
Proposed solution

Nagarika gives citizens and officers one shared, transparent system:

A short complaint form that takes about a minute and routes the issue to the right department automatically.
A complaint ID issued instantly, so the citizen can track the issue through every stage with a time and a note for each update.
A public board where every complaint is visible, with charts by issue type and by ward, so progress is visible to everyone.
Duplicate awareness: before submitting, the citizen sees similar open complaints in the same ward and can support one instead of filing another. Support counts help officers see what matters most.
An officer desk that ranks open complaints by priority, flags those past their target date, and lets officers update status with a note.
Key features

Citizen side

5-step complaint form: issue type, title and description, ward and landmark, urgency, optional photo and optional name.
Anonymous reporting (name is optional).
Photo upload, resized in the browser before it is saved.
Department and target fix time are shown before submitting.
Similar open complaints in the same ward and category are suggested, with a Support button.
Instant complaint ID in the format NGR-<year>-<number>.
Tracking page with a stage stepper and a full timeline of timestamped notes.
Public board with search, filters (issue type, ward, status), sorting (newest, most supported, oldest open, highest priority) and bar charts split into open and closed.

Officer side (demo mode, no sign-in)

Department overview showing open and overdue counts.
Work list filtered by status and ward.
Status updates with a note, reflected immediately on the board and tracking page.
Automatic priority label: Urgent, Soon or Routine.

General

Works on phones and desktops.
Form errors announced to screen readers, labelled inputs and a live toast region.
Kannada name displayed in the header (Noto Sans Kannada).
Reset demo data button in the footer.
System architecture

Nagarika is a static single-page application. All logic runs in the browser. The browser's localStorage plays the role of the database.

Browser (client side only)
Users
script.js
fonts
serves files
Citizen
Officer
index.html4 views: Report, Track,Public board, Officer desk
style.csslayout, theme, responsive
Hash router#report #track #board#officer
Form validationand photo resizing
Business logicrouting, target dates,priority,similar-complaint check
Renderersstepper, timeline, charts,lists
localStoragenagarika.v1 : complaintsnagarika.mine : my IDsnagarika.voted : my supportvotes
Google Fonts(only external call)
GitHub Pagesstatic hosting

Layers at a glance

Layer	What it does	Where it lives
Presentation	Page structure and styling	index.html, style.css
Application logic	Routing between views, validation, priority and target-date rules, rendering	script.js
Data	Complaints, the user's own complaint IDs and support votes	Browser localStorage
Hosting	Serves the static files	GitHub Pages
Complaint lifecycle
invalid or duplicate
cannot be actioned
Citizen files complaint
SubmittedID issued
Verifiedward officer checks
In progresscrew assigned
Resolvedclosing note logged
Rejected

Every change adds an entry to the complaint's history (status, time, note), which is what the tracking timeline shows.

How priority and target dates work

Department routing and base target time

Issue	Department	Base target (days)
Pothole or road damage	Roads & Infrastructure	7
Streetlight failure	Street Lighting	3
Drainage problem	Drainage & Sewerage	5
Garbage or waste	Solid Waste Management	2
Water leakage or supply	Water Supply Board	2
Other civic issue	Ward Office	7

Urgency adjusts the target time

Urgency	Meaning	Multiplier
Low	A nuisance	1.5 x
Medium	Affects daily use	1 x
High	Safety risk	0.5 x

target days = max(1, round(base days x multiplier)), counted from the day of filing. A complaint is overdue once that date passes while it is still open.

Priority score (used by the officer desk and the "Highest priority" sort)

score = urgency weight x 10  +  supporters  +  age in days x 2  +  15 (if overdue)

Urgency weights are Low 1, Medium 2, High 3. Labels: score 55 or more is Urgent, 32 or more is Soon, anything lower is Routine.

Data model

Each complaint is one object stored in an array under the nagarika.v1 key.

Field	Description
id	Complaint ID, e.g. NGR-2026-0005
cat	Issue type: pothole, light, drain, waste, water, other
title, desc	Short title (max 80 chars) and description (max 500 chars)
ward, landmark	Ward from the list and a free-text landmark
urg	low, med or high
status	submitted, verified, progress, resolved or rejected
votes	Number of citizens supporting the complaint
created	Creation timestamp
history	List of { s: status, at: timestamp, note } entries
photo	Optional resized image stored as a data URL
name	Optional reporter name (blank means anonymous)

Other keys: nagarika.mine (IDs filed from this browser) and nagarika.voted (complaints this browser has supported).

Project structure
nagarika/
├── index.html     # Page markup: header, hero and the 4 views
│                  #   (Report, Track, Public board, Officer desk)
├── style.css      # All styling: layout, components, responsive rules
├── script.js      # All logic: data, rules, rendering, events
├── README.md      # Project documentation
└── .gitignore     # Files git should ignore

There is no build step, no package manager and no backend.

Tech stack
HTML5, CSS3, vanilla JavaScript (ES5 style, no frameworks or libraries)
Browser localStorage for persistence
Hash-based routing (#report, #track, #board, #officer)
Google Fonts: Barlow, Barlow Condensed, Noto Sans Kannada
GitHub Pages for hosting
Run locally

No installation is needed beyond a simple static server.

bash
git clone https://github.com/sahanaup13/nagarika.git
cd nagarika

Then use either option:

bash
# Option 1: Node.js
npx serve .

# Option 2: Python
python -m http.server 8000

Open the URL it prints (for example http://localhost:3000 or http://localhost:8000).

Because data lives in localStorage, each address and port has its own saved data. Use the same port every time to keep your complaints.

Deploy on GitHub Pages
Push the code to a public GitHub repository.
Open Settings → Pages.
Under Branch, choose main and / (root), then click Save.
The site goes live at https://<your-username>.github.io/nagarika/.
Limitations
No backend or database. Data is stored per browser, so a complaint filed on one device is not visible on another.
Officer desk has no sign-in. It is a demo; anyone can open it.
Sample data. The starting complaints are placeholders, not real reports.
No notifications. Citizens are not alerted when status changes; they check the tracking page.
Photo storage. Photos are saved in localStorage, which has a small size limit (about 5 MB), so many large photos can fill it.
Fonts need internet. Without a connection, system fonts are used.
Not an official government system.
Future scope
Backend and database (for example Node.js with PostgreSQL, or Firebase) so complaints are shared across all devices.
Real authentication with separate citizen, ward officer and admin roles.
Map view and GPS pin-drop for exact complaint location.
SMS, email or WhatsApp updates when status changes.
Full Kannada and English interface.
Photo storage on cloud storage instead of localStorage.
Before and after photos from the crew when closing a complaint.
Analytics dashboard: average resolution time per department and ward.
Automatic escalation of complaints that stay overdue.
Author

Sahana (@sahanaup13)
