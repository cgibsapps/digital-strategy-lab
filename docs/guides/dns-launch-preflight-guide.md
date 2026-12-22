# Zero-Downtime DNS & Launch Preflight — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Live Cloudflare DoH • Email-Safe DNS  
**Live Tool:** `https://cgibsonlab.com/projects/dns-launch-preflight/`  
**Source Folder:** `/projects/dns-launch-preflight/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/dns-launch-preflight))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Type any real domain to inspect live A, CNAME, MX, SPF, and DMARC records with actual TTLs, separate web cutover edits from protected email records, and copy a client launch notice.

Inspect any real domain’s live DNS, TTLs, MX, SPF, and DMARC records via Cloudflare DNS-over-HTTPS—then separate web cutover records (A / CNAME) from protected email records, run an 8-point launch checklist, and copy a calm Client Launch Notice.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Pointing a real domain to a new web server on launch day can accidentally knock out company email, leave slow 1-hour TTLs cached, or ship without SPF/DMARC email protection.
* **Why This Approach Works:** Enter any real domain to pull live A, AAAA, CNAME, MX, SPF, and DMARC records via Cloudflare’s free DNS-over-HTTPS API, flag TTL or email-auth risks automatically, and generate color-coded cutover runbooks and client notices.
* **The Bigger Takeaway:** Upgrades a theoretical launch checklist into a real pre-flight diagnostic tool developers and account leads can run on live client domains before every cutover.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/cutoverPanels.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/dnsConfig.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/dnsTable.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/liveDnsInspector.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/dnsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: GoDaddy, Namecheap, Cloudflare DNS, Flywheel Managed WP, DigitalOcean Droplet). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/dnsLookupService.js` | Calculation, formatting, scoring, or export engine — key functions: `cleanDomainInput, queryDoh, detectMailProvider, inspectLiveDomainDns`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildClientLaunchNotice, buildDevRunbook, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Pointing a real domain to a new web server on launch day can accidentally knock out company email, leave slow 1-hour TTLs cached, or ship without SPF/DMARC email protection.
2. Enter any real domain to pull live A, AAAA, CNAME, MX, SPF, and DMARC records via Cloudflare’s free DNS-over-HTTPS API, flag TTL or email-auth risks automatically, and generate color-coded cutover runbooks and client notices.
3. Upgrades a theoretical launch checklist into a real pre-flight diagnostic tool developers and account leads can run on live client domains before every cutover.
4. Even experienced marketers get nervous on website launch day—because one wrong click inside GoDaddy, Namecheap, or Cloudflare can knock out an organization’s entire inbox for hours or leave visitors stuck on the old server because nobody lowered the TTL early.
5. Now upgraded with a Live Domain DNS & Email Auth Inspector : type any real domain (try cgibsonlab.com or your own site) to pull actual live records, verify SPF/DMARC protection, and pair live findings with an email-safe cutover plan.
6. Inspect a real domain live: In Section 1, type any real domain (like cgibsonlab.com or a client site) and click Inspect Live DNS to fetch real A , AAAA , www CNAME , MX , SPF (TXT) , and _dmarc records via Cloudflare DoH.
7. Review live TTL & Email Auth diagnostics: Check the green/amber/red health pills showing whether the domain has Fast Launch TTL (≤600s) , Protected MX , SPF Record , and DMARC Policy .
8. Compare against the Email-Safe Cutover Guardrail: Switch between GoDaddy , Namecheap , Flywheel , DigitalOcean , and Microsoft 365 / Google Workspace in Section 2.
9. Check off & export: Complete the 8-point cutover checklist and click Copy Client Launch Notice or Copy Dev Cutover Runbook (automatically includes live DNS findings when inspected).

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **3. Staging-to-Live Cutover Sequence**
* **4. AE Client Launch Notice**
* **1. Launch Infrastructure Stack**
* **2. Visual Email-Safe DNS Guardrail ()**
* **Live Domain DNS & Email Auth Inspector (Real-Time)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **GoDaddy**, **Namecheap**, **Cloudflare DNS**, **Flywheel Managed WP**, **DigitalOcean Droplet**, **Microsoft 365 Email**, **Google Workspace**, **Lower A & CNAME record TTL to 300 seconds (5 mins) at registrar**, **Load & QA 301 redirect map for any changed legacy URLs**, **Verify HTTPS SSL padlock & force HTTP -> HTTPS redirect**, **WordPress Settings -> Reading: UNCHECK **

**4. Text, Number, Date & Paste Inputs**
* **Client Domain** (`text` input)
* **Client Contact Name** (`text` input)
* **Launch Window** (`text` input)
* **Real domain to inspect** (`text` input) — e.g. *"Enter any real domain (e.g. cgibsonlab.com or yourclient.org)"*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Dev Cutover Runbook`** · **`Copy Client Launch Notice`** · **`Reset Defaults`** · **`Inspect cgibsonlab.com`** · **`Inspect cloudflare.com`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **DNS (Domain Name System)** | The internet’s master phonebook—translating human website names (like cgibsonlab.com) into the computer server IP addresses that load the site and deliver email. | One sloppy DNS edit during a website launch can accidentally break company email overnight. |
| **TTL (Time To Live)** | How many seconds internet servers are told to remember an old DNS record before checking for a new one. | Lowering TTL to 300 seconds (5 minutes) a day before launch makes switching servers fast and easy to undo. |
| **CNAME Record** | A DNS alias that points one web address (like www.yoursite.com) to another domain name rather than a raw IP number. | Commonly used to connect custom domains to hosts like Cloudflare Pages or Webflow. |
| **MX Record (Mail Exchanger)** | The DNS record that tells the entire internet which email server (like Google Workspace or Microsoft 365) should receive mail for your domain. | Rule #1 of website launches: NEVER overwrite MX records when moving your web host! |
| **SPF (Sender Policy Framework)** | A public DNS guest-list declaring exactly which mail servers are officially allowed to send emails using your domain name. | Stops spammers from impersonating your domain and keeps your real newsletters out of the spam folder. |
| **DMARC** | The enforcement rulebook telling Gmail and Outlook what to do (monitor, quarantine to spam, or block) if an email fails your SPF and DKIM checks. | Protects your organization’s reputation from phishing attacks. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?domain=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/dns-launch-preflight/`.
