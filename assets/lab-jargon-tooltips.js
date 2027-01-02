/**
 * CGIBSONLAB UNIVERSAL JARGON TOOLTIP ENGINE v2.0
 * Automatically scans static & dynamically rendered text across cgibsonlab.com
 * tools (including the in-app "How It's Built" Blueprint Drawer & Element X-Ray)
 * and turns technical, math, science, and industry jargon into accessible
 * hover & tap tooltips for unfamiliar terms.
 *
 * Also auto-mounts the lightweight "How It's Built & Element X-Ray" drawer
 * across every standalone project, private engine, and the lab homepage
 * (skipping ?embed=true workbench iframes and ?app=true consumer pure-app links).
 */
(function initCgibsonLabJargonTooltips() {
    if (window.__CGIBSONLAB_JARGON_LOADED__) return;
    window.__CGIBSONLAB_JARGON_LOADED__ = true;

    const GLOSSARY = {
    "SCORM": {
        "caseSensitive": true,
        "title": "SCORM (Sharable Content Object Reference Model)",
        "plain": "A standard file package that lets online courses like Rise 360 lessons report back to a learning platform so it knows when someone finished a module.",
        "why": "If a SCORM completion trigger breaks, an agent can finish an entire course and still show up as incomplete."
    },
    "LMS": {
        "caseSensitive": true,
        "title": "LMS (Learning Management System)",
        "plain": "The online hub, such as Docebo, where training courses, quizzes, videos, and completion records live.",
        "why": "A tidy LMS lets busy people grab a 3 minute answer instead of clicking through dead folders."
    },
    "MAU": {
        "caseSensitive": true,
        "title": "MAU (Monthly Active Users)",
        "plain": "The number of unique people who opened or used a tool, portal, or course at least once during a 30 day window.",
        "why": "Shows whether people actually come back to a resource instead of clicking once on launch day."
    },
    "PRD": {
        "caseSensitive": true,
        "title": "PRD (Product Requirements Document)",
        "plain": "A short blueprint spelling out what customer problem a team is solving, what ships first, and how success gets measured.",
        "why": "Gets product, design, engineering, and policy on the same page before anyone starts coding."
    },
    "GA4": {
        "caseSensitive": true,
        "title": "GA4 (Google Analytics 4)",
        "plain": "Google web analytics software tracking how people visit pages, click buttons, read guides, or drop off along a funnel.",
        "why": "Shows what readers actually do on a page instead of guessing from raw traffic totals."
    },
    "GSC": {
        "caseSensitive": true,
        "title": "GSC (Google Search Console)",
        "plain": "A free Google dashboard showing which exact search queries bring visitors to your pages and where those pages rank.",
        "why": "Reveals the exact phrasing people type so you can fix dead ends and stale guides."
    },
    "Zestimate": {
        "caseSensitive": false,
        "title": "Zestimate",
        "plain": "Zillow's automated starting estimate of a home's market value, calculated from public records, property details, and nearby sales.",
        "why": "Helpful starting benchmark for buyers and sellers, not a licensed appraisal."
    },
    "Follow Up Boss": {
        "caseSensitive": false,
        "title": "Follow Up Boss (FUB)",
        "plain": "Zillow's customer relationship manager that real estate agents and teams use to organize leads, texts, calls, and client updates.",
        "why": "Fast, organized contact habits keep buyers from slipping through the cracks between showings."
    },
    "Message Pull-Through": {
        "caseSensitive": false,
        "title": "Message Pull Through",
        "plain": "How often reporters, creators, or readers repeat your core point accurately instead of just dropping your company name.",
        "why": "A million views mean very little if nobody walks away remembering what you actually said."
    },
    "Vanity Metrics": {
        "caseSensitive": false,
        "title": "Vanity Metrics",
        "plain": "Flashy numbers like raw social impressions or total likes that look big on a slide without proving anyone changed their mind or took action.",
        "why": "Catching vanity traps stops teams from pouring budget into loud posts instead of useful work."
    },
    "Earned Media": {
        "caseSensitive": false,
        "title": "Earned Media",
        "plain": "News stories, interviews, and organic coverage a company earns from journalists rather than buying as an ad.",
        "why": "Third party reporting carries far more weight with readers and AI answer engines than paid posts."
    },
    "Two-Sided Marketplace": {
        "caseSensitive": false,
        "title": "Two Sided Marketplace",
        "plain": "A platform like Zillow Rentals that has to work well for two groups at once, such as renters looking for homes and landlords listing them.",
        "why": "A feature that delights renters can still stall if it piles extra manual work onto leasing offices."
    },
    "Fair Housing": {
        "caseSensitive": false,
        "title": "Fair Housing Standards",
        "plain": "Federal and local laws, including the Fair Housing Act, making sure housing search, listings, and screening stay objective and never discriminate against protected groups.",
        "why": "Every AI search flow and rental tool has to be audited so automated suggestions stay fair and transparent."
    },
    "AEO": {
        "caseSensitive": true,
        "title": "AEO (Answer Engine Optimization)",
        "plain": "Writing web pages with clear, direct answers up front so AI tools (like ChatGPT, Perplexity, and Google AI Overviews) can quote you accurately.",
        "why": "People increasingly read the AI summary instead of clicking 10 blue links, clear structure gets your work cited."
    },
    "GEO": {
        "caseSensitive": true,
        "title": "GEO (Generative Engine Optimization)",
        "plain": "Structuring facts, tables, and credible sources on a page so generative AI search engines trust and include your content in synthesized answers.",
        "why": "Pairs clear writing with concrete specifics so AI models choose your page over generic fluff."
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
        "plain": "The clear next step you invite a reader to take, like a button that says 'Try the Calculator' or 'Sign Up Free.'",
        "why": "Without one obvious CTA, interested readers finish the page and leave without doing anything."
    },
    "BOFU": {
        "caseSensitive": true,
        "title": "BOFU (Bottom of the Funnel)",
        "plain": "Content written for someone who is almost ready to buy, like pricing comparisons, vs.-pages, or real ROI calculators.",
        "why": "BOFU pages get fewer total clicks than broad blog posts, but convert into real customers at much higher rates."
    },
    "TOFU": {
        "caseSensitive": true,
        "title": "TOFU (Top of the Funnel)",
        "plain": "Broad, beginner-friendly articles aimed at people just starting to learn about a topic, long before they are ready to buy.",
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
        "plain": "The international rulebook for making websites usable by everyone, including people using screen readers, keyboards, or needing strong color contrast.",
        "why": "Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read.",
        "analogy": "Think of WCAG like curb cuts on sidewalks, built for wheelchairs, helpful for strollers, bikes, and luggage too."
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
        "plain": "A broken forwarding setup where Page A sends visitors to Page B, and Page B sends them right back to Page A forever, crashing the page.",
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
        "why": "Think of it as a tiny movie trailer, clear descriptions earn way more clicks."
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
        "plain": "A short description attached to an image so screen readers can describe it aloud to blind or low-vision visitors.",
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
        "plain": "The average yearly dollar value of a single customer contract, ignoring one-time setup fees.",
        "why": "A $50,000 ACV product only needs a few closed deals per year from an article to pay for an entire content program."
    },
    "MRR": {
        "caseSensitive": true,
        "title": "MRR (Monthly Recurring Revenue)",
        "plain": "The predictable subscription income a business collects every single month.",
        "why": "The heartbeat metric of subscription businesses, smoother and more reliable than one-off sales."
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
        "plain": "How much money or value you got back compared to what you spent, (Gain minus Cost) divided by Cost.",
        "why": "The core test executives use to decide whether to keep funding a project."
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
        "plain": "The single most important goal a team rallies around, so everyone pulls in the same direction instead of chasing conflicting numbers.",
        "why": "When an NSM stalls, you trace the funnel step-by-step to find the exact broken gear."
    },
    "QBR": {
        "caseSensitive": true,
        "title": "QBR (Quarterly Business Review)",
        "plain": "A recurring 3-month check-in meeting where a team or agency shows leadership what worked, what stalled, and what the plan is for next quarter.",
        "why": "Great QBRs tell a clear business story instead of dumping 40 cluttered spreadsheet slides."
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
        "why": "High churn is like trying to fill a leaky bucket, fixing retention multiplies every growth effort.",
        "analogy": "Think of a gym where 10 out of 100 members cancel every month, that's 10% monthly churn."
    },
    "pipeline": {
        "title": "Sales Pipeline",
        "plain": "The total dollar value of active, real deals currently moving toward a signed contract.",
        "why": "Connecting content and marketing to pipeline proves real revenue impact to executives."
    },
    "gated content": {
        "title": "Gated Content",
        "plain": "Locking an article, guide, or PDF behind an email-signup form so visitors must hand over their contact info before reading it.",
        "why": "Often frustrates busy buyers, leaving great content open and ungated frequently builds more trust and better leads."
    },
    "vanity metric": {
        "title": "Vanity Metric",
        "plain": "A big, flashy number, like raw pageviews or social impressions, that looks impressive on a slide but doesn’t actually prove anyone bought, donated, or took action.",
        "why": "Translating vanity metrics into real outcomes builds instant credibility with leaders."
    },
    "SOP": {
        "caseSensitive": true,
        "title": "SOP (Standard Operating Procedure)",
        "plain": "A simple, step-by-step written checklist showing how a team repeats a task cleanly every time, even if someone is out sick.",
        "why": "Turns messy tribal knowledge into a repeatable, stress-free workflow."
    },
    "SLA": {
        "caseSensitive": true,
        "title": "SLA (Service Level Agreement)",
        "plain": "A clear written promise on response or turnaround speed, like 'urgent outages get a reply within 2 hours, routine tweaks within 2 business days.'",
        "why": "Prevents frustration because everyone knows what 'fast' actually means up front."
    },
    "SME": {
        "caseSensitive": true,
        "title": "SME (Subject Matter Expert)",
        "plain": "The real-world specialist inside an organization (like a scientist, engineer, doctor, or founder) who knows the topic deeply, even if they hate writing.",
        "why": "A sharp 15-minute SME interview beats hours of generic internet research."
    },
    "RACI": {
        "title": "RACI Matrix (Responsible, Accountable, Consulted, Informed)",
        "plain": "A simple 4-role map showing who does the work (R), who holds final sign-off (A), who gives input (C), and who just stays updated (I).",
        "why": "Stops five stakeholders from giving conflicting approvals or letting key handoffs fall through the cracks."
    },
    "scope creep": {
        "title": "Scope Creep",
        "plain": "When tiny 'can we also add this real quick?' requests pile up until a project blows past its budget and deadline.",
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
        "plain": "The internet’s master phonebook, translating human website names (like cgibsonlab.com) into the computer server IP addresses that load the site and deliver email.",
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
        "plain": "An Apple privacy feature that pre-loads email tracking pixels automatically, making emails look 'opened' even if the person never actually read them.",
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
        "plain": "A math check that tells you whether Version B truly beat Version A in an A/B test, or if the difference was just lucky coin-flip noise.",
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
        "plain": "Systematically testing a website, email, or app before launch, checking links, mobile screens, dark mode, and forms, so real users don’t hit bugs.",
        "why": "Five minutes of disciplined QA saves hours of frantic post-launch apologies."
    },
    "UX": {
        "caseSensitive": true,
        "title": "UX (User Experience)",
        "plain": "How smooth, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish.",
        "why": "Good UX removes friction so people focus on the answer instead of fighting the interface."
    },
    "API": {
        "caseSensitive": true,
        "title": "API (Application Programming Interface)",
        "plain": "A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server.",
        "why": "Lets lightweight static web tools pull live real-world data without maintaining giant databases.",
        "analogy": "Think of an API like a waiter at a restaurant: you don't walk into the kitchen; you hand the waiter a structured order and they bring back the dish."
    },
    "CSV": {
        "caseSensitive": true,
        "title": "CSV (Comma-Separated Values)",
        "plain": "A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere.",
        "why": "Makes moving data into and out of lab tools smooth with no vendor lock-in.",
        "analogy": "Think of CSV like a stripped-down spreadsheet saved as simple text so every computer program on Earth can open it."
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
        "why": "Gives you instant saving with no logins and no privacy leakage.",
        "analogy": "Think of localStorage like a sticky note taped inside your own desk drawer, only you can see it, and it stays put until you clear it."
    },
    "OUC": {
        "caseSensitive": true,
        "title": "OUC (Office of University Communications)",
        "plain": "A university’s central communications, brand, and web strategy team, coordinating messaging across schools, newsrooms, and fundraising.",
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
        "plain": "The U.S. federal law giving any citizen, journalist, or watchdog the legal right to request public records from federal agencies, with a 20-business-day statutory reply clock.",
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
        "why": "Small-dollar recurring donors create resilient, people-powered campaigns, as long as spammy guilt-trip tactics don’t burn them out."
    },
    "stewardship": {
        "title": "Donor Stewardship",
        "plain": "How an organization thanks donors and reports back on the real-world impact of their gift AFTER they donate, not just asking for money again.",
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
        "plain": "The conversion rate between two countries’ currencies, plus any hidden percentage fee ('spread') a bank, ATM, or airport kiosk pockets on the swap.",
        "why": "Airport currency booths often charge 8%–15% hidden spreads compared to 0% on a no-foreign-fee card."
    },
    "VAT": {
        "caseSensitive": true,
        "title": "VAT (Value-Added Tax)",
        "plain": "A built-in sales tax (often 15%–25%) included inside shelf prices across Europe and many other countries, which international visitors can sometimes partially refund at the airport.",
        "why": "Knowing VAT refund rules and minimums saves real cash on bigger overseas purchases."
    },
    "shoulder season": {
        "title": "Shoulder Season",
        "plain": "The sweet-spot months right before or right after peak tourist season (like May or September in Europe) when weather is still great but crowds and prices drop sharply.",
        "why": "Often delivers 90% of the peak-season experience for 40% less money and half the lines."
    },
    "minimum connection time": {
        "title": "Minimum Connection Time (MCT)",
        "plain": "The shortest layover an airline is legally allowed to sell you, designed for perfect, delay-free days, not real-world customs lines or terminal sprints.",
        "why": "Adding a realistic buffer on top of MCT saves you from sleeping on an airport floor."
    },
    "circadian rhythm": {
        "title": "Circadian Rhythm",
        "plain": "Your body’s built-in 24-hour internal sleep-wake clock, reset primarily by the exact timing of bright sunlight hitting your eyes, not just when you get into bed.",
        "why": "Timing sunlight and darkness correctly cuts jet lag recovery time in half.",
        "analogy": "Think of it like an orchestra conductor keeping every organ in your body playing on the same tempo."
    },
    "native plant": {
        "title": "Native Plant",
        "plain": "A plant that evolved naturally in your local region over thousands of years, adapted to local soil, rain, and native bees, butterflies, and birds.",
        "why": "Needs far less watering and fertilizer than ornamental imports while supporting local ecosystems."
    },
    "pro-rata": {
        "title": "Pro-Rata Streaming Payout",
        "plain": "The big-pool payout system used by Spotify and Apple Music: every subscriber’s money goes into one giant bucket and gets split by total platform streams, so your $12/mo mostly pays megastars even if you only listen to indie bands.",
        "why": "Explains why indie artists earn fractions of a cent per stream even from superfans."
    },
    "user-centric": {
        "title": "User-Centric Streaming Payout",
        "plain": "An alternative payout model where YOUR monthly subscription money goes strictly to the specific artists YOU actually listened to that month.",
        "why": "Dramatically increases payouts for niche and indie musicians with loyal listeners."
    },
    "mechanical royalty": {
        "title": "Mechanical Royalty",
        "plain": "Money owed to songwriters and publishers every time their song is reproduced, whether pressed onto vinyl, downloaded, or streamed interactively.",
        "why": "Separate from the sound recording ('master') payout, meaning two different buckets of money exist for every song."
    },
    "master rights": {
        "title": "Master Rights (Sound Recording)",
        "plain": "Ownership of the actual recorded audio track you hear (usually owned by a record label or an independent artist), separate from the underlying written lyrics and melody ('publishing').",
        "why": "This is why Taylor Swift re-recorded her albums: owning the publishing let her record brand-new masters."
    },
    "door deal": {
        "title": "Door Deal vs. Guarantee",
        "plain": "At small venues, a 'door deal' means a band only gets paid a percentage of ticket sales after the venue covers room costs, whereas a 'guarantee' is a locked-in flat fee no matter how many people show up.",
        "why": "Knowing the difference shows why touring is financially brutal for emerging bands."
    },
    "merch cut": {
        "title": "Venue Merch Cut",
        "plain": "The percentage (often 15%–25%) a concert venue takes out of every t-shirt or vinyl record a band sells at the merch table.",
        "why": "Because streaming pays pennies, merch is often what pays for tour van gas, making high venue cuts painful."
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
        "plain": "Private details that can identify a real person, like full legal name, phone number, home address, email, or face photo.",
        "why": "Zero-PII web prototypes let anyone test an idea safely without risking real people’s privacy."
    },
    "EXIF": {
        "caseSensitive": true,
        "title": "EXIF Metadata",
        "plain": "Hidden digital tags automatically tucked inside phone photos, often including exact GPS home coordinates, camera model, and timestamp.",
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
        "plain": "Neither person sees a match unless BOTH people independently choose 'yes', so nobody ever faces awkward one-sided rejection.",
        "why": "Keeps social events relaxed, dignified, and low pressure."
    },
    "Likert scale": {
        "title": "Likert Scale",
        "plain": "The classic 1-to-5 survey slider ('Strongly Disagree' to 'Strongly Agree'). Easy to build, but notorious for people gaming or picking the middle answer.",
        "why": "Replacing Likert sliders with realistic scenario choices produces far more honest results."
    },
    "vig": {
        "title": "Vig / Hold (The House Cut)",
        "plain": "The hidden percentage fee a sportsbook bakes into the odds so both sides add up to more than 100%, guaranteeing the house a cut regardless of who wins.",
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
        "plain": "An advanced math formula that removes the house cut while accounting for 'favorite-longshot bias', the fact that sportsbooks hide much bigger margins on huge underdogs than on favorites.",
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
        "why": "Clean to compare across different sportsbooks."
    },
    "parlay": {
        "title": "Parlay",
        "plain": "Bundling 2 or more separate picks onto one ticket for a bigger combined payout. Every single pick must win, if even one misses, the whole ticket loses.",
        "why": "Because the house cut multiplies with every added leg, keeping parlays tight and selective matters enormously."
    },
    "EV": {
        "caseSensitive": true,
        "title": "EV (Expected Value)",
        "plain": "The average profit or loss you’d expect per bet if you played the exact same odds thousands of times. Positive (+EV) means the math is in your favor; Negative (-EV) favors the house.",
        "why": "Even a +EV bet loses plenty of individual nights, it measures long-term price quality, not a guarantee."
    },
    "CLV": {
        "caseSensitive": true,
        "title": "CLV (Closing Line Value)",
        "plain": "Comparing the odds you locked in earlier against the final, sharpest odds right before kickoff. Beating the closing line consistently is the gold-standard proof of sharp pricing.",
        "why": "Short-term wins can be luck; beating closing lines proves your process is real."
    },
    "Kelly Criterion": {
        "title": "Kelly Criterion",
        "plain": "A classic math formula that calculates the exact percentage of your bankroll to risk based on your edge and odds, so you grow smoothly without going broke.",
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
        "plain": "How often a team beats the sportsbook’s point spread, not just whether they won the game outright.",
        "why": "Shows whether a team has been outperforming or underperforming market expectations."
    },
    "bankroll": {
        "title": "Bankroll",
        "plain": "A strictly separate, fixed pool of entertainment or research money you can comfortably afford to lose, never mixed with rent or bills.",
        "why": "Sizing every ticket as a tiny fraction of your bankroll protects you from variance."
    },
    "variance": {
        "title": "Variance (Normal Luck Swings)",
        "plain": "The natural ups and downs of probability, even a smart 30% underdog loses 7 times out of 10, and can easily lose 8 times in a row purely by chance.",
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
        "why": "In a gold rush, most miners go broke, the stores selling picks and shovels make steady money from everyone."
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
        "why": "A top hedge-fund quality check, 15%–20%+ signals a powerful compounding machine."
    },
    "capex": {
        "title": "Capex (Capital Expenditure)",
        "plain": "Big upfront money companies or governments spend building physical stuff, like factories, data centers, power grids, or ships.",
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
        "plain": "Focusing your energy on the choices, boundaries, and attitudes you own rather than external noise.",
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
        "why": "Helps guests, even friends-of-friends who don't know each other yet, split a rental SUV or carpool smoothly."
    },
    "Unguessable Token": {
        "title": "Unguessable URL Token",
        "plain": "A randomly generated 20-character code built into your trip link (like rc_9k2m7x...) that cannot be guessed or brute-forced.",
        "why": "Lets you share a private group trip safely with no account sign-up or passwords."
    },
    "Cloudflare D1": {
        "title": "Cloudflare D1 (Free Edge SQLite)",
        "plain": "Cloudflare's serverless SQLite database whose free tier gives 5 million reads and 100,000 writes per day without pausing on idle projects.",
        "why": "Lets a real-friends group app sync votes and grocery claims across phones for $0/month."
    },
    "Place Graph": {
        "title": "Place Graph (Connected Travel Atlas)",
        "plain": "A shared map of canonical destinations where landmarks, parks, and states link upward to their country and continent.",
        "why": "Check off one place like Machu Picchu or Zion and every connected bucket list updates automatically with no double-entry."
    },
    "Seven Summits": {
        "title": "The Seven Summits",
        "plain": "The highest mountain on each of the seven continents (noting both Mt. Kosciuszko in Australia and Puncak Jaya in Indonesia for Oceania).",
        "why": "One of the world's most famous adventure checklists, ranging from a doable day hike in Australia to full expeditions."
    },
    "StorageAdapter": {
        "title": "Storage Adapter (Stage 1 -> Stage 2 Seam)",
        "plain": "A clean code boundary that runs 100% in your browser today and upgrades to a cloud database like Cloudflare D1 later without rewriting the app.",
        "why": "Lets prototypes ship fast with no logins or personal data while staying ready for live multi-user sync."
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
        "plain": "A specialized AI model that reads the seed work and each shortlisted candidate side-by-side in one pass to score how well they match.",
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
        "why": "Lets recommendations adapt to your taste immediately in a single session with no account login."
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
        "plain": "Straight-line geometric distance across multiple sliders at once, measuring how close a song's actual traits sit to your locked targets.",
        "why": "Balances every locked slider together so a track cannot win by nailing BPM while completely missing your mood target."
    },
    "Popularity Spectrum": {
        "title": "Popularity Spectrum",
        "plain": "A continuous dial that weights each candidate song's relative mainstream rank inside your seed pool from Deep Cuts (0%) to Mainstream (100%).",
        "why": "Gives you explicit control over whether a mix surfaces familiar staples or obscure B-sides."
    },
    "DRI": {
        "title": "DRI (Directly Responsible Individual)",
        "plain": "The single named person who owns the final decision and follow-through on a project, even when a whole team collaborates on it.",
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
        "plain": "The shared confidence that you can ask an honest question, flag a broken process, or admit an early mistake without being mocked, scolded, or silently punished.",
        "why": "Teams without psychological safety hide problems until they explode publicly, and lose their strongest thinkers first."
    },
    "Competence Penalty": {
        "title": "The Competence Penalty",
        "plain": "When an experienced builder solves a hard problem so cleanly and quickly that leadership assumes the task must have been easy 'button-pushing.'",
        "why": "Rewards high craft with invisibility unless leaders understand the constraints and judgment behind fast execution."
    },
    "Institutional Amnesia": {
        "title": "Institutional Amnesia",
        "plain": "The tendency for an organization to absorb a major proactive improvement into the wallpaper within a year, forgetting what was broken before and who fixed it.",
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
        "plain": "The real financial and cultural price an organization pays, in silenced rooms, defensive busywork, and veteran resignations, every month it excuses toxic behavior.",
        "why": "Even when an offender is senior or high-producing, the hidden collateral damage quickly dwarfs their solo output."
    },
    "Task-Matched Flexibility": {
        "title": "Task-Matched Flexibility",
        "plain": "Matching physical location to the actual nature of the work, in person when hands-on presence matters, and remote when deep uninterrupted focus wins.",
        "why": "Eliminates performative seat-time and commute resentment while keeping real in-person collaboration strong."
    },
    "Party of One": {
        "title": "Party of One (Solo Niche Specialist)",
        "plain": "A specialist hired into a department where nobody else shares their technical craft, meaning their manager cannot teach the skill, but MUST hand over the organizational map.",
        "why": "Providing admin keys, stakeholder intros, intake clarity, and a co-authored 30-60-90 charter unlocks solo hires in weeks instead of months."
    },
    "HTML": {
        "caseSensitive": true,
        "title": "HTML (HyperText Markup Language)",
        "plain": "The skeleton of every web page. It defines what things ARE on the screen, headings, paragraphs, buttons, sliders, tables, and images, before any colors or math are added.",
        "why": "Every project in this lab starts with an index.html file that sets up the page structure so both humans and screen readers can navigate it.",
        "analogy": "Think of HTML like the wooden framing and walls of a house before you paint them or wire the electricity."
    },
    "CSS": {
        "caseSensitive": true,
        "title": "CSS (Cascading Style Sheets)",
        "plain": "The visual design language that controls colors, fonts, spacing, borders, dark mode, and how a page rearranges itself on a phone versus a laptop.",
        "why": "Keeping visual rules in separate .css files lets you redesign the entire look of a tool without touching any of its math or logic.",
        "analogy": "Think of CSS like the paint, lighting, furniture layout, and clothing of a web page."
    },
    "JavaScript": {
        "title": "JavaScript (The Interactive Brain)",
        "plain": "The programming language built into every web browser that listens for clicks and slider drags, runs calculations, and updates the screen instantly without reloading the page.",
        "why": "Because JavaScript runs right inside your browser, almost every lab tool works instantaneously with no logins and no server bills.",
        "analogy": "Think of JavaScript like the wiring, switches, and smart thermostat that make the house actually respond when you flip a switch."
    },
    "DOM": {
        "caseSensitive": true,
        "title": "DOM (Document Object Model)",
        "plain": "The live, clickable family tree of every heading, box, slider, and button currently displayed in your browser tab.",
        "why": "When JavaScript updates a score or highlights an element in X-Ray mode, it is reading and editing the DOM in real time.",
        "analogy": "Think of the DOM like a live LEGO blueprint where JavaScript can swap a red brick for a green brick while you watch."
    },
    "JSON": {
        "caseSensitive": true,
        "title": "JSON (JavaScript Object Notation)",
        "plain": "A clean, human-readable text format for storing structured lists and labeled facts using curly braces { } and square brackets [ ].",
        "why": "Web apps, APIs, and every How It's Built blueprint in this lab use JSON because both humans and code can read it easily.",
        "analogy": "Think of JSON like a super-organized index card box where every card has neat labeled fields like 'name:' and 'score:'."
    },
    "sessionStorage": {
        "title": "sessionStorage (Temporary Tab Memory)",
        "plain": "A short-term scratchpad inside your browser that remembers where you were while a tab is open, then wipes itself clean when you close the tab.",
        "why": "Used by workbenches to remember which module tab you last clicked during a visit without cluttering long-term storage.",
        "analogy": "Think of sessionStorage like a whiteboard you wipe clean at the end of a single class period."
    },
    "iframe": {
        "title": "iframe (Page-Inside-a-Page Frame)",
        "plain": "An HTML window that embeds one complete web page neatly inside another web page while keeping its code isolated.",
        "why": "Every flagship workbench uses iframes so you can switch between 4 to 12 tools inside one unified header without losing your place.",
        "analogy": "Think of an iframe like a picture-in-picture TV window showing a second channel inside the main screen."
    },
    "URL parameter": {
        "title": "URL Parameter (Address-Bar Setting)",
        "plain": "Extra instructions added to the end of a web link after a question mark, like ?module=stampbook or ?embed=true, that tell a page how to open.",
        "why": "Lets you share a direct link to a specific tab, theme, or pre-filled view without needing a database.",
        "analogy": "Think of a URL parameter like adding 'Apt 4B, Ring Bell Twice' to a mailing address."
    },
    "query string": {
        "title": "Query String",
        "plain": "The section of a web address starting with '?' that carries one or more key=value settings separated by '&'.",
        "why": "Powers shareable deep links across the entire lab so friends or teammates land on the exact module you sent.",
        "analogy": "Think of it like a set of checkboxes pre-ticked right inside the web link."
    },
    "client-side": {
        "title": "Client-Side (Runs on Your Device)",
        "plain": "Code that runs directly inside your own web browser on your laptop or phone, without sending your inputs to a remote company server.",
        "why": "Makes tools super fast, free to host, and private by default because your numbers never leave your screen.",
        "analogy": "Think of client-side like using a pocket calculator on your desk instead of phoning an accountant for every sum."
    },
    "server-side": {
        "title": "Server-Side (Runs on a Remote Computer)",
        "plain": "Code that runs on a remote computer on the internet, used when an app needs to hide secret API keys, check passwords, or share saved data across multiple people's phones.",
        "why": "Powers shared features like Rollcall Live group trips or password-protected engines without exposing secrets in your browser.",
        "analogy": "Think of server-side like a bank vault behind the counter, your browser asks for what it is allowed to see, while the sensitive machinery stays locked in back."
    },
    "static hosting": {
        "title": "Static Hosting",
        "plain": "Serving ready-made HTML, CSS, JavaScript, and JSON files straight from fast global servers with no always-on backend machine to maintain.",
        "why": "Keeps cgibsonlab.com fast worldwide and $0/month to run.",
        "analogy": "Think of static hosting like handing out pre-printed flyers from a kiosk instead of printing a custom book for every single visitor."
    },
    "Cloudflare Pages": {
        "title": "Cloudflare Pages",
        "plain": "A free web hosting platform that publishes your GitHub repository globally across hundreds of fast edge servers every time you push an update.",
        "why": "Hosts the entire cgibsonlab.com site and automatically pairs static pages with serverless Edge Functions.",
        "analogy": "Think of Cloudflare Pages like a global chain of copy shops that instantly stocks your latest revision the moment you save it."
    },
    "Edge Function": {
        "title": "Edge Function (Serverless Mini-Backend)",
        "plain": "A tiny piece of server-side JavaScript in the /functions/ folder that wakes up for a fraction of a second near the user to fetch live data or talk to a database, then shuts off.",
        "why": "Lets a static website pull live sports odds, verify passwords, or sync group trips without paying for a 24/7 server.",
        "analogy": "Think of an Edge Function like a motion-sensor light, it only turns on for the exact moment someone walks by."
    },
    "KV": {
        "caseSensitive": true,
        "title": "KV (Key-Value Cloud Storage)",
        "plain": "A super-fast cloud dictionary where each piece of data is stored under a unique label (the key) so it can be fetched in milliseconds.",
        "why": "Used in private lab engines to cache daily data once per morning so free API quotas never get burned out.",
        "analogy": "Think of KV like a coat check counter: hand over ticket #42 (the key) and you immediately get back jacket #42 (the value)."
    },
    "SQLite": {
        "title": "SQLite (Lightweight Table Database)",
        "plain": "A compact, reliable database that stores structured records in spreadsheet-like tables and lets apps search or update specific rows safely.",
        "why": "Powers Cloudflare D1 behind multi-user tools like Rollcall Live and Stampbook without complex database setup.",
        "analogy": "Think of SQLite like a rugged filing cabinet with indexed folders that never loses a sheet even when several people check it at once."
    },
    "cache": {
        "title": "Cache (Saved Short-Term Copy)",
        "plain": "Temporarily saving the result of a slow lookup or calculation so the next request gets the answer instantly without repeating the work.",
        "why": "Prevents hitting external API rate limits and makes pages feel snappy.",
        "analogy": "Think of a cache like keeping your most-used textbook open on your desk instead of walking back to the library every five minutes."
    },
    "event listener": {
        "title": "Event Listener",
        "plain": "A line of JavaScript that waits silently for a specific user action, like clicking a button, dragging a slider, or pressing Enter, and immediately runs a response function.",
        "why": "Event listeners are the glue connecting every visual control on screen to the calculator brain behind it.",
        "analogy": "Think of an event listener like a doorbell chime waiting for someone to press the button."
    },
    "MutationObserver": {
        "title": "MutationObserver (Live Page Watcher)",
        "plain": "A built-in browser tool that automatically notices whenever JavaScript adds or changes elements on a page.",
        "why": "Lets the Lab Jargon Tooltip engine automatically add quick definitions to brand-new results the instant they appear.",
        "analogy": "Think of a MutationObserver like a stagehand who watches the set and immediately puts a label on any new prop carried onstage."
    },
    "ResizeObserver": {
        "title": "ResizeObserver",
        "plain": "A browser watcher that detects when an element grows or shrinks in height or width.",
        "why": "Workbenches use it to automatically adjust the iframe height so embedded modules never get cut off or stuck with awkward double scrollbars.",
        "analogy": "Think of it like a tailor measuring a box every time you add something inside so the wrapper always fits snugly."
    },
    "responsive design": {
        "title": "Responsive Design",
        "plain": "Building layouts that automatically adapt their columns, font sizes, and buttons to look great on a narrow smartphone as well as a wide desktop monitor.",
        "why": "Ensures every lab tool stays usable on the subway on a phone, not just at a desk.",
        "analogy": "Think of responsive design like water pouring into a tall glass versus a wide bowl, it reshapes cleanly to fit whatever container holds it."
    },
    "SVG": {
        "caseSensitive": true,
        "title": "SVG (Scalable Vector Graphics)",
        "plain": "Images, charts, maps, and icons drawn with math shapes (lines, circles, paths) instead of fixed pixels, so they stay razor-sharp at any zoom level.",
        "why": "Powers crisp charts, world maps, and diagrams in the lab with tiny file sizes and interactive hover states.",
        "analogy": "Think of SVG like instructions saying 'draw a circle from A to B' rather than a blurry photo of a circle."
    },
    "Canvas": {
        "title": "HTML Canvas (Programmable Drawing Board)",
        "plain": "A blank rectangular drawing area in HTML where JavaScript can paint pixels, animations, charts, or falling Matrix rain 60 times a second.",
        "why": "Great for fast animations and dense data graphics that would be too heavy for standard HTML boxes.",
        "analogy": "Think of Canvas like a digital Etch A Sketch controlled directly by JavaScript."
    },
    "regex": {
        "title": "Regex (Regular Expression)",
        "plain": "A compact pattern-matching formula used to find, check, or replace specific shapes of text, like email addresses, dates, or jargon words.",
        "why": "Used in graders, CSV parsers, and the tooltip engine to spot exact words without false matches inside other words.",
        "analogy": "Think of regex like a super-powered Ctrl+F that can search for 'any 5-digit ZIP code' instead of one fixed word."
    },
    "debounce": {
        "title": "Debounce (Wait-Until-You-Pause Timer)",
        "plain": "A tiny delay trick that waits a fraction of a second after you stop typing or resizing before running a heavy calculation.",
        "why": "Keeps search boxes and live graders buttery smooth instead of recalculating 10 times mid-word.",
        "analogy": "Think of debounce like an elevator waiting two seconds after the last person steps in before closing the doors."
    },
    "state": {
        "title": "App State (Current Snapshot)",
        "plain": "The complete bundle of live values an app is holding right now, which tab is open, where every slider sits, and what items are checked.",
        "why": "Good apps keep all state in one tidy JavaScript object so changing one slider cleanly redraws every dependent chart and total.",
        "analogy": "Think of state like the scoreboard and piece positions of a chess game at one exact second."
    },
    "array": {
        "title": "Array (Ordered List)",
        "plain": "A numbered list of items in code, like a list of 60 destinations, 10 songs, or 5 checklist steps, enclosed in square brackets [ ].",
        "why": "Lets a program loop through, filter, sort, or count dozens of items using the exact same few lines of code.",
        "analogy": "Think of an array like a numbered grocery list where item 0 is at the top and you can sort or cross items off."
    },
    "boolean": {
        "title": "Boolean (True / False Switch)",
        "plain": "A value that can only ever be one of two states: true (ON) or false (OFF).",
        "why": "Every checkbox, toggle switch, dark-mode flag, and pass/fail badge in a web app is powered by a boolean.",
        "analogy": "Think of a boolean like a simple light switch, it is either up (true) or down (false), with no in-between."
    },
    "ES Module": {
        "title": "ES Module (Modular JavaScript File)",
        "plain": "A standard way to split JavaScript into clean, reusable files using 'export' and 'import' so data, math, and screen drawing stay separate.",
        "why": "Makes lab projects easy for beginners to read and edit without wading through one giant 3,000-line file.",
        "analogy": "Think of ES Modules like kitchen stations, prep, grill, and plating each do one clear job and pass finished plates along."
    },
    "CORS": {
        "caseSensitive": true,
        "title": "CORS (Cross-Origin Resource Sharing)",
        "plain": "A browser security rule that blocks a website from directly reading data off another website unless that other server explicitly permits it.",
        "why": "When a public data source doesn't allow direct browser calls, lab tools route the request safely through a tiny /functions/api/ proxy.",
        "analogy": "Think of CORS like a bouncer checking whether a guest from another building has permission to read files off your desk."
    },
    "deep-link": {
        "title": "Deep-Link (Direct-to-Spot URL)",
        "plain": "A web address that drops someone directly onto a specific module, tab, or filtered view instead of making them click through the homepage first.",
        "why": "Lets you send a coworker straight to ?module=dns-launch-preflight or ?focus=travel in one click.",
        "analogy": "Think of a deep-link like handing someone a book opened straight to page 142 with a highlighter on paragraph 3."
    },
    "Markdown": {
        "title": "Markdown (Lightweight Formatted Text)",
        "plain": "A simple plain-text writing syntax where # makes headings, **bold** makes bold text, and - makes bullet lists.",
        "why": "Used for every written guide in docs/guides/ and copy-paste briefs so documentation stays readable anywhere.",
        "analogy": "Think of Markdown like plain notepad text with a handful of keyboard shortcuts for clean formatting."
    },
    "same-origin": {
        "title": "Same-Origin (Same Website Address)",
        "plain": "Two pages that share the exact same domain and protocol (like cgibsonlab.com), which allows the browser to let them talk safely to each other.",
        "why": "Lets the Workbench shell resize module iframes and power live Element X-Ray beacons across every tool on the site.",
        "analogy": "Think of same-origin like two rooms inside the same house sharing one hallway key."
    },
    "selector": {
        "title": "CSS Selector (Element Address)",
        "plain": "A short address pattern, like #budgetSlider or .result-card, that tells CSS or JavaScript exactly which piece of the page to style or inspect.",
        "why": "Powers both styling and the live Element X-Ray highlighter so the drawer can point directly at a specific button or slider.",
        "analogy": "Think of a selector like a street address ('#house42') or a group name ('.blue-doors') on a map."
    },
    "GitHub": {
        "title": "GitHub (Code Library & Version History)",
        "plain": "A cloud workspace that stores every file in a project along with a complete time-machine history of every change ever made.",
        "why": "Every edit pushed to GitHub automatically deploys live to cgibsonlab.com through Cloudflare Pages.",
        "analogy": "Think of GitHub like Google Docs Version History built specifically for entire folders of website files."
    },
    "algorithm": {
        "title": "Algorithm (Step-by-Step Recipe)",
        "plain": "A clear, finite set of step-by-step rules a computer follows to turn inputs into an answer, nothing magical, just ordered instructions.",
        "why": "Once you see how an algorithm works step by step, you can usually recreate it yourself in a spreadsheet or simple script.",
        "analogy": "Think of an algorithm like a baking recipe: follow the exact steps in order with the ingredients and you get the same cake every time."
    },
    "heuristic": {
        "title": "Heuristic (Smart Rule of Thumb)",
        "plain": "A practical, fast scoring shortcut based on real-world experience when an exact mathematical proof isn't possible or needed.",
        "why": "Tools like the AEO Grader or Email Preflight QA use transparent heuristics to catch 90% of real mistakes in under a second.",
        "analogy": "Think of a heuristic like checking if an avocado gives slightly when pressed instead of lab-testing its ripeness."
    },
    "weighted average": {
        "title": "Weighted Average",
        "plain": "An average where more important items count more toward the final score than less important items.",
        "why": "Used across scorecards, room-equity splits, and rankers so a big factor (like safety or core cost) isn't drowned out by tiny details.",
        "analogy": "Think of a class grade where the final exam counts for 50% and weekly quizzes count for 10%, they don't pull equally."
    },
    "percentile": {
        "title": "Percentile (Rank Out of 100)",
        "plain": "Shows what share of a group falls below a given value. Being in the 90th percentile means scoring higher than 90% of the comparison pool.",
        "why": "Turns raw, confusing numbers into an instant sense of whether something is unusually high, typical, or unusually low.",
        "analogy": "Think of lining up 100 people by height, the 75th percentile person is taller than 75 of them."
    },
    "expected value": {
        "title": "Expected Value (EV, Long-Run Average)",
        "plain": "The average amount you would win or lose per try if you repeated the exact same bet or decision thousands of times: (Chance of Winning × Payout) minus Cost.",
        "why": "Separates smart long-term decisions from flashy outcomes that drain money over time.",
        "analogy": "Think of a coin-flip game that pays $3 on heads and costs $1 to play: half the time you get $3, so your average value is $1.50 per $1 spent (+$0.50 EV)."
    },
    "probability": {
        "title": "Probability (Chance of Happening)",
        "plain": "A number from 0% (impossible) to 100% (certain), often written as 0.0 to 1.0 in code, measuring how likely an outcome is.",
        "why": "Multiplying probabilities explains why stacking 5 unlikely events into one parlay or tight flight connection drops your odds dramatically.",
        "analogy": "Think of probability like the fraction of slices on a spinner wheel painted your winning color."
    },
    "implied probability": {
        "title": "Implied Probability",
        "plain": "The hidden win percentage baked into a posted betting line or price before removing the house's built-in fee.",
        "why": "Converting odds like +200 or -150 into plain percentages (33.3% vs 60%) immediately reveals what a bookmaker expects to happen.",
        "analogy": "Think of it like translating a foreign price tag back into dollars so you can tell if it's actually a fair deal."
    },
    "Monte Carlo": {
        "title": "Monte Carlo Simulation (Replay 1,000+ Times)",
        "plain": "Testing an uncertain plan by having the computer roll virtual dice and replay the scenario thousands of times to see the full range of realistic outcomes.",
        "why": "Instead of guessing one 'average' future, it shows how often you win, break even, or get unlucky.",
        "analogy": "Think of it like shuffling a deck and dealing 5,000 practice hands in one second to see how strong your strategy really is."
    },
    "greedy algorithm": {
        "title": "Greedy Algorithm (Best Immediate Move)",
        "plain": "A fast step-by-step method that always picks the largest or best immediate step available right now until the job is finished.",
        "why": "Rollcall uses a greedy debt simplifier to match the biggest borrower with the biggest lender first, cutting group IOUs down to the fewest Venmo transfers.",
        "analogy": "Think of making change at a cash register by always grabbing the biggest bill or coin that fits first."
    },
    "cosine similarity": {
        "title": "Cosine Similarity (Vibe-Direction Match)",
        "plain": "A clean geometry score from 0 to 1 measuring whether two items point in the same direction across many traits, even if one is louder or larger overall.",
        "why": "Powers recommendation engines like Pairing Engine v3 to match a moody novel with an album and film sharing the exact same emotional coordinates.",
        "analogy": "Think of two arrows on a compass: if both point Northeast, their cosine similarity is near 100%, even if one arrow is longer than the other."
    },
    "vector": {
        "title": "Vector (List of Trait Coordinates)",
        "plain": "Simply an ordered list of numbers describing something across several traits, for example, [mood=0.8, energy=0.3, pace=0.6].",
        "why": "Turning books, songs, or travel cities into number lists lets math compare 'vibes' and distances accurately.",
        "analogy": "Think of a vector like GPS coordinates, except instead of North/East it measures traits like Cozy/Bold/Fast."
    },
    "embedding": {
        "title": "Embedding (Meaning-as-Numbers)",
        "plain": "A dense vector generated by an AI model that converts words, summaries, or moods into coordinates where similar meanings sit physically close together.",
        "why": "Lets search and pairing tools find works that FEEL alike even if they never share a single identical keyword.",
        "analogy": "Think of an embedding like organizing a library by emotional mood and theme rather than alphabetically by author."
    },
    "Euclidean distance": {
        "title": "Euclidean Distance (Straight-Line Gap)",
        "plain": "The good old Pythagorean theorem extended to multiple sliders, measuring the straight-line gap between what you asked for and what an item actually is.",
        "why": "Used in Mender DSP Mixer and Destination Dupe Matcher to rank whichever songs or cities land closest to your target sliders.",
        "analogy": "Think of measuring 'as the crow flies' with a ruler between two pins on a map."
    },
    "correlation": {
        "title": "Correlation (Moving Together)",
        "plain": "A measure of how strongly two things tend to rise or fall together, from -1 (exact opposites) to 0 (unrelated) to +1 (move in lockstep).",
        "why": "Reminds us that two things moving together don't automatically mean one caused the other, and warns when portfolio risks overlap.",
        "analogy": "Think of ice cream sales and sunglasses sales rising together in July, they correlate strongly because summer drives both."
    },
    "standard deviation": {
        "title": "Standard Deviation (Typical Spread)",
        "plain": "A single number measuring how wildly values bounce around the average. Small means consistent; large means roller-coaster swings.",
        "why": "Two investments or cities can have the exact same average temperature or return while one is calm and the other is extreme.",
        "analogy": "Think of two archers averaging the bullseye: one clusters tightly near the center (low spread), the other hits far left and far right (high spread)."
    },
    "median": {
        "title": "Median (True Middle Value)",
        "plain": "The exact middle number when you line up all values from smallest to largest, half are above it and half are below it.",
        "why": "Often much more honest than a plain average because one billionaire walking into a room distorts the average income but barely budges the median.",
        "analogy": "Think of picking the middle-height person in a lineup so one 7-foot basketball player doesn't skew everyone's estimate."
    },
    "normalization": {
        "title": "Normalization (Putting Everything on a 0–100 Scale)",
        "plain": "Rescaling different measurements (like dollars, minutes, and BPM) onto one shared 0-to-1 or 0-to-100 scale so they can be compared fairly.",
        "why": "Without normalization, a big number like Tempo (140 BPM) would completely overpower a tiny decimal like Energy (0.7).",
        "analogy": "Think of converting test scores out of 25, 40, and 150 into percentages so you can average them fairly."
    },
    "clamping": {
        "title": "Clamping (Safety Guardrails)",
        "plain": "Forcing a calculated number to stay inside a safe minimum and maximum boundary, like never letting a score drop below 0 or jump above 100.",
        "why": "Stops extreme edge-case slider combinations from breaking charts or displaying nonsensical negative percentages.",
        "analogy": "Think of bowling alley bumper rails keeping the ball inside the lane."
    },
    "harmonic mean": {
        "title": "Harmonic Mean (Weakest-Link Average)",
        "plain": "A strict kind of average that heavily penalizes imbalance, you only get a high score when BOTH numbers are reasonably strong.",
        "why": "Used in sweet-spot rankers so a tiny 0.01% chance paired with a huge payout doesn't fool the calculator into calling it a 'good' average.",
        "analogy": "Think of a two-person relay where one sprinter is lightning fast and the other walks, harmonic mean reflects how much the slow leg drags the team down."
    },
    "compound": {
        "title": "Compounding (Growth on Top of Growth)",
        "plain": "When each step multiplies the result of the previous step rather than simply adding a flat amount.",
        "why": "Explains both why long-term savings accelerate and why stacking multiple small risks or fees multiplies fast.",
        "analogy": "Think of a snowball rolling downhill, every turn picks up snow across a bigger surface than the turn before."
    },
    "break-even": {
        "title": "Break-Even Point",
        "plain": "The exact spot where total money coming in equals total money going out, zero profit and zero loss.",
        "why": "Tells event hosts, indie bands on tour, and marketers exactly how many tickets or customers they need before making their first dollar of profit.",
        "analogy": "Think of a lemonade stand that spent $20 on lemons and cups: at $2 a cup, cup #10 is your break-even point."
    },
    "combinatorics": {
        "title": "Combinatorics (Counting Combinations)",
        "plain": "The branch of math that counts how many distinct groups, seating pairings, or multi-leg tickets can be built from a pool of choices.",
        "why": "Powers round-robin seating charts in Common Thread and multi-leg ticket builders without accidentally creating duplicate matchups.",
        "analogy": "Think of figuring out how many unique 3-topping pizzas you can build from 10 toppings without repeating the same pizza twice."
    },
    "round-robin": {
        "title": "Round-Robin Scheduling",
        "plain": "A rotation method where participants or picks cycle through pairings cleanly so everyone meets new people (or covers combinations) with minimal repeats.",
        "why": "Used in both speed-dating seating charts and hedged sports ticket bundles.",
        "analogy": "Think of a classroom circle where the outer ring shifts one seat clockwise every 5 minutes so nobody talks to the same partner twice."
    },
    "deterministic": {
        "title": "Deterministic (Same Input = Same Output)",
        "plain": "A calculation with zero randomness: give it the exact same inputs tomorrow and it will always produce the exact same result.",
        "why": "Makes diagnostic calculators trustworthy, testable, and easy to double-check by hand.",
        "analogy": "Think of a vending machine, pressing B4 always drops the exact same snack, unlike a mystery grab bag."
    },
    "A/B test": {
        "title": "A/B Test (Head-to-Head Experiment)",
        "plain": "Splitting an audience randomly into two groups, showing Version A to half and Version B to the other half, to measure which actually performs better.",
        "why": "Replaces opinionated debates in marketing and product design with real behavioral evidence.",
        "analogy": "Think of putting two different lemonade signs on opposite corners of the same street to see which brings more buyers."
    },
    "sample size": {
        "title": "Sample Size (How Many People You Measured)",
        "plain": "The total number of observations, emails, or votes included in a test. Too small a sample makes luck look like a pattern.",
        "why": "Prevents declaring a winner after 12 clicks when a tiny coin-flip swing could easily reverse the result.",
        "analogy": "Think of flipping a coin 4 times and getting 3 heads, you wouldn't claim the coin is rigged until you flipped it hundreds of times."
    },
    "statistical significance": {
        "title": "Statistical Significance (Real Signal vs. Luck)",
        "plain": "A math check showing how unlikely it is that a test's winning difference happened purely by random chance (commonly requiring 95% confidence).",
        "why": "Stops teams from overhauling a campaign based on random Tuesday noise.",
        "analogy": "Think of it as a referee checking whether a lead is big enough to trust or just early-game luck."
    },
    "confidence interval": {
        "title": "Confidence Interval (Honest Margin Range)",
        "plain": "A high-to-low range around an estimate showing where the true number almost certainly lives, for example, '42% give or take 4%'.",
        "why": "Honest forecasts show a realistic range rather than pretending one single number is guaranteed.",
        "analogy": "Think of a weather forecast saying 'between 1 and 3 inches of snow' instead of pretending it will be exactly 2.14 inches."
    },
    "logarithm": {
        "title": "Logarithm (Scale Compressor)",
        "plain": "A math function that shrinks huge jumps (10 → 100 → 1,000 → 10,000) into even, manageable steps (1 → 2 → 3 → 4).",
        "why": "Used in audio loudness, odds bands, and popularity scores so mega-stars with 50 million streams don't flatten every indie band into zero.",
        "analogy": "Think of the Richter earthquake scale, where each single step up means a 10× jump in strength."
    },
    "matrix": {
        "title": "Matrix (Row-and-Column Grid)",
        "plain": "A 2D grid where rows represent one dimension (like impact or team) and columns represent another (like effort or opponent) so trade-offs jump off the page.",
        "why": "Turns a messy list of 20 items into an immediate visual map of priorities or overlaps.",
        "analogy": "Think of a Battleship board or multiplication chart where every cell sits at the crossing of one row and one column."
    },
    "threshold": {
        "title": "Threshold (Cutoff Line)",
        "plain": "A preset boundary line that triggers a warning, badge, or category switch the moment a number crosses it.",
        "why": "Turns raw metrics into direct verdicts like Green / Yellow / Red so users know immediately when to act.",
        "analogy": "Think of a thermostat set to 72°F, crossing that exact line tells the AC to click on."
    },
    "melatonin": {
        "title": "Melatonin (Darkness Signal Hormone)",
        "plain": "A natural hormone your brain releases a couple of hours before bedtime when lights dim, telling your body 'nighttime has started.'",
        "why": "Taking tiny doses at the right clock hour, or blocking bright blue light, helps nudge your body clock earlier or later after long flights.",
        "analogy": "Think of melatonin less like a sleeping pill and more like the starter pistol announcing that sleep window is opening."
    },
    "CO2e": {
        "caseSensitive": true,
        "title": "CO2e (Carbon Dioxide Equivalent)",
        "plain": "A universal unit measuring total greenhouse gas impact, combining carbon dioxide and other warming gases into one comparable weight (usually kilograms).",
        "why": "Lets the Fly vs. Drive calculator compare a short jet flight's real climate footprint fairly against driving a gas or electric car.",
        "analogy": "Think of CO2e like converting euros, yen, and pesos all into US dollars so you can add them up cleanly."
    },
    "cognitive load": {
        "title": "Cognitive Load (Mental RAM)",
        "plain": "The total amount of working memory and attention a screen, form, or workday demands from your brain at one time.",
        "why": "Great design strips away clutter and jargon so your mental energy goes to making the decision, not decoding the interface.",
        "analogy": "Think of cognitive load like having 30 browser tabs open in your head, past a certain point everything slows down."
    },
    "choice architecture": {
        "title": "Choice Architecture",
        "plain": "How options are grouped, ordered, labeled, and defaulted, which shapes what people pick without forcing anyone.",
        "why": "Explains why smart presets, visible checklists, and smooth home cues work better than sheer willpower.",
        "analogy": "Think of placing fresh fruit at eye level in a cafeteria instead of hiding it behind a counter."
    },
    "feedback loop": {
        "title": "Feedback Loop",
        "plain": "A cycle where the output of an action loops back to influence the next round, either amplifying a problem (runaway loop) or keeping things steady (balancing loop).",
        "why": "Explains how workplace rumor vacuums snowball, or how quick post-launch checks keep a website healthy.",
        "analogy": "Think of a microphone held too close to a speaker, a tiny sound feeds back and turns into a loud screech."
    },
    "bottleneck": {
        "title": "Bottleneck (Tightest Choke Point)",
        "plain": "The single slowest step in a chain that caps how fast the entire system can move, no matter how fast every other step gets.",
        "why": "Pinpointing the real bottleneck saves teams from wasting weeks speeding up steps that weren't slowing anyone down.",
        "analogy": "Think of a 6-lane highway narrowing to 1 tollbooth, paving 2 extra lanes before the booth won't clear the traffic jam."
    },
    "signal-to-noise": {
        "title": "Signal-to-Noise Ratio",
        "plain": "How much useful information ('signal') is getting through compared to distracting clutter, fluff, or random chatter ('noise').",
        "why": "Core principle behind clear graders, QBR translators, and workplace communication autopsies.",
        "analogy": "Think of trying to hear a friend's directions over loud static on a walkie-talkie."
    },
    "readability grade": {
        "title": "Readability Grade Level",
        "plain": "An estimate of what school grade (like 8th grade or college) someone needs to read a passage comfortably on the first pass, based on sentence length and word syllables.",
        "why": "Even PhDs prefer clear Grade 8–10 prose on the web because nobody wants to re-read a tangled 45-word sentence.",
        "analogy": "Think of it like a trail difficulty rating, easy trails let everyone reach the summit faster without stumbling."
    },
    "Flesch-Kincaid": {
        "title": "Flesch-Kincaid Grade Formula",
        "plain": "A classic 1970s formula that counts average words per sentence and syllables per word to score how easy a draft is to read.",
        "why": "Gives writers an instant, objective check when sentences get too long and bloated.",
        "analogy": "Think of it like a speedometer for sentence density."
    },
    "DSP": {
        "caseSensitive": true,
        "title": "DSP (Digital Signal Processing)",
        "plain": "Using math to measure, filter, or shape audio traits, like tempo, energy, acoustic warmth, and brightness, from digital sound waves.",
        "why": "Powers audio tools like Mender DSP Mixer to sort songs by how they actually sound rather than vague genre labels.",
        "analogy": "Think of DSP like the treble, bass, and tempo dials on a studio mixing board turned into software."
    },
    "BPM": {
        "caseSensitive": true,
        "title": "BPM (Beats Per Minute)",
        "plain": "The speed of a song's pulse, 60 BPM is one beat per second (like a slow ballad), while 120–130 BPM is brisk walking or dance-pop speed.",
        "why": "Helps match songs smoothly in playlists without jarring tempo whiplash.",
        "analogy": "Think of BPM like a runner's footsteps per minute."
    },
    "zero-PII": {
        "title": "Zero-PII (No Personal Info Stored)",
        "plain": "Designed so zero Personally Identifiable Information, no real names, emails, phone numbers, or addresses, is collected or sent to any server.",
        "why": "Lets public sandboxes like Rollcall Sandbox demonstrate full real-world group math safely with placeholder names (Person 1–24).",
        "analogy": "Think of test-driving a model house staged with cardboard books instead of anyone's private mail."
    },
    "unit economics": {
        "title": "Unit Economics (Profit Per Single Customer or Ticket)",
        "plain": "Zooming in on the revenue and direct costs of ONE single unit, one subscriber, one concert ticket, or one dinner seat, before worrying about company-wide scale.",
        "why": "If you lose $5 on every single unit you sell, selling a million of them only makes you lose money faster.",
        "analogy": "Think of checking whether a single cup of coffee brings in more than the beans, cup, and milk cost before opening 10 cafes."
    },
    "gross margin": {
        "title": "Gross Margin (What's Left After Direct Costs)",
        "plain": "The percentage of sales revenue left over after paying the direct costs required to make or deliver the product, before rent and overhead.",
        "why": "A 75% software margin behaves completely differently from a 20% concert or retail margin.",
        "analogy": "Think of selling a $10 T-shirt that cost $4 to print, your $6 leftover is a 60% gross margin."
    },
    "conversion rate": {
        "title": "Conversion Rate",
        "plain": "The percentage of people who see an offer, email, or page and actually take the desired next step (like signing up, donating, or buying).",
        "why": "Doubling your conversion rate from 2% to 4% doubles results without spending an extra cent on ads.",
        "analogy": "Think of a shop where 100 people walk in and 8 buy something, that's an 8% conversion rate."
    },
    "retention": {
        "title": "Retention (Staying Power)",
        "plain": "The flip side of churn: the percentage of customers, donors, or team members who stick around over time.",
        "why": "Keeping existing happy people almost always costs far less than constantly replacing them.",
        "analogy": "Think of how many regulars from last year still come back to their favorite neighborhood diner."
    },
    "opportunity cost": {
        "title": "Opportunity Cost (What You Gave Up)",
        "plain": "The value of the next-best alternative you couldn't do because you spent your time, money, or team hours on this choice instead.",
        "why": "Helps leaders spot hidden costs, like spending 40 hours polishing a low-impact deck instead of fixing a broken signup flow.",
        "analogy": "Think of spending Saturday afternoon mowing a huge lawn, the opportunity cost is the beach trip or paid shift you skipped."
    },
    "exchange rate": {
        "title": "Exchange Rate (FX Rate)",
        "plain": "The current market price to swap one country's currency for another (for example, how many Euros or Yen one US Dollar buys today).",
        "why": "Knowing the real mid-market exchange rate immediately exposes sneaky 5%–12% markups hidden at airport kiosks and ATMs.",
        "analogy": "Think of it like the official trade-in value of arcade tokens before a middleman skims a cut."
    },
    "triage": {
        "title": "Triage (Sort by Urgency & Impact)",
        "plain": "Quickly sorting an incoming flood of requests, alerts, or aging web pages into clear action buckets (Fix Now / Schedule / Ignore) instead of reacting in random order.",
        "why": "Stops small teams from burning out on the loudest request instead of the most important one.",
        "analogy": "Think of an ER intake desk treating a broken bone before a scraped knee, no matter who walked through the door first."
    },
    "taxonomy": {
        "title": "Taxonomy (Organized Category System)",
        "plain": "A clear, consistent tree of categories and tags so every article, project, or destination has one predictable home.",
        "why": "Makes search, filtering, and cross-linking work smoothly as a library grows from 10 items to 100+.",
        "analogy": "Think of supermarket aisle signs, pasta sauce is always in Aisle 4, never randomly tucked next to laundry soap."
    },
    "governance": {
        "title": "Governance (Clear Rules of the Road)",
        "plain": "Simple, agreed-upon ownership rules covering who approves changes, how quality gets checked, and how old pages get retired.",
        "why": "Without lightweight governance, websites and teams slowly accumulate broken links, stale facts, and conflicting copies.",
        "analogy": "Think of traffic lights and lane markings, a few clear rules let thousands of drivers move faster without crashing."
    },
    "playbook": {
        "title": "Playbook (Ready-to-Run Action Plan)",
        "plain": "A pre-written checklist of exact next moves, scripts, and owners to pull off the shelf the moment a predictable situation happens.",
        "why": "Prevents panicked improvising during client escalations, DNS launches, or crisis responses.",
        "analogy": "Think of a sports coach's laminated call sheet, the team practices the response before game-day pressure hits."
    },
    "ARIA": {
        "caseSensitive": true,
        "title": "ARIA (Accessible Rich Internet Attributes)",
        "plain": "Invisible HTML labels (like aria-label or aria-expanded) that tell screen readers what interactive buttons, tabs, and pop-up drawers are doing.",
        "why": "Ensures interactive JavaScript widgets announce themselves clearly to blind and keyboard-only visitors.",
        "analogy": "Think of ARIA like Braille plaques beside elevator buttons."
    },
    ".ics": {
        "title": ".ics (iCalendar File)",
        "plain": "A small universal calendar slip format that Apple Calendar, Outlook, and Google Calendar can all open and save in one tap.",
        "why": "Lets a no logins web tool block off time on your real calendar without ever asking for your password or account permissions.",
        "analogy": "Think of it like a printed appointment card that your phone calendar automatically reads and files away."
    },
    "UTC Timestamp": {
        "title": "UTC Timestamp (Coordinated Universal Time)",
        "plain": "A single shared global clock format (like 20261225T235000Z) that never shifts for local time zones or daylight saving time.",
        "why": "Using UTC inside calendar files ensures your event lands on the exact right local minute whether you are in DC, London, or Tokyo.",
        "analogy": "Think of it like aviation Zulu time, every airport speaks one clock, and your watch translates it to your doorstep."
    },
    "Fisher-Yates Shuffle": {
        "title": "Fisher-Yates Shuffle",
        "plain": "A fast, mathematically fair way for a computer to shuffle a deck by swapping each item once from the back of the list to the front.",
        "why": "Guarantees that every unseen activity in the 1,290+ deck has the exact same chance of being dealt next with zero hidden bias.",
        "analogy": "Think of it like pulling one card at random out of a hat, setting it aside, and repeating until every card is placed."
    },
    "Wildcard (*)": {
        "title": "Wildcard (*)",
        "plain": "A flexible placeholder symbol inside an activity's 21-character code meaning it naturally fits either side of that qualifier.",
        "why": "Stops great flexible ideas (like indoor sketching, which works in Daylight or After Dark) from getting hidden by strict filters.",
        "analogy": "Think of it like a blank tile in Scrabble that can stand in for whichever letter you need."
    },
    "Weighted Hamming Distance": {
        "title": "Weighted Hamming Distance",
        "plain": "A mismatch score that counts how many selected filters an option misses, while giving bigger penalties to deal-breakers like Inside/Outside or Free.",
        "why": "Prevents frustrating '0 results found' dead ends by surfacing the closest matching activity and showing exactly which 1–2 markers flexed.",
        "analogy": "Think of it like a friend picking a restaurant when nothing matches all 10 cravings, they protect 'cheap and nearby' before flexing 'quiet.'"
    },
    "Hamming Distance": {
        "title": "Hamming Distance",
        "plain": "The count of positions where two equal-length codes differ, like comparing your selected filter picks against a card's 21-character marker string.",
        "why": "Gives a super-fast way to measure how close two items are when exact matches run out.",
        "analogy": "Think of it like grading a 21-question multiple-choice quiz by counting how many answers didn't match the key."
    },
    "Leetspeak Normalization": {
        "title": "Leetspeak Normalization",
        "plain": "Translating look-alike numbers and symbols (like 3 to e, $ to s, and @ to a) back into plain letters before scanning text.",
        "why": "Stops people from sneaking vulgar words past a community moderation filter using simple spelling disguises.",
        "analogy": "Think of it like a bouncer recognizing someone wearing a fake mustache at the door."
    },
    "Jaccard Similarity": {
        "title": "Jaccard Similarity",
        "plain": "A simple word-overlap score calculated by dividing the number of shared words by the total number of unique words across two titles.",
        "why": "Catches near-duplicate community submissions (like 'Sketch a Window' vs. 'Window Sketching') before they clutter the pool.",
        "analogy": "Think of it like comparing two grocery lists to see what percentage of items appear on both."
    },
    "Storage Adapter": {
        "title": "Storage Adapter (Stage 1 -> Stage 2 Seam)",
        "plain": "A plug-in layer separating the app's screen logic from where data is saved (browser localStorage locally vs. Cloudflare D1 in production).",
        "why": "Lets a prototype launch immediately with zero server cost and upgrade to a shared global database later without rewriting the UI.",
        "analogy": "Think of it like a travel power plug, your laptop works identically whether you plug into a home outlet or an adapter abroad."
    },
    "URL Hash": {
        "title": "URL Hash (#...)",
        "plain": "Everything after the '#' symbol in a web address, which your browser reads locally without ever sending it to a server.",
        "why": "Lets you pack a custom User-Created activity card right inside a shareable link so friends can open and save it with zero database required.",
        "analogy": "Think of it like folding a recipe card inside the envelope along with the street address."
    },
    "Emergent Killer": {
        "title": "Emergent Killer",
        "plain": "A mystery structure where nobody is assigned the villain at the start, the engine promotes whoever's organic choices collide with the victim midway through.",
        "why": "Every run feels unpredictable and nobody spends an hour reading a pre-written static script."
    },
    "Clue Trail Floor": {
        "title": "Clue Trail Floor",
        "plain": "A built-in fairness rule guaranteeing at least 2 to 5 innocent players witness genuine physical overlaps with the killer.",
        "why": "Prevents frustrating pure-guess endings while still leaving room for red herrings and bluffing."
    },
    "Stealth Red Mode": {
        "title": "Stealth Red Mode",
        "plain": "A dim-room visual setting that signals killer turns with dark burgundy hairlines and badges instead of a bright glowing red screen.",
        "why": "Stops a glowing phone screen from reflecting red light onto the killer's face in a dark living room."
    },
    "Inflation": {
        "title": "Inflation",
        "plain": "The gradual rise in everyday prices, which silently shrinks what each dollar in your pocket can buy.",
        "why": "Cash earning 0.05% in checking loses real purchasing power every single year inflation runs at 3%.",
        "analogy": "A slow leak in a bicycle tire, the tire still looks the same size at first glance, until you actually try to ride it."
    },
    "Real Return": {
        "title": "Real Return (vs. Nominal Return)",
        "plain": "Your actual gain in purchasing power AFTER subtracting inflation.",
        "why": "Making 5% when inflation is 4% only makes you 1% richer in the real world.",
        "analogy": "Walking forward at 5 mph on a moving airport walkway sliding backward at 4 mph."
    },
    "Compound Interest": {
        "title": "Compound Interest",
        "plain": "Earning returns on top of your previous returns, or paying interest on top of unpaid interest.",
        "why": "It is the single strongest force in finance: it builds wealth smoothly for savers and buries high-APR borrowers.",
        "analogy": "A snowball rolling down a long hill, tiny at the top, unstoppable at the bottom."
    },
    "HYSA": {
        "title": "High-Yield Savings Account (HYSA)",
        "plain": "An FDIC-insured bank savings account that pays 10x to 80x more interest than a standard big-bank checking account.",
        "why": "Ideal parking spot for emergency funds and short-term cash you cannot risk in the stock market.",
        "analogy": "Same bank vault safety as checking, just without leaving your money asleep on the floor."
    },
    "Index Fund": {
        "title": "Index Fund / ETF",
        "plain": "A single low-cost basket that automatically owns tiny slices of hundreds or thousands of companies at once (like the S&P 500).",
        "why": "Eliminates the risk of picking one bad company and charges tiny fees (often 0.03% per year).",
        "analogy": "Instead of trying to pick the single fastest runner, you buy a ticket on the entire Olympic team."
    },
    "Roth IRA": {
        "title": "Roth IRA",
        "plain": "A retirement account funded with after-tax dollars where all future growth and qualified withdrawals are 100% tax-free.",
        "why": "Especially powerful early in a career when your tax bracket is lower than it may be later.",
        "analogy": "Paying tax on the small bag of seeds today so you never pay tax on the entire orchard later."
    },
    "APR": {
        "title": "APR (Annual Percentage Rate)",
        "plain": "The yearly interest cost charged on borrowed money, expressed as a percentage.",
        "why": "A 24% APR credit card doubles what you owe roughly every 3 years if left unpaid.",
        "analogy": "The rent you pay for using someone else's money."
    },
    "Amortization": {
        "title": "Amortization",
        "plain": "Paying off a loan through fixed monthly payments where early payments mostly cover interest and later payments mostly pay down principal.",
        "why": "Explains why after 5 years of paying a 30-year mortgage, your loan balance has barely budged.",
        "analogy": "Shoveling snow while it's still snowing, early on, most of your effort just keeps up with fresh interest."
    },
    "Credit Utilization": {
        "title": "Credit Utilization",
        "plain": "The percentage of your total available credit card limit you are currently using.",
        "why": "Using more than 30% of your limit hurts your credit score even if you pay on time.",
        "analogy": "How close you drive to the redline on your car's tachometer."
    },
    "Volatility": {
        "title": "Volatility",
        "plain": "How sharply and frequently an investment's price bounces up and down over time.",
        "why": "Short-term volatility feels scary, but it is NOT the same thing as permanent loss unless you panic-sell.",
        "analogy": "Turbulence on an airplane, bumpy and uncomfortable, but rarely crashes the plane."
    },
    "Diversification": {
        "title": "Diversification",
        "plain": "Spreading your money across different assets, industries, and countries that don't all crash at the same time.",
        "why": "The only 'free lunch' in finance: it reduces risk without necessarily reducing long-term returns.",
        "analogy": "Selling both umbrellas and sunglasses so you earn money rain or shine."
    },
    "Sequence-of-Returns Risk": {
        "title": "Sequence-of-Returns Risk",
        "plain": "The danger of experiencing a big market crash right when you need to withdraw money.",
        "why": "Two portfolios with the exact same average return can end wildly differently depending on WHEN crashes happen.",
        "analogy": "Hitting a blizzard at mile 2 of a hike versus mile 20 when you're almost out of supplies."
    },
    "Market Cap": {
        "title": "Market Capitalization (Market Cap)",
        "plain": "The total market price tag of an entire company: Share Price multiplied by Total Shares Outstanding.",
        "why": "A $50 stock can be 10x larger than a $500 stock, share price alone tells you nothing about company size.",
        "analogy": "A $20 pizza cut into 10 slices ($2/slice) isn't 'cheaper' than a $16 pizza cut into 4 slices ($4/slice)."
    },
    "IPO": {
        "title": "IPO (Initial Public Offering)",
        "plain": "The first day a private company sells ownership shares to the general public on a stock exchange.",
        "why": "The IPO is when the company actually receives new cash; daily stock trading afterward happens between investors.",
        "analogy": "The difference between buying a brand-new car from Ford (IPO) vs. buying a used Ford from your neighbor (secondary market)."
    },
    "Bid-Ask Spread": {
        "title": "Bid-Ask Spread",
        "plain": "The gap between the highest price a buyer will pay right now (Bid) and the lowest price a seller will accept (Ask).",
        "why": "It is a hidden transaction cost on every trade, tiny on Apple, huge on obscure thinly traded stocks.",
        "analogy": "The markup between what a used-car dealer pays you for your trade-in and what they sell it for on the lot."
    },
    "Market Maker": {
        "title": "Market Maker",
        "plain": "A specialized financial firm that constantly quotes both buy and sell prices so markets stay liquid.",
        "why": "They keep markets running smoothly, earning pennies per share from the bid-ask spread millions of times a day.",
        "analogy": "A currency exchange booth at an airport that is always willing to buy or sell, pocketing the small spread."
    },
    "Limit Order": {
        "title": "Limit Order (vs. Market Order)",
        "plain": "An instruction to buy or sell a stock ONLY at your exact chosen price or better, rather than accepting whatever price exists right now.",
        "why": "Protects you from sudden price spikes ('slippage') during volatile market opens or thin trading.",
        "analogy": "Telling an auctioneer 'Don't bid a penny over $50 for me' instead of shouting 'I'll pay whatever it takes!'"
    },
    "Hedge Fund": {
        "title": "Hedge Fund",
        "plain": "A private investment pool for wealthy institutions and individuals that can use short selling, leverage, and complex bets off-limits to everyday funds.",
        "why": "Originally built to 'hedge' (reduce) market risk, many charge steep '2-and-20' fees that eat up investor gains.",
        "analogy": "A custom Formula 1 race car, capable of fancy maneuvers, super expensive to maintain, and easy to crash if pushed too hard."
    },
    "2-and-20": {
        "title": "2-and-20 Fee Structure",
        "plain": "A classic hedge fund and private equity fee: 2% of your total assets every year (win or lose) PLUS 20% of any profits.",
        "why": "Compounded over a decade, 2-and-20 can hand 40% to 60% of a fund's total profits to the managers instead of investors.",
        "analogy": "A restaurant that charges you $20 just to sit down AND takes 20% of your meal off your plate."
    },
    "Short Selling": {
        "title": "Short Selling",
        "plain": "Borrowing a stock you think will fall, selling it immediately, and hoping to buy it back cheaper later to pocket the difference.",
        "why": "Your maximum profit is capped at 100% (if the stock goes to $0), but your potential loss is theoretically unlimited if the stock rockets upward.",
        "analogy": "Borrowing your friend's rare sneakers, selling them for $500, and praying their resale price drops to $200 before you have to return a pair."
    },
    "Private Equity": {
        "title": "Private Equity (PE)",
        "plain": "Firms that buy entire companies (often using large amounts of borrowed money, a leveraged buyout), restructure them, and aim to resell them in 3–7 years.",
        "why": "Drives huge chunks of the real economy, from healthcare clinics to software firms, using heavy debt to amplify returns.",
        "analogy": "House-flipping on a billion-dollar scale, using a big mortgage to buy the business and renovate it for resale."
    },
    "Venture Capital": {
        "title": "Venture Capital (VC)",
        "plain": "Early-stage investors who fund risky startups in exchange for ownership stakes, expecting most to fail and 1 or 2 mega-winners to pay for the entire fund.",
        "why": "Explains why tech startups chase hyper-growth instead of steady modest profits, VCs need 20x–100x outliers.",
        "analogy": "Backing 20 garage bands knowing 17 will break up, 2 will pay rent, and 1 might become The Beatles."
    },
    "Duration": {
        "title": "Bond Duration",
        "plain": "A measure of how violently a bond's market price drops when interest rates rise (or jumps when rates fall).",
        "why": "Long-term 30-year bonds can lose 30%+ of their market value in a single year when interest rates jump, even if the borrower never defaults!",
        "analogy": "Standing at the far end of a long seesaw, a tiny tilt in the middle launches you way up or way down."
    },
    "Call Option": {
        "title": "Call Option",
        "plain": "A contract giving you the RIGHT (not obligation) to buy a stock at a locked-in price ('strike') before a deadline.",
        "why": "Lets you control 100 shares for a small upfront fee, but if the stock doesn't move past your target in time, the option expires worthless ($0).",
        "analogy": "Paying a $50 non-refundable reservation fee to lock in today's $300 concert ticket price until Friday."
    },
    "Put Option": {
        "title": "Put Option",
        "plain": "A contract giving you the RIGHT to sell a stock at a locked-in price before a deadline, gaining value when the stock crashes.",
        "why": "Institutions use puts as crash insurance on their portfolios; speculators use them to bet on drops without unlimited short-squeeze risk.",
        "analogy": "Buying car insurance, you hope you don't crash, and the policy expires unused if everything goes smoothly."
    },
    "Margin Call": {
        "title": "Margin Call",
        "plain": "A broker's demand to deposit emergency cash immediately, or have your investments forcibly sold at the bottom, because your borrowed leverage got too risky.",
        "why": "Leverage turns temporary dips into permanent wipeouts by forcing you to sell at the worst exact moment.",
        "analogy": "A pawnshop selling your watch the moment your collateral falls below what you owe."
    },
    "Balance Sheet": {
        "title": "Balance Sheet",
        "plain": "A one-day financial X-ray of a company showing everything it OWNS (Assets), everything it OWES (Liabilities), and what's left for owners (Equity).",
        "why": "Always obeys the golden rule: Assets = Liabilities + Equity. Tells you if a company can survive a storm.",
        "analogy": "Your personal net-worth snapshot on December 31st: house & cash minus mortgage & credit cards."
    },
    "Income Statement": {
        "title": "Income Statement (P&L)",
        "plain": "A company's scoreboard over a quarter or year: Revenue minus Expenses equals Net Income (Profit).",
        "why": "Measures accounting profitability, NOT actual cash hitting the bank account.",
        "analogy": "A movie showing how many points a team scored this season (whereas the Balance Sheet is a freeze-frame photograph)."
    },
    "Cash Flow Statement": {
        "title": "Cash Flow Statement",
        "plain": "Tracks actual dollars entering and leaving the company's bank account across Operations, Investments, and Financing.",
        "why": "The ultimate truth detector in corporate finance, companies can fake accounting profit for a while, but they cannot fake bank cash.",
        "analogy": "Your actual checking account ledger, ignoring IOUs and promises until money truly clears."
    },
    "Accounts Receivable": {
        "title": "Accounts Receivable",
        "plain": "Money customers owe a business for goods or services already delivered on credit.",
        "why": "Counts as revenue on the Income Statement right away, even though $0 of cash has actually arrived yet.",
        "analogy": "An IOU tab at a diner, you booked the sale, but you can't pay your cooks with IOUs."
    },
    "Depreciation": {
        "title": "Depreciation",
        "plain": "Spreading the cost of a long-lasting machine or building across its useful years on the Income Statement.",
        "why": "It lowers accounting profit (and taxes!) without taking any new cash out of the bank that year.",
        "analogy": "Buying a $30,000 delivery van in cash today, then counting $6,000/year of wear-and-tear over 5 years."
    },
    "Free Cash Flow": {
        "title": "Free Cash Flow (FCF)",
        "plain": "The true surplus cash a business generates after paying all operating bills AND maintaining its equipment and buildings (CapEx).",
        "why": "The single number CFOs and top investors care most about, it's the real cash available to grow, pay down debt, or reward owners.",
        "analogy": "Your leftover paycheck AFTER rent, groceries, AND keeping your car running so you can keep getting to work."
    },
    "DCF": {
        "title": "Discounted Cash Flow (DCF)",
        "plain": "A valuation method that estimates what a business is worth today by adding up all its future Free Cash Flows and shrinking future dollars for time and risk.",
        "why": "Shows mathematically why rising interest rates slash the value of companies whose profits are 10 years away.",
        "analogy": "Figuring out how much you'd pay today for an apple orchard based on all the apples it will grow over the next 20 summers."
    },
    "WACC": {
        "title": "WACC (Weighted Average Cost of Capital)",
        "plain": "The blended annual return a company must pay to keep BOTH its lenders (debt) and its shareholders (equity) satisfied.",
        "why": "A CFO's minimum hurdle rate: any new project earning less than WACC destroys company value.",
        "analogy": "The combined interest rate you have to beat before flipping a house actually makes you money."
    },
    "P/E Ratio": {
        "title": "P/E Ratio (Price-to-Earnings)",
        "plain": "How many dollars investors are paying today for every $1 of a company's annual profit.",
        "why": "A P/E of 35 means investors expect rapid future growth; a P/E of 10 means low expectations or hidden risk.",
        "analogy": "Paying $150,000 for a lemonade stand that earns $10,000 a year is a P/E of 15 (15 years of today's profit)."
    },
    "Dilution": {
        "title": "Equity Dilution",
        "plain": "When a company issues brand-new shares to raise money, shrinking existing owners' percentage slice of the company.",
        "why": "Owning 10% of a $100M company beats owning 50% of a $2M company, dilution only hurts if the new money doesn't grow the pie.",
        "analogy": "Cutting a pizza into more slices, your slice only shrinks if the pizza itself didn't grow bigger."
    },
    "Liquidation Preference": {
        "title": "Liquidation Preference",
        "plain": "A contract clause letting preferred investors (like VCs) get paid back first, sometimes 1x or 2x their money, before founders or employees see a dime.",
        "why": "Explains how a startup can sell for $50 million and leave employees with $0 for their stock options.",
        "analogy": "VIP wristbands that let certain guests take their full share of the buffet before the general line opens."
    },
    "Tax Shield": {
        "title": "Debt Tax Shield",
        "plain": "The tax savings a company gets because interest paid on loans is tax-deductible, whereas dividends paid to stockholders are not.",
        "why": "One major reason CFOs intentionally carry moderate debt even when their company is super profitable.",
        "analogy": "A government coupon that pays 21% of your business loan's interest bill for you."
    },
    "Marginal Tax Rate": {
        "title": "Marginal vs. Effective Tax Rate",
        "plain": "Your marginal rate applies ONLY to the next dollar you earn above a bracket cutoff; your effective rate is your true average tax across all dollars.",
        "why": "Getting a raise NEVER makes you take home less money, only the dollars inside the higher tier face the higher rate.",
        "analogy": "Filling stacked buckets, overflowing into the 24% bucket never changes the water already sitting in the 12% bucket."
    },
    "Capital Gains": {
        "title": "Capital Gains Tax",
        "plain": "Tax owed ONLY when you sell an asset (like stock or real estate) for more than you paid. Long-term gains (>1 year) are taxed far lower than wages in the US.",
        "why": "The single biggest reason wealthy asset owners often pay a lower effective tax rate than high-earning salaried doctors or engineers.",
        "analogy": "A tollbooth that only charges you when you cash out your chips, at half the price of the paycheck tollbooth."
    },
    "Buy-Borrow-Die": {
        "title": "Buy, Borrow, Die",
        "plain": "A legal wealth strategy: BUY appreciating assets (no tax while unsold), BORROW cash against them at low rates (loans aren't taxed as income), and pass them on at death with a Stepped-Up Basis.",
        "why": "Explains how a billionaire's net worth can grow by billions while their reported 'taxable income' stays near zero.",
        "analogy": "Living off a home-equity line on a mansion that keeps doubling in value, instead of ever selling the house."
    },
    "Stepped-Up Basis": {
        "title": "Stepped-Up Cost Basis",
        "plain": "A US tax rule that resets the purchase price ('basis') of inherited assets to their market value on the day the original owner dies, erasing lifetime capital gains tax.",
        "why": "The final step that makes 'Buy, Borrow, Die' permanently erase decades of unrealized stock gains.",
        "analogy": "Resetting a car's odometer back to zero when you hand the keys to your heirs."
    },
    "Federal Funds Rate": {
        "title": "Federal Funds Rate",
        "plain": "The benchmark overnight interest rate set by the Federal Reserve that anchors borrowing costs across the entire economy.",
        "why": "When the Fed raises it, mortgages, car loans, and corporate borrowing get pricier to cool down inflation.",
        "analogy": "The master thermostat for the entire US economy, turn it up to cool overheating prices, turn it down to warm up jobs."
    },
    "Quantitative Easing": {
        "title": "Quantitative Easing (QE)",
        "plain": "When a central bank creates new bank reserves to buy trillions in government bonds and mortgages, pushing long-term interest rates down and injecting liquidity.",
        "why": "Used during crises like 2008 and 2020 when normal interest rates hit 0%, often boosting asset prices sharply.",
        "analogy": "Turning on the emergency firehose of financial liquidity when lowering the regular thermostat isn't enough."
    },
    "Yield Curve": {
        "title": "Yield Curve (and Inversion)",
        "plain": "A line showing interest rates on government bonds from 3 months to 30 years. Normally longer loans pay more; when short rates exceed long rates, it 'inverts.'",
        "why": "An inverted yield curve means markets expect the central bank will soon have to slash rates due to a coming slowdown.",
        "analogy": "When umbrellas cost more to rent for 1 hour than for a whole week, it's a loud signal a storm is expected soon."
    },
    "Trade Deficit": {
        "title": "Trade Deficit (Current vs. Capital Account)",
        "plain": "When a country buys more goods from abroad than it sells abroad. Those foreign dollars don't vanish, foreigners reinvest them right back into US bonds, stocks, and factories.",
        "why": "A trade deficit is NOT the same as a company losing money; it mirrors a Capital Account surplus of global investment flowing in.",
        "analogy": "You run a permanent 'trade deficit' with your grocery store, you give them cash, they give you food, and you both benefit."
    },
    "Tariff": {
        "title": "Tariff",
        "plain": "A tax placed on imported foreign goods at the border, legally paid by the domestic importing company and usually passed partly or mostly onto consumers.",
        "why": "Protects selected domestic industries in the short run, while raising prices for everyday shoppers and domestic manufacturers who buy foreign parts.",
        "analogy": "A border cover charge added onto imported parts before they can enter the country."
    },
    "Carry Trade": {
        "title": "Currency Carry Trade",
        "plain": "Borrowing cheaply in a low-interest-rate currency (historically Japanese Yen) to invest in higher-yielding assets in another currency (like US Treasuries or tech stocks).",
        "why": "Works silently for years until the cheap currency suddenly spikes, triggering violent global market sell-offs as traders rush to unwind.",
        "analogy": "Picking up pennies in front of a steamroller, steady easy income right up until the exchange rate snaps back."
    },
    "Reserve Currency": {
        "title": "Global Reserve Currency ('Exorbitant Privilege')",
        "plain": "A currency (today the US Dollar) that foreign central banks and global businesses hold in huge vaults to settle oil, trade, and emergency debts.",
        "why": "Lets the US borrow more cheaply than other nations and pay foreign bills in its own currency, while giving US Fed hikes worldwide ripple effects.",
        "analogy": "Being the casino whose chips every other table in town agrees to use as cash."
    },
    "Sovereign Debt": {
        "title": "Sovereign Debt",
        "plain": "Money borrowed by a national government through selling Treasury bills and bonds to domestic and foreign investors.",
        "why": "Nations that borrow in their own currency rarely default outright, instead, excessive debt creates inflation or currency weakness risk.",
        "analogy": "A nation's credit line backed by its future tax base and economic output."
    },
    "GtCO₂e": {
        "title": "GtCO₂e (Gigatonnes of CO₂ Equivalent)",
        "plain": "One billion metric tons of greenhouse gases combined into a single yardstick so carbon dioxide, methane, and nitrous oxide can be added together.",
        "why": "Humanity emits roughly 55 GtCO₂e per year, watching whether that curve bends down or stays flat reveals where warming is headed.",
        "analogy": "Converting dollars, euros, and yen into one shared currency so you can read the total bill at a glance."
    },
    "Wright's Law": {
        "title": "Wright's Law (Clean-Tech Learning Curve)",
        "plain": "Every time factories double cumulative production of a modular technology like solar panels or batteries, unit costs drop by a predictable percentage (often 18–25%).",
        "why": "It explains why two or three major economies scaling clean manufacturing make clean energy cheaper for the entire planet automatically.",
        "analogy": "How flat-screen TVs went from $10,000 luxury items to $250 everyday appliances simply because factories learned to stamp out millions of them."
    },
    "CBAM": {
        "title": "CBAM (Carbon Border Adjustment Mechanism)",
        "plain": "A border tariff charged on imported steel, cement, or aluminum made with high-carbon power so domestic clean producers are not undercut.",
        "why": "It lets a large trading bloc like the EU nudge factories in other countries to cut emissions even without a global climate treaty.",
        "analogy": "An airport baggage fee that charges extra if a suitcase skips the rules everyone else paid to follow."
    },
    "Overshoot": {
        "title": "Temperature Overshoot",
        "plain": "Temporarily rising above the 1.5°C Paris benchmark around 2030 before deep emissions cuts and carbon removal bend global temperatures back down later in the century.",
        "why": "Crossing 1.5°C is not an all-or-nothing cliff, keeping the peak lower (1.72°C vs. 2.77°C) and shorter dramatically limits permanent damage.",
        "analogy": "Briefly running a fever before medicine brings it down, the peak temperature and how long it lasts matter hugely."
    },
    "Tipping Point": {
        "title": "Earth System Tipping Point",
        "plain": "A threshold where warming triggers a self-reinforcing shift, such as thawing permafrost releasing trapped methane or Amazon forest drying into savanna.",
        "why": "Tipping points are why +2.8°C is far more disruptive than simply being a little warmer than +1.7°C.",
        "analogy": "Leaning back in a dining chair: it tilts smoothly until one tiny extra inch tips the whole chair over."
    },
    "LULUCF": {
        "title": "LULUCF (Land Use, Land-Use Change & Forestry)",
        "plain": "The net carbon released by clearing forests and draining peatlands minus the carbon absorbed by regrowing trees and healthy soils.",
        "why": "Halting deforestation in Brazil and Indonesia is one of the fastest, lowest-cost levers to slow global warming immediately.",
        "analogy": "Earth's living sponge, cutting down rainforests squeezes stored carbon out, while restoring them soaks it back in."
    },
    "CDR": {
        "title": "CDR (Carbon Dioxide Removal)",
        "plain": "Nature-based and engineered methods, from reforestation and enhanced rock weathering to direct air capture, that actively pull CO₂ back out of the atmosphere.",
        "why": "CDR cannot replace cutting fossil fuels, but it is essential for offsetting hard-to-abate farming/aviation emissions and cooling temperatures back below 1.5°C.",
        "analogy": "Bailing water out of a boat with a bucket, it only works if you also plug the leak."
    },
    "NGFS Phase V": {
        "title": "NGFS Phase V Climate Scenarios",
        "plain": "Standard economic stress-test models created by global central banks (Network for Greening the Financial System) to measure how warming and energy transitions affect GDP.",
        "why": "They show that unmitigated physical climate shocks drag down global wealth far more over time than investing early in clean grids.",
        "analogy": "A bank stress test for the planet, checking whether fixing a leaky roof now costs less than replacing a flooded house later."
    },
    "Stranded Asset": {
        "title": "Stranded Fossil Asset",
        "plain": "A coal plant, oil field, or pipeline that loses financial value before the end of its expected life because cleaner alternatives become cheaper or rules tighten.",
        "why": "Understanding stranded assets explains why legacy energy regions resist sudden mandates, and why durable policy funds local transition plans.",
        "analogy": "Building a brand-new DVD factory the year streaming takes off."
    },
    "Physical Risk": {
        "title": "Physical vs. Transition Risk",
        "plain": "Physical risk is direct damage from heatwaves, floods, droughts, and rising seas; transition risk is the near-term economic friction of shifting grids, jobs, and laws.",
        "why": "Every political choice balances these two: dodging near-term transition effort simply pushes much steeper physical bills onto the next 20–50 years.",
        "analogy": "Paying for routine brake maintenance today (transition risk) versus risking a highway crash next winter (physical risk)."
    },
    "Scrollytelling": {
        "title": "Scrollytelling (Scroll-Driven Visual Essay)",
        "plain": "An interactive story format where scrolling down the page directly advances animations, camera framing, charts, or timelines, without forms or sliders.",
        "why": "Lets the pace of reading physically control the visual argument so complex ideas land intuitively.",
        "analogy": "Think of it like flipping a flipbook at your own speed instead of pressing buttons on a remote."
    },
    "Aspect Ratio": {
        "title": "Aspect Ratio (Frame Shape)",
        "plain": "The proportion between a film frame's width and height, such as wide 2.39:1 cinema scope versus boxy 1.33:1.",
        "why": "Directors narrow the frame to make a scene feel trapped and claustrophobic, or widen it to emphasize isolation and open air.",
        "analogy": "Think of it like looking through a wide windshield versus peering through a narrow mail slot."
    },
    "Color Temperature": {
        "title": "Color Temperature (Kelvin Lighting)",
        "plain": "A measure of how cool/blue (5600K fluorescent) or warm/amber (2700K tungsten) the light in a scene appears.",
        "why": "Switching between icy transit lighting and warm golden memories lets viewers feel emotional whiplash before a single word is spoken.",
        "analogy": "Think of the instant mood shift between a fluorescent hospital hallway and a lamp-lit kitchen."
    },
    "Mixed-Use Zoning": {
        "title": "Mixed-Use Zoning",
        "plain": "City rules that allow apartments and homes to sit directly above coffee shops, restaurants, grocers, and offices on the same street.",
        "why": "Putting homes next to daily destinations lets people walk to errands instead of driving onto congested highways for every trip.",
        "analogy": "Think of a traditional main street where the baker lives upstairs instead of driving five miles from a separate subdivision."
    },
    "Right-of-Way": {
        "title": "Right-of-Way (Street Width)",
        "plain": "The entire public strip between building fronts on opposite sides of a street, divided among sidewalks, trees, bike lanes, and car lanes.",
        "why": "How a city slices that width decides whether a street belongs to people on foot or becomes a high-speed car funnel.",
        "analogy": "Think of it like a household budget: every extra foot given to turning lanes comes straight out of sidewalks and shade."
    },
    "Induced Congestion": {
        "title": "Induced Demand / Congestion",
        "plain": "The traffic pattern where widening a car-only road temporarily eases delays, which encourages more housing and driving until the wider lanes clog right back up.",
        "why": "Explains why suburban arterial corridors stay jammed even after expensive multi-lane expansions.",
        "analogy": "Think of loosening your belt to cure overeating, it buys relief for a minute, then fills right back in."
    },
    "Human Signal": {
        "title": "Human Signal (Editorial Voice)",
        "plain": "The unmistakable trace of a real author's lived experience, specific references, and genuine point of view in a piece of writing.",
        "why": "AI tools amplify strong human signal when you inject your own details, but erase it when prompted to guess safe crowd-pleasing phrasing.",
        "analogy": "Think of the difference between a handwritten postcard from a friend and a pre-printed greeting card."
    },
    "30-Second Payout Threshold": {
        "title": "30-Second Streaming Payout Threshold",
        "plain": "The industry rule where major music streaming services only count and pay for a stream once a listener stays past 0:30.",
        "why": "Pushed songwriters and labels to shrink song intros from 20+ seconds to under 5 seconds so listeners don't skip before the royalty triggers.",
        "analogy": "Think of a restaurant that only gets paid if you stay seated past the appetizer, so every waiter sprints out with dessert first."
    },
    "Dynamic Range": {
        "title": "Dynamic Range (Quiet vs. Loud Contrast)",
        "plain": "The gap between the softest moments and the loudest peaks inside a song.",
        "why": "Quiet verses and patient intros give the chorus somewhere to climb; when a track is maxed out from second one, nothing feels like a payoff.",
        "analogy": "Think of fireworks: they only dazzle because the night sky behind them is dark."
    },
    "Web Audio API": {
        "title": "Web Audio API",
        "plain": "A built-in browser sound engine that generates notes, chords, and audio effects directly in code with zero MP3 files required.",
        "why": "Lets static web pages offer instant, crisp interactive sound demos at $0 bandwidth cost.",
        "analogy": "Think of a pocket synthesizer already tucked inside every modern web browser."
    },
    "Net Profit Margin": {
        "title": "Net Profit Margin",
        "plain": "The exact share of a sale left over as true profit after ingredients, payroll, rent, utilities, taxes, and swipe fees are all paid.",
        "why": "Independent restaurants typically average just 3%–7% net margin, meaning a $28 pasta dish clears about $1.40 on a good night.",
        "analogy": "Think of pouring a full pitcher of water through four sponges and measuring the small splash left in the cup."
    },
    "Delivery Commission": {
        "title": "Delivery App Commission",
        "plain": "The 20%–30% fee third-party food delivery apps deduct from a restaurant's order total in exchange for listing and dispatch.",
        "why": "Because that fee is often four to five times bigger than a restaurant's net profit margin, a single delivery order can lose money on every dish.",
        "analogy": "Think of paying a $7 toll to hand someone a $28 plate that only had $1.40 of profit inside it."
    },
    "Diegetic Sound": {
        "title": "Diegetic Sound (In-Scene Audio)",
        "plain": "Any sound that actually happens inside the characters' world, laughter, wind, shouting, clinking glasses, as opposed to calm narration or background score.",
        "why": "Cutting suddenly from quiet voiceover into loud diegetic sound makes a memory feel alive and physical instead of nostalgic.",
        "analogy": "Think of the difference between reading a story about a roller coaster and suddenly hearing the wind roar in your ears."
    },
    "Volta": {
        "title": "Volta (The Emotional Turn)",
        "plain": "The sharp pivot point in a speech, poem, or film scene where the speaker stops bargaining or reminiscing and faces the real truth.",
        "why": "Every memorable monologue earns its ending by pivoting cleanly, like jumping from wild laughter straight into 'But that's not real, is it?'",
        "analogy": "Think of a hinge on a door: everything before it opens one room, and everything after it steps into another."
    },
    "YouTube IFrame API": {
        "title": "YouTube IFrame Player API",
        "plain": "YouTube's official browser interface that lets a web page play an embedded track and read its exact live playback clock in JavaScript.",
        "why": "Allows a visual essay's animated waveform playhead to stay locked in real time to the actual song you're listening to.",
        "analogy": "Think of plugging a studio stopwatch directly into a record player so the needle and graphic move in lockstep."
    },
    "Cocktail Subsidy": {
        "title": "The Cocktail Subsidy Trap",
        "plain": "The restaurant economic reality where high-margin bar drinks (~70% gross margin) silently pay for a kitchen whose food dishes barely break even.",
        "why": "Explains why a restaurant packed every Friday night can still abruptly close when diners drink less or switch to delivery apps.",
        "analogy": "Think of a movie theater that barely breaks even on tickets and survives almost entirely on popcorn and soda."
    },
    "Half-Life": {
        "title": "Half-Life (Clearance Time)",
        "plain": "The amount of time it takes your body to clear exactly 50% of a substance from your bloodstream.",
        "why": "For average caffeine metabolism (~5 hours), half of a 2:30 PM coffee is still active at 7:30 PM and a quarter is still active at 12:30 AM.",
        "analogy": "Think of an ice cube that shrinks to half its size every 5 hours, it takes several cycles before the glass is actually empty."
    },
    "Adenosine": {
        "title": "Adenosine (Sleep-Pressure Signal)",
        "plain": "A natural chemical that slowly accumulates in your brain every hour you stay awake, creating the urge to sleep.",
        "why": "Caffeine works by parking in adenosine's receptors like a fake key, hiding tiredness temporarily without clearing the buildup underneath.",
        "analogy": "Think of adenosine like water filling a bucket all day; caffeine puts a lid over the gauge so you can't see how full it is."
    },
    "Homeostatic Sleep Pressure": {
        "title": "Homeostatic Sleep Pressure (Process S)",
        "plain": "The biological drive for sleep that grows stronger the longer you have been awake and drains away while you sleep.",
        "why": "Explains why pulling an all-nighter makes sleep feel urgent, and why late naps or caffeine can scramble your evening sleepiness.",
        "analogy": "Think of it like hunger for sleep: the longer since your last full meal, the louder the signal gets."
    },
    "Pharmacokinetics": {
        "title": "Pharmacokinetics",
        "plain": "The study of how quickly a substance enters your bloodstream, peaks, and leaves your body over time.",
        "why": "Lets us estimate how much caffeine is still active at bedtime using simple math instead of guessing.",
        "analogy": "Think of it like tracking water flowing into a sink from a faucet and draining out through the pipe."
    },
    "DLMO": {
        "caseSensitive": true,
        "title": "DLMO (Dim-Light Melatonin Onset)",
        "plain": "The evening timestamp when your brain naturally starts releasing the darkness hormone melatonin once lights dim.",
        "why": "Bright overhead LEDs or close-up screens after 9 PM can push DLMO 30–60 minutes later, making it harder to fall asleep on time.",
        "analogy": "Think of DLMO like the theater dimming the house lights 2 hours before the main show starts."
    },
    "Two-Process Model": {
        "title": "Two-Process Model of Sleep & Alertness",
        "plain": "The foundational sleep-science framework combining your 24-hour internal clock (Process C) with rising sleep pressure (Process S).",
        "why": "Explains why you feel a natural post-lunch dip around 2:30 PM followed by a surprising second wind in the late afternoon.",
        "analogy": "Think of two waves overlapping: when your internal clock dips slightly while sleep pressure climbs, you hit the afternoon trough."
    },
    "Zone 2": {
        "title": "Zone 2 Aerobic Training",
        "plain": "Steady, comfortable cardio where your heart rate is elevated (~60–70% of max) but you can still speak in full sentences.",
        "why": "Builds cellular energy factories (mitochondria) and aerobic durability without triggering heavy stress-hormone fatigue.",
        "analogy": "Think of Zone 2 like pouring a deep concrete foundation before stacking tall floors on top."
    },
    "ACWR": {
        "caseSensitive": true,
        "title": "ACWR (Acute:Chronic Workload Ratio)",
        "plain": "This week's training load divided by your average weekly load over the last 4 weeks.",
        "why": "Staying near 0.80x–1.25x builds fitness steadily, while sudden spikes above 1.30x sharply raise injury and burnout risk.",
        "analogy": "Think of it like comparing this week's credit-card bill against your monthly income, a sudden 2x spike puts you in the red."
    },
    "Polarized Training": {
        "title": "Polarized (80/20) Training",
        "plain": "Spending roughly 80% of your cardio time easy (Zone 1–2) and keeping only ~20% truly hard.",
        "why": "Avoids the exhausting middle 'Gray Zone' so you arrive fresh enough for quality hard sessions and recover cleanly.",
        "analogy": "Think of high-contrast lighting: keep easy days truly easy so your hard days can actually count."
    },
    "Gray Zone": {
        "title": "The 'Gray Zone' Trap",
        "plain": "Moderate-hard workouts done too fast to recover easily, yet too fatigued to spark top-end fitness adaptations.",
        "why": "Many enthusiastic exercisers live in the Gray Zone 5 days a week and stall out by Week 5 feeling constantly sore.",
        "analogy": "Think of driving in second gear on the highway, the engine screams and burns fuel without going very fast."
    },
    "Allostatic Load": {
        "title": "Allostatic Load (Total Stress Budget)",
        "plain": "The combined wear-and-tear placed on your body by every stressor at once, short sleep, work deadlines, emotional friction, and hard workouts.",
        "why": "Your nervous system uses one shared recovery account, so a brutal work week shrinks how much hard training you can safely absorb.",
        "analogy": "Think of one shared backpack: heavy rocks from work leave less room for heavy gym loads."
    },
    "Ultradian Rhythm": {
        "title": "Ultradian Rhythm (~90-Minute Focus Wave)",
        "plain": "A natural ~90-minute biological cycle of higher alertness followed by a ~20-minute dip that repeats throughout the day.",
        "why": "Working in 90-minute waves with real 20-minute breaks matches how your brain actually sustains deep concentration.",
        "analogy": "Think of ocean tides on a smaller scale, riding the crest and resting in the trough beats swimming nonstop."
    },
    "Attention Residue": {
        "title": "Attention Residue",
        "plain": "The lingering mental drag left behind in working memory when you switch tasks or glance at messages mid-project.",
        "why": "Even a 30-second inbox check during a break leaves part of your brain stuck on that message for 15–20 minutes.",
        "analogy": "Think of trying to paint over wet paint, switching too quickly smudges both canvases."
    },
    "Vagal Tone": {
        "title": "Vagal Tone (Nervous-System Brake)",
        "plain": "How effectively your Vagus Nerve, the main cable of your rest-and-digest system, can smoothly slow your heart rate after stress.",
        "why": "Long, slow exhales directly activate the vagal brake in seconds, shifting your body out of fight-or-flight.",
        "analogy": "Think of vagal tone like responsive brakes on a bike, helping you slow down smoothly when a hill gets steep."
    },
    "Respiratory Sinus Arrhythmia": {
        "title": "Respiratory Sinus Arrhythmia (RSA)",
        "plain": "The healthy, normal pattern where your heart beats slightly faster while you inhale and slows down while you exhale.",
        "why": "Proves that breathing isn't just 'mindfulness', extending your exhale physically slows your pacemaker beat-by-beat.",
        "analogy": "Think of a gentle seesaw connecting your lungs and heart rate on every single breath."
    },
    "Physiological Sigh": {
        "title": "Physiological Sigh",
        "plain": "Two quick inhales through the nose (one full breath plus a short top-off) followed by one long, slow exhale.",
        "why": "Re-inflates tiny collapsed air sacs in the lungs and offloads carbon dioxide rapidly, one of the fastest ways to calm acute stress.",
        "analogy": "Think of shaking open a folded paper bag with a second quick puff before letting all the air out slowly."
    },
    "Baroreflex Resonance": {
        "title": "Baroreflex Resonance (~5.5 Breaths/Min)",
        "plain": "A calm breathing rhythm around 5.5 seconds in and 5.5 seconds out that syncs breathing waves with blood-pressure reflexes.",
        "why": "Smooths out nervous-system spikes and maximizes healthy Heart Rate Variability during focused calm.",
        "analogy": "Think of pushing a playground swing at the exact right beat so it glides smoothly with minimal effort."
    },
    "Parasympathetic Nervous System": {
        "title": "Parasympathetic Nervous System",
        "plain": "The 'rest, digest, and repair' branch of your autonomic nervous system that lowers heart rate and restores energy.",
        "why": "Counterbalances your fight-or-flight stress response so recovery, digestion, and deep sleep can actually run.",
        "analogy": "Think of it as the night-shift maintenance crew that repairs the building once the rush-hour alarms turn off."
    },
    "Glycemic Swing": {
        "title": "Glycemic Swing (Blood-Sugar Wave)",
        "plain": "How steeply your blood glucose climbs after a meal and how sharply it drops back down over the next 2–3 hours.",
        "why": "Large, fast swings trigger exaggerated insulin responses that can leave you foggy and hungry right in the middle of the afternoon.",
        "analogy": "Think of a roller coaster: the steeper the first climb, the heavier the drop on the other side."
    },
    "GLUT4": {
        "caseSensitive": true,
        "title": "GLUT4 (Muscle Glucose Transporters)",
        "plain": "Tiny microscopic doorways on your muscle cells that open up when you walk or contract your legs, pulling sugar out of your bloodstream without needing extra insulin.",
        "why": "Explains why a simple 10–15 minute walk after lunch flattens afternoon energy crashes better than sitting still.",
        "analogy": "Think of GLUT4 like opening express checkout lanes at a grocery store the moment a lunch rush hits."
    },
    "Postprandial Somnolence": {
        "title": "Postprandial Somnolence (The 'Food Coma')",
        "plain": "The wave of drowsiness and slowed thinking that hits 1 to 2.5 hours after a heavy or high-refined-carb meal.",
        "why": "Happens strongest when a steep post-lunch glucose drop collides directly with your natural 2:30 PM circadian trough.",
        "analogy": "Think of two gentle waves combining into one bigger dip right when you sit back down at your desk."
    },
    "HPA Axis": {
        "caseSensitive": true,
        "title": "HPA Axis (Stress-Hormone Command Loop)",
        "plain": "The communication loop linking your brain (hypothalamus and pituitary) to your adrenal glands to release cortisol and adrenaline under pressure.",
        "why": "Because work stress, short sleep, and intense workouts all pull the same HPA lever, they draw from one shared daily stress bucket.",
        "analogy": "Think of one central dispatch switchboard answering every alarm in the building, whether it's a gym sprint or a tense email."
    },
    "Sleep Architecture": {
        "title": "Sleep Architecture",
        "plain": "The repeating ~90-minute pattern of sleep stages (Light, Deep Slow-Wave N3, and REM) your brain cycles through across the night.",
        "why": "Eight hours in bed feels completely different depending on whether your Deep N3 and late-night REM cycles stayed intact or got fragmented.",
        "analogy": "Think of sleep like a multi-course repair shift: Deep sleep fixes muscles and tissue early on, while REM organizes memories and mood before dawn."
    },
    "Hypnogram": {
        "title": "Hypnogram (Sleep Stage Timeline)",
        "plain": "A stepped chart that traces which sleep stage, Awake, REM, Light, or Deep N3, your brain occupies every few minutes from lights-out to wake-up.",
        "why": "Makes invisible nighttime disruptions (like 3:30 AM alcohol rebound or an overheated bedroom) immediately obvious at a glance.",
        "analogy": "Think of a hypnogram like a flight altitude map showing when you cruised in deep sleep versus bumped through turbulence."
    },
    "REM Sleep": {
        "title": "REM Sleep (Rapid Eye Movement)",
        "plain": "The vivid dreaming stage concentrated mostly in the second half of the night when your brain consolidates memories, creativity, and emotional steadiness.",
        "why": "Alcohol and short sleep cut into the final 2–3 hours of the night first, disproportionately robbing REM sleep.",
        "analogy": "Think of REM sleep like overnight file-sorting and emotional therapy running while your body stays still."
    },
    "Warm Bath Effect": {
        "title": "The Warm Bath Effect (Core-Temp Drop)",
        "plain": "The counterintuitive drop in internal core body temperature that happens after taking a warm shower or bath ~90 minutes before bed.",
        "why": "Warm water pulls blood to your hands, feet, and skin surface so heat radiates out rapidly once you step into a cool bedroom, helping you fall asleep faster and reach deeper N3 sleep.",
        "analogy": "Think of opening a radiator valve so the engine dumps heat quickly once you pull into the garage."
    },
    "H+T Index": {
        "title": "H+T Index (Housing + Transportation)",
        "plain": "A combined measure of what it actually costs to live somewhere: your rent or mortgage plus everything you spend getting around.",
        "why": "A town with $900 cheaper rent stops being a bargain the moment you need two cars and burn $1,500 a month in payments, insurance, and gas.",
        "analogy": "Like comparing two flight tickets by looking at the base fare while ignoring a $400 mandatory baggage fee."
    },
    "Phantom Costs": {
        "title": "Phantom Costs (Unrecoverable Ownership Costs)",
        "plain": "The monthly expenses of owning a home that never build your equity: mortgage interest, property tax, HOA fees, insurance, maintenance, and selling fees.",
        "why": "People say renting is 'throwing money away,' but homeowners also pay large unrecoverable costs every month that never come back at resale.",
        "analogy": "Like paying a monthly gym membership fee on top of buying your own treadmill."
    },
    "15-Minute City": {
        "title": "15-Minute Neighborhood",
        "plain": "A neighborhood where daily essentials, groceries, coffee, parks, transit, and friends, sit within a 15-minute walk or bike ride of your front door.",
        "why": "Cutting mandatory car trips gives back hours every week and multiplies casual, unplanned run-ins with neighbors.",
        "analogy": "Like a college campus where everything you need is a short walk away instead of a 20-minute highway merge."
    },
    "Third Place": {
        "title": "Third Place",
        "plain": "A welcoming neighborhood hangout that isn't home (first place) or work (second place), like a corner café, library, park bench, or local pub.",
        "why": "Third places make friendships smooth because you bump into people naturally instead of scheduling calendar invites three weeks out.",
        "analogy": "Like the living room you share with your neighborhood."
    },
    "Weak Ties": {
        "title": "Weak Ties",
        "plain": "Friendly everyday acquaintances, the barista, the dog-walker on your block, a friend-of-a-friend you see at trivia.",
        "why": "Sociology research shows weak ties drive both daily happiness and surprising job or life breakthroughs far more than people realize.",
        "analogy": "Like loose bridges connecting your close friend group to the rest of the city."
    },
    "Missing Middle": {
        "title": "Missing Middle Housing",
        "plain": "Human-scale homes that sit between a big suburban house and a glass high-rise, like rowhouses, duplexes, triplexes, and small courtyard apartments.",
        "why": "They add enough neighbors to keep corner shops and buses alive without turning a street into a towering canyon.",
        "analogy": "Like the medium-sized clothes on a rack when a store only stocks XS and XXL."
    },
    "Renter Discipline": {
        "title": "Renter Discipline Rate",
        "plain": "The share of your monthly savings (when renting costs less than owning) that you actually invest instead of spending on lifestyle upgrades.",
        "why": "Renting beats buying on a spreadsheet only if you invest the difference; buying acts like a forced savings account for people who tend to spend extra cash.",
        "analogy": "Like canceling a $100 subscription, it only grows your savings if you move that $100 into investments instead of ordering extra takeout."
    },
    "Closing Friction": {
        "title": "Round-Trip Transaction Friction",
        "plain": "The upfront closing fees when you buy a home (typically 2%–4%) plus agent commissions and taxes when you sell it (typically 6%–8%).",
        "why": "Losing ~9%–11% of a home's price on entry and exit is why buying rarely pays off if you might move within 3–5 years.",
        "analogy": "Like paying a 10% cover charge every time you switch tables at a restaurant."
    },
    "Tax Productivity": {
        "title": "Neighborhood Tax Productivity (Value per Acre)",
        "plain": "How much local property and sales tax revenue a block generates per acre compared to the cost of its pipes, roads, and streetlights.",
        "why": "Dense mixed-use blocks generate far more city tax per acre than sprawling parking lots, funding better parks, libraries, and transit.",
        "analogy": "Like a busy café earning $500 per square foot versus a giant empty warehouse paying pennies."
    },
    "Serendipity Dividend": {
        "title": "Urban Serendipity Dividend",
        "plain": "The extra concerts, spontaneous dinners, career run-ins, and new friendships that happen simply because thousands of interesting people live within 20 minutes of you.",
        "why": "Cost-of-living calculators only count rent and groceries, they assign $0 to the experiences and opportunities that actually make a city worth paying for.",
        "analogy": "Like paying slightly more for a festival pass where 40 great bands are a 5-minute walk apart."
    },
    "Break-Even Mileage": {
        "title": "Car vs. Rideshare Break-Even Mileage",
        "plain": "The exact weekly driving distance where owning a modest used car becomes cheaper than paying for transit passes, Uber/Lyft, and weekend rentals.",
        "why": "Shows honestly when a car is wasteful (under ~85 miles/week in a transit city) and when owning a paid-off car actually wins mathematically.",
        "analogy": "Like knowing how many times a month you have to visit a museum before an annual membership beats buying single tickets."
    },
    "Surface Parking Tax": {
        "title": "Hidden Surface Parking Cost",
        "plain": "The invisible extra rent, longer walking distances, and summer heat caused when neighborhoods devote huge lots to 'free' car storage.",
        "why": "Parking isn't free, businesses and landlords fold the cost of concrete and wasted land into your rent and grocery bill even if you don't own a car.",
        "analogy": "Like a restaurant adding a mandatory $8 valet fee onto every salad whether you drove or walked."
    },
    "Effective Hourly Rate": {
        "title": "After-Tax Effective Hourly Wage",
        "plain": "Your take-home pay divided by the hours you actually spend working, used to put an honest dollar value on unpaid weekly commuting.",
        "why": "Saving $200/month in rent by adding 8 unpaid hours of highway traffic every week means you're effectively working a second job for $6/hour.",
        "analogy": "Like checking whether a 'free' 2-hour rebate errand is actually worth your Saturday morning."
    },
    "Filter Precision": {
        "title": "Online Filter Precision",
        "plain": "How fast the internet lets you find people who share a super-specific hobby, background, or quirk without living near them.",
        "why": "Virtual communities shine when you want 40 people who love an obscure synth genre or niche book, something a small town rarely offers locally.",
        "analogy": "Like searching a giant digital library by exact keyword instead of browsing one neighborhood shelf."
    },
    "Unplug Fragility": {
        "title": "Unplug Fragility",
        "plain": "How quickly a social network goes quiet if you log off an app, stop posting, or need real-world help like an airport ride or soup when you're sick.",
        "why": "Purely online friendships can feel lively on screen yet vanish the moment you close Discord or need someone physically in the room.",
        "analogy": "Like a bright neon sign that looks warm from across the street, until someone pulls the plug."
    },
    "Ambient Presence": {
        "title": "Ambient Social Presence",
        "plain": "The calm sense of belonging you absorb just by sharing sidewalks, parks, and neighborhood cafes with familiar faces, even without scheduling a hangout.",
        "why": "Low-pressure repeated run-ins turn strangers into casual acquaintances and acquaintances into close friends with almost zero calendar friction.",
        "analogy": "Like background warmth from a fireplace versus having to strike a match every single time you want heat."
    },
    "Cost per Used Sq Ft": {
        "title": "Cost per Actually Used Square Foot",
        "plain": "Your monthly housing cost divided only by the rooms you use every day, stripping out dusty formal dining rooms, extra hallways, and storage garages.",
        "why": "A cheaper per-square-foot suburban house can actually cost just as much per *lived-in* square foot once you ignore rooms that sit empty 95% of the year.",
        "analogy": "Like paying less per ounce for a giant warehouse club tub of spinach when half of it wilts in the back of the fridge."
    },
    "Shared Living Room": {
        "title": "The City as Your Shared Living Room",
        "plain": "All the walkable neighborhood amenities, parks, patios, corner cafes, libraries, gyms, that expand your usable daily life beyond your apartment walls.",
        "why": "You don't need to buy, heat, or clean a 200-square-foot private library or backyard if a sunlit neighborhood park and cafe sit three minutes away.",
        "analogy": "Like sharing a commercial espresso machine with your block instead of buying, descaling, and storing one on your own counter."
    },
    "Orbit Porosity": {
        "title": "Weekly Orbit Porosity",
        "plain": "How open your everyday Monday-through-Sunday routine is to unplanned human run-ins, neighborhood stops, and spontaneous walks.",
        "why": "A 'closed windshield loop' (garage to highway to desk to couch) filters out accidental connection, even if you technically live in a busy metro area.",
        "analogy": "Like a screen porch that lets the breeze in versus a sealed glass capsule."
    },
    "Parking Minimums": {
        "title": "Mandatory Parking Minimums",
        "plain": "City zoning laws forcing apartments, restaurants, and shops to build a fixed number of parking spaces, even when neighbors walk, bike, or take transit.",
        "why": "Mandatory minimums eat up to half of a commercial district in asphalt, push buildings farther apart, and silently inflate rents for everyone.",
        "analogy": "Like a law forcing every restaurant to include a mandatory side of steak on every plate, and charging vegetarians for it too."
    },
    "Unbundled Parking": {
        "title": "Unbundled Parking",
        "plain": "Separating the price of an apartment from the price of a garage spot so only residents who actually own a car pay for parking.",
        "why": "Stops car-free renters from silently subsidizing $175–$325/month of concrete garage construction they never use.",
        "analogy": "Like letting airline passengers pay only for checked bags they actually bring instead of baking two suitcases into every ticket."
    },
    "True Effective Wage": {
        "title": "True Effective Hourly Wage",
        "plain": "Your real hourly take-home pay once you add unpaid commuting hours to your workweek and subtract the cash you spend just getting to work and running errands.",
        "why": "A $5,000 raise or $250 cheaper rent that forces an extra hour of daily highway driving often leaves you earning less per actual hour of life.",
        "analogy": "Like bragging about a $25/hour side gig while forgetting you spent 2 unpaid hours driving there and $15 in gas."
    },
    "Dead-Time Tax": {
        "title": "Windshield Dead-Time Tax",
        "plain": "The share of travel time where your hands, eyes, and attention are locked onto traffic, unlike walking (which counts as exercise) or riding rail (where you can read or decompress).",
        "why": "Forty minutes behind a steering wheel in stop-and-go traffic drains vastly more waking energy than a 35-minute train ride or 20-minute walk.",
        "analogy": "Like sitting in a waiting room with no phone or book versus reading a novel in a sunny café."
    },
    "Moving Friction": {
        "title": "Relocation & Transaction Friction",
        "plain": "All the one-time cash burned just to change zip codes: movers, double rent or home-selling commissions, security deposits, furniture swaps, and buying a car if moving to a car-dependent town.",
        "why": "Even a move that saves $350/month can take 2 to 4 years just to earn back $10,000–$35,000 in upfront switching costs.",
        "analogy": "Like switching cell carriers to save $15/month while paying a $400 early-termination fee."
    },
    "State Tax Mirage": {
        "title": "The No-Income-Tax State Mirage",
        "plain": "The surprise gap between a state's headline 0% income tax rate and its higher property taxes, sales taxes, toll roads, and home/auto insurance bills.",
        "why": "Moving from a 5%–7% income tax city to a 0% income tax suburb rarely saves the full headline tax percentage once total local overhead hits.",
        "analogy": "Like a 'no cover charge' bar where every drink costs $6 more."
    },
    "Career Optionality": {
        "title": "Career-Switching Optionality",
        "plain": "How many strong employers in your field sit within a realistic commute, so if a boss changes or layoffs hit, you can switch jobs without selling your house or uprooting your life again.",
        "why": "Dense metros act as quiet career insurance; moving to a low-employer town for one remote job creates high risk if return-to-office rules change.",
        "analogy": "Like living near 12 grocery stores instead of relying on one corner shop that might close next spring."
    },
    "Social Rebuild Lag": {
        "title": "Social Rebuild Lag (12–24 Months)",
        "plain": "The realistic time and effort it takes after moving to a new city to go from polite acquaintances back to close friends who'd pick you up from the airport.",
        "why": "Spreadsheet relocation calculators count $0 for starting over socially, even though loneliness in Year 1 is the #1 reason people regret a 'cheaper' move.",
        "analogy": "Like replanting a mature shade tree: the new sapling will grow, but you won't sit under its shade this summer."
    },
    "Basic Donor Data Matching": {
        "title": "Basic Donor Data Matching",
        "plain": "A safe way to compare a station's donor list with NPR's donor list to see who already gives to both.",
        "why": "It is optional for funding, and it helps stations spot shared major donors without risking local gifts because NPR asks permission first."
    },
    "NPR+": {
        "title": "NPR+",
        "plain": "A thank-you perk bundle (sponsor-free podcasts and bonus episodes) that stations give to recurring supporters.",
        "why": "Collaboration and Music stations need NPR+ turned on to qualify for FY27 Q3 NPR Network funding."
    },
    "Streamline": {
        "title": "Streamline",
        "plain": "A shared online donation tool that makes giving to a local public radio station faster and easier.",
        "why": "Finishing Streamline setup (along with NPR+) is required for eligible stations to receive FY27 Q3 NPR Network funding."
    },
    "Affirmative Consent": {
        "title": "Clear Station Permission (Affirmative Consent)",
        "plain": "Getting an explicit yes from a local station before NPR reaches out to a shared mid-level or major donor.",
        "why": "No reply never counts as a yes. Requiring clear permission protects local trust."
    },
    "Contested Case": {
        "title": "Disagreement Case (Contested Case)",
        "plain": "A situation where a local station and NPR disagree about who should contact a shared donor or when to ask.",
        "why": "Instead of deciding alone, the Senior Manager writes a fair 1-page summary of the facts and options for the Director."
    },
    "Collaborative Prospect": {
        "title": "Shared Major Donor (Collaborative Prospect)",
        "plain": "A generous supporter who cares deeply about both their local station and national NPR programs.",
        "why": "When a station and NPR work together nicely, the donor has a better experience and often gives more."
    },
    "Federated Network": {
        "title": "Independent Station Network (Federated Network)",
        "plain": "A group of locally owned, independent radio stations that choose to partner with NPR rather than being run from headquarters.",
        "why": "Because stations are independent, clear communication and respect work much better than top-down orders."
    },
    "Hit the Post": {
        "title": "Hit the Post",
        "plain": "In music radio, 'hitting the post' means stopping right before a song's vocals begin; on NPR's news broadcast clock, 'posts' are also the exact second local stations cut away.",
        "why": "Whether you are introducing a track on a Music Tier station or handing off a live news feed, timing the exact second keeps the transition smooth."
    },
    "Button Music": {
        "title": "Button Music",
        "plain": "Short, warm instrumental clips (often acoustic guitar, piano, or jazz) played between public-radio stories.",
        "why": "Gives listeners a brief mental breath between heavy news segments and helps producers hit the clock cleanly."
    },
    "Dead Air": {
        "title": "Dead Air",
        "plain": "Unplanned silence on live radio when nobody is speaking and no music is playing.",
        "why": "Even three seconds of unexpected silence makes commuters wonder if their car stereo or local signal dropped out."
    },
    "Underwriting": {
        "title": "Underwriting",
        "plain": "Calm, brief sponsor thank-you announcements read on public radio instead of loud commercial ads.",
        "why": "Helps fund non-commercial journalism while keeping the tone steady and uncluttered."
    },
    "360Learning": {
        "caseSensitive": true,
        "title": "360Learning (Collaborative Learning Platform)",
        "plain": "A company learning platform where internal experts and instructional designers build courses, organize group spaces, and track employee onboarding and leadership training.",
        "why": "Keeping courses accurate and synced with HR employee records lets new hires and managers find the right training on day one."
    },
    "HRIS": {
        "caseSensitive": true,
        "title": "HRIS (Human Resources Information System)",
        "plain": "The central company database that holds official employee records like start dates, job titles, departments, and reporting managers.",
        "why": "Learning platforms pull from the HRIS overnight to enroll new hires and new managers automatically, so a renamed field can break enrollment."
    },
    "Kanban": {
        "caseSensitive": false,
        "title": "Kanban (Visual Pull Workflow)",
        "plain": "A board with columns showing work waiting, work actively being built, and work finished, where a team pulls the next priority only when capacity opens up.",
        "why": "Pulling work cleanly instead of stacking ten urgent requests at once keeps courses shipping on schedule with consistent quality."
    },
    "WIP": {
        "caseSensitive": true,
        "title": "WIP (Work In Progress Limit)",
        "plain": "A deliberate cap on how many courses or videos a person or team works on at the exact same time.",
        "why": "Capping active builds stops constant context switching and helps finished lessons reach learners faster."
    },
    "WebVTT": {
        "caseSensitive": true,
        "title": "WebVTT (Video Caption File)",
        "plain": "A simple timed text file ending in .vtt that displays synchronized captions on top of web training videos.",
        "why": "Accurate captions make training accessible for deaf or hard of hearing colleagues and anyone watching silently in a shared office."
    },
    "Articulate Rise": {
        "caseSensitive": true,
        "title": "Articulate Rise (Course Authoring Tool)",
        "plain": "A browser based course builder used by learning teams to turn outlines into clean, mobile friendly interactive lessons that export to an LMS.",
        "why": "Its reusable blocks let designers produce polished training quickly while keeping layout and accessibility consistent."
    },
    "Claude Skills": {
        "caseSensitive": true,
        "title": "Claude Skills (Reusable AI Instructions)",
        "plain": "Saved, tested instruction files paired with checklists and tone rules that guide Claude to produce consistent outlines, drafts, or scripts every time.",
        "why": "Sharing tested skills across a team prevents random prompt drift and helps subject matter experts draft material that already matches company standards."
    },
    "RunMyJobs": {
        "caseSensitive": true,
        "title": "RunMyJobs (Redwood SaaS Orchestration)",
        "plain": "Cloud software that automatically schedules, sequences, and monitors critical enterprise tasks like SAP financial closes and payroll runs.",
        "why": "One broken step in a financial batch can delay paychecks or quarterly reports, so reliable automation chains matter."
    },
    "ActiveBatch": {
        "caseSensitive": true,
        "title": "ActiveBatch (Workload Automation)",
        "plain": "Automation software that connects scripts, REST APIs, and hybrid servers into dependable workflows.",
        "why": "Teams use it to replace fragile manual scripts with repeatable jobs that recover cleanly when a server reboots."
    },
    "SAP R2R": {
        "caseSensitive": true,
        "title": "SAP R2R (Record to Report)",
        "plain": "The financial accounting cycle inside SAP that turns daily transactions into closed monthly and quarterly books.",
        "why": "Every step depends on accurate upstream data, making job order and audit logs essential."
    },
    "iFlow": {
        "caseSensitive": true,
        "title": "iFlow (Integration Flow)",
        "plain": "A mapped digital pipeline inside SAP Integration Suite that moves and transforms data between business apps.",
        "why": "When an OAuth token or endpoint changes inside an iFlow, automated jobs fail until the credential alias updates."
    },
    "RBAC": {
        "caseSensitive": true,
        "title": "RBAC (Role Based Access Control)",
        "plain": "A security rulebook that decides which files or tools a person can open based on their job role.",
        "why": "Wiring AI search directly to existing access groups keeps private HR or finance files hidden from unauthorized users."
    },
    "SIEM": {
        "caseSensitive": true,
        "title": "SIEM (Security Information and Event Management)",
        "plain": "A central security logbook that collects alerts and activity records across firewalls, servers, and cloud apps.",
        "why": "Auditors and security analysts rely on it to trace exactly what happened during an incident."
    },
    "FinOps": {
        "caseSensitive": true,
        "title": "FinOps (Cloud Financial Operations)",
        "plain": "The practice of tracking cloud compute, storage, and data transfer bills so engineering and finance trim waste together.",
        "why": "Fixing idle servers and circular data transfers often frees up major budget without slowing engineers down."
    },
    "HCI": {
        "caseSensitive": true,
        "title": "HCI (Hyperconverged Infrastructure)",
        "plain": "Compact modern data center hardware that combines compute, storage, and networking inside one managed cluster.",
        "why": "Replacing older separate racks cuts power bills and speeds up backup recovery."
    },
    "Local Cash": {
        "caseSensitive": false,
        "title": "Local Cash",
        "plain": "Neighborhood reward dollars earned at one independent shop that can be spent right next door at other participating local businesses.",
        "why": "Keeping rewards pooled on the block helps nearby shops share regulars instead of paying heavy middleman commissions."
    },
    "Highspot": {
        "caseSensitive": true,
        "title": "Highspot (Sales Enablement Platform)",
        "plain": "A central content library where sales and customer success teams find approved decks, scripts, and buyer guides.",
        "why": "If old decks are not retired during a migration, reps and search assistants accidentally quote outdated pricing."
    },
    "Virtual First": {
        "caseSensitive": false,
        "title": "Virtual First Work",
        "plain": "An operating model where written updates, short recorded clips, and async collaboration come first, saving live meetings for real decisions and coaching.",
        "why": "Protects deep focus across time zones without losing human connection."
    },
    "Astro Frontmatter": {
        "caseSensitive": false,
        "title": "Astro Frontmatter",
        "plain": "The structured metadata header at the top of an Astro Markdown file that stores the page title, meta description, canonical URL, and schema fields.",
        "why": "Clean frontmatter keeps SEO tags consistent across hundreds of static pages automatically."
    },
    "JSON LD": {
        "caseSensitive": true,
        "title": "JSON LD (Structured Data Markup)",
        "plain": "A hidden code block on a web page that labels articles, FAQs, and prices in a format search engines read directly.",
        "why": "Helps Google and answer engines understand who published a guide and what questions it answers."
    },
    "EOR": {
        "caseSensitive": true,
        "title": "EOR (Employer of Record)",
        "plain": "A local legal partner that officially hires and pays international employees on your company's behalf in compliance with local labor laws.",
        "why": "Lets a growing startup hire global talent legally without opening a foreign subsidiary."
    },
    "COGS": {
        "caseSensitive": true,
        "title": "COGS (Cost of Goods Sold)",
        "plain": "The direct wholesale cost of producing or purchasing each physical product unit you sell.",
        "why": "Subtracting wholesale cost, shipping, ads, and refunds reveals whether an item actually makes money."
    },
    "CPA": {
        "caseSensitive": true,
        "title": "CPA (Cost Per Acquisition)",
        "plain": "The average advertising spend needed to earn one completed customer purchase.",
        "why": "A product with a big retail markup still loses money if paid social ads cost more than the leftover margin."
    },
    "Chargeback": {
        "caseSensitive": false,
        "title": "Chargeback",
        "plain": "A forced card refund triggered when a frustrated buyer disputes an order directly with their bank.",
        "why": "Slow hidden shipping windows spike disputes and can get an online store frozen by payment processors."
    },
    "Daily Double": {
        "title": "Daily Double",
        "plain": "A hidden bonus clue where only the player who selected it answers after wagering up to their current score or the round's highest dollar value.",
        "why": "Biggest momentum swing on the board, which is why the scoresheet computes each player's official ceiling automatically."
    },
    "True Daily Double": {
        "title": "True Daily Double",
        "plain": "Wagering every dollar allowed on a Daily Double (either your full pre clue score or the top clue value in that round, whichever is larger).",
        "why": "High risk, high reward move that can double a leader's cushion or pull a trailing player right back into contention."
    },
    "Triple Stumper": {
        "title": "Triple Stumper",
        "plain": "A clue that nobody answers correctly before time expires, leaving the clue marked played without a winner.",
        "why": "Tracking stumpers accurately keeps the 60 clue progress counter honest even when nobody scores positive points."
    },
    "Runaway Game": {
        "title": "Runaway Game (Lock Game)",
        "plain": "Entering Final Jeopardy with more than double second place's score, meaning first place can clinch victory with a small safe wager.",
        "why": "Tells the host and players immediately whether Final Jeopardy is a live race or a mathematical lock."
    },
    "Coryat Score": {
        "title": "Coryat Score",
        "plain": "A player's raw clue total across the board without Daily Double or Final Jeopardy wagering swings (correct Daily Doubles count at face value, wrong ones cost zero).",
        "why": "Separates trivia knowledge from big betting luck when comparing performances across different game nights."
    },
    "Lead Gap": {
        "title": "Lead Gap",
        "plain": "The exact dollar distance between a player's current total and first place.",
        "why": "Shows at a glance how many clues or how large a wager someone needs to overtake the leader."
    },
    "Final Jeopardy": {
        "title": "Final Jeopardy",
        "plain": "The single closing clue where eligible players (score above $0 under official rules) lock in secret wagers before seeing the prompt.",
        "why": "Hide Wagers mode lets everyone enter bets privately before the host flips the reveal switch."
    },
    "Stage View": {
        "title": "Stage View (TV / Projector Mode)",
        "plain": "A spoiler free full screen board link built for casting onto a living room TV while the host manages answers and buzzers privately on a laptop or tablet.",
        "why": "Lets everyone watch the big cobalt blue board without accidentally seeing answers on the host's screen."
    },
        "Lazy Loading": {
        "title": "Lazy Loading",
        "plain": "Loading only the specific theme data files you select right when you deal a board instead of downloading all 5,940 questions at once.",
        "why": "Keeps initial page loads fast on phones and living room laptops while still supporting a massive trivia bank."
    },
    "Session Storage": {
        "title": "Session Storage",
        "plain": "Temporary browser memory that tracks which trivia categories you have already played during your current browser tab session.",
        "why": "Ensures Quick Rematch and back to back games never repeat the same categories until you close the tab or click Reset Session."
    },
    "Buzzer Lock": {
        "title": "Buzzer Lock",
        "plain": "Holding player phone buzzers closed until the host finishes reading a clue aloud and presses Spacebar or taps Unlock Buzzers.",
        "why": "Prevents guests from spamming the buzzer before the clue is read, just like the studio lockout lights on television."
    },
    "KV Namespace": {
        "title": "KV Namespace (JEOPARDY_KV)",
        "plain": "A fast cloud key value store where each active game room and millisecond phone buzz is saved with an automatic 24 hour expiration timer.",
        "why": "Allows multiple friends to buzz in on the exact same millisecond without overwriting each other's scores or timestamps."
    }
};

    const KEYS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
    const LOWER_MAP = new Map();
    for (const k of KEYS) LOWER_MAP.set(k.toLowerCase(), k);

    function escapeRegex(s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    const MASTER_RE = new RegExp(
        '(?<![A-Za-z0-9_])(' + KEYS.map(escapeRegex).join('|') + ')(?![A-Za-z0-9_])',
        'gi'
    );

    const SKIP_TAGS = new Set([
        'SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'KBD', 'SAMP',
        'INPUT', 'TEXTAREA', 'SELECT', 'OPTION', 'BUTTON', 'A',
        'SVG', 'CANVAS', 'VIDEO', 'AUDIO', 'IFRAME', 'TITLE', 'HEAD'
    ]);

    function isDarkPage() {
        const body = document.body;
        if (!body) return false;
        const bg = window.getComputedStyle(body).backgroundColor || '';
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (!m) return false;
        const r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return lum < 0.35;
    }

    function syncThemeClass() {
        const dark = isDarkPage();
        document.documentElement.classList.toggle('lab-jargon-dark', dark);
        if (popoverEl) popoverEl.classList.toggle('is-dark-pop', dark);
    }

    function shouldSkipNode(node) {
        let cur = node.parentElement;
        while (cur) {
            if (SKIP_TAGS.has(cur.tagName)) return true;
            if (cur.classList && (
                cur.classList.contains('lab-jargon-tip') ||
                cur.classList.contains('lab-jargon-popover') ||
                cur.classList.contains('lab-xray-beacon') ||
                cur.classList.contains('no-jargon-tips')
            )) return true;
            if (cur.getAttribute && cur.getAttribute('contenteditable') === 'true') return true;
            cur = cur.parentElement;
        }
        return false;
    }

    function getBlockAncestor(el) {
        let cur = el;
        while (cur && cur !== document.body) {
            const tag = cur.tagName;
            if (tag === 'P' || tag === 'LI' || tag === 'TD' || tag === 'TH' ||
                tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE' ||
                tag === 'BLOCKQUOTE' || tag === 'DD' || tag === 'DT' ||
                tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4') {
                return cur;
            }
            cur = cur.parentElement;
        }
        return document.body;
    }

    function annotateRoot(root) {
        if (!root || !document.body) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) {
            if (!node.nodeValue || node.nodeValue.trim().length < 2) continue;
            if (shouldSkipNode(node)) continue;
            textNodes.push(node);
        }

        const seenPerBlock = new WeakMap();

        for (const tNode of textNodes) {
            const text = tNode.nodeValue;
            MASTER_RE.lastIndex = 0;
            if (!MASTER_RE.test(text)) continue;

            const block = getBlockAncestor(tNode.parentElement);
            let seen = seenPerBlock.get(block);
            if (!seen) {
                seen = new Set();
                seenPerBlock.set(block, seen);
            }

            MASTER_RE.lastIndex = 0;
            const frag = document.createDocumentFragment();
            let lastIdx = 0;
            let matchedAny = false;
            let m;

            while ((m = MASTER_RE.exec(text)) !== null) {
                const raw = m[1];
                const canonical = LOWER_MAP.get(raw.toLowerCase());
                if (!canonical) continue;
                const entry = GLOSSARY[canonical];
                if (!entry) continue;
                if (entry.caseSensitive && raw !== canonical) continue;
                if (seen.has(canonical)) continue;

                seen.add(canonical);
                matchedAny = true;

                if (m.index > lastIdx) {
                    frag.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
                }

                const span = document.createElement('span');
                span.className = 'lab-jargon-tip';
                span.tabIndex = 0;
                span.setAttribute('role', 'button');
                span.setAttribute('aria-label', entry.title + ': ' + entry.plain);
                span.dataset.labJargon = canonical;
                span.textContent = raw;
                frag.appendChild(span);

                lastIdx = m.index + raw.length;
            }

            if (matchedAny) {
                if (lastIdx < text.length) {
                    frag.appendChild(document.createTextNode(text.slice(lastIdx)));
                }
                if (tNode.parentNode) {
                    tNode.parentNode.replaceChild(frag, tNode);
                }
            }
        }
    }

    function getTermsInText(text, maxTerms = 24) {
        if (!text) return [];
        const found = [];
        const seen = new Set();
        MASTER_RE.lastIndex = 0;
        let m;
        while ((m = MASTER_RE.exec(text)) !== null) {
            const raw = m[1];
            const canonical = LOWER_MAP.get(raw.toLowerCase());
            if (!canonical || seen.has(canonical)) continue;
            const entry = GLOSSARY[canonical];
            if (!entry) continue;
            if (entry.caseSensitive && raw !== canonical) continue;
            seen.add(canonical);
            found.push({ key: canonical, ...entry });
            if (found.length >= maxTerms) break;
        }
        return found;
    }

    function lookup(term) {
        if (!term) return null;
        const k = LOWER_MAP.get(String(term).trim().toLowerCase());
        return k ? { key: k, ...GLOSSARY[k] } : null;
    }

    let popoverEl = null;
    let activeTrigger = null;
    let hideTimer = null;

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function ensurePopover() {
        if (popoverEl) return popoverEl;
        popoverEl = document.createElement('div');
        popoverEl.className = 'lab-jargon-popover';
        popoverEl.setAttribute('role', 'tooltip');
        popoverEl.hidden = true;
        if (isDarkPage()) popoverEl.classList.add('is-dark-pop');
        popoverEl.addEventListener('mouseenter', () => {
            if (hideTimer) clearTimeout(hideTimer);
        });
        popoverEl.addEventListener('mouseleave', () => scheduleHide(160));
        document.body.appendChild(popoverEl);
        return popoverEl;
    }

    function positionPopover(triggerEl) {
        const pop = ensurePopover();
        pop.hidden = false;
        pop.style.visibility = 'hidden';
        pop.style.top = '0px';
        pop.style.left = '0px';

        const rect = triggerEl.getBoundingClientRect();
        const popRect = pop.getBoundingClientRect();
        const pad = 12;

        let top = rect.top - popRect.height - 10;
        if (top < pad) {
            top = rect.bottom + 10;
        }
        if (top + popRect.height > window.innerHeight - pad) {
            top = Math.max(pad, window.innerHeight - popRect.height - pad);
        }

        let left = rect.left + (rect.width / 2) - (popRect.width / 2);
        left = Math.max(pad, Math.min(window.innerWidth - popRect.width - pad, left));

        pop.style.top = Math.round(top) + 'px';
        pop.style.left = Math.round(left) + 'px';
        pop.style.visibility = 'visible';
    }

    function showForTrigger(triggerEl) {
        const key = triggerEl.dataset.labJargon;
        const entry = GLOSSARY[key];
        if (!entry) return;
        if (hideTimer) clearTimeout(hideTimer);
        activeTrigger = triggerEl;
        const pop = ensurePopover();
        pop.classList.toggle('is-dark-pop', isDarkPage());
        const analogyHtml = entry.analogy
            ? '<p class="lab-jp-analogy"><strong>Think of it like:</strong> ' + esc(entry.analogy) + '</p>'
            : '';
        pop.innerHTML =
            '<div class="lab-jp-head">' +
                '<span class="lab-jp-tag">Clear Definition</span>' +
                '<span class="lab-jp-title">' + esc(entry.title) + '</span>' +
            '</div>' +
            '<p class="lab-jp-plain">' + esc(entry.plain) + '</p>' +
            analogyHtml +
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

    function maybeLoadBlueprintDrawer() {
        try {
            const params = new URLSearchParams(window.location.search);
            // Never mount floating drawer inside embedded workbench iframes or clean friend-share Pure App Mode
            if (params.get('embed') === 'true' || params.get('app') === 'true') return;
            if (window.self !== window.top && document.body.classList.contains('embed-mode')) return;
            if (window.__CGIBSONLAB_BLUEPRINT_LOADED__ || document.getElementById('lab-blueprint-script')) return;

            if (!document.getElementById('lab-blueprint-css')) {
                const link = document.createElement('link');
                link.id = 'lab-blueprint-css';
                link.rel = 'stylesheet';
                link.href = '/assets/lab-blueprint-drawer.css?v=mobile1';
                document.head.appendChild(link);
            }
            const script = document.createElement('script');
            script.id = 'lab-blueprint-script';
            script.src = '/assets/lab-blueprint-drawer.js?v=2027v2';
            script.defer = true;
            document.head.appendChild(script);
        } catch { /* ignore */ }
    }


    function enhanceMobileTables(root) {
        try {
            const scope = root && root.querySelectorAll ? root : document;
            const tables = scope.tagName === 'TABLE' ? [scope] : Array.from(scope.querySelectorAll('table'));
            for (const tbl of tables) {
                if (!tbl || tbl.dataset.labMobTableDone === '1') continue;
                // Skip tables that already have custom mobile card renderers or live inside drawers
                if (tbl.closest('.is-desktop-roster, .is-desktop-table, .lab-bp-drawer, .lab-jargon-popover')) continue;

                const headCells = Array.from(tbl.querySelectorAll('thead th'));
                const bodyRows = Array.from(tbl.querySelectorAll('tbody tr'));
                const colCount = headCells.length || (bodyRows[0] ? bodyRows[0].children.length : 0);
                if (colCount < 3 || bodyRows.length === 0) continue;

                tbl.dataset.labMobTableDone = '1';
                const headers = headCells.map(th => th.textContent.replace(/\s+/g, ' ').trim());

                // Heuristic: Is this an Action/Record table or a Numeric/Comparison matrix?
                let hasInteractive = false;
                let numericCells = 0;
                let totalCells = 0;
                let longNarrativeCells = 0;

                bodyRows.slice(0, 8).forEach(tr => {
                    Array.from(tr.children).forEach(td => {
                        totalCells += 1;
                        if (td.querySelector('button, select, input, textarea')) hasInteractive = true;
                        const txt = td.textContent.replace(/\s+/g, ' ').trim();
                        if (/^[\+\-\$€£~≈]?\d[\d,\.%\/\s\-x]*$/i.test(txt) || txt.length <= 8) numericCells += 1;
                        if (txt.length >= 65) longNarrativeCells += 1;
                    });
                });

                const numericRatio = totalCells ? (numericCells / totalCells) : 0;
                const isActionRecordTable = (hasInteractive || longNarrativeCells >= 2) && colCount >= 4 && numericRatio < 0.55 && headers.length === colCount;

                if (isActionRecordTable && !tbl.closest('.is-compare-matrix')) {
                    bodyRows.forEach(tr => {
                        Array.from(tr.children).forEach((td, i) => {
                            if (!td.hasAttribute('data-label') && headers[i]) {
                                td.setAttribute('data-label', headers[i]);
                            }
                        });
                    });
                    tbl.classList.add('lab-mob-card-table');
                } else {
                    // Comparison / Numeric Matrix: preserve columns inside clean touch-scroll wrapper with safe min-width
                    const minW = Math.min(820, Math.max(480, colCount * 128));
                    tbl.style.setProperty('--lab-table-min-w', minW + 'px');
                    let wrap = tbl.parentElement;
                    if (!wrap || (!wrap.classList.contains('table-wrap') && !wrap.classList.contains('lab-mob-table-scroll') && !/table.*wrap|scroll/i.test(wrap.className || ''))) {
                        const div = document.createElement('div');
                        div.className = 'lab-mob-table-scroll';
                        tbl.parentNode.insertBefore(div, tbl);
                        div.appendChild(tbl);
                        wrap = div;
                    } else {
                        wrap.classList.add('lab-mob-table-scroll');
                    }
                    // Add subtle swipe cue right above wrapper if none exists yet
                    const prev = wrap.previousElementSibling;
                    if (!prev || (!prev.classList.contains('lab-mob-swipe-cue') && !prev.classList.contains('table-swipe-hint'))) {
                        const cue = document.createElement('span');
                        cue.className = 'lab-mob-swipe-cue';
                        cue.textContent = '← Swipe left or right to view all columns →';
                        wrap.parentNode.insertBefore(cue, wrap);
                    }
                }
            }
        } catch { /* ignore */ }
    }


    function enhanceMobilePickers(root) {
        try {
            // Prune any stale pickers whose source container was replaced by innerHTML re-render
            document.querySelectorAll('.lab-mob-picker-wrap').forEach(w => {
                if (!w._labSourceEl || !w._labSourceEl.isConnected) {
                    w.remove();
                }
            });

            const scope = root && root.querySelectorAll ? root : document;
            const candidates = new Set();
            const sel = [
                '[role="group"]',
                '[role="tablist"]',
                '.chip-bar',
                '.scenario-chips',
                '.preset-row',
                '.preset-grid',
                '.preset-bar',
                '.ftm-preset-row',
                '.pl-chip-row',
                '.wp-case-bar',
                '.hb-preset-row',
                '.pill-tabs',
                '.case-tabs',
                '.mode-tabs',
                '.filter-bar.is-case-stack'
            ].join(', ');

            if (scope.matches && scope.matches(sel)) candidates.add(scope);
            scope.querySelectorAll(sel).forEach(el => candidates.add(el));

            const ACTION_RE = /^(reset|copy|export|download|save|add|remove|delete|clear|submit|print|play|stop|start|close|skip|next|back|prev|launch|open|share|\+)/i;
            const SKIP_CONTAINER_RE = /(?:nav|header|footer|modal|drawer|popover|toolbar|actions|tier-seg-bar|pill-grid-4|view-toggle-group|door-view-pills|qualifier-pills|producer-cards-grid|shelf-picker-grid|mob-station-list|mob-tool-bar|tab-list|wb-selector|wb-wing|index-pills|concierge-prompts)/i;

            for (const container of candidates) {
                if (!container || !container.isConnected) continue;
                if (container.hasAttribute('data-no-mobile-picker')) continue;
                if (container.closest('header, nav, footer, table, .lab-bp-drawer, .lab-jargon-popover, .modal-backdrop, .overlay-backdrop, .wb-nav, .wb-selector-rail, .top-rail, .tab-rail')) continue;

                const cls = typeof container.className === 'string' ? container.className : '';
                if (SKIP_CONTAINER_RE.test(cls)) continue;

                // Gather direct child buttons only (ignores nested card grids or mixed form containers)
                const allDirectBtns = Array.from(container.children).filter(ch => ch.tagName === 'BUTTON' && !ch.hidden);
                if (allDirectBtns.length < 3 || allDirectBtns.length > 14) continue;
                // Skip if container mixes inputs/selects/textareas directly alongside buttons
                if (Array.from(container.children).some(ch => ch.tagName === 'INPUT' || ch.tagName === 'SELECT' || ch.tagName === 'TEXTAREA')) continue;

                const btns = allDirectBtns.filter(b => {
                    const txt = b.textContent.replace(/\s+/g, ' ').trim();
                    return txt.length > 0 && !ACTION_RE.test(txt);
                });
                if (btns.length < 3 || btns.length !== allDirectBtns.length) continue;

                // Determine active button(s)
                const isBtnActive = (b) =>
                    b.getAttribute('aria-pressed') === 'true' ||
                    b.getAttribute('aria-selected') === 'true' ||
                    b.classList.contains('is-active') ||
                    b.classList.contains('active') ||
                    b.classList.contains('selected');

                const activeIndices = btns.map((b, i) => isBtnActive(b) ? i : -1).filter(i => i >= 0);

                // Must look like a single-choice selector (not a multi-select tag cloud)
                const strongName = /(?:preset|scenario|case|persona|profile|sample|curveball|archetype|chip-bar|pill-tabs)/i.test(cls);
                const hasDataSelector = btns.every(b =>
                    b.hasAttribute('aria-pressed') ||
                    b.hasAttribute('aria-selected') ||
                    b.dataset.preset !== undefined ||
                    b.dataset.scenario !== undefined ||
                    b.dataset.case !== undefined ||
                    b.dataset.caseId !== undefined ||
                    b.dataset.profile !== undefined ||
                    b.dataset.tab !== undefined ||
                    b.dataset.mode !== undefined ||
                    b.dataset.presetId !== undefined
                );
                if (!strongName && !hasDataSelector) continue;
                if (activeIndices.length > 1) continue; // multi-select group -> keep as buttons

                // Prefer concise data-picker-label when provided (e.g., theme names only)
                const labels = btns.map(b => {
                    const custom = (b.getAttribute('data-picker-label') || '').replace(/\s+/g, ' ').trim();
                    return custom || b.textContent.replace(/\s+/g, ' ').trim();
                });
                const maxLen = Math.max(...labels.map(l => l.length));
                const avgLen = labels.reduce((s, l) => s + l.length, 0) / labels.length;
                const explicitPlaceholder = (container.getAttribute('data-picker-placeholder') || '').trim();
                const worthPicker = Boolean(explicitPlaceholder) || (btns.length >= 3 && (maxLen >= 18 || avgLen >= 13)) || btns.length >= 5;
                if (!worthPicker) continue;

                const needsPlaceholder = Boolean(explicitPlaceholder) || activeIndices.length === 0;
                const placeholderText = explicitPlaceholder || 'Select an option...';

                // If already mounted for this exact DOM node, sync active value cleanly (including empty state!)
                if (container._labPickerWrap && container._labPickerWrap.isConnected) {
                    const selEl = container._labPickerWrap.querySelector('select');
                    if (selEl) {
                        const hasBlank = selEl.options.length > 0 && selEl.options[0].value === '';
                        const desiredVal = activeIndices.length === 1 ? String(activeIndices[0]) : (hasBlank ? '' : selEl.value);
                        if (selEl.value !== desiredVal) {
                            selEl.value = desiredVal;
                        }
                    }
                    continue;
                }

                // Create accessible mobile <select> picker
                const wrap = document.createElement('div');
                wrap.className = 'lab-mob-picker-wrap no-jargon-tips';
                wrap._labSourceEl = container;

                const rawLabel = (container.getAttribute('aria-label') || '').trim();
                const labelText = rawLabel || 'Select Preset / Scenario';

                const uid = 'labMobPick_' + Math.random().toString(36).slice(2, 8);
                const lblEl = document.createElement('label');
                lblEl.className = 'lab-mob-picker-label';
                lblEl.setAttribute('for', uid);
                lblEl.textContent = labelText;

                const select = document.createElement('select');
                select.id = uid;
                select.className = 'lab-mob-picker-select';

                if (needsPlaceholder) {
                    const blankOpt = document.createElement('option');
                    blankOpt.value = '';
                    blankOpt.textContent = placeholderText;
                    if (activeIndices.length === 0) blankOpt.selected = true;
                    select.appendChild(blankOpt);
                }

                labels.forEach((text, i) => {
                    const opt = document.createElement('option');
                    opt.value = String(i);
                    opt.textContent = text;
                    if (activeIndices.length === 1 && activeIndices[0] === i) opt.selected = true;
                    select.appendChild(opt);
                });

                select.addEventListener('change', () => {
                    if (select.value === '') {
                        const currentActive = btns.find(b => isBtnActive(b));
                        if (currentActive && currentActive.isConnected) {
                            currentActive.click();
                        }
                        return;
                    }
                    const idx = Number(select.value);
                    const targetBtn = btns[idx];
                    if (targetBtn && targetBtn.isConnected) {
                        targetBtn.click();
                    }
                });

                wrap.appendChild(lblEl);
                wrap.appendChild(select);

                container.classList.add('lab-mob-picker-source');
                container._labPickerWrap = wrap;
                container.parentNode.insertBefore(wrap, container);
            }
        } catch { /* ignore */ }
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
                        if (n.nodeType === 1 &&
                            !n.classList?.contains('lab-jargon-popover') &&
                            !n.classList?.contains('lab-jargon-tip') &&
                            !n.classList?.contains('lab-xray-beacon') && !n.classList?.contains('lab-mob-picker-wrap')) {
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
                        if (r.isConnected) { annotateRoot(r); enhanceMobileTables(r); enhanceMobilePickers(r); }
                    }
                    pendingRoots.clear();
                    observer.observe(document.body, { childList: true, subtree: true });
                }, 120);
            }
        });

        annotateRoot(document.body);
        enhanceMobileTables(document.body);
        enhanceMobilePickers(document.body);
        window.LAB_SYNC_MOBILE_PICKERS = () => enhanceMobilePickers(document.body);
        document.addEventListener('click', () => {
            setTimeout(() => enhanceMobilePickers(document.body), 0);
        }, true);

        document.addEventListener('click', () => {
            setTimeout(() => {
                document.querySelectorAll('.lab-mob-picker-wrap').forEach(w => {
                    const src = w._labSourceEl;
                    const sel = w.querySelector('select');
                    if (!src || !src.isConnected || !sel) return;
                    const btns = Array.from(src.children).filter(c => c.tagName === 'BUTTON' && !c.hidden);
                    const idx = btns.findIndex(b =>
                        b.getAttribute('aria-pressed') === 'true' ||
                        b.getAttribute('aria-selected') === 'true' ||
                        b.classList.contains('is-active') ||
                        b.classList.contains('active') ||
                        b.classList.contains('selected')
                    );
                    if (idx >= 0 && sel.selectedIndex !== idx) sel.selectedIndex = idx;
                });
            }, 60);
        }, true);

        observer.observe(document.body, { childList: true, subtree: true });
        maybeLoadBlueprintDrawer();
    }

    window.CGIBSONLAB_JARGON = {
        version: '2.0.0',
        count: KEYS.length,
        glossary: GLOSSARY,
        annotate: annotateRoot,
        lookup,
        getTermsInText
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
