# The Glass Box Ladder — Career Advancement & Silent Pay Cut — Complete Plain-English Guide & Build Blueprint

**Workbench:** The Healthy Workplace OS (`/projects/workplace-culture-os/?module=glass-box-ladder`)  
**Live Tool:** `https://cgibsonlab.com/projects/glass-box-ladder/`  
**Source Folder:** `/projects/glass-box-ladder/`  
**Interactive Blueprint & Live Element X-Ray:** Click **How It's Built** (or **X-Ray**) right inside the tool.  
**Plain-English Tooltips:** Enabled automatically via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Graph real purchasing power loss across 2.5+ years with zero raises or COLA against replacement-hire costs, then test unconventional staff pitches under Black Box vs. Glass Box rules.

**Think of it like this:** Think of it like an MRI machine for everyday office friction—letting leaders and teammates toggle realistic workplace habits ON or OFF and watch morale, wasted hours, and hidden dollar costs respond live.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Friction:** Turns a messy, hard-to-visualize decision into clear, interactive numbers you can test in seconds inside The Glass Box Ladder — Career Advancement & Silent Pay Cut.
* **Shared Team Context:** Connects seamlessly to `assets/workplace-os-shared.js` (`localStorage` key `workplace_os_context_v1`) so your team size, work mode (in-person/hybrid/remote), budget posture, role lens, and average salary flow automatically across all 12 Healthy Workplace OS simulators.
* **Built-In Scenarios & Circuit Breakers:**
* **Pitch a Flagship Campaign Redesign**
* **Offer to Own Unused Software Stack**
* **Build a Self-Service Intake & QA Tool**
* **Join Upstream Strategy Planning**
* **Annual COLA Floor + Scheduled Review Calendar**
* **Published Level Criteria (No Moving Goalposts)**
* **15% Unconventional Sandbox + Mandatory Written Reply**
* **Honor Promotion & Upskilling Commitments**

## 3. How It Works Under the Hood (File Map & Privacy)

* **Built-In Data:** Built-in scenarios and options baked right into the script (including: Pitch a Flagship Campaign Redesign, Offer to Own Unused Software Stack, Build a Self-Service Intake & QA Tool, Join Upstream Strategy Planning) so you can click and explore immediately.
* **Live Feeds vs. Offline:** None — runs 100% offline inside your browser using zero external servers or API keys.
* **Privacy & Storage:** 100% private in browser memory: nothing is sent to a server or stored in an account. Refreshing gives you a clean slate.

| File | Role in the Project |
| :--- | :--- |
| `projects/glass-box-ladder/index.html` | The Skeleton (HTML) — Defines every heading, button, input box, slider, and empty output area on the screen before colors or math are added. |
| `projects/glass-box-ladder/js/main.js` | The Traffic Cop (Controller) — Holds the app's live state, attaches event listeners to buttons and sliders, calls the calculator brain, and tells screen painters to redraw. |

## 4. Step-by-Step Instructions & How to Duplicate It Yourself

### Using the Simulator
1. Open the simulator directly or inside **The Healthy Workplace OS** workbench.
2. Adjust your **Team Context** (team size, hybrid/remote setting, average salary) in the shared context strip to personalize the dollar and morale math.
3. Click through the built-in real-world cases and toggle the healthy leadership habits ON and OFF to watch the hidden cost, morale impact, and hours saved update live.
4. Click **How It's Built → Launch Live Element X-Ray on Page** at any time to click individual buttons, sliders, and readouts and inspect how each piece is built.

### Duplicate It From Scratch (Build Recipe)
1. Create a new folder named glass-box-ladder/ with index.html (the skeleton), styles.css (paint & layout), and js/main.js (the traffic cop).
2. Sketch the visible inputs (presets, sliders, dropdowns, or text boxes) and empty result containers in index.html first so the screen makes sense before writing any math.
3. Store your built-in examples and scoring rules in a plain JavaScript array or JSON table so changing words or weights never risks breaking code.
4. Write one clean calculation function that takes the current input values and returns a single tidy result object (scores, totals, status badge, and plain-English summary).
5. Connect every input with addEventListener('input' or 'click', update) so any change updates your state object and redraws the results immediately.
6. Test edge cases (all sliders at minimum, all at maximum, blank text) and add a 1-click Copy Summary button using navigator.clipboard.writeText().

### No-Code / Spreadsheet Equivalent
Place team size, average salary, and four ON/OFF habit checkboxes at the top of a sheet, then multiply wasted hours per week × hourly rate × 52 weeks to show the annual dollar cost of friction vs. healthy habits.
