/**
 * CGIBSONLAB UNIVERSAL PLAIN-ENGLISH JARGON TOOLTIP ENGINE v1.0
 * Automatically scans static & dynamically rendered text across cgibsonlab.com
 * tools and turns technical/industry jargon into accessible hover & tap
 * plain-English tooltips (with automatic light/dark theme detection).
 *
 * Safe DOM guardrails:
 *  - Never touches scripts, styles, code, inputs, selects, buttons, links, or SVGs
 *  - Annotates only the FIRST occurrence of each term per text block (clean, uncluttered)
 *  - Watches dynamic JS renders via a lightweight debounced MutationObserver
 */
(function initCgibsonLabJargonTooltips() {
    if (window.__CGIBSONLAB_JARGON_LOADED__) return;
    window.__CGIBSONLAB_JARGON_LOADED__ = true;

    const GLOSSARY = {
    "AEO": {
        "caseSensitive": true,
        "title": "AEO (Answer Engine Optimization)",
        "plain": "Writing web pages with clear, direct answers up front so AI tools (like ChatGPT, Perplexity, and Google AI Overviews) can quote you accurately.",
        "why": "People increasingly read the AI summary instead of clicking 10 blue links—clear structure gets your work cited."
    },
    "GEO": {
        "caseSensitive": true,
        "title": "GEO (Generative Engine Optimization)",
        "plain": "Structuring facts, tables, and credible sources on a page so generative AI search engines trust and include your content in synthesized answers.",
        "why": "Pairs plain-English writing with concrete specifics so AI models choose your page over generic fluff."
    },
    "SEO": {
        "caseSensitive": true,
        "title": "SEO (Search Engine Optimization)",
        "plain": "Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers.",
        "why": "Good SEO brings steady, free visitors who are actively looking for what you offer."
    },
    "SERP": {
        "caseSensitive": true,
        "title": "SERP (Search Engine Results Page)",
        "plain": "The exact page of links, AI summaries, maps, and questions you see right after typing something into Google.",
        "why": "Knowing who already owns the SERP tells you whether you have a real shot at being seen."
    },
    "CTR": {
        "caseSensitive": true,
        "title": "CTR (Click-Through Rate)",
        "plain": "The percentage of people who actually click your link or button out of everyone who saw it.",
        "why": "High impressions with a tiny CTR means your headline or preview text isn’t convincing people to click."
    },
    "CTA": {
        "caseSensitive": true,
        "title": "CTA (Call to Action)",
        "plain": "The clear next step you invite a reader to take—like a button that says 'Try the Calculator' or 'Sign Up Free.'",
        "why": "Without one obvious CTA, interested readers finish the page and leave without doing anything."
    },
    "BOFU": {
        "caseSensitive": true,
        "title": "BOFU (Bottom of the Funnel)",
        "plain": "Content written for someone who is almost ready to buy—like pricing comparisons, vs.-pages, or real ROI calculators.",
        "why": "BOFU pages get fewer total clicks than broad blog posts, but convert into real customers at much higher rates."
    },
    "TOFU": {
        "caseSensitive": true,
        "title": "TOFU (Top of the Funnel)",
        "plain": "Broad, beginner-friendly articles aimed at people just starting to learn about a topic—long before they are ready to buy.",
        "why": "Great for building awareness, but easy to over-invest in if you ignore ready-to-buy pages."
    },
    "CRO": {
        "caseSensitive": true,
        "title": "CRO (Conversion Rate Optimization)",
        "plain": "Making a webpage clearer, faster, and easier to trust so a higher share of visitors complete a goal (like signing up or buying).",
        "why": "Doubling your conversion rate gets you twice the results without spending a single extra dollar on ads."
    },
    "WCAG": {
        "caseSensitive": true,
        "title": "WCAG (Web Content Accessibility Guidelines)",
        "plain": "The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast.",
        "why": "Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read."
    },
    "content decay": {
        "title": "Content Decay",
        "plain": "When an older webpage slowly loses search traffic over months because its facts got stale or newer competitors published fresher answers.",
        "why": "Refreshing a decaying winner is usually faster and cheaper than writing a brand-new article from scratch."
    },
    "301 redirect": {
        "title": "301 Redirect",
        "plain": "A permanent forwarding address on the web that automatically sends visitors and Google from an old URL straight to the new URL.",
        "why": "Protects your search rankings and prevents embarrassing '404 Page Not Found' errors during a site redesign."
    },
    "redirect loop": {
        "title": "Redirect Loop",
        "plain": "A broken forwarding setup where Page A sends visitors to Page B, and Page B sends them right back to Page A forever—crashing the page.",
        "why": "Catching loops before launch prevents instant downtime and lost traffic."
    },
    "canonical": {
        "title": "Canonical Tag",
        "plain": "A behind-the-scenes label telling Google which version of a webpage is the 'official original' when similar copies exist at different URLs.",
        "why": "Stops duplicate pages from splitting your search ranking power."
    },
    "meta description": {
        "title": "Meta Description",
        "plain": "The short 1–2 sentence preview blurb that shows up underneath your page title on Google search results.",
        "why": "Think of it as a tiny movie trailer—clear descriptions earn way more clicks."
    },
    "zero-click": {
        "title": "Zero-Click Search",
        "plain": "When Google or an AI overview answers someone’s question right on the results page so they never click through to any website.",
        "why": "Explains why chasing generic dictionary keywords brings less traffic than it used to."
    },
    "schema markup": {
        "title": "Schema Markup",
        "plain": "Hidden structured labels added to a webpage’s code that clearly tell search engines 'this is a recipe,' 'this is an event date,' or 'this is an FAQ.'",
        "why": "Helps Google and AI tools read your page accurately without guessing."
    },
    "alt text": {
        "title": "Alt Text (Alternative Text)",
        "plain": "A short plain-English description attached to an image so screen readers can describe it aloud to blind or low-vision visitors.",
        "why": "Required for accessible websites and also helps images appear when a slow connection fails to load them."
    },
    "long-tail": {
        "title": "Long-Tail Keyword",
        "plain": "A very specific, multi-word search phrase (like 'best CRM for 5-person nonprofit') rather than a giant vague word (like 'CRM').",
        "why": "Fewer people search it each month, but the people who do are far more likely to take action."
    },
    "B2B": {
        "caseSensitive": true,
        "title": "B2B (Business-to-Business)",
        "plain": "Companies that sell products or services to other companies rather than to everyday individual shoppers.",
        "why": "B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes."
    },
    "SaaS": {
        "caseSensitive": true,
        "title": "SaaS (Software as a Service)",
        "plain": "Software you rent through a monthly or yearly subscription in your web browser (like Slack, Figma, or Notion) instead of buying a disc once.",
        "why": "Because customers pay every month, keeping existing subscribers happy (low churn) is just as important as winning new ones."
    },
    "LTV:CAC": {
        "caseSensitive": true,
        "title": "LTV:CAC Ratio",
        "plain": "Compares how much total profit a customer brings in over their whole relationship (LTV) against what it cost in marketing and sales to win them (CAC).",
        "why": "A healthy 3:1 ratio means every $1 spent winning a customer brings back $3 in lifetime value."
    },
    "LTV": {
        "caseSensitive": true,
        "title": "LTV (Customer Lifetime Value)",
        "plain": "The total gross profit a business expects to earn from one customer over the entire time they stay subscribed or keep buying.",
        "why": "Tells you how much you can smartly afford to spend to acquire a new customer."
    },
    "CAC": {
        "caseSensitive": true,
        "title": "CAC (Customer Acquisition Cost)",
        "plain": "The total marketing, ad, content, and sales money spent divided by the number of brand-new paying customers won.",
        "why": "If your CAC is higher than what a customer pays you, growing faster actually loses money faster."
    },
    "ACV": {
        "caseSensitive": true,
        "title": "ACV (Annual Contract Value)",
        "plain": "The average yearly dollar value of a single customer contract—ignoring one-time setup fees.",
        "why": "A $50,000 ACV product only needs a few closed deals per year from an article to pay for an entire content program."
    },
    "MRR": {
        "caseSensitive": true,
        "title": "MRR (Monthly Recurring Revenue)",
        "plain": "The predictable subscription income a business collects every single month.",
        "why": "The heartbeat metric of subscription businesses—smoother and more reliable than one-off sales."
    },
    "ARR": {
        "caseSensitive": true,
        "title": "ARR (Annual Recurring Revenue)",
        "plain": "Predictable yearly subscription revenue (basically Monthly Recurring Revenue multiplied by 12).",
        "why": "How investors and executives measure the scale of subscription companies."
    },
    "MQL": {
        "caseSensitive": true,
        "title": "MQL (Marketing Qualified Lead)",
        "plain": "Someone who showed interest in your marketing (like downloading a guide or attending a webinar) and fits your target customer profile.",
        "why": "Warning: chasing high MQL counts with gated PDFs often floods sales teams with people who never wanted to buy."
    },
    "SQL": {
        "caseSensitive": true,
        "title": "SQL (Sales Qualified Lead)",
        "plain": "A real prospect who has been vetted by sales as having an actual need, budget, and timeline to buy.",
        "why": "Far more meaningful than raw pageviews or email downloads."
    },
    "ROI": {
        "caseSensitive": true,
        "title": "ROI (Return on Investment)",
        "plain": "How much money or value you got back compared to what you spent—(Gain minus Cost) divided by Cost.",
        "why": "The universal plain-English test executives use to decide whether to keep funding a project."
    },
    "KPI": {
        "caseSensitive": true,
        "title": "KPI (Key Performance Indicator)",
        "plain": "One of the handful of core numbers that actually proves whether a team or campaign is succeeding.",
        "why": "Separates real progress from 'vanity metrics' like raw social likes."
    },
    "NSM": {
        "caseSensitive": true,
        "title": "NSM (North Star Metric)",
        "plain": "The single most important goal a team rallies around—so everyone pulls in the same direction instead of chasing conflicting numbers.",
        "why": "When an NSM stalls, you trace the funnel step-by-step to find the exact broken gear."
    },
    "QBR": {
        "caseSensitive": true,
        "title": "QBR (Quarterly Business Review)",
        "plain": "A recurring 3-month check-in meeting where a team or agency shows leadership what worked, what stalled, and what the plan is for next quarter.",
        "why": "Great QBRs tell a plain-English business story instead of dumping 40 cluttered spreadsheet slides."
    },
    "CSAT": {
        "caseSensitive": true,
        "title": "CSAT (Customer Satisfaction Score)",
        "plain": "A quick rating (usually 1 to 5 stars) asking clients or users how happy they are with your work right now.",
        "why": "A sudden dip in CSAT is an early smoke alarm before a client cancels."
    },
    "churn": {
        "title": "Churn (Customer Churn Rate)",
        "plain": "The percentage of customers or subscribers who cancel or stop renewing over a month or year.",
        "why": "High churn is like trying to fill a leaky bucket—fixing retention multiplies every growth effort."
    },
    "pipeline": {
        "title": "Sales Pipeline",
        "plain": "The total dollar value of active, real deals currently moving toward a signed contract.",
        "why": "Connecting content and marketing to pipeline proves real revenue impact to executives."
    },
    "gated content": {
        "title": "Gated Content",
        "plain": "Locking an article, guide, or PDF behind an email-signup form so visitors must hand over their contact info before reading it.",
        "why": "Often frustrates busy buyers—leaving great content open and ungated frequently builds more trust and better leads."
    },
    "vanity metric": {
        "title": "Vanity Metric",
        "plain": "A big, flashy number—like raw pageviews or social impressions—that looks impressive on a slide but doesn’t actually prove anyone bought, donated, or took action.",
        "why": "Translating vanity metrics into real outcomes builds instant credibility with leaders."
    },
    "SOP": {
        "caseSensitive": true,
        "title": "SOP (Standard Operating Procedure)",
        "plain": "A simple, step-by-step written checklist showing how a team repeats a task cleanly every time—even if someone is out sick.",
        "why": "Turns messy tribal knowledge into a repeatable, stress-free workflow."
    },
    "SLA": {
        "caseSensitive": true,
        "title": "SLA (Service Level Agreement)",
        "plain": "A clear written promise on response or turnaround speed—like 'urgent outages get a reply within 2 hours, routine tweaks within 2 business days.'",
        "why": "Prevents frustration because everyone knows what 'fast' actually means up front."
    },
    "SME": {
        "caseSensitive": true,
        "title": "SME (Subject Matter Expert)",
        "plain": "The real-world specialist inside an organization (like a scientist, engineer, doctor, or founder) who knows the topic deeply—even if they hate writing.",
        "why": "A sharp 15-minute SME interview beats hours of generic internet research."
    },
    "RACI": {
        "title": "RACI Matrix (Responsible, Accountable, Consulted, Informed)",
        "plain": "A simple 4-role map showing who does the work (R), who holds final sign-off (A), who gives input (C), and who just stays updated (I).",
        "why": "Stops five stakeholders from giving conflicting approvals or letting key handoffs fall through the cracks."
    },
    "scope creep": {
        "title": "Scope Creep",
        "plain": "When tiny 'can we also add this real quick?' requests quietly pile up until a project blows past its budget and deadline.",
        "why": "Handling scope politely with clear trade-offs ('yes, if we move X to Phase 2') protects both quality and sanity."
    },
    "CRM": {
        "caseSensitive": true,
        "title": "CRM (Customer Relationship Management)",
        "plain": "The central digital address book and history log (like HubSpot or Salesforce) where teams track every client, donor, email, and deal.",
        "why": "Keeps relationships organized even when staff members change roles."
    },
    "CMS": {
        "caseSensitive": true,
        "title": "CMS (Content Management System)",
        "plain": "The dashboard software (like WordPress, Webflow, or Drupal) that lets non-coders edit text, upload photos, and publish pages on a website.",
        "why": "Picking the right CMS prevents editors from needing a developer just to fix a typo."
    },
    "headless CMS": {
        "title": "Headless CMS",
        "plain": "A content system where your writing lives in one clean database and gets piped via APIs to any website, mobile app, or screen.",
        "why": "Super fast and flexible for engineering teams, though overkill if a small editorial team just needs simple page editing."
    },
    "DNS": {
        "caseSensitive": true,
        "title": "DNS (Domain Name System)",
        "plain": "The internet’s master phonebook—translating human website names (like cgibsonlab.com) into the computer server IP addresses that load the site and deliver email.",
        "why": "One sloppy DNS edit during a website launch can accidentally break company email overnight."
    },
    "TTL": {
        "caseSensitive": true,
        "title": "TTL (Time To Live)",
        "plain": "How many seconds internet servers are told to remember an old DNS record before checking for a new one.",
        "why": "Lowering TTL to 300 seconds (5 minutes) a day before launch makes switching servers fast and easy to undo."
    },
    "CNAME": {
        "caseSensitive": true,
        "title": "CNAME Record",
        "plain": "A DNS alias that points one web address (like www.yoursite.com) to another domain name rather than a raw IP number.",
        "why": "Commonly used to connect custom domains to hosts like Cloudflare Pages or Webflow."
    },
    "MX": {
        "caseSensitive": true,
        "title": "MX Record (Mail Exchanger)",
        "plain": "The DNS record that tells the entire internet which email server (like Google Workspace or Microsoft 365) should receive mail for your domain.",
        "why": "Rule #1 of website launches: NEVER overwrite MX records when moving your web host!"
    },
    "SPF": {
        "caseSensitive": true,
        "title": "SPF (Sender Policy Framework)",
        "plain": "A public DNS guest-list declaring exactly which mail servers are officially allowed to send emails using your domain name.",
        "why": "Stops spammers from impersonating your domain and keeps your real newsletters out of the spam folder."
    },
    "DKIM": {
        "caseSensitive": true,
        "title": "DKIM (DomainKeys Identified Mail)",
        "plain": "An invisible cryptographic wax seal attached to every email you send proving it really came from you and wasn’t tampered with in transit.",
        "why": "Required by Gmail and Yahoo for bulk email senders to land reliably in the inbox."
    },
    "DMARC": {
        "caseSensitive": true,
        "title": "DMARC",
        "plain": "The enforcement rulebook telling Gmail and Outlook what to do (monitor, quarantine to spam, or block) if an email fails your SPF and DKIM checks.",
        "why": "Protects your organization’s reputation from phishing attacks."
    },
    "SMTP": {
        "caseSensitive": true,
        "title": "SMTP (Simple Mail Transfer Protocol)",
        "plain": "The behind-the-scenes postal delivery engine that hands outgoing emails from one mail server to another across the internet.",
        "why": "Misconfigured SMTP settings are a top reason website contact forms silently stop sending notifications."
    },
    "ESP": {
        "caseSensitive": true,
        "title": "ESP (Email Service Provider)",
        "plain": "The specialized platform (like Mailchimp, Klaviyo, or Braze) organizations use to send newsletters, donor appeals, and automated lifecycle emails.",
        "why": "Handles list hygiene, unsubscribes, and inbox authentication far better than sending blasts from regular Gmail."
    },
    "MPP": {
        "caseSensitive": true,
        "title": "MPP (Apple Mail Privacy Protection)",
        "plain": "An Apple privacy feature that pre-loads email tracking pixels automatically—making emails look 'opened' even if the person never actually read them.",
        "why": "Because of MPP, raw email Open Rates are inflated; smart marketers measure real clicks and conversions instead."
    },
    "UTM": {
        "caseSensitive": true,
        "title": "UTM Parameters",
        "plain": "Short tracking tags tacked onto the end of a link (like ?utm_source=newsletter) that tell analytics exactly which email, post, or ad sent each visitor.",
        "why": "Without clean UTMs, all your hard campaign work gets lumped into mystery 'Direct' traffic."
    },
    "deliverability": {
        "title": "Email Deliverability",
        "plain": "How reliably your emails actually land in the real inbox instead of getting buried in the Spam folder or bounced completely.",
        "why": "Even the best-written email raises $0 if Gmail routes it straight to Junk."
    },
    "suppression list": {
        "title": "Suppression List",
        "plain": "A 'do-not-email' safety filter holding unsubscribes, bounced addresses, and unengaged contacts so your system skips them automatically.",
        "why": "Suppressing dead or annoyed contacts actually improves inbox placement for everyone who DOES want to hear from you."
    },
    "z-test": {
        "title": "Z-Test (Statistical Significance Check)",
        "plain": "A math check that tells you whether Version B truly beat Version A in an A/B test—or if the difference was just lucky coin-flip noise.",
        "why": "Prevents teams from declaring a fake winner after only 50 clicks."
    },
    "p-value": {
        "title": "P-Value",
        "plain": "The probability that an A/B test difference happened purely by random luck. Below 0.05 (5%) usually means you have a real, trustworthy winner.",
        "why": "A simple honesty check against jumping to conclusions too early."
    },
    "multivariate": {
        "title": "Multivariate Test",
        "plain": "Testing multiple page or email ingredients at the same time (like 2 headlines × 2 buttons) to see which combination works best together.",
        "why": "Powerful when you have huge traffic, but requires far more visitors than a simple A/B test."
    },
    "QA": {
        "caseSensitive": true,
        "title": "QA (Quality Assurance)",
        "plain": "Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs.",
        "why": "Five minutes of disciplined QA saves hours of frantic post-launch apologies."
    },
    "UX": {
        "caseSensitive": true,
        "title": "UX (User Experience)",
        "plain": "How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish.",
        "why": "Good UX removes friction so people focus on the answer instead of fighting the interface."
    },
    "API": {
        "caseSensitive": true,
        "title": "API (Application Programming Interface)",
        "plain": "A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server.",
        "why": "Lets lightweight static web tools pull live real-world data without maintaining giant databases."
    },
    "CSV": {
        "caseSensitive": true,
        "title": "CSV (Comma-Separated Values)",
        "plain": "A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere.",
        "why": "Makes moving data into and out of lab tools effortless with zero vendor lock-in."
    },
    "PHP": {
        "caseSensitive": true,
        "title": "PHP",
        "plain": "The server programming language that powers WordPress behind the scenes. Running outdated PHP versions slows sites down and opens security holes.",
        "why": "Keeping PHP current is one of the highest-impact steps in a WordPress care plan."
    },
    "staging": {
        "title": "Staging Site",
        "plain": "A private practice copy of your website where you safely test plugin updates, redesigns, and new features before pushing them to live visitors.",
        "why": "Breaks happen in private instead of in front of donors, customers, or your boss."
    },
    "HTTPS": {
        "caseSensitive": true,
        "title": "HTTPS (Encrypted Web Connection)",
        "plain": "The padlock version of a web address that encrypts data traveling between a visitor’s browser and your server.",
        "why": "Required for user trust, modern browser features, and Google search rankings."
    },
    "localStorage": {
        "title": "Browser localStorage",
        "plain": "A small private storage locker built right inside your own web browser so a tool remembers your notes or progress without sending personal data to any server.",
        "why": "Gives you instant saving with zero logins and zero privacy leakage."
    },
    "OUC": {
        "caseSensitive": true,
        "title": "OUC (Office of University Communications)",
        "plain": "A university’s central communications, brand, and web strategy team—coordinating messaging across schools, newsrooms, and fundraising.",
        "why": "Balancing urgent stakeholder requests with clear intake triage keeps university web teams focused on high-impact work."
    },
    "DAR": {
        "caseSensitive": true,
        "title": "DAR (Development & Alumni Relations)",
        "plain": "The university division responsible for alumni engagement, annual giving days, and major philanthropic fundraising campaigns.",
        "why": "Clear giving pages and fast donor journeys directly raise more scholarships and research support."
    },
    "advancement": {
        "title": "Higher-Ed Advancement",
        "plain": "The combined umbrella of university fundraising, alumni relations, and donor communications that builds long-term financial support for a school.",
        "why": "Every click of friction on an advancement page costs real scholarship and research dollars."
    },
    "FOIA": {
        "caseSensitive": true,
        "title": "FOIA (Freedom of Information Act)",
        "plain": "The U.S. federal law giving any citizen, journalist, or watchdog the legal right to request public records from federal agencies—with a 20-business-day statutory reply clock.",
        "why": "Knowing the exact business-day clock (excluding federal holidays) lets requesters follow up on time instead of letting requests gather dust."
    },
    "FARA": {
        "caseSensitive": true,
        "title": "FARA (Foreign Agents Registration Act)",
        "plain": "A U.S. transparency law requiring lobbyists and consultants working for foreign governments or political entities to publicly disclose their funding and activities.",
        "why": "Public FARA filings let citizens trace foreign influence in Washington."
    },
    "FEC": {
        "caseSensitive": true,
        "title": "FEC (Federal Election Commission)",
        "plain": "The independent U.S. agency that enforces campaign-finance rules and publishes public disclosures of political donations and spending.",
        "why": "Understanding FEC categories separates verified public records from rumor."
    },
    "PAC": {
        "caseSensitive": true,
        "title": "PAC / Super PAC (Political Action Committee)",
        "plain": "An organization that pools donations to support or oppose political candidates. Traditional PACs have strict donation caps; Super PACs can raise unlimited money as long as they don’t coordinate directly with candidates.",
        "why": "Knowing the difference helps you read 'follow the money' campaign headlines accurately."
    },
    "dark money": {
        "title": "Dark Money",
        "plain": "Political spending routed through certain tax-exempt nonprofits (like 501(c)(4) groups) that are not legally required to publicly reveal the names of their donors.",
        "why": "Explains why big ad campaigns often appear under vague patriotic names with no obvious funder."
    },
    "grassroots": {
        "title": "Grassroots Fundraising",
        "plain": "Raising money from lots of everyday small-dollar supporters ($15–$50 each) rather than relying on a handful of wealthy mega-donors.",
        "why": "Small-dollar recurring donors create resilient, people-powered campaigns—as long as spammy guilt-trip tactics don’t burn them out."
    },
    "stewardship": {
        "title": "Donor Stewardship",
        "plain": "How an organization thanks donors and reports back on the real-world impact of their gift AFTER they donate—not just asking for money again.",
        "why": "Strong stewardship is the #1 driver of whether first-time donors give a second year."
    },
    "DCC": {
        "caseSensitive": true,
        "title": "DCC (Dynamic Currency Conversion)",
        "plain": "That sneaky foreign ATM or card-terminal prompt asking 'Pay in USD or Local Currency?' Picking USD lets the machine invent a terrible exchange rate with a hidden 4%–10% markup.",
        "why": "Golden travel rule: ALWAYS choose the local currency so your own bank gives you the fair rate!"
    },
    "FX": {
        "caseSensitive": true,
        "title": "FX (Foreign Exchange Rate & Spread)",
        "plain": "The conversion rate between two countries’ currencies—plus any hidden percentage fee ('spread') a bank, ATM, or airport kiosk pockets on the swap.",
        "why": "Airport currency booths often charge 8%–15% hidden spreads compared to 0% on a no-foreign-fee card."
    },
    "VAT": {
        "caseSensitive": true,
        "title": "VAT (Value-Added Tax)",
        "plain": "A built-in sales tax (often 15%–25%) included inside shelf prices across Europe and many other countries—which international visitors can sometimes partially refund at the airport.",
        "why": "Knowing VAT refund rules and minimums saves real cash on bigger overseas purchases."
    },
    "shoulder season": {
        "title": "Shoulder Season",
        "plain": "The sweet-spot months right before or right after peak tourist season (like May or September in Europe) when weather is still great but crowds and prices drop sharply.",
        "why": "Often delivers 90% of the peak-season experience for 40% less money and half the lines."
    },
    "minimum connection time": {
        "title": "Minimum Connection Time (MCT)",
        "plain": "The shortest layover an airline is legally allowed to sell you—designed for perfect, delay-free days, not real-world customs lines or terminal sprints.",
        "why": "Adding a realistic buffer on top of MCT saves you from sleeping on an airport floor."
    },
    "circadian rhythm": {
        "title": "Circadian Rhythm",
        "plain": "Your body’s built-in 24-hour internal sleep-wake clock, reset primarily by the exact timing of bright sunlight hitting your eyes—not just when you get into bed.",
        "why": "Timing sunlight and darkness correctly cuts jet lag recovery time in half."
    },
    "native plant": {
        "title": "Native Plant",
        "plain": "A plant that evolved naturally in your local region over thousands of years—adapted to local soil, rain, and native bees, butterflies, and birds.",
        "why": "Needs far less watering and fertilizer than ornamental imports while supporting local ecosystems."
    },
    "pro-rata": {
        "title": "Pro-Rata Streaming Payout",
        "plain": "The big-pool payout system used by Spotify and Apple Music: every subscriber’s money goes into one giant bucket and gets split by total platform streams—so your $12/mo mostly pays megastars even if you only listen to indie bands.",
        "why": "Explains why indie artists earn fractions of a cent per stream even from superfans."
    },
    "user-centric": {
        "title": "User-Centric Streaming Payout",
        "plain": "An alternative payout model where YOUR monthly subscription money goes strictly to the specific artists YOU actually listened to that month.",
        "why": "Dramatically increases payouts for niche and indie musicians with loyal listeners."
    },
    "mechanical royalty": {
        "title": "Mechanical Royalty",
        "plain": "Money owed to songwriters and publishers every time their song is reproduced—whether pressed onto vinyl, downloaded, or streamed interactively.",
        "why": "Separate from the sound recording ('master') payout—meaning two different buckets of money exist for every song."
    },
    "master rights": {
        "title": "Master Rights (Sound Recording)",
        "plain": "Ownership of the actual recorded audio track you hear (usually owned by a record label or an independent artist)—separate from the underlying written lyrics and melody ('publishing').",
        "why": "This is why Taylor Swift re-recorded her albums: owning the publishing let her record brand-new masters."
    },
    "door deal": {
        "title": "Door Deal vs. Guarantee",
        "plain": "At small venues, a 'door deal' means a band only gets paid a percentage of ticket sales after the venue covers room costs—whereas a 'guarantee' is a locked-in flat fee no matter how many people show up.",
        "why": "Knowing the difference shows why touring is financially brutal for emerging bands."
    },
    "merch cut": {
        "title": "Venue Merch Cut",
        "plain": "The percentage (often 15%–25%) a concert venue takes out of every t-shirt or vinyl record a band sells at the merch table.",
        "why": "Because streaming pays pennies, merch is often what pays for tour van gas—making high venue cuts painful."
    },
    "dynamic pricing": {
        "title": "Dynamic Ticket Pricing",
        "plain": "Algorithmic pricing that automatically jacks up concert face-value ticket prices in real time whenever demand spikes during an on-sale.",
        "why": "Makes 'official' primary tickets cost as much as scalper resale sites."
    },
    "interpolation": {
        "title": "Interpolation vs. Sample",
        "plain": "A 'sample' lifts a piece of the original audio recording (requiring two licenses: master + publishing). An 'interpolation' re-records or re-sings the melody from scratch (requiring only publishing clearance).",
        "why": "Often much cheaper to clear legally than sampling the original track."
    },
    "PII": {
        "caseSensitive": true,
        "title": "PII (Personally Identifiable Information)",
        "plain": "Private details that can identify a real person—like full legal name, phone number, home address, email, or face photo.",
        "why": "Zero-PII web prototypes let anyone test an idea safely without risking real people’s privacy."
    },
    "EXIF": {
        "caseSensitive": true,
        "title": "EXIF Metadata",
        "plain": "Hidden digital tags automatically tucked inside phone photos—often including exact GPS home coordinates, camera model, and timestamp.",
        "why": "Stripping EXIF automatically on upload protects users’ physical privacy."
    },
    "liveness check": {
        "title": "Active Liveness Check",
        "plain": "A quick 3-second real-time video selfie (like turning your head) that proves a real living human is signing up rather than a stolen photo or AI deepfake.",
        "why": "Essential trust layer when an app keeps faces hidden from peers before meeting in person."
    },
    "forced-choice": {
        "title": "Forced-Choice Question (Anti-Steering)",
        "plain": "A quiz prompt that makes you pick between two equally appealing real-world trade-offs instead of a boring 1-to-5 'Strongly Agree' slider where everyone picks the 'nice' answer.",
        "why": "Reveals genuine personality and compatibility instead of socially polite guesses."
    },
    "double opt-in": {
        "title": "Double Opt-In (Mutual Match)",
        "plain": "Neither person sees a match unless BOTH people independently choose 'yes'—so nobody ever faces awkward one-sided rejection.",
        "why": "Keeps social events relaxed, dignified, and zero-pressure."
    },
    "Likert scale": {
        "title": "Likert Scale",
        "plain": "The classic 1-to-5 survey slider ('Strongly Disagree' to 'Strongly Agree'). Easy to build, but notorious for people gaming or picking the middle answer.",
        "why": "Replacing Likert sliders with realistic scenario choices produces far more honest results."
    },
    "vig": {
        "title": "Vig / Hold (The House Cut)",
        "plain": "The hidden percentage fee a sportsbook bakes into the odds so both sides add up to more than 100%—guaranteeing the house a cut regardless of who wins.",
        "why": "Spotting low-vig games (under 4.5%) keeps you from starting every ticket in a deep math hole."
    },
    "overround": {
        "title": "Overround (Market Sum)",
        "plain": "What you get when you add the implied win percentages of both teams together (e.g., 52.4% + 52.4% = 104.8%). Everything above 100% is the sportsbook’s built-in margin.",
        "why": "Higher overround means worse pricing for the bettor."
    },
    "devig": {
        "title": "Devigging (Finding True Win Odds)",
        "plain": "Stripping the sportsbook’s hidden house cut out of the odds to uncover each team’s true, fair probability of winning.",
        "why": "You can’t tell if a price is fair until you remove the house margin first."
    },
    "Power Devig": {
        "title": "Power Devig (FLB-Adjusted)",
        "plain": "An advanced math formula that removes the house cut while accounting for 'favorite-longshot bias'—the fact that sportsbooks hide much bigger margins on huge underdogs than on favorites.",
        "why": "Prevents you from falling for flashy +2500 longshots that look great under naive math."
    },
    "favorite-longshot bias": {
        "title": "Favorite-Longshot Bias (FLB)",
        "plain": "A well-proven market quirk where sportsbooks squeeze far heavier hidden fees onto massive underdogs because casual bettors love dreaming about huge payouts.",
        "why": "This is why the Upset Parlay Engine auto-blocks extreme trap blowouts."
    },
    "moneyline": {
        "title": "Moneyline (ML)",
        "plain": "The simplest bet in sports: picking which team wins the game straight up, with no point spread. Minus (-) = favorite; Plus (+) = underdog.",
        "why": "Easy to read—and clean to compare across different sportsbooks."
    },
    "parlay": {
        "title": "Parlay",
        "plain": "Bundling 2 or more separate picks onto one ticket for a bigger combined payout. Every single pick must win—if even one misses, the whole ticket loses.",
        "why": "Because the house cut multiplies with every added leg, keeping parlays tight and selective matters enormously."
    },
    "EV": {
        "caseSensitive": true,
        "title": "EV (Expected Value)",
        "plain": "The average profit or loss you’d expect per bet if you played the exact same odds thousands of times. Positive (+EV) means the math is in your favor; Negative (-EV) favors the house.",
        "why": "Even a +EV bet loses plenty of individual nights—it measures long-term price quality, not a guarantee."
    },
    "CLV": {
        "caseSensitive": true,
        "title": "CLV (Closing Line Value)",
        "plain": "Comparing the odds you locked in earlier against the final, sharpest odds right before kickoff. Beating the closing line consistently is the gold-standard proof of sharp pricing.",
        "why": "Short-term wins can be luck; beating closing lines proves your process is real."
    },
    "Kelly Criterion": {
        "title": "Kelly Criterion",
        "plain": "A classic math formula that calculates the exact percentage of your bankroll to risk based on your edge and odds—so you grow smoothly without going broke.",
        "why": "Pros almost always use Quarter-Kelly (0.25x) to keep bumpy losing streaks gentle."
    },
    "round robin": {
        "title": "Round Robin",
        "plain": "Automatically splitting a group of picks (say 4 teams) into all possible smaller parlays (like six 2-leg parlays) so one bad upset doesn’t wipe out your whole night.",
        "why": "Trades a giant lottery jackpot for much steadier survival."
    },
    "hedge": {
        "title": "Hedge Bet",
        "plain": "Placing a strategic bet on the opposite side of your final remaining leg so you lock in guaranteed profit no matter who wins the last game.",
        "why": "Often pays significantly more than accepting a sportsbook’s heavily discounted Cash-Out offer."
    },
    "ATS": {
        "caseSensitive": true,
        "title": "ATS (Against the Spread)",
        "plain": "How often a team beats the sportsbook’s point spread—not just whether they won the game outright.",
        "why": "Shows whether a team has been quietly outperforming or underperforming market expectations."
    },
    "bankroll": {
        "title": "Bankroll",
        "plain": "A strictly separate, fixed pool of entertainment or research money you can comfortably afford to lose—never mixed with rent or bills.",
        "why": "Sizing every ticket as a tiny fraction of your bankroll protects you from variance."
    },
    "variance": {
        "title": "Variance (Normal Luck Swings)",
        "plain": "The natural ups and downs of probability—even a smart 30% underdog loses 7 times out of 10, and can easily lose 8 times in a row purely by chance.",
        "why": "Understanding variance stops you from tilting or abandoning good math after a cold week."
    },
    "asymmetry": {
        "title": "Asymmetry (Asymmetric Bet)",
        "plain": "A setup where you stand to make far more if you’re right than you stand to lose if you’re wrong.",
        "why": "Smart analysts hunt asymmetric setups where being right pays 3x–5x while being wrong costs 1x."
    },
    "pick-and-shovel": {
        "title": "Pick-and-Shovel Play",
        "plain": "Owning the essential supplier selling tools to everyone in a boom instead of trying to guess which single famous brand wins.",
        "why": "In a gold rush, most miners go broke—the stores selling picks and shovels make steady money from everyone."
    },
    "causal proxy": {
        "title": "Causal Proxy (Weather → Oil Logic)",
        "plain": "An observable real-world signal (like mortgage rates, TSMC monthly chip sales, TSA airport traffic, or weather) that moves an industry’s profits BEFORE quarterly earnings come out.",
        "why": "Earnings look backward; physical and economic causal proxies look forward."
    },
    "P/E": {
        "caseSensitive": true,
        "title": "P/E Ratio (Price-to-Earnings)",
        "plain": "How many dollars investors pay today for every $1 of yearly profit a company earns.",
        "why": "The fastest yardstick for checking whether a stock’s price tag is modest or stretched."
    },
    "ROIC": {
        "caseSensitive": true,
        "title": "ROIC (Return on Invested Capital)",
        "plain": "How much yearly profit a business earns for every dollar of cash and debt invested into running it.",
        "why": "A top hedge-fund quality check—15%–20%+ signals a powerful compounding machine."
    },
    "capex": {
        "title": "Capex (Capital Expenditure)",
        "plain": "Big upfront money companies or governments spend building physical stuff—like factories, data centers, power grids, or ships.",
        "why": "Tracking where capex flows reveals which unsexy suppliers are about to get flooded with orders."
    },
    "Lead Domino": {
        "title": "Lead Domino",
        "plain": "The single lowest-scoring or highest-leverage area of your life that, once fixed, naturally lifts adjacent areas.",
        "why": "Fixing eight things at once causes burnout; pushing the lead domino creates chain-reaction momentum."
    },
    "50% Rule": {
        "title": "The 50% Rule (Anti-Fragility Buffer)",
        "plain": "Treating a half-finished 90-day goal as useful data rather than failure and carrying the remaining half forward without guilt.",
        "why": "Prevents perfectionist collapse when chaotic weeks, illness, or work emergencies hit."
    },
    "Friction Map": {
        "title": "Friction Map (If-Then Planning)",
        "plain": "Pre-deciding a tiny 5-minute backup habit before stress hits so you never abandon the routine completely.",
        "why": "Under fatigue your brain defaults to old habits unless a simple fallback is already wired."
    },
    "Upstairs Brain": {
        "title": "Upstairs Brain",
        "plain": "The logical, empathetic, planning part of the brain (prefrontal cortex) that temporarily goes offline during emotional meltdowns.",
        "why": "You cannot deliver a logical lesson until the nervous system calms down first."
    },
    "Downstairs Brain": {
        "title": "Downstairs Brain",
        "plain": "The fast emotional alarm center driving fight, flight, freeze, and intense frustration.",
        "why": "Recognizing a flipped lid stops you from escalating conflict with lectures."
    },
    "Connect and Redirect": {
        "title": "Connect and Redirect",
        "plain": "Validating the feeling first to calm the nervous system (Connect), then guiding behavior or solving the problem (Redirect).",
        "why": "Skipping connection triggers defensiveness and blocks real learning."
    },
    "Consultant vs. Manager": {
        "title": "Consultant vs. Manager Dynamic",
        "plain": "Shifting from giving orders and controlling outcomes (Manager) to offering calm perspective and questions while letting the other person own their choice (Consultant).",
        "why": "Over-managing spikes anxiety; consulting builds intrinsic confidence and trust."
    },
    "Process Praise": {
        "title": "Process-Oriented Praise",
        "plain": "Praising observable strategy, focus, and patience instead of fixed traits like smart or talented.",
        "why": "Encourages tackling hard challenges instead of playing it safe to protect an image."
    },
    "Power of Yet": {
        "title": "The Power of Yet",
        "plain": "Adding the word yet to a stuck statement (I have not mastered this yet) to signal active skill building.",
        "why": "Keeps setbacks framed as temporary milestones rather than permanent limits."
    },
    "Internal Locus of Control": {
        "title": "Internal Locus of Control",
        "plain": "Focusing your energy on the choices, boundaries, and attitudes you genuinely own rather than external noise.",
        "why": "Strongly linked in research to lower anxiety and faster recovery from setbacks."
    },
    "Tragic Optimism": {
        "title": "Tragic Optimism",
        "plain": "Acknowledging real hardship, loss, or injustice with clear eyes while refusing to surrender warmth, agency, or hope.",
        "why": "Replaces brittle naive positivity with durable resilience."
    },
    "Gardener vs. Carpenter": {
        "title": "Gardener vs. Carpenter Model",
        "plain": "Building rich, safe soil so someone can grow authentically (Gardener) rather than trying to carve them into a predetermined product (Carpenter).",
        "why": "Relieves outcome anxiety while deepening curiosity and warmth."
    },
    "Gift Economy": {
        "title": "Gift Economy & Reciprocity",
        "plain": "Treating neighborhood and nature as relationships of mutual care rather than purely transactional exchanges.",
        "why": "Cultivates belonging, stewardship, and civic citizenship beyond your front door."
    },
    "Truth Foundation": {
        "title": "The Truth Foundation",
        "plain": "A family commitment to speak honestly about race and history while fiercely protecting warmth, joy, and ambition.",
        "why": "Equips children for reality without shrinking their sense of wonder or possibility."
    },
    "Weighted Room Equity": {
        "title": "Weighted Room Equity",
        "plain": "Pricing bedrooms by quality (for example, 1.25x for an oceanfront en-suite King vs. 0.72x for a twin bunk) instead of charging every adult the same flat amount.",
        "why": "Eliminates the #1 source of group-house resentment when rooms vary wildly in privacy and comfort."
    },
    "Solo-Fronted Deposit": {
        "title": "Solo-Fronted Deposit",
        "plain": "A big upfront booking payment put on one organizer's credit card while the rest of the group pays them back in stages.",
        "why": "Tracking deposit milestones and reminders separately protects the host from getting stuck carrying thousands of dollars."
    },
    "Cancel-Out Risk Buffer": {
        "title": "Cancel-Out Risk Buffer",
        "plain": "A quick stress test that recalculates everyone's share assuming 1 to 6 guests drop out before final payment.",
        "why": "Lets a group pick a house budget they can still comfortably afford even if plans change."
    },
    "Greedy Debt Simplification": {
        "title": "Greedy Debt Simplification",
        "plain": "A clean math shortcut that matches whoever owes the most with whoever is owed the most so the whole group settles up in the fewest possible transfers.",
        "why": "Turns 35 messy back-and-forth Venmo requests into roughly 6–10 crisp payments."
    },
    "Overlap Pod": {
        "title": "Airport Overlap Pod",
        "plain": "An automatic cluster of travelers landing at the same airport within roughly 90 minutes of each other.",
        "why": "Helps guests—even friends-of-friends who don't know each other yet—split a rental SUV or carpool effortlessly."
    },
    "Unguessable Token": {
        "title": "Unguessable URL Token",
        "plain": "A randomly generated 20-character code built into your trip link (like rc_9k2m7x...) that cannot be guessed or brute-forced.",
        "why": "Lets you share a private group trip safely with zero account sign-ups or passwords."
    },
    "Cloudflare D1": {
        "title": "Cloudflare D1 (Free Edge SQLite)",
        "plain": "Cloudflare's serverless SQLite database whose free tier gives 5 million reads and 100,000 writes per day without pausing on idle projects.",
        "why": "Lets a real-friends group app sync votes and grocery claims across phones for $0/month."
    },
    "Place Graph": {
        "title": "Place Graph (Connected Travel Atlas)",
        "plain": "A shared map of canonical destinations where landmarks, parks, and states link upward to their country and continent.",
        "why": "Check off one place like Machu Picchu or Zion and every connected bucket list updates automatically with zero double-entry."
    },
    "Seven Summits": {
        "title": "The Seven Summits",
        "plain": "The highest mountain on each of the seven continents (noting both Mt. Kosciuszko in Australia and Puncak Jaya in Indonesia for Oceania).",
        "why": "One of the world's most famous adventure checklists—ranging from a doable day hike in Australia to full expeditions."
    },
    "StorageAdapter": {
        "title": "Storage Adapter (Stage 1 -> Stage 2 Seam)",
        "plain": "A clean code boundary that runs 100% in your browser today and upgrades to a cloud database like Cloudflare D1 later without rewriting the app.",
        "why": "Lets prototypes ship fast with zero logins or personal data while staying ready for live multi-user sync."
    },
    "Aesthetic DNA": {
        "title": "Aesthetic DNA (8 Universal Axes)",
        "plain": "A shared 0-to-100 mood and craft ruler measuring Luminosity, Tempo, Warmth, Density, Reality, Friction, Texture, and Scale across books, films, music, and visual art.",
        "why": "Because book, movie, music, and museum catalogs do not share genre tags, a common numeric vocabulary lets all four art forms pair transparently."
    },
    "CC0": {
        "title": "CC0 (Public Domain Dedication)",
        "plain": "Museum artwork images and records released freely into the public domain with zero copyright restrictions.",
        "why": "Lets real high-resolution canvases from the Art Institute of Chicago and The Met render directly inside the app while protected modern art displays as an archival plaque."
    },
    "IIIF": {
        "title": "IIIF (International Image Interoperability Framework)",
        "plain": "An open museum image standard that serves crisp, properly sized high-resolution artwork straight from museum archives.",
        "why": "Keeps fine-art paintings sharp and fast-loading without having to download or self-host giant image files."
    },
    "Workers AI": {
        "title": "Cloudflare Workers AI",
        "plain": "Lightweight AI models running on Cloudflare's edge network with a free daily Neuron allowance.",
        "why": "Scores obscure or brand-new titles that are not in the curated anchor graph, while live public catalogs verify every card so nothing is hallucinated."
    },
    "Counterpoint Lens": {
        "title": "Counterpoint Lens (Productive Tension)",
        "plain": "A pairing mode that keeps Scale, Density, and Reality steady while intentionally flipping Luminosity, Warmth, and Friction.",
        "why": "Instead of echoing the same mood, it answers a work with an intentional opposite that still feels culturally literate."
    },
    "Archival Gallery Plaque": {
        "title": "Archival Gallery Plaque",
        "plain": "A debossed museum wall-label card used when a post-1930 modern artwork is still protected by copyright.",
        "why": "Preserves full artist, year, movement, and museum catalog links respectfully instead of showing broken images or unlicensed thumbnails."
    },
    "Two-Tower Retrieval": {
        "title": "Two-Tower Retrieval (Candidate Generation)",
        "plain": "A fast first-stage search method that turns a user’s seed and every catalog item into matching numeric vectors so thousands of works can be narrowed to ~60 strong candidates in milliseconds.",
        "why": "Used by Meta, Spotify, and YouTube to search massive libraries instantly before running slower, smarter ranking models."
    },
    "Cross-Encoder": {
        "title": "Neural Cross-Encoder Reranker",
        "plain": "A specialized AI model that reads the seed work and each shortlisted candidate side-by-side in one pass to score how genuinely well they match.",
        "why": "Far more accurate than simple keyword overlap or single-vector cosine distance, while staying fast because it only scores the top shortlist."
    },
    "MMR": {
        "title": "MMR (Maximal Marginal Relevance)",
        "plain": "A diversity re-ranking rule that picks high-scoring recommendations while penalizing items that are too similar to ones already chosen.",
        "why": "Stops recommendation feeds from showing three works by the same creator or repeating identical tropes."
    },
    "Rocchio Update": {
        "title": "Rocchio Session Vector Update",
        "plain": "A classic information-retrieval formula that nudges your active search vector closer to items you thumbs-up and further away from items you thumbs-down.",
        "why": "Lets recommendations adapt to your taste immediately in a single session with zero account login."
    },
    "Bayesian Smoothing": {
        "title": "Bayesian Smoothing (Crowd CTR Prior)",
        "plain": "Blending real user engagement counts with a modest neutral prior so an item with 1 lucky click does not outrank a proven favorite with 50 clicks.",
        "why": "Keeps crowd-learning rankings stable and honest when traffic is still growing."
    },
    "Cloudflare Vectorize": {
        "title": "Cloudflare Vectorize (Edge Vector Database)",
        "plain": "Cloudflare’s serverless vector index that stores semantic embeddings and runs millisecond nearest-neighbor searches directly at the edge.",
        "why": "Unlocks real semantic catalog retrieval across thousands of books, films, and songs inside Cloudflare’s $0/month free tier."
    },
    "Valence": {
        "title": "Valence (Musical Positivity)",
        "plain": "A 0% to 100% score measuring how emotionally bright, cheerful, or euphoric a track sounds compared to dark, tense, or melancholic.",
        "why": "Lets you separate upbeat songs from moody ones even when both share the same tempo and genre."
    },
    "Acousticness": {
        "title": "Acousticness",
        "plain": "How likely a song is built around organic, unplugged instruments rather than synthesizers, drum machines, or heavy electronic processing.",
        "why": "Quickly separates stripped-back folk or chamber tracks from glossy studio pop or club music."
    },
    "ISRC": {
        "title": "ISRC (International Standard Recording Code)",
        "plain": "A permanent 12-character serial number assigned to one specific recorded track across every streaming platform.",
        "why": "Allows Mender to look up exact audio telemetry in ReccoBeats from a Deezer track without needing a Spotify API key."
    },
    "Euclidean Distance": {
        "title": "Euclidean Distance Scoring",
        "plain": "Straight-line geometric distance across multiple sliders at once—measuring how close a song's actual traits sit to your locked targets.",
        "why": "Balances every locked slider together so a track cannot win by nailing BPM while completely missing your mood target."
    },
    "Popularity Spectrum": {
        "title": "Popularity Spectrum",
        "plain": "A continuous dial that weights each candidate song's relative mainstream rank inside your seed pool from Deep Cuts (0%) to Mainstream (100%).",
        "why": "Gives you explicit control over whether a mix surfaces familiar staples or obscure B-sides."
    },
    "DRI": {
        "title": "DRI (Directly Responsible Individual)",
        "plain": "The single named person who owns the final decision and follow-through on a project—even when a whole team collaborates on it.",
        "why": "Kills 'everyone owns it so nobody does' diffusion and stops last-minute finger-pointing."
    },
    "COLA": {
        "title": "COLA (Cost-of-Living Adjustment)",
        "plain": "An annual baseline pay adjustment tied to inflation so your paycheck keeps the same real-world buying power from year to year.",
        "why": "Without at least a COLA floor, staying 2.5+ years with flat pay is mathematically an automatic pay cut."
    },
    "Shelfware": {
        "title": "Shelfware (Paid Unused Software)",
        "plain": "Expensive enterprise software licenses an organization keeps paying for every year even though nobody was trained, assigned, or given permissions to actually use them.",
        "why": "Organizations frequently spend $100K+ on shelfware while telling employees there is no budget for raises."
    },
    "Psychological Safety": {
        "title": "Psychological Safety",
        "plain": "The shared confidence that you can ask an honest question, flag a broken process, or admit an early mistake without being mocked, scolded, or quietly punished.",
        "why": "Teams without psychological safety hide problems until they explode publicly—and lose their strongest thinkers first."
    },
    "Competence Penalty": {
        "title": "The Competence Penalty",
        "plain": "When an experienced builder solves a hard problem so cleanly and quickly that leadership assumes the task must have been easy 'button-pushing.'",
        "why": "Rewards high craft with invisibility unless leaders understand the constraints and judgment behind fast execution."
    },
    "Institutional Amnesia": {
        "title": "Institutional Amnesia",
        "plain": "The tendency for an organization to absorb a major proactive improvement into the wallpaper within a year—forgetting what was broken before and who fixed it.",
        "why": "Permanent Before/After Impact Receipts ensure major contributions stay credited during reviews and promotions."
    },
    "Decision Receipt": {
        "title": "3-Line Decision Receipt",
        "plain": "A tiny written summary posted right after a meeting: what was decided, who owns the next step, and what condition would ever reopen it.",
        "why": "Eliminates 'Decision Amnesia' when leaders forget verbal approvals two weeks later and trigger expensive rework."
    },
    "Managing-Up Tax": {
        "title": "The Managing-Up Tax",
        "plain": "The hidden weekly hours experienced staff lose training and steering newly hired outside middle managers who do not understand the underlying craft.",
        "why": "Layering new managers over overlooked veterans drains productivity and drives your most capable people to leave."
    },
    "Last-Mile Credit Capture": {
        "title": "Last-Mile Credit Capture",
        "plain": "When whoever forwards the final link or holds the microphone at an event absorbs executive applause for thinking and craft built by someone else.",
        "why": "Putting the actual builder in the room and on the mic costs $0 and dramatically strengthens trust and retention."
    },
    "Survival Cliques": {
        "title": "Survival Cliques",
        "plain": "Tight coworker pods formed not out of malice, but as a rational shelter inside an unappreciative or petty leadership culture.",
        "why": "Blaming staff for 'cliques' misses the root cause; fixing top-down fairness dissolves defensive silos naturally."
    },
    "Tolerance Tax": {
        "title": "The Tolerance Tax",
        "plain": "The real financial and cultural price an organization pays—in silenced rooms, defensive busywork, and veteran resignations—every month it excuses toxic behavior.",
        "why": "Even when an offender is senior or high-producing, the hidden collateral damage quickly dwarfs their solo output."
    },
    "Task-Matched Flexibility": {
        "title": "Task-Matched Flexibility",
        "plain": "Matching physical location to the actual nature of the work—in person when hands-on presence matters, and remote when deep uninterrupted focus wins.",
        "why": "Eliminates performative seat-time and commute resentment while keeping real in-person collaboration strong."
    },
    "Party of One": {
        "title": "Party of One (Solo Niche Specialist)",
        "plain": "A specialist hired into a department where nobody else shares their technical craft—meaning their manager cannot teach the skill, but MUST hand over the organizational map.",
        "why": "Providing admin keys, stakeholder intros, intake clarity, and a co-authored 30-60-90 charter unlocks solo hires in weeks instead of months."
    }
};

    const KEYS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
    const KEY_LOWER_MAP = new Map();
    const CASE_SENSITIVE_MAP = new Map();

    for (const k of KEYS) {
        if (GLOSSARY[k].caseSensitive) {
            CASE_SENSITIVE_MAP.set(k, k);
        } else {
            KEY_LOWER_MAP.set(k.toLowerCase(), k);
        }
    }

    function escapeRegex(s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    const MASTER_REGEX = new RegExp(
        '(?<![A-Za-z0-9_\\-])(' + KEYS.map(escapeRegex).join('|') + ')(?![A-Za-z0-9_\\-])',
        'gi'
    );

    const SKIP_TAGS = new Set([
        'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'CODE', 'PRE', 'KBD', 'SAMP',
        'INPUT', 'TEXTAREA', 'SELECT', 'OPTION', 'OPTGROUP', 'BUTTON', 'A',
        'SVG', 'CANVAS', 'VIDEO', 'AUDIO', 'IFRAME', 'OBJECT', 'TITLE', 'HEAD'
    ]);

    const BLOCK_TAGS = new Set([
        'P', 'LI', 'TD', 'TH', 'DIV', 'SECTION', 'ARTICLE', 'HEADER', 'ASIDE',
        'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DD', 'DT', 'BLOCKQUOTE', 'FIGCAPTION', 'SUMMARY'
    ]);

    let popoverEl = null;
    let activeTrigger = null;
    let hideTimer = null;
    let isDarkTheme = false;

    function detectDarkTheme() {
        try {
            const bg = window.getComputedStyle(document.body).backgroundColor || '';
            const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
            if (!m) return false;
            const r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
            const lum = (0.299 * r + 0.587 * g + 0.114 * b);
            return lum < 115;
        } catch {
            return false;
        }
    }

    function syncThemeClass() {
        isDarkTheme = detectDarkTheme();
        document.documentElement.classList.toggle('lab-jargon-dark', isDarkTheme);
        if (popoverEl) {
            popoverEl.classList.toggle('is-dark-pop', isDarkTheme);
        }
    }

    function resolveMatchKey(rawMatch) {
        if (CASE_SENSITIVE_MAP.has(rawMatch)) return CASE_SENSITIVE_MAP.get(rawMatch);
        const low = rawMatch.toLowerCase();
        if (KEY_LOWER_MAP.has(low)) return KEY_LOWER_MAP.get(low);
        return null;
    }

    function findBlockContainer(node) {
        let el = node.parentElement;
        while (el && el !== document.body) {
            if (BLOCK_TAGS.has(el.tagName)) return el;
            el = el.parentElement;
        }
        return document.body;
    }

    function isNodeSkipped(node) {
        let el = node.parentElement;
        while (el) {
            if (SKIP_TAGS.has(el.tagName)) return true;
            if (el.classList && (
                el.classList.contains('lab-jargon-tip') ||
                el.classList.contains('jargon-tip') ||
                el.classList.contains('lab-jargon-popover') ||
                el.classList.contains('jargon-popover')
            )) return true;
            if (el.hasAttribute && (el.hasAttribute('data-no-jargon') || el.isContentEditable)) return true;
            el = el.parentElement;
        }
        return false;
    }

    function annotateRoot(rootNode) {
        if (!rootNode || !document.body) return;
        const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let cur;
        while ((cur = walker.nextNode())) {
            if (!cur.nodeValue || cur.nodeValue.trim().length < 2) continue;
            if (isNodeSkipped(cur)) continue;
            textNodes.push(cur);
        }

        const seenPerBlock = new WeakMap();

        for (const textNode of textNodes) {
            const text = textNode.nodeValue;
            MASTER_REGEX.lastIndex = 0;
            if (!MASTER_REGEX.test(text)) continue;

            const block = findBlockContainer(textNode);
            let seen = seenPerBlock.get(block);
            if (!seen) {
                seen = new Set();
                // Pre-populate with any jargon already wrapped in this block
                if (block.querySelectorAll) {
                    block.querySelectorAll('.lab-jargon-tip[data-lab-jargon]').forEach(el => {
                        seen.add(el.getAttribute('data-lab-jargon'));
                    });
                }
                seenPerBlock.set(block, seen);
            }

            MASTER_REGEX.lastIndex = 0;
            let match;
            let lastIdx = 0;
            let changed = false;
            const frag = document.createDocumentFragment();

            while ((match = MASTER_REGEX.exec(text)) !== null) {
                const raw = match[0];
                const resolvedKey = resolveMatchKey(raw);
                if (!resolvedKey || seen.has(resolvedKey)) continue;

                // Prevent false positives like "9 AM" or "5 PM"
                if ((resolvedKey === 'AM' || resolvedKey === 'PM') && /\d\s*$/.test(text.slice(0, match.index))) {
                    continue;
                }

                seen.add(resolvedKey);
                changed = true;

                if (match.index > lastIdx) {
                    frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
                }

                const span = document.createElement('span');
                span.className = 'lab-jargon-tip';
                span.setAttribute('tabindex', '0');
                span.setAttribute('role', 'button');
                span.setAttribute('data-lab-jargon', resolvedKey);
                span.setAttribute('aria-label', 'Plain-English definition of ' + GLOSSARY[resolvedKey].title);
                span.textContent = raw;
                frag.appendChild(span);

                lastIdx = match.index + raw.length;
            }

            if (changed) {
                if (lastIdx < text.length) {
                    frag.appendChild(document.createTextNode(text.slice(lastIdx)));
                }
                textNode.parentNode?.replaceChild(frag, textNode);
            }
        }
    }

    function ensurePopover() {
        if (popoverEl) return popoverEl;
        popoverEl = document.createElement('div');
        popoverEl.className = 'lab-jargon-popover' + (isDarkTheme ? ' is-dark-pop' : '');
        popoverEl.setAttribute('role', 'tooltip');
        popoverEl.hidden = true;
        document.body.appendChild(popoverEl);

        popoverEl.addEventListener('mouseenter', () => {
            if (hideTimer) clearTimeout(hideTimer);
        });
        popoverEl.addEventListener('mouseleave', () => {
            scheduleHide(140);
        });
        return popoverEl;
    }

    function positionPopover(triggerEl) {
        const pop = ensurePopover();
        const rect = triggerEl.getBoundingClientRect();
        const pad = 12;

        pop.style.left = '0px';
        pop.style.top = '0px';
        pop.hidden = false;

        const popRect = pop.getBoundingClientRect();
        let left = rect.left + (rect.width / 2) - (popRect.width / 2);
        left = Math.max(pad, Math.min(window.innerWidth - popRect.width - pad, left));

        let top = rect.bottom + 8;
        if (top + popRect.height > window.innerHeight - pad) {
            top = rect.top - popRect.height - 8;
        }
        if (top < pad) top = pad;

        pop.style.left = Math.round(left) + 'px';
        pop.style.top = Math.round(top) + 'px';
    }

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function showForTrigger(triggerEl) {
        if (hideTimer) clearTimeout(hideTimer);
        const key = triggerEl.getAttribute('data-lab-jargon');
        const entry = GLOSSARY[key];
        if (!entry) return;

        syncThemeClass();
        activeTrigger = triggerEl;
        const pop = ensurePopover();
        pop.innerHTML =
            '<div class="lab-jp-head">' +
                '<span class="lab-jp-tag">PLAIN ENGLISH</span>' +
                '<strong class="lab-jp-title">' + esc(entry.title) + '</strong>' +
            '</div>' +
            '<p class="lab-jp-plain">' + esc(entry.plain) + '</p>' +
            '<p class="lab-jp-why"><strong>Why it matters:</strong> ' + esc(entry.why) + '</p>';
        positionPopover(triggerEl);
    }

    function hideNow() {
        if (popoverEl) popoverEl.hidden = true;
        activeTrigger = null;
    }

    function scheduleHide(delay) {
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(hideNow, delay || 160);
    }

    function bindEvents() {
        document.addEventListener('mouseover', (e) => {
            const t = e.target.closest?.('.lab-jargon-tip[data-lab-jargon]');
            if (t) showForTrigger(t);
        });
        document.addEventListener('mouseout', (e) => {
            const t = e.target.closest?.('.lab-jargon-tip[data-lab-jargon]');
            if (t) scheduleHide(160);
        });
        document.addEventListener('focusin', (e) => {
            const t = e.target.closest?.('.lab-jargon-tip[data-lab-jargon]');
            if (t) showForTrigger(t);
        });
        document.addEventListener('focusout', (e) => {
            const t = e.target.closest?.('.lab-jargon-tip[data-lab-jargon]');
            if (t) scheduleHide(140);
        });
        document.addEventListener('click', (e) => {
            const t = e.target.closest?.('.lab-jargon-tip[data-lab-jargon]');
            if (t) {
                e.preventDefault();
                e.stopPropagation();
                if (activeTrigger === t && popoverEl && !popoverEl.hidden) hideNow();
                else showForTrigger(t);
                return;
            }
            if (popoverEl && !popoverEl.hidden && !popoverEl.contains(e.target)) {
                hideNow();
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') hideNow();
        });
        window.addEventListener('scroll', () => {
            if (activeTrigger && popoverEl && !popoverEl.hidden) {
                positionPopover(activeTrigger);
            }
        }, { passive: true });
    }

    function boot() {
        syncThemeClass();
        ensurePopover();
        bindEvents();

        let observerTimer = null;
        let pendingRoots = new Set();

        const observer = new MutationObserver((mutations) => {
            for (const m of mutations) {
                if (m.type === 'childList' && m.addedNodes.length) {
                    for (const n of m.addedNodes) {
                        if (n.nodeType === 1 && !n.classList?.contains('lab-jargon-popover') && !n.classList?.contains('lab-jargon-tip')) {
                            pendingRoots.add(n);
                        }
                    }
                }
            }
            if (pendingRoots.size > 0) {
                clearTimeout(observerTimer);
                observerTimer = setTimeout(() => {
                    observer.disconnect();
                    syncThemeClass();
                    for (const r of pendingRoots) {
                        if (r.isConnected) annotateRoot(r);
                    }
                    pendingRoots.clear();
                    observer.observe(document.body, { childList: true, subtree: true });
                }, 120);
            }
        });

        annotateRoot(document.body);
        observer.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
