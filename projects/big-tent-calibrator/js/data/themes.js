export const STRATEGY_MATRIX = {
    waterways: {
        title: 'Protecting Regional Waterways',
        category: 'environment',
        tags: ['conservation', 'rivers', 'wetlands', 'anglers', 'hunters', 'water', 'flood'],
        sharedAnchor: 'Healthy rivers and wetlands protect local jobs, outdoor heritage, and clean drinking water for every community.',
        personas: {
            outdoorsperson: {
                name: 'Rural Outdoorsperson',
                subtitle: 'Anglers, hunters & boaters',
                emotionalHook: 'Stewardship, self-reliance & passing healthy waters to the next generation',
                tone: 'Plain-spoken, practical, respectful of local knowledge',
                guardrail: 'Avoid abstract regulatory jargon or lecturing language; lead with tangible habitat and access outcomes.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Habitat & Access Report',
                        headline: 'Cleaner Headwaters Mean Stronger Trout Streams and Open Public Access',
                        copy: 'Healthy wetlands filter runoff before it reaches your favorite launch site. See how local sportsmen’s chapters and watershed crews are restoring 45 miles of riparian buffers this season—and check water-level and habitat maps in your county.',
                        cta: 'Explore Local Watershed Maps',
                        kpi: 'Interactive map engagement & local chapter sign-ups'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Protecting the creeks and marshes you fish every weekend',
                        kicker: 'Sportsmen & Conservation Alert',
                        headline: 'Keep Public Waterways Open, Cold, and Clean',
                        copy: 'Nobody spots changes on the water faster than the folks who fish and hunt there. Right now, state lawmakers are reviewing funding for voluntary buffer grants that keep agricultural runoff out of trout streams without adding red tape for landowners. Add your name to back practical, locally led conservation.',
                        cta: 'Sign the Sportsmen’s Waterway Letter',
                        kpi: 'Click-to-petition conversion rate & county-level advocacy volume'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Field Dispatch • Instagram / Facebook',
                        headline: '45 Miles of Restored Creek Banks—Built With Local Anglers',
                        copy: 'Cold, clear water doesn’t happen by accident. Watch how volunteers and private landowners teamed up this spring to rebuild native stream banks and bring back healthy spawning habitat. Tag your fishing partner below.',
                        cta: 'Watch the 45-Second Field Clip',
                        kpi: '3-second video hold rate, shares & regional reach'
                    }
                }
            },
            urbanFamily: {
                name: 'Urban Family',
                subtitle: 'Neighborhood parents & park visitors',
                emotionalHook: 'Child safety, clean tap water & accessible weekend nature close to home',
                tone: 'Warm, relatable, empowering & zero-jargon',
                guardrail: 'Avoid doomsday framing that induces helplessness; pair every environmental risk with a concrete, family-friendly step.',
                channels: {
                    web: {
                        funnel: 'awareness',
                        kicker: 'Neighborhood Water & Parks Guide',
                        headline: 'How Healthy Urban Rivers Keep Your Tap Water Clean and Neighborhoods Cool',
                        copy: 'Every storm drain on your block connects directly to the river where families paddle and picnic. Explore our interactive neighborhood guide to safe local splash spots, kid-friendly weekend trail walks, and simple ways to reduce runoff at home.',
                        cta: 'Find Safe Trails & River Parks Near You',
                        kpi: 'Time on page, resource downloads & newsletter opt-ins'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: 3 kid-friendly river walks + a 10-minute home water check',
                        kicker: 'Weekend Family Nature Brief',
                        headline: 'Your Weekend Guide to Clean Water and Green Parks',
                        copy: 'Looking for an easy Saturday morning outdoors? We rounded up three shaded river trails with stroller-friendly paths and wildlife spotting tips—plus a quick checklist on how native yard plants keep household runoff clean.',
                        cta: 'Download the Weekend Family Guide',
                        kpi: 'Email open rate, guide downloads & repeat click engagement'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Carousel • Instagram / Facebook',
                        headline: 'From Your Storm Drain to Your Tap: Where Rainwater Goes in 60 Seconds',
                        copy: 'Swipe through 4 quick slides to see how tree-lined streets and neighborhood rain gardens filter pollution before it reaches local rivers—and grab a free native plant starter kit for your block.',
                        cta: 'Claim a Free Native Plant Kit',
                        kpi: 'Carousel saves, local zip-code reach & kit requests'
                    }
                }
            },
            hillStaffer: {
                name: 'Capitol Hill Staffer',
                subtitle: 'Legislative aides & policy advisors',
                emotionalHook: 'Bipartisan district impact, credible data & constituent backing',
                tone: 'Crisp, evidence-led, scannable & nonpartisan',
                guardrail: 'Never bury the district-level ROI under emotional narrative; front-load economic figures and bipartisan co-sponsorship proof.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: '2026 Federal Policy Briefing',
                        headline: 'District-by-District ROI: How Watershed Infrastructure Cuts Flood Costs by 28%',
                        copy: 'Every $1 invested in natural wetland restoration saves $4 in municipal storm-damage repairs. Access our state-by-state fact sheets, economic impact tables, and model legislative language ahead of upcoming committee markups.',
                        cta: 'Download State & District Fact Sheets',
                        kpi: 'PDF policy brief downloads from .gov / Hill IP ranges'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: [Policy Memo] 2-page district flood-mitigation data ahead of Thursday’s hearing',
                        kicker: 'Legislative & Policy Intelligence',
                        headline: 'Key Watershed Metrics for Thursday’s Infrastructure Briefing',
                        copy: 'Ahead of this week’s committee review, we compiled a 2-page synthesis of state matching-grant outcomes, rural-urban coalition endorsements, and CBO-aligned cost-saving estimates. Reply directly if our policy team can provide district-specific numbers.',
                        cta: 'Open the 2-Page Briefing Memo',
                        kpi: 'Memo open rate & direct staff briefing requests'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Data Card • LinkedIn / X',
                        headline: '$4 Saved for Every $1 Invested in Natural Flood Buffers',
                        copy: 'New 2026 watershed data shows natural wetland buffers cut downstream municipal flood claims by 28% while supporting 14,000 regional outdoor jobs. Full state-by-state breakdown in our policy hub.',
                        cta: 'Read the 2026 Economic Brief',
                        kpi: 'Policy-influencer reposts & link click-throughs'
                    }
                }
            },
            donor: {
                name: 'Institutional & Major Donor',
                subtitle: 'Foundation officers & recurring supporters',
                emotionalHook: 'Measurable leverage, coalition scale & lasting legacy',
                tone: 'Visionary, transparent, accountable & gratitude-forward',
                guardrail: 'Avoid vague emotional pleas without proof of execution; connect every dollar directly to scaled outcomes across partners.',
                channels: {
                    web: {
                        funnel: 'stewardship',
                        kicker: '2026 Impact & Stewardship Hub',
                        headline: 'Turning Philanthropic Seed Funding Into a 50-Affiliate Watershed Coalition',
                        copy: 'Your investment doesn’t fund isolated pilots—it equips local partners across 12 states with shared data tools, legal expertise, and matching federal grants. Review our audited 2026 impact scorecard and multi-year restoration roadmap.',
                        cta: 'Explore the 2026 Impact Scorecard',
                        kpi: 'Major-gift inquiry submissions & annual report reads'
                    },
                    email: {
                        funnel: 'stewardship',
                        subject: 'Subject: How your support unlocked $4.2M in matching river restoration funds',
                        kicker: 'Supporter Impact Report',
                        headline: 'Your Gift Multiplied 6x Across 18 Local Watersheds',
                        copy: 'Because recurring supporters funded early technical mapping this spring, local affiliates secured $4.2M in public matching grants to restore 45 miles of river habitat. Renew your annual commitment today to seed our next wave of community grants.',
                        cta: 'Renew Your Annual Conservation Gift',
                        kpi: 'Donor retention rate, average gift size & campaign revenue'
                    },
                    social: {
                        funnel: 'trust',
                        kicker: 'Impact Milestone • LinkedIn',
                        headline: '45 Miles Restored. 18 Local Partners. 6x Public Funding Leverage.',
                        copy: 'Lasting conservation happens when national strategy empowers local leaders. See how our 2026 watershed coalition turned grassroots philanthropy into permanent habitat protection.',
                        cta: 'See the Full Coalition Report',
                        kpi: 'Executive shares & high-intent referral traffic'
                    }
                }
            }
        }
    },

    broadband: {
        title: 'Expanding Affordable Broadband',
        category: 'civic',
        tags: ['internet', 'digital divide', 'rural', 'telehealth', 'fiber', 'infrastructure'],
        sharedAnchor: 'Reliable, affordable high-speed internet is essential infrastructure for modern work, education, healthcare, and civic participation.',
        personas: {
            ruralResident: {
                name: 'Rural Small-Town Resident',
                subtitle: 'Farmers, remote workers & rural towns',
                emotionalHook: 'Economic fairness, precision ag & keeping rural towns thriving',
                tone: 'Direct, pragmatic, anti-bureaucratic',
                guardrail: 'Avoid coastal tech buzzwords; frame connectivity around farm productivity, telehealth, and local main-street survival.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Rural Connectivity Tracker',
                        headline: 'Bringing Fiber-Speed Internet to Rural Counties Without Hidden Fees',
                        copy: 'Rural families pay more for slower connections—costing farms and main-street shops real income. Check your county’s broadband buildout timeline and see how community co-ops are closing the last-mile gap.',
                        cta: 'Check Your County Buildout Map',
                        kpi: 'Address/county lookups & local co-op referrals'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Don’t let your county miss out on rural fiber buildout funds',
                        kicker: 'Rural Infrastructure Alert',
                        headline: 'Make Sure Your Town Is Counted on the Coverage Map',
                        copy: 'Federal coverage maps still list thousands of rural roads as "served" when speeds barely load a weather radar. Take 60 seconds to log a speed test from your home so state planners direct buildout dollars where they are actually needed.',
                        cta: 'Log Your 60-Second Speed Test',
                        kpi: 'Completed geo-tagged speed tests & advocacy sign-ups'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Community Spotlight • Facebook',
                        headline: 'How One Rural Electric Co-Op Wired 6,000 Homes in 14 Months',
                        copy: 'When big providers skipped their county, local co-op members built their own fiber network. Watch how high-speed internet is helping local graduates build careers right in their hometown.',
                        cta: 'See How Rural Co-Ops Do It',
                        kpi: 'Regional shares, comments & link clicks'
                    }
                }
            },
            urbanWorkingFamily: {
                name: 'Urban Working Family',
                subtitle: 'Students, job seekers & multi-device households',
                emotionalHook: 'Homework equity, telehealth access & household budget relief',
                tone: 'Clear, supportive, action-oriented & accessible',
                guardrail: 'Avoid assuming desktop-only access or complex paperwork; highlight mobile-first enrollment and plain-language eligibility.',
                channels: {
                    web: {
                        funnel: 'action',
                        kicker: 'Household Connectivity & Digital Navigators',
                        headline: 'Low-Cost Home Internet and Free Laptop Programs for Working Families',
                        copy: 'No student should have to do homework from a fast-food parking lot. Enter your zip code to compare vetted $15–$30/month home plans, find free neighborhood Wi-Fi hubs, and book 1-on-1 help with a local Digital Navigator.',
                        cta: 'Compare Low-Cost Plans by Zip Code',
                        kpi: 'Plan finder completions & navigator appointment bookings'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: Free 1-on-1 help setting up low-cost home Wi-Fi this Saturday',
                        kicker: 'Neighborhood Digital Access Update',
                        headline: 'Get Connected Before the New Semester Starts',
                        copy: 'Signing up for discounted home internet shouldn’t require hours on hold. Drop by your neighborhood library branch this Saturday for 20-minute sign-up help, free refurbished Chromebook sign-ups, and plain-language bill reviews.',
                        cta: 'Reserve a Library Drop-In Spot',
                        kpi: 'Workshop RSVPs & partner referral traffic'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Quick Guide • Instagram / Facebook',
                        headline: 'Paying Over $75/Month for Home Internet? You May Qualify for a $20 Plan',
                        copy: 'Swipe to see 3 low-cost home internet programs available across our city—no credit check or long-term contract required. Share with a neighbor or parent group!',
                        cta: 'Check Eligibility in 30 Seconds',
                        kpi: 'Post saves, shares & mobile landing-page conversions'
                    }
                }
            },
            broadbandStaffer: {
                name: 'Capitol Hill Staffer',
                subtitle: 'Commerce & infrastructure committee aides',
                emotionalHook: 'Workforce readiness, accountability & closing the homework gap',
                tone: 'Data-dense, concise, solution-focused',
                guardrail: 'Focus on measurable workforce and taxpayer accountability metrics rather than partisan talking points.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Broadband Accountability Dashboard',
                        headline: 'Tracking $42B in Broadband Deployment: Adoption Rates, Speeds & Workforce ROI',
                        copy: 'Laying fiber only delivers economic returns when households can afford to subscribe. Review our state-by-state adoption benchmarks, digital-skills training outcomes, and model affordability guardrails.',
                        cta: 'Inspect State Adoption Benchmarks',
                        kpi: 'Policy dashboard engagement & briefing downloads'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: [Data Brief] State broadband adoption gaps & 3 bipartisan oversight fixes',
                        kicker: 'Infrastructure Policy Brief',
                        headline: 'Closing the Adoption Gap in Unserved & Underserved Districts',
                        copy: 'New state deployment data reveals a 19-point adoption gap between high-income and working-class zip codes even where fiber is available. Attached is a 1-page summary of proven digital-navigator and affordability provisions.',
                        cta: 'Read the 1-Page Oversight Summary',
                        kpi: 'Open rate & committee staff follow-up calls'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Policy Chart • LinkedIn / X',
                        headline: '19% Adoption Gap: Why Infrastructure Alone Doesn’t Close the Digital Divide',
                        copy: 'States pairing fiber buildouts with local Digital Navigators see 2.4x higher household enrollment within 90 days. Explore the data in our 2026 Broadband Scorecard.',
                        cta: 'View the 2026 Scorecard',
                        kpi: 'Policy-community engagement & citation links'
                    }
                }
            },
            broadbandDonor: {
                name: 'Institutional & Major Donor',
                subtitle: 'Civic tech funders & workforce foundations',
                emotionalHook: 'Systemic opportunity, scalable navigator models & measurable mobility',
                tone: 'Strategic, outcomes-driven & human-centered',
                guardrail: 'Connect device/connectivity metrics directly to downstream employment, credential attainment, and family stability.',
                channels: {
                    web: {
                        funnel: 'stewardship',
                        kicker: 'Digital Opportunity Impact Portfolio',
                        headline: 'Connecting 25,000 Households to Telehealth, Credentials, and Living-Wage Work',
                        copy: 'Reliable connectivity is the foundation for every modern anti-poverty and workforce strategy. See how our Digital Navigator network turns library partnerships into measurable household income gains.',
                        cta: 'Review Our 2026 Outcomes Report',
                        kpi: 'Foundation inquiry submissions & grant deck downloads'
                    },
                    email: {
                        funnel: 'stewardship',
                        subject: 'Subject: From offline to certified: How Maria launched her IT career from home',
                        kicker: 'Supporter Impact Story',
                        headline: 'One Home Connection Unlocked a New Career Path',
                        copy: 'When Maria connected with a neighborhood Digital Navigator at her local library, she gained reliable home Wi-Fi, a refurbished laptop, and a pathway to complete her healthcare IT credential. Your investment powers 40 navigator hubs nationwide.',
                        cta: 'Fund a Neighborhood Navigator Hub',
                        kpi: 'Donor conversion rate & recurring upgrade volume'
                    },
                    social: {
                        funnel: 'trust',
                        kicker: 'Impact Story • LinkedIn',
                        headline: '25,000 Families Connected. 84% Enrolled in Job Training or Telehealth.',
                        copy: 'When communities pair affordable broadband with trusted human support, digital access becomes economic mobility. Read how our partner libraries are scaling this model nationwide.',
                        cta: 'Read the Impact Case Study',
                        kpi: 'Institutional shares & partnership inquiries'
                    }
                }
            }
        }
    },

    higherEd: {
        title: 'Higher Education Access & Mobility',
        category: 'civic',
        tags: ['college', 'university', 'scholarships', 'students', 'alumni', 'fafsa', 'degrees'],
        sharedAnchor: 'Accessible, debt-conscious higher education unlocks upward mobility, civic leadership, and resilient regional economies.',
        personas: {
            firstGenStudent: {
                name: 'First-Gen & Returning Learners',
                subtitle: 'Working adults, transfer & first-gen applicants',
                emotionalHook: 'Belonging, practical flexibility & seeing a clear path to a better career',
                tone: 'Encouraging, demystifying, zero academic jargon',
                guardrail: 'Never use deficit framing about gaps in schooling; validate lived experience and make financial aid steps crystal clear.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Pathways & Financial Aid Hub',
                        headline: 'Your Degree, Built Around Your Work Schedule—With Transparent Net Cost Up Front',
                        copy: 'Navigating credit transfers and financial aid shouldn’t require an insider’s handbook. Use our 2-minute net-price estimator, see which work credentials count toward credit, and connect with a dedicated first-gen advisor.',
                        cta: 'Estimate Your True Cost & Aid',
                        kpi: 'Estimator completions & advisor call bookings'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: 3 steps to claim your spring grant aid before Friday’s priority deadline',
                        kicker: 'Admissions & Aid Checklist',
                        headline: 'Don’t Leave Tuition Grants on the Table This Semester',
                        copy: 'Over 68% of our incoming first-gen and returning students qualify for institutional grants that never have to be repaid. Our team is hosting 15-minute evening drop-in clinics all week to review your FAFSA line by line.',
                        cta: 'Book a 15-Minute Aid Clinic Slot',
                        kpi: 'FAFSA completion rate & matriculation yield'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Student Reel • Instagram / TikTok',
                        headline: '“I Worked 30 Hours a Week and Still Walked Across That Stage Debt-Free.”',
                        copy: 'Meet Devon, a transfer student who turned his evening classes and campus mentorship into a biomedical engineering offer before graduation. Tap to see how our evening & hybrid pathways work.',
                        cta: 'Watch Devon’s 60-Second Story',
                        kpi: 'Video completion rate, saves & inquiry form clicks'
                    }
                }
            },
            prospectiveFamilies: {
                name: 'Prospective Parents & Families',
                subtitle: 'Household financial & safety decision-makers',
                emotionalHook: 'Return on investment, student support & graduation outcomes',
                tone: 'Reassuring, candid, transparent with outcomes data',
                guardrail: 'Don’t hide total cost behind glossy campus lifestyle clichés; pair campus community stories with hard placement and retention stats.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Family Outcomes & Support Guide',
                        headline: '91% Career or Grad-School Placement Within 6 Months—Backed by Day-One Advising',
                        copy: 'Sending a student to college is a major family investment. Explore our transparent breakdown of four-year graduation rates, paid internship guarantees, campus health support, and average graduate starting salaries by major.',
                        cta: 'Explore Outcomes by Major',
                        kpi: 'Family guide downloads & campus tour registrations'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: How our 4-year advising guarantee keeps students on track to graduate',
                        kicker: 'Parent & Family Briefing',
                        headline: 'What Happens After Move-In Day Matters Most',
                        copy: 'Every incoming student is paired with both an academic advisor and a career coach from week one—catching missed prerequisites early and protecting families from costly extra semesters. Join our Dean of Students for Thursday’s live Q&A.',
                        cta: 'RSVP for the Live Family Q&A',
                        kpi: 'Webinar attendance & deposit conversion rate'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Parent Carousel • Facebook / LinkedIn',
                        headline: '5 Questions Every Family Should Ask Before Comparing Financial Aid Letters',
                        copy: 'Not all aid packages are structured equally. Swipe through our plain-English guide to spotting renewable grants versus loans—and download our side-by-side worksheet.',
                        cta: 'Download the Aid Comparison Sheet',
                        kpi: 'Shares among parent groups & worksheet downloads'
                    }
                }
            },
            alumniDonors: {
                name: 'Alumni & Scholarship Donors',
                subtitle: 'Graduates, homecoming attendees & major givers',
                emotionalHook: 'Pride in legacy, paying forward opportunity & direct student impact',
                tone: 'Warm, celebratory, legacy-driven & specific',
                guardrail: 'Avoid generic "give to the annual fund" asks; show real scholars, completion milestones, and emergency-grant breakthroughs.',
                channels: {
                    web: {
                        funnel: 'stewardship',
                        kicker: 'Scholarship Impact Showcase',
                        headline: 'How Alumni Emergency Micro-Grants Kept 142 Seniors on Track to Graduate',
                        copy: 'Sometimes a $900 balance or a broken laptop is the only barrier between a brilliant senior and their diploma. Explore our interactive scholar timeline and see how alumni giving directly protects graduation rates.',
                        cta: 'Meet the 2026 Scholarship Fellows',
                        kpi: 'Giving page conversion rate & average gift size'
                    },
                    email: {
                        funnel: 'stewardship',
                        subject: 'Subject: Charter Day Impact: Your scholarship gift unlocked 48 new full-ride awards',
                        kicker: 'Alumni & Advancement Update',
                        headline: 'Look What Our Alumni Community Built Together This Spring',
                        copy: 'Because 3,400 alumni stepped up during Charter Day, 48 first-generation scholars are entering next semester without financial holds. Watch their 90-second thank-you reel—and see how a monthly $25 gift keeps our completion fund ready all year.',
                        cta: 'Join the Monthly Scholars Circle',
                        kpi: 'Recurring donor upgrades & alumni participation rate'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Throwback & Impact • LinkedIn / Instagram',
                        headline: 'From the 1974 Quad to the 2026 Commencement Stage: One Unbroken Legacy',
                        copy: 'Every generation opens the door wider for the next. Drop your graduation year in the comments and see how alumni mentors are coaching this year’s graduating class.',
                        cta: 'Sign Up as an Alumni Mentor',
                        kpi: 'Alumni engagement rate & mentor portal sign-ups'
                    }
                }
            },
            policyRegulators: {
                name: 'State Lawmakers & Accreditors',
                subtitle: 'Higher-ed committees, workforce boards & grantors',
                emotionalHook: 'Regional talent pipelines, fiscal stewardship & measurable equity',
                tone: 'Authoritative, data-rigorous, public-interest oriented',
                guardrail: 'Avoid internal campus politics or ivory-tower jargon; anchor every claim in workforce shortages, Pell mobility, and state economic return.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Economic & Workforce Impact Hub',
                        headline: 'Closing Regional Nursing, Teaching, and Cybersecurity Shortages at Scale',
                        copy: 'Our university generates $1.8B in annual regional economic activity while ranking in the top 5% nationally for Pell Grant social mobility. Access audited retention dashboards, research grant outcomes, and employer partnership briefs.',
                        cta: 'Download the 2026 Public Impact Report',
                        kpi: 'Report downloads & legislative briefing requests'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: [Briefing] How state workforce grants produced 620 new healthcare grads',
                        kicker: 'Government Relations Dispatch',
                        headline: 'State Scholarship Investments Are Delivering Immediate Regional Talent',
                        copy: 'Ahead of the FY27 budget markup, we compiled county-level placement data showing 81% of state-funded STEM and nursing graduates remain employed in-state five years after graduation. Full 2-page brief attached.',
                        cta: 'Review the County Workforce Data',
                        kpi: 'Open rate among statehouse contacts & hearing citations'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Research & Policy Card • LinkedIn',
                        headline: '81% of Our State-Funded Healthcare Graduates Stay and Serve Local Communities',
                        copy: 'Public investment in accessible higher education isn’t an expense—it’s the backbone of our state’s workforce pipeline. Explore our 2026 Economic Mobility Scorecard.',
                        cta: 'Read the Mobility Scorecard',
                        kpi: 'Civic leader shares & institutional authority mentions'
                    }
                }
            }
        }
    },

    humanRights: {
        title: 'Defending Civil & Human Rights',
        category: 'rights',
        tags: ['due process', 'legal aid', 'justice', 'civil liberties', 'advocacy', 'multilingual'],
        sharedAnchor: 'Fundamental dignity, due process, and equal protection under the law belong to every person without exception.',
        personas: {
            impactedCommunities: {
                name: 'Directly Impacted Communities',
                subtitle: 'Individuals & families navigating rights violations',
                emotionalHook: 'Safety, dignity, immediate practical recourse & being believed',
                tone: 'Calm, protective, multilingual-ready & action-clear',
                guardrail: 'Never exploit trauma for clicks or fundraising shock value; prioritize privacy, plain-language legal rights, and verified safety resources first.',
                channels: {
                    web: {
                        funnel: 'action',
                        kicker: 'Know Your Rights & Legal Aid Hub',
                        headline: 'Clear, Confidential Guides to Your Legal Rights—Available in 8 Languages',
                        copy: 'If your family or community is facing unlawful detention, discrimination, or housing retaliation, you deserve clear facts—not legal fine print. Download printable pocket cards, verify hotline hours, and connect safely with vetted legal clinics.',
                        cta: 'Access Know-Your-Rights Guides',
                        kpi: 'Resource downloads, multilingual traffic & hotline connections'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: Free local legal clinics this week + printable rights cards',
                        kicker: 'Community Protection Update',
                        headline: 'Updated Rights Guidance and Free Legal Intake Near You',
                        copy: 'Following this week’s court ruling, our legal partners updated our plain-language rights checklist and added three evening walk-in clinics. No registration or personal details are required to download the guide or share it with a neighbor.',
                        cta: 'Download the Updated Pocket Card',
                        kpi: 'Guide downloads & partner community forwards'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Saveable Infographic • Instagram / WhatsApp',
                        headline: 'Save & Share: 4 Essential Rights Every Resident Should Know',
                        copy: 'Clear, verified legal steps reviewed by civil rights attorneys—designed to screenshot and keep offline. Swipe for English, Spanish, French, and Amharic cards.',
                        cta: 'Get Printable Cards in 8 Languages',
                        kpi: 'Post saves, private DM shares & multilingual clicks'
                    }
                }
            },
            grassrootsAllies: {
                name: 'Everyday Civic Allies',
                subtitle: 'Concerned citizens & community volunteers',
                emotionalHook: 'Moral solidarity, countering helplessness & concrete local action',
                tone: 'Principled, grounded, urgent without inducing burnout',
                guardrail: 'Avoid guilt-tripping or doom-scrolling fatigue; give supporters one realistic, high-leverage action per touchpoint.',
                channels: {
                    web: {
                        funnel: 'action',
                        kicker: 'Civic Action Center',
                        headline: 'Turn Outrage Into Protection: 3 Ways to Defend Due Process This Week',
                        copy: 'Public pressure works when it is organized and sustained. Join a rapid-response letter campaign, sign up as a trained community court observer, or host a neighborhood Know-Your-Rights workshop using our ready-to-run toolkit.',
                        cta: 'Take Action in 2 Minutes',
                        kpi: 'Action completions & volunteer onboarding sign-ups'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Public comment closes Thursday—add your voice for oversight',
                        kicker: 'Rapid-Response Action Alert',
                        headline: 'Federal Oversight Rules Need Public Backing Before Thursday Night',
                        copy: 'Agencies are legally required to review unique public comments before finalizing detention and privacy standards. Use our guided 3-minute builder to submit an individualized comment backed by verified field findings.',
                        cta: 'Submit Your Public Comment Now',
                        kpi: 'Unique public comments submitted & click-to-action rate'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Explainer Reel • Instagram / TikTok',
                        headline: 'Why Independent Oversight Matters—Explained in 60 Seconds',
                        copy: 'Legal headlines move fast, and jargon is often used to obscure accountability. Here is what changed this week, who it affects, and the single concrete action moving the needle right now.',
                        cta: 'Join the Rapid-Response List',
                        kpi: 'Shares, new follower conversions & SMS opt-ins'
                    }
                }
            },
            legalPolicy: {
                name: 'Policymakers & Legal Advocates',
                subtitle: 'Committee counsel, journalists & bar partners',
                emotionalHook: 'Constitutional precedent, verified evidence & reputational credibility',
                tone: 'Forensic, sober, citation-backed & strictly accurate',
                guardrail: 'Zero hyperbole or unverified claims; every allegation must trace cleanly to primary documentation, affidavits, or public records.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Documentation & Policy Archive',
                        headline: '2026 Field Documentation Report: Verified Patterns, FOIA Records & Model Reforms',
                        copy: 'Built from 1,400 verified interviews and public-records disclosures across 14 jurisdictions, this archive provides attorneys, journalists, and legislative counsel with searchable primary documentation and constitutional analysis.',
                        cta: 'Explore the Primary Evidence Archive',
                        kpi: 'Media citations, amicus references & report downloads'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: [Embargoed Brief] New FOIA findings on due-process compliance',
                        kicker: 'Legal & Press Briefing',
                        headline: 'Primary Findings and Model Statutory Safeguards Ahead of Hearing',
                        copy: 'Our legal research team obtained 3,200 pages of agency compliance audits showing measurable gaps in access to counsel. Below is a 1-page executive brief with direct links to redacted exhibits and witness contacts.',
                        cta: 'Access the Executive Brief & Exhibits',
                        kpi: 'Press pickups & congressional hearing citations'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Evidence Thread • LinkedIn / X',
                        headline: 'What 3,200 Pages of Newly Released Compliance Records Reveal',
                        copy: 'Read the key findings from our 18-month legal investigation—with full primary-source citations and bipartisan statutory recommendations linked in our archive.',
                        cta: 'Read the Full Legal Report',
                        kpi: 'Journalist/attorney reposts & research hub referrals'
                    }
                }
            },
            institutionalFunders: {
                name: 'Human Rights Funders',
                subtitle: 'Foundation officers & sustaining donors',
                emotionalHook: 'Long-horizon defense, courtroom victories & durable infrastructure',
                tone: 'Steadfast, transparent, impact-focused',
                guardrail: 'Never treat legal defense as a quick overnight win; communicate clearly how multi-year general operating support sustains courtroom endurance.',
                channels: {
                    web: {
                        funnel: 'stewardship',
                        kicker: 'Impact & Litigation Ledger',
                        headline: '19 Landmark Precedents Secured—Powered by Independent Sustaining Support',
                        copy: 'Defending fundamental rights takes legal rigor that lasts beyond a single news cycle. Review our 2026 docket outcomes, local legal-aid partner grants, and audited financial transparency report.',
                        cta: 'Review the 2026 Impact Ledger',
                        kpi: 'Major-donor inquiries & annual report reads'
                    },
                    email: {
                        funnel: 'stewardship',
                        subject: 'Subject: Court victory: Injunction upheld to protect 12,000 families',
                        kicker: 'Donor Victory Update',
                        headline: 'Your Sustaining Support Made Today’s Courtroom Win Possible',
                        copy: 'Eighteen months of quiet investigation, pro bono coordination, and community testimony paid off this morning when a federal court blocked the unlawful rule. Monthly supporters make it possible to stay in the fight from filing to final ruling.',
                        cta: 'Become a Monthly Rights Defender',
                        kpi: 'Sustainer conversion rate & 12-month donor retention'
                    },
                    social: {
                        funnel: 'trust',
                        kicker: 'Milestone Graphic • LinkedIn',
                        headline: '12,000 Families Protected. 19 Legal Precedents. Zero Corporate Funding.',
                        copy: 'Independent human rights advocacy stays fearless because everyday supporters fund the long game. See what our legal and community partners achieved together this year.',
                        cta: 'See Our 2026 Docket Results',
                        kpi: 'Donor referral traffic & organizational credibility mentions'
                    }
                }
            }
        }
    },

    animalWelfare: {
        title: 'Advancing Animal Welfare & Protection',
        category: 'environment',
        tags: ['pets', 'shelters', 'foster', 'wildlife', 'humane', 'livestock', 'rescue', 'vet'],
        sharedAnchor: 'Compassionate, science-backed standards protect companion animals, wildlife, and working animals while strengthening communities.',
        personas: {
            petAdopters: {
                name: 'Pet Parents & Local Adopters',
                subtitle: 'Shelters, fosters & everyday pet owners',
                emotionalHook: 'Joy, companionship & practical care that keeps pets in loving homes',
                tone: 'Warm, upbeat, compassionate & non-judgmental',
                guardrail: 'Avoid graphic cruelty imagery or shaming owners facing hardship; emphasize adoption joy, foster flexibility, and low-cost vet support.',
                channels: {
                    web: {
                        funnel: 'action',
                        kicker: 'Adopt, Foster & Pet Care Hub',
                        headline: 'Meet Local Pets Ready for Home—Plus Free Low-Cost Vet & Pet-Food Resources',
                        copy: 'Whether you have room for a lifelong companion or a two-week weekend foster, you can save a shelter life today. Browse real-time shelter profiles or locate sliding-scale clinics keeping beloved pets with their families.',
                        cta: 'Meet Adoptable Pets Near You',
                        kpi: 'Adoption/foster applications & pet-support resource lookups'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: Can you host a shelter dog for just one weekend?',
                        kicker: 'Community Foster Alert',
                        headline: 'Even a 48-Hour Sleepover Cuts Shelter Stress by Half',
                        copy: 'Studies show that a single weekend out of a kennel lowers cortisol levels in shelter dogs and helps staff learn how they behave in real homes—tripling their chances of adoption. We supply the food, crate, and leash.',
                        cta: 'Sign Up for a Weekend Foster',
                        kpi: 'Foster onboarding completions & shelter length-of-stay drop'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Happy Tail Video • Instagram / TikTok',
                        headline: 'Day 1 in the Shelter vs. Day 14 on the Living Room Couch',
                        copy: 'Watch Bruno go from shy kennel corners to full backyard zoomies thanks to a two-week foster family. Ready to be someone’s bridge home? Tap our bio to see local shelters needing weekend hosts.',
                        cta: 'Explore Weekend Fostering',
                        kpi: 'Shares, video completion & local shelter clicks'
                    }
                }
            },
            ruralStewards: {
                name: 'Rural Livestock & Wildlife Stewards',
                subtitle: 'Independent farmers, ranchers & rural vets',
                emotionalHook: 'Animal health, practical husbandry & fair market value for higher welfare',
                tone: 'Respectful, pragmatic, collaborative & non-preachy',
                guardrail: 'Never villainize rural agriculture; highlight independent producers leading humane, pasture-based care and practical disease prevention.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Higher-Welfare Producer Network',
                        headline: 'Practical Grants and Certification Support for Humane Family Farms',
                        copy: 'Independent producers who invest in healthier barns, pasture rotation, and low-stress handling deserve fair market returns—not impossible paperwork. Explore transition micro-grants, peer vet guides, and wholesale buyer directories.',
                        cta: 'Explore Producer Transition Grants',
                        kpi: 'Producer grant applications & technical guide downloads'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: New matching grants for pasture shelters & mobile vet units',
                        kicker: 'Rural Animal Health Brief',
                        headline: 'Funding Open for Practical Herd-Health & Pasture Upgrades',
                        copy: 'Applications are open for up to $15,000 in cost-share funding to support shaded pasture infrastructure, humane transport upgrades, and rural veterinary access across 14 states. Simple 2-page application inside.',
                        cta: 'View Grant Eligibility & Apply',
                        kpi: 'Completed producer applications & rural vet partner sign-ups'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Producer Spotlight • Facebook / YouTube',
                        headline: 'How One Third-Generation Dairy Cut Vet Costs by 30% With Pasture Upgrades',
                        copy: 'Better animal welfare and stronger farm economics go hand in hand. Tour Miller Creek Farm to see how low-stress barn design boosted herd health and local buyer demand.',
                        cta: 'Watch the 2-Minute Farm Tour',
                        kpi: 'Rural audience video views & peer-to-peer shares'
                    }
                }
            },
            localLawmakers: {
                name: 'Municipal & State Officials',
                subtitle: 'City councilors, shelter directors & state legislators',
                emotionalHook: 'Public safety, taxpayer efficiency & measurable shelter outcomes',
                tone: 'Solution-oriented, fiscally grounded & evidence-backed',
                guardrail: 'Pair humane ethics with municipal budget realities—show how spay/neuter and intake-diversion programs save city budgets money.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Municipal Policy & Model Ordinance Library',
                        headline: 'How Community Spay/Neuter and Pet-Retention Programs Cut Shelter Costs by 34%',
                        copy: 'Overcrowded municipal shelters strain city budgets and staff. Access peer-reviewed cost analyses, model pet-friendly housing ordinances, and state-level anti-cruelty enforcement toolkits.',
                        cta: 'Download Model Municipal Ordinances',
                        kpi: 'Policy toolkit downloads & municipal consultation requests'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: [Policy Brief] Cutting municipal shelter overcrowding while lowering costs',
                        kicker: 'State & Local Policy Memo',
                        headline: 'Proven Alternatives to High-Cost Shelter Intake',
                        copy: 'Cities that invest in temporary emergency boarding and affordable veterinary clinics keep 4 out of 5 at-risk pets with their families at a fraction of shelter-care costs. Review our 2-page fiscal summary ahead of budget season.',
                        cta: 'Read the Municipal Fiscal Brief',
                        kpi: 'Council office opens & policy briefing bookings'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Data Graphic • LinkedIn / X',
                        headline: '34% Lower Shelter Costs. 89% Live-Release Rate. Here’s How 12 Cities Did It.',
                        copy: 'Preventing pet surrender before it starts is both the most humane and most fiscally responsible municipal strategy. Explore our 2026 Municipal Welfare Playbook.',
                        cta: 'View the 2026 Playbook',
                        kpi: 'Civic official shares & municipal toolkit referrals'
                    }
                }
            },
            monthlySupporters: {
                name: 'Monthly Rescue Donors',
                subtitle: 'Individual animal lovers & disaster-response givers',
                emotionalHook: 'Direct life-saving rescue, emergency readiness & visible transformation',
                tone: 'Heartfelt, transparent, hopeful & gratitude-first',
                guardrail: 'Skip manipulative "sad song" guilt traps; celebrate resilience, transparent rescue budgets, and exactly what each monthly tier provides.',
                channels: {
                    web: {
                        funnel: 'stewardship',
                        kicker: 'Emergency Rescue & Impact Hub',
                        headline: 'Keeping Mobile Vet Vans and Disaster Rescue Teams Ready Before Storms Hit',
                        copy: 'When hurricanes or wildfires strike, our mobile rescue units deploy within 6 hours—evacuating shelters, reuniting lost pets, and delivering emergency supplies. See how monthly supporters keep every van stocked year-round.',
                        cta: 'Power the Rapid-Rescue Fleet',
                        kpi: 'Monthly donor conversion rate & average recurring gift'
                    },
                    email: {
                        funnel: 'stewardship',
                        subject: 'Subject: Update on the 38 flood-rescued pups you helped bring to safety',
                        kicker: 'Rescue Field Update',
                        headline: 'From Flooded Kennels to Warm Beds—All 38 Animals Are Safe',
                        copy: 'Thanks to our monthly rescue circle, our transport van reached two rural shelters before floodwaters closed the highway. Thirty-one pets are already in foster homes and seven were reunited with relieved families. See their recovery photos inside.',
                        cta: 'See the Full Recovery Gallery',
                        kpi: 'Donor retention rate & emergency-fund upgrade gifts'
                    },
                    social: {
                        funnel: 'trust',
                        kicker: 'Behind-the-Scenes Reel • Instagram / Facebook',
                        headline: 'Inside the Mobile Vet Van That Treated 1,200 Pets for Free This Year',
                        copy: 'No corporate gatekeepers—just veterinary teams and everyday monthly donors showing up where communities need care most. Take a 45-second tour of Van #3.',
                        cta: 'Join the Monthly Care Circle',
                        kpi: 'Social-to-donation conversions & video saves'
                    }
                }
            }
        }
    },

    musicArtists: {
        title: 'Musical Artist Protections & Fair Pay',
        category: 'creative',
        tags: ['music', 'royalties', 'streaming', 'ticketing', 'voice', 'ai', 'copyright', 'songwriters'],
        sharedAnchor: 'Music fuels culture and billion-dollar platforms—the songwriters, vocalists, and working musicians who create it deserve fair pay, consent, and transparency.',
        personas: {
            indieMusicians: {
                name: 'Independent & Touring Musicians',
                subtitle: 'Songwriters, session players & DIY bands',
                emotionalHook: 'Respect for the craft, sustainable livelihoods & practical rights protection',
                tone: 'Artist-first, candid, practical & jargon-free',
                guardrail: 'Never talk down to artists or over-promise quick payouts; deliver clear royalty checklists, contract red flags, and collective leverage.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Working Musician Rights Toolkit',
                        headline: 'Track Every Royalty Stream, Audit Streaming Splits, and Protect Your Voiceprint',
                        copy: 'Between streaming micro-payouts, venue merch cuts, and unauthorized AI voice clones, working musicians leave thousands on the table. Use our plain-English rights checklist, contract red-flag guide, and fair-pay petition hub.',
                        cta: 'Open the Artist Rights Toolkit',
                        kpi: 'Toolkit downloads & verified artist coalition sign-ups'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Don’t sign that sync or label rider before checking Clause 4',
                        kicker: 'Artist Rights Dispatch',
                        headline: 'New AI Voice-Cloning Clauses Are Showing Up in Standard Contracts',
                        copy: 'We reviewed 40 recent session and distribution agreements and found broad "synthetic likeness" buyouts buried in fine print. Download our 1-page opt-out addendum—and add your name to back federal voice-protection legislation.',
                        cta: 'Download the Contract Addendum',
                        kpi: 'Addendum downloads & artist petition signatures'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Breakdown Reel • Instagram / TikTok',
                        headline: 'Where Does Your $10.99 Streaming Subscription Actually Go?',
                        copy: 'Watch a 45-second visual breakdown of how a single streaming dollar splits across platforms, intermediaries, songwriters, and session players—and what fair user-centric reform would fix.',
                        cta: 'Join the Fair-Pay Artist Coalition',
                        kpi: 'Artist reshares, saves & coalition sign-ups'
                    }
                }
            },
            musicFans: {
                name: 'Everyday Music Fans',
                subtitle: 'Concertgoers, vinyl collectors & playlist listeners',
                emotionalHook: 'Keeping favorite bands touring, live venues open & authentic human music alive',
                tone: 'Passionate, celebratory, accessible & zero-guilt',
                guardrail: 'Don’t scold fans for using streaming apps; channel their love of music into ticket-fee reform, merch-fairness, and artist-first discovery.',
                channels: {
                    web: {
                        funnel: 'awareness',
                        kicker: 'Fan Action & Fair-Ticketing Guide',
                        headline: 'Love Live Music? Help Stop Hidden Junk Fees and Keep Working Bands on the Road',
                        copy: 'Rising junk ticket fees and predatory merch cuts are forcing the bands you love to cancel tours. See how transparent all-in ticketing and fairer streaming standards protect both your wallet and the artists on your playlists.',
                        cta: 'Back Fair Ticketing & Artist Pay',
                        kpi: 'Fan pledge completions & shareable pledge cards'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Why your $45 concert ticket turned into $78 at checkout',
                        kicker: 'Live Music Fan Alert',
                        headline: 'Your Favorite Artists Don’t See a Penny of Those Checkout Junk Fees',
                        copy: 'Lawmakers are weighing bipartisan all-in ticket pricing and anti-bot enforcement right now. Take 30 seconds to tell your representatives that fans deserve honest ticket prices and artists deserve fair tour economics.',
                        cta: 'Send a Message for Honest Ticketing',
                        kpi: 'Advocacy emails sent & fan list growth'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Shareable Carousel • Instagram / TikTok',
                        headline: '4 Simple Ways to Support Your Favorite Indie Band Without Spending Extra',
                        copy: 'From buying one Bandcamp Friday track to backing zero-merch-cut venues, small fan habits keep tours alive. Swipe and tag a band everyone needs to hear right now.',
                        cta: 'Take the Fair-Music Fan Pledge',
                        kpi: 'Comments, artist tags & organic reach'
                    }
                }
            },
            venueManagers: {
                name: 'Indie Labels, Venues & Managers',
                subtitle: 'Grassroots stages, booking agents & indie reps',
                emotionalHook: 'Healthy ecosystem economics, sustainable touring & fair licensing',
                tone: 'Industry-fluent, pragmatic & coalition-oriented',
                guardrail: 'Recognize that indie venues operate on razor-thin margins too; focus on shared wins against monopolies, bots, and opaque platforms.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Independent Music Ecosystem Hub',
                        headline: 'Building a Sustainable Middle Class for Independent Labels, Managers, and Venues',
                        copy: 'When touring costs spike and streaming economics squeeze emerging acts, the entire independent ecosystem suffers. Access our economic benchmarks, fair-merch venue pledge, and joint trade-coalition policy briefs.',
                        cta: 'Join the Independent Venue & Label Alliance',
                        kpi: 'Business/venue sign-ons & industry brief downloads'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Joint industry letter on ticketing competition & streaming transparency',
                        kicker: 'Industry Partner Briefing',
                        headline: 'Add Your Venue or Label to the 2026 Independent Music Coalition Letter',
                        copy: 'Over 340 independent venues, boutique managers, and indie labels have signed onto our joint policy framework calling for streaming audit transparency and secondary-ticketing guardrails. Review the 1-page text and add your imprint by Wednesday.',
                        cta: 'Co-Sign the Industry Letter',
                        kpi: 'Organizational co-signers & partner referrals'
                    },
                    social: {
                        funnel: 'trust',
                        kicker: 'Industry Scorecard • LinkedIn',
                        headline: '340+ Independent Venues & Labels Unite Around Transparent Music Economics',
                        copy: 'Independent music drives cultural innovation and local nightlife economies. Read our joint 2026 policy roadmap for fair ticketing, voice protection, and transparent royalties.',
                        cta: 'Read the Ecosystem Roadmap',
                        kpi: 'Industry executive shares & alliance inquiries'
                    }
                }
            },
            copyrightLawmakers: {
                name: 'Federal Copyright & Judiciary Staffers',
                subtitle: 'IP counsel, Judiciary aides & Copyright Office liaisons',
                emotionalHook: 'Protecting creative property rights, American exports & anti-fraud safeguards',
                tone: 'Statutorily precise, economic-first & bipartisan',
                guardrail: 'Avoid vague cultural nostalgia; frame artist protections around property rights, consumer fraud prevention (deepfakes), and U.S. creative-economy GDP.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Music Economy & IP Policy Hub',
                        headline: 'Protecting a $212B Creative Economy: Federal Standards for Voice, Likeness & Fair Royalties',
                        copy: 'Unauthorized AI voice cloning defrauds consumers and strips working creators of property rights. Review our constitutional analysis, state-by-state creative job tables, and model bipartisan legislative language.',
                        cta: 'Download the Federal IP Policy Brief',
                        kpi: 'Hill downloads & committee testimony requests'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: [Policy Memo] District music-economy jobs & federal voice-likeness bill',
                        kicker: 'Judiciary & IP Intelligence',
                        headline: 'Bipartisan Framework to Stop Unauthorized AI Voice Cloning Without Stifling Innovation',
                        copy: 'Ahead of next week’s subcommittee hearing, we summarized how narrow, consent-based federal likeness rights protect working vocalists and prevent consumer deception while preserving clear First Amendment safe harbors.',
                        cta: 'Open the 2-Page Legislative Memo',
                        kpi: 'Staffer opens & briefing requests'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Economic Card • LinkedIn / X',
                        headline: '2.5 Million U.S. Music Jobs Depend on Modern Consent and Copyright Rules',
                        copy: 'Protecting a musician’s voice and songs isn’t anti-tech—it’s basic property law for the digital era. See the state-by-state creative economy breakdown.',
                        cta: 'Explore the State Jobs Map',
                        kpi: 'Policy-beat shares & briefing clicks'
                    }
                }
            }
        }
    },

    visualArtistsAi: {
        title: 'Protecting Visual Artists from AI Scraping',
        category: 'creative',
        tags: ['ai', 'visual art', 'illustrators', 'photographers', 'copyright', 'scraping', 'licensing'],
        sharedAnchor: 'Human creativity is not free training fuel—visual artists deserve informed consent, clear attribution, and fair compensation before their work enters any AI dataset.',
        personas: {
            workingIllustrators: {
                name: 'Working Illustrators & Photographers',
                subtitle: 'Concept artists, editorial illustrators & photographers',
                emotionalHook: 'Control over one’s life work, practical defense tools & collective strength',
                tone: 'Empowering, technically accurate, grounded in studio reality',
                guardrail: 'Avoid fatalism ("AI already won") or unverified technical claims; share vetted portfolio-protection workflows, opt-out registries, and licensing leverage.',
                channels: {
                    web: {
                        funnel: 'action',
                        kicker: 'Artist Defense & Opt-Out Toolkit',
                        headline: 'Practical Steps to Shield Your Portfolio From Unauthorized AI Training Datasets',
                        copy: 'Your brushwork, lighting, and visual style took years to build—they shouldn’t be scraped in seconds without consent. Check whether your images appear in public training sets, add machine-readable opt-out metadata, and download client contract clauses.',
                        cta: 'Launch the Portfolio Protection Checklist',
                        kpi: 'Checklist completions, contract downloads & registry opt-ins'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: Copy-paste AI protection language for your next client contract',
                        kicker: 'Studio Rights Update',
                        headline: 'Protect Your Commissioned Art From Quiet AI Training Clauses',
                        copy: 'Several major agency contracts now include language allowing clients to feed delivered illustrations into internal generative models. Grab our vetted 3-sentence "Human Work & No-Training" rider reviewed by IP attorneys.',
                        cta: 'Get the Free Contract Rider',
                        kpi: 'Rider downloads & artist guild sign-ups'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Studio Carousel • Instagram / Bluesky',
                        headline: 'Before You Upload Your New Portfolio Piece: 4 Quick Protection Habits',
                        copy: 'From stripping permissive metadata to embedding Do-Not-Train headers and registering key works, here is a 2-minute studio workflow every visual artist can use today.',
                        cta: 'Download the Full Studio Guide',
                        kpi: 'Artist saves, reposts & toolkit visits'
                    }
                }
            },
            artPatrons: {
                name: 'Collectors, Readers & Art Fans',
                subtitle: 'Book buyers, print collectors & gallery visitors',
                emotionalHook: 'Authenticity, human craft & supporting real living artists',
                tone: 'Inviting, appreciative of craft & transparency-focused',
                guardrail: 'Focus on celebrating human artistry and honest labeling rather than angry internet policing.',
                channels: {
                    web: {
                        funnel: 'awareness',
                        kicker: 'Human-Made Verification & Directory',
                        headline: 'Know the Human Hands Behind the Art You Buy, Read, and Share',
                        copy: 'Art matters because a human lived through something to make it. Explore our curated directory of verified human illustrators, book-cover artists, and photographers—and back clear "Human-Made" disclosure standards.',
                        cta: 'Explore the Verified Human Artists Directory',
                        kpi: 'Directory referrals to artist shops & fan pledge sign-ups'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Why book covers and prints deserve honest "Human-Made" labels',
                        kicker: 'Art Lover Action Alert',
                        headline: 'Readers and Collectors Deserve Transparency About How Art Is Made',
                        copy: 'When mass-scraped synthetic prints flood online marketplaces without disclosure, both buyers and working artists lose. Sign our consumer transparency pledge urging major retail and publishing platforms to require clear AI-generation disclosures.',
                        cta: 'Sign the Creative Transparency Pledge',
                        kpi: 'Pledge signatures & subscriber forwards'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Process Reel • Instagram / TikTok',
                        headline: '42 Hours of Sketching, Ink, and Color—No Prompts Required',
                        copy: 'Watch illustrator Maya Lin-Torres take a book cover from thumbnail sketch to final gouache painting. Share this to celebrate real human craft and support consent-first AI rules.',
                        cta: 'Back Consent-First Artist Rights',
                        kpi: 'Video shares, saves & campaign hub clicks'
                    }
                }
            },
            creativeBuyers: {
                name: 'Art Directors & Brand Buyers',
                subtitle: 'Creative directors, publishers & agency legal leads',
                emotionalHook: 'Brand trust, copyright safety & risk-free ethical sourcing',
                tone: 'Strategic, commercially savvy & risk-aware',
                guardrail: 'Lead with copyright liability, brand-reputation risk, and distinctive visual equity—not moral lectures.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Ethical Sourcing & Brand Risk Guide',
                        headline: 'Why Consent-First Creative Sourcing Protects Brand Equity and Eliminates IP Risk',
                        copy: 'Unlicensed generative outputs cannot be reliably copyrighted and expose brands to public backlash and infringement suits. Download our procurement framework for hiring human visual talent and vetting ethical, licensed creative tools.',
                        cta: 'Download the Creative Procurement Guide',
                        kpi: 'Brand/agency downloads & ethical-sourcing charter sign-ons'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: [Executive Guide] Protecting your brand from AI copyright & PR risk',
                        kicker: 'Creative Leadership Brief',
                        headline: 'Your Brand’s Visual Identity Only Works If You Actually Own It',
                        copy: 'Leading publishers and mission-driven brands are adopting clear "Consent-First Creative Charters" that safeguard copyright ownership while signaling authenticity to audiences. Review our 1-page vendor vetting checklist inside.',
                        cta: 'Adopt the Consent-First Charter',
                        kpi: 'Agency charter commitments & webinar registrations'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Executive Insight • LinkedIn',
                        headline: 'Can Your Brand Copyright Its Own Campaign Visuals? Under Unlicensed AI, No.',
                        copy: 'Smart creative leaders aren’t gambling their brand reputation on scraped models. See how 60+ agencies and publishers are building transparent, human-first creative pipelines.',
                        cta: 'Read the Brand Risk Brief',
                        kpi: 'Creative-director shares & charter inquiries'
                    }
                }
            },
            ipPolicymakers: {
                name: 'IP Lawmakers & Regulators',
                subtitle: 'Copyright counsel, FTC/commerce aides & tech policy teams',
                emotionalHook: 'Fair licensing markets, dataset transparency & property-rights clarity',
                tone: 'Balanced, pro-market licensing, technically informed',
                guardrail: 'Position opt-in licensing and dataset disclosure as market-enabling rules that create healthy licensing commerce—not anti-innovation bans.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'AI & Copyright Policy Center',
                        headline: 'Consent, Credit, and Compensation: A Market-Based Framework for Ethical AI Training',
                        copy: 'Copyright law was built to reward human creators so creative industries thrive. Review our model dataset-transparency legislation, economic licensing studies, and Copyright Office filings showing how opt-in markets work at scale.',
                        cta: 'Read the Model Licensing Framework',
                        kpi: 'Policy brief downloads & agency docket citations'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: [Policy Brief] Why dataset disclosure is the prerequisite to fair AI licensing',
                        kicker: 'Tech & IP Policy Update',
                        headline: 'Artists Can’t Enforce Their Copyright If Training Datasets Stay Secret',
                        copy: 'Just as food labels enable informed markets, mandatory training-data disclosure allows creators and AI developers to negotiate clean, legal licensing deals. Our 2-page brief outlines practical, low-burden disclosure standards.',
                        cta: 'Review the 2-Page Disclosure Brief',
                        kpi: 'Hill staff opens & policy roundtable RSVPs'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Policy Infographic • LinkedIn / X',
                        headline: 'Innovation Doesn’t Require Scraping: How Licensed AI Training Markets Work',
                        copy: 'Clear dataset transparency and opt-in licensing protect visual creators while giving responsible AI companies legal certainty. Explore our 2026 IP Policy Roadmap.',
                        cta: 'Explore the IP Roadmap',
                        kpi: 'Tech-policy shares & whitepaper clicks'
                    }
                }
            }
        }
    },

    workerProtections: {
        title: 'Strengthening Worker Protections & Safety',
        category: 'rights',
        tags: ['labor', 'wages', 'osha', 'heat safety', 'small business', 'overtime', 'workplace'],
        sharedAnchor: 'When working people have safe workplaces, predictable schedules, and earned wages protected, families stabilize and local economies grow.',
        personas: {
            frontlineWorkers: {
                name: 'Frontline & Hourly Workers',
                subtitle: 'Warehouse, retail, hospitality & healthcare staff',
                emotionalHook: 'Respect on the job, safety for family & getting every dollar earned',
                tone: 'Direct, plain-spoken, mobile-first & protective',
                guardrail: 'Never assume desktop access or paid time off to attend meetings; keep tools fast on mobile, confidential, and crystal clear on retaliation protections.',
                channels: {
                    web: {
                        funnel: 'action',
                        kicker: 'Worker Rights & Wage Checkup',
                        headline: 'Check Your Overtime Pay, Heat-Safety Rights, and Retaliation Protections in 2 Minutes',
                        copy: 'Millions in earned overtime and break pay go unpaid every year because workplace rules are buried in dense legal code. Use our mobile-friendly state rights lookup to check your paycheck rules and find confidential worker centers.',
                        cta: 'Check Your Workplace Rights by State',
                        kpi: 'State lookup completions & confidential clinic referrals'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: Quick check: Is your employer following new summer heat-safety rules?',
                        kicker: 'Workplace Safety Alert',
                        headline: 'Water, Shade, and Paid Rest Breaks Aren’t Perks—They’re Safety Basics',
                        copy: 'As summer temperatures climb in warehouses and delivery routes, know what protections apply on your shift and how to document unsafe conditions safely without putting your job at risk. Printable 1-page guide attached.',
                        cta: 'Open the Mobile Heat-Safety Guide',
                        kpi: 'Mobile guide opens & peer shares'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Quick Explainer • TikTok / Instagram',
                        headline: '3 Paycheck Deductions That Are Illegal in Most States (Check Your Stub)',
                        copy: 'Working off the clock during closing tasks? Forced to pay for register shortages? Swipe through 3 common wage-theft traps and see how to calculate what you’re owed.',
                        cta: 'Use the Free Wage Checkup Tool',
                        kpi: 'Saves, shares & mobile tool visits'
                    }
                }
            },
            smallBizOwners: {
                name: 'Ethical Small Business Owners',
                subtitle: 'Main-street employers & independent operators',
                emotionalHook: 'Fair competition, retaining great staff & leveling the playing field',
                tone: 'Pragmatic, appreciative, business-smart',
                guardrail: 'Never paint all employers as villains; position strong labor standards as protection for honest small businesses being undercut by bad actors.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'High-Road Employers Network',
                        headline: 'Why Fair Wage Enforcement Protects Honest Small Businesses From Low-Road Competitors',
                        copy: 'When unscrupulous contractors misclassify workers or skip safety rules, responsible local businesses lose bids unfairly. Access plain-English compliance checklists, retention case studies, and our High-Road Business Coalition.',
                        cta: 'Join the High-Road Employers Network',
                        kpi: 'Small-business coalition sign-ons & compliance kit downloads'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Cutting staff turnover by 38% with predictable 2-week schedules',
                        kicker: 'Small Business Operations Brief',
                        headline: 'Better Workplace Standards Pay for Themselves in Lower Turnover',
                        copy: 'Replacing a trained hourly employee costs $3,500+ on average. See how local restaurants and contractors cut turnover by 38% using advance scheduling and paid sick time—plus our 1-page template to get started.',
                        cta: 'Download the Retention Playbook',
                        kpi: 'Playbook downloads & business-owner op-ed sign-ups'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Owner Story • LinkedIn / Facebook',
                        headline: '“Paying Fair and Posting Schedules Early Was the Best Business Decision I Made.”',
                        copy: 'Hear how a 24-person regional bakery doubled employee retention and boosted customer satisfaction—and why they back state wage-theft enforcement that levels the playing field.',
                        cta: 'Read the High-Road Case Study',
                        kpi: 'Business-owner shares & coalition inquiries'
                    }
                }
            },
            communityConsumers: {
                name: 'Everyday Consumers & Neighbors',
                subtitle: 'Shoppers, diners & local community supporters',
                emotionalHook: 'Fairness, community pride & supporting brands that treat people right',
                tone: 'Relatable, constructive & solutions-focused',
                guardrail: 'Pair spotlighting systemic abuses with positive local action so neighbors feel empowered rather than cynical.',
                channels: {
                    web: {
                        funnel: 'awareness',
                        kicker: 'Community Standards & Action Hub',
                        headline: 'Behind the Next-Day Delivery: How Safe Workplaces Keep Our Whole Community Strong',
                        copy: 'The people who stock our shelves, care for our elders, and deliver our packages are our neighbors. Explore our interactive community wage-impact map and back common-sense heat safety and paid-leave standards.',
                        cta: 'Sign the Safe-Workplaces Petition',
                        kpi: 'Petition conversions & local zip-code participation'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Stand with local delivery & warehouse workers before Monday’s vote',
                        kicker: 'Community Solidarity Alert',
                        headline: 'Basic Heat Protection Shouldn’t Wait Another Summer',
                        copy: 'City council is voting Monday on common-sense indoor heat and hydration standards for local warehouses and contractors. Add your name alongside 4,200 neighbors backing safe summer shifts.',
                        cta: 'Add Your Name Before Monday',
                        kpi: 'Click-to-petition rate & friend-to-friend shares'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Neighbor Spotlight • Instagram / Facebook',
                        headline: 'Every $1 Raised in Local Wages Flows Straight Back Into Neighborhood Shops',
                        copy: 'When working families have predictable hours and earned sick time, main-street restaurants, groceries, and schools all win. Share to back local worker standards.',
                        cta: 'See the Local Economic Impact',
                        kpi: 'Community shares & newsletter sign-ups'
                    }
                }
            },
            laborLawmakers: {
                name: 'Labor Committee Staffers',
                subtitle: 'State & federal labor policy advisors',
                emotionalHook: 'Workforce stability, reduced public-assistance strain & bipartisan safety metrics',
                tone: 'Empirical, fiscally grounded & legislative-ready',
                guardrail: 'Ground every policy pitch in OSHA/BLS data, taxpayer recovery from payroll fraud, and cross-sector employer endorsements.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Workforce & Enforcement Data Hub',
                        headline: 'Recovering $1.4B in Lost State Tax Revenue by Enforcing Worker Misclassification Laws',
                        copy: 'Payroll fraud doesn’t only hurt workers—it drains state unemployment and workers’-comp funds while penalizing compliant businesses. Explore state-by-state enforcement ROI models and draft statutory language.',
                        cta: 'Download the Enforcement ROI Report',
                        kpi: 'Policy report downloads & legislative inquiries'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: [Fiscal Note] How workplace heat standards cut ER & workers’-comp claims',
                        kicker: 'Labor & Workforce Policy Memo',
                        headline: 'Preventable Heat Injuries Cost Employers and Insurers Millions Each Summer',
                        copy: 'Ahead of next week’s workforce committee markup, we compiled multi-state workers’-comp data showing simple hydration and acclimatization rules cut heat-related ER claims by 41% with minimal compliance cost.',
                        cta: 'Read the 2-Page Fiscal Summary',
                        kpi: 'Committee staff opens & testimony invitations'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Policy Chart • LinkedIn / X',
                        headline: '41% Fewer Heat-Related Workers’-Comp Claims Under Basic Safety Standards',
                        copy: 'Prevention is cheaper than emergency rooms—for workers, employers, and state budgets alike. Full data breakdown in our 2026 Workforce Safety Brief.',
                        cta: 'View the 2026 Data Brief',
                        kpi: 'Policy community reposts & report clicks'
                    }
                }
            }
        }
    },

    foodSafety: {
        title: 'Modernizing Food Safety & Transparency',
        category: 'environment',
        tags: ['food', 'recalls', 'nutrition', 'fda', 'farmers', 'schools', 'pfas', 'labels'],
        sharedAnchor: 'Every family deserves clean, honestly labeled food backed by independent science, strong inspection standards, and fair support for growers.',
        personas: {
            groceryParents: {
                name: 'Parents & Everyday Shoppers',
                subtitle: 'Household meal planners & budget-conscious shoppers',
                emotionalHook: 'Protecting kids’ health without blowing the grocery budget',
                tone: 'Reassuring, practical, science-grounded & zero-shame',
                guardrail: 'Never induce food fear or imply families must buy expensive luxury groceries to eat safely; always offer affordable, practical swaps.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Shopper’s Food Safety Guide',
                        headline: 'Check Live Food Recalls, Decode Labels, and Shop Safely on Any Grocery Budget',
                        copy: 'Confusing "natural" claims and delayed recall alerts make grocery shopping harder than it should be. Search our independent ingredient database, set instant zip-code recall alerts, and explore budget-friendly clean staples.',
                        cta: 'Search the Food Safety Guide',
                        kpi: 'Database lookups, recall-alert sign-ups & return visits'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: 3 affordable pantry swaps + this week’s verified recall alerts',
                        kicker: 'Weekly Kitchen & Recall Brief',
                        headline: 'Clear, Calm Food Safety Updates You Can Read in 90 Seconds',
                        copy: 'Skip the social-media panic—here are this week’s two verified grocery recalls (with lot numbers), plus a plain-English guide to cutting heavy-metal exposure in everyday snacks without spending extra.',
                        cta: 'Check This Week’s Verified Recalls',
                        kpi: 'Weekly open rate, recall lookup clicks & list retention'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Grocery Aisle Carousel • Instagram / TikTok',
                        headline: 'What "Natural" on a Food Box Actually Means Legally (Spoiler: Almost Nothing)',
                        copy: 'Swipe through 4 quick label myths every shopper should know—and the 2 simple certifications that actually guarantee independent safety testing.',
                        cta: 'Get Free Recall Text Alerts',
                        kpi: 'Saves, parent-group shares & alert opt-ins'
                    }
                }
            },
            localFarmers: {
                name: 'Independent & Organic Growers',
                subtitle: 'Regional farms, co-ops & specialty crop producers',
                emotionalHook: 'Fair standards that reward clean practices without burying small farms in paperwork',
                tone: 'Practical, respectful of farming realities & supportive',
                guardrail: 'Distinguish clearly between industrial corporate shortcuts and small family growers; champion scale-appropriate testing support.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Grower Safety & Testing Resources',
                        headline: 'Scale-Appropriate Water Testing and Traceability Tools Built for Independent Farms',
                        copy: 'Clean food starts with healthy soil and transparent supply chains—but one-size-fits-all regulations hit small farms hardest. Access low-cost lab testing networks, plain-language FSMA checklists, and regional buyer connections.',
                        cta: 'Access the Small-Farm Safety Hub',
                        kpi: 'Checklist downloads & grower network sign-ups'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Cost-share funds open for on-farm water testing & cold storage',
                        kicker: 'Grower Policy & Grant Alert',
                        headline: 'Protect Scale-Appropriate Food Safety Rules in the Farm Bill',
                        copy: 'Independent growers shouldn’t shoulder the same compliance paperwork as mega-packers. Review our 1-page summary of proposed small-farm traceability exemptions and available regional testing grants.',
                        cta: 'Read the Grower Policy Summary',
                        kpi: 'Grower co-signers & grant toolkit clicks'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Field Profile • Facebook / YouTube',
                        headline: 'How Regional Food Hubs Help Small Farms Meet Hospital & School Safety Standards',
                        copy: 'Shared cold storage and pooled testing let family farms sell directly to local schools without red tape. Meet the co-op supplying 18 districts with fresh produce.',
                        cta: 'Explore Regional Food Hubs',
                        kpi: 'Grower shares & resource hub visits'
                    }
                }
            },
            schoolNutrition: {
                name: 'School & Community Nutrition Leads',
                subtitle: 'District food directors, dietitians & PTA health chairs',
                emotionalHook: 'Protecting children’s daily nutrition, allergen safety & clean cafeteria sourcing',
                tone: 'Collaborative, practical & procurement-ready',
                guardrail: 'Respect tight per-meal school reimbursement budgets; pair safety upgrades with turnkey vendor specs and grant leads.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Clean School Meals Toolkit',
                        headline: 'Turnkey Procurement Specs for Safer Packaging, Cleaner Produce, and Clear Allergen Tracking',
                        copy: 'School nutrition teams feed millions of kids on tight budgets every morning. Download ready-to-use RFP language for PFAS-free food trays, ultra-processed additive limits, and farm-to-school vendor vetting.',
                        cta: 'Download the School Procurement Kit',
                        kpi: 'District toolkit downloads & peer webinar sign-ups'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Ready-to-use RFP wording for PFAS-free cafeteria trays (cost-neutral)',
                        kicker: 'School Nutrition Director Brief',
                        headline: 'Switch to Safer Cafeteria Packaging Without Breaking Your Meal Budget',
                        copy: 'Twelve school districts pooled their purchasing power this year to phase out chemical-coated trays at zero added per-meal cost. Grab their exact bid specification sheet and supplier list inside.',
                        cta: 'Get the Bid Spec Sheet',
                        kpi: 'Spec downloads & district coalition joins'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'District Win • LinkedIn / Facebook',
                        headline: '12 School Districts Eliminated PFAS-Coated Lunch Trays at Zero Extra Cost',
                        copy: 'Smarter cooperative purchasing proves healthier, safer school meals are within reach for every district. Share with your local PTA or nutrition lead.',
                        cta: 'See How the Co-Op Worked',
                        kpi: 'Educator/PTA shares & toolkit referrals'
                    }
                }
            },
            fdaPolicy: {
                name: 'Public Health & Ag Staffers',
                subtitle: 'FDA/USDA oversight aides & public-health regulators',
                emotionalHook: 'Preventing costly outbreaks, closing GRAS loopholes & restoring public trust',
                tone: 'Scientific, sober, public-health oriented',
                guardrail: 'Anchor every claim in peer-reviewed toxicology, CDC outbreak cost estimates, and transparent agency-authority pathways.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Food Safety Science & Oversight Hub',
                        headline: 'Closing the Self-Affirmed GRAS Loophole and Modernizing Outbreak Traceability',
                        copy: 'Foodborne illness costs the U.S. economy $17.6B annually, while hundreds of food chemicals enter the market without independent FDA review. Access our peer-reviewed additive database, outbreak prevention models, and draft statutory fixes.',
                        cta: 'Review the 2026 Oversight Briefing',
                        kpi: 'Brief downloads, agency docket comments & press citations'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: [Public Health Memo] Closing chemical review gaps ahead of FDA markup',
                        kicker: 'Federal Food Policy Dispatch',
                        headline: 'Bipartisan Steps to Modernize Pre-Market Food Safety Review',
                        copy: 'Following recent infant-formula and heavy-metal investigations, voters across the political spectrum expect proactive food testing before products hit shelves. Attached is our 2-page technical memo on funding and statutory authority.',
                        cta: 'Open the Technical Policy Memo',
                        kpi: 'Hill/agency opens & briefing requests'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Science Chart • LinkedIn / X',
                        headline: '$17.6B a Year in Preventable Foodborne Illness—Why Traceability Modernization Pays Off',
                        copy: 'Faster recall tracking and independent pre-market chemical reviews protect families and reduce massive recall losses for responsible food makers. Read our 2026 Policy Scorecard.',
                        cta: 'Read the Food Safety Scorecard',
                        kpi: 'Public-health shares & report clicks'
                    }
                }
            }
        }
    },

    envJustice: {
        title: 'Advancing Environmental Justice',
        category: 'environment',
        tags: ['ej', 'clean air', 'climate', 'lead pipes', 'heat island', 'equity', 'frontline'],
        sharedAnchor: 'Clean air, safe drinking water, and climate-resilient neighborhoods are basic rights—not privileges determined by zip code.',
        personas: {
            frontlineResidents: {
                name: 'Frontline Neighborhood Residents',
                subtitle: 'Families living near industrial, heat-island or flood zones',
                emotionalHook: 'Health protection, being heard & tangible relief on their block',
                tone: 'Respectful, community-led, plain-spoken & transparent',
                guardrail: 'Never talk as outside saviors or reduce neighborhoods to tragedy statistics; center local leaders, practical health tools, and concrete wins.',
                channels: {
                    web: {
                        funnel: 'action',
                        kicker: 'Neighborhood Air, Water & Relief Hub',
                        headline: 'Check Your Block’s Air Quality, Free Lead-Pipe Replacement, and Cooling Rebates',
                        copy: 'Residents shouldn’t have to fight city hall alone to know what’s in their air and tap water. Enter your address to view live community air sensors, apply for free lead-service-line checks, and claim utility-bill relief.',
                        cta: 'Check Resources for Your Address',
                        kpi: 'Address lookups, free test kit requests & rebate sign-ups'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: Free water testing & AC filter pickup at the community center Saturday',
                        kicker: 'Neighborhood Health Update',
                        headline: 'Free Lead Water Kits and Clean-Air Filters Available This Weekend',
                        copy: 'Community volunteers and local health nurses are hosting a drop-in station this Saturday from 10 AM–2 PM—no ID or proof of income needed. Pick up a free home water test, HEPA air filters, and help filing utility credits.',
                        cta: 'See Saturday Pickup Details',
                        kpi: 'Event attendance & neighbor-to-neighbor forwards'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Local Alert Card • Facebook / Instagram',
                        headline: 'Living in a High-Heat Block? You May Qualify for a Free Home Weatherization Upgrade',
                        copy: 'Cooler summers and lower electric bills start with real neighborhood investment. Swipe for 3 city programs currently open to both renters and homeowners.',
                        cta: 'Check Eligibility in 60 Seconds',
                        kpi: 'Local shares, saves & mobile application starts'
                    }
                }
            },
            youthOrganizers: {
                name: 'Youth & Community Organizers',
                subtitle: 'Student leaders, civic fellows & neighborhood captains',
                emotionalHook: 'Collective power, leadership skills & shaping their own future',
                tone: 'Energizing, authentic, collaborative & action-first',
                guardrail: 'Avoid corporate "greenwashing" polish or tokenizing youth voices; provide real data tools, stipended opportunities, and clear campaign levers.',
                channels: {
                    web: {
                        funnel: 'action',
                        kicker: 'Community Organizing & Data Toolkit',
                        headline: 'Turn Community Air-Sensor Data Into Testimony City Hall Can’t Ignore',
                        copy: 'When neighborhoods own their own environmental data, public hearings change fast. Download our community air-monitoring starter guide, public-hearing testimony templates, and paid civic fellowship application.',
                        cta: 'Open the Organizing Toolkit',
                        kpi: 'Toolkit downloads, fellowship applications & local chapter launches'
                    },
                    email: {
                        funnel: 'action',
                        subject: 'Subject: Paid fall organizing fellowships + Thursday’s zoning board hearing',
                        kicker: 'Organizer Action Dispatch',
                        headline: '3 Minutes of Public Testimony Can Stop a New Diesel Warehouse Permit',
                        copy: 'The zoning board meets Thursday at 6 PM to vote on expanding truck routing beside two elementary schools. Sign up for a 3-minute speaking slot (virtual or in-person) using our shared fact sheet and carpool list.',
                        cta: 'Claim a Public Testimony Slot',
                        kpi: 'Public hearing speakers & volunteer turnout'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Youth Dispatch Reel • TikTok / Instagram',
                        headline: 'How 40 High Schoolers Mapped a 9-Degree Heat Gap—and Won 400 New Street Trees',
                        copy: 'Armed with handheld thermometers and a Saturday walk, students in Ward 7 proved where shade was missing and got city forestry funding redirected. Watch how they did it.',
                        cta: 'Start a Heat Map on Your Block',
                        kpi: 'Video shares, comments & organizer sign-ups'
                    }
                }
            },
            municipalPlanners: {
                name: 'City Planners & Health Officials',
                subtitle: 'Sustainability directors, transit planners & public-health leads',
                emotionalHook: 'Equitable infrastructure delivery, lower ER asthma burden & grant readiness',
                tone: 'Technical, collaborative, outcomes-driven',
                guardrail: 'Go beyond equity slogans—deliver GIS-ready vulnerability data, cost-benefit health math, and turnkey community co-design models.',
                channels: {
                    web: {
                        funnel: 'trust',
                        kicker: 'Equitable Infrastructure & GIS Hub',
                        headline: 'Targeting Urban Canopy, Flood Sensors, and Clean Transit Where Health ROI Is Highest',
                        copy: 'Directing resilience investments to historically overburdened census tracts cuts pediatric asthma ER visits by 24% and unlocks priority federal matching grants. Download our open GIS equity layers and co-design rubric.',
                        cta: 'Access Open Equity GIS Layers',
                        kpi: 'GIS dataset downloads & municipal partnership requests'
                    },
                    email: {
                        funnel: 'trust',
                        subject: 'Subject: [Planning Brief] Ready-to-use equity metrics for federal resilience grants',
                        kicker: 'Municipal Planning Intelligence',
                        headline: 'Strengthen Your Next Federal Infrastructure Application With Verified Community Data',
                        copy: 'Federal resilience grants increasingly reward documented community co-design and measurable pollution reduction. Our 2-page brief outlines plug-and-play metrics and community advisory structures already proven in 8 cities.',
                        cta: 'Download the Grant-Readiness Brief',
                        kpi: 'City-office opens & technical consultation bookings'
                    },
                    social: {
                        funnel: 'awareness',
                        kicker: 'Urban Planning Card • LinkedIn',
                        headline: '24% Fewer Pediatric Asthma ER Visits When Clean-Air Investments Target High-Burden Blocks',
                        copy: 'Equitable urban planning isn’t just fair—it delivers the highest public-health return per municipal dollar. Explore our open 2026 Resilience Playbook.',
                        cta: 'View the Municipal Playbook',
                        kpi: 'Planner/official reposts & playbook downloads'
                    }
                }
            },
            philanthropicPartners: {
                name: 'Equity & Climate Funders',
                subtitle: 'Climate foundations, impact investors & major donors',
                emotionalHook: 'Directing capital to grassroots leaders & durable community ownership',
                tone: 'Strategic, humble toward frontline wisdom & accountability-driven',
                guardrail: 'Avoid framing national intermediaries as the heroes; highlight how pass-through funding builds lasting neighborhood-owned power and resilience.',
                channels: {
                    web: {
                        funnel: 'stewardship',
                        kicker: 'Grassroots Climate Equity Portfolio',
                        headline: 'Moving 80% of Climate Resilience Dollars Directly Into Frontline Neighborhoods',
                        copy: 'Historically, less than 2% of environmental philanthropy reaches the communities facing the steepest pollution and flood risks. Review our transparent re-granting ledger, community-owned solar milestones, and 2026 outcomes.',
                        cta: 'Explore the 2026 Re-Granting Ledger',
                        kpi: 'Funder inquiries & multi-year grant commitments'
                    },
                    email: {
                        funnel: 'stewardship',
                        subject: 'Subject: 6 neighborhood resilience hubs built—and 100% community-governed',
                        kicker: 'Philanthropic Partner Report',
                        headline: 'When Frontline Leaders Set the Priorities, Solutions Last',
                        copy: 'Over the past 12 months, your flexible multi-year grant funded six solar-backed neighborhood cooling hubs, trained 45 paid local air-quality monitors, and leveraged $6.8M in public flood-mitigation funds. Full impact report inside.',
                        cta: 'Read the 2026 Impact Report',
                        kpi: 'Multi-year renewal rate & peer funder introductions'
                    },
                    social: {
                        funnel: 'trust',
                        kicker: 'Impact Milestone • LinkedIn',
                        headline: '6 Solar Cooling Hubs. 45 Paid Local Monitors. $6.8M in Public Funds Unlocked.',
                        copy: 'Trust-based philanthropy works when communities lead from day one. See how frontline neighborhood coalitions turned seed grants into permanent resilience infrastructure.',
                        cta: 'Explore the Frontline Impact Report',
                        kpi: 'Philanthropic leadership shares & partnership inquiries'
                    }
                }
            }
        }
    }
};