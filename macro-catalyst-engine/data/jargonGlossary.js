/**
 * PLAIN-CONVERSATIONAL ENGLISH JARGON DICTIONARY (50+ TERMS)
 * Used across the entire workbench to automatically power hover & tap tooltips
 * wherever financial, geopolitical, or hedge-fund jargon appears.
 */

export const JARGON_GLOSSARY = {
    'asymmetry': {
        title: 'Asymmetry (Asymmetric Bet)',
        plain: 'A setup where you stand to make a lot more money if you are right than you stand to lose if you are wrong.',
        whyCares: 'Great macro investors do not need to be right 90% of the time, they hunt setups where being right pays 3x to 5x while being wrong costs 1x.'
    },
    'backlog': {
        title: 'Order Backlog',
        plain: 'Signed customer orders a company has already won, but has not finished building or delivering yet.',
        whyCares: 'A giant, growing backlog tells Wall Street that future sales are already locked in and demand is outstripping factory supply.'
    },
    'capex': {
        title: 'Capex (Capital Expenditure)',
        plain: 'Big upfront money that companies or governments spend to build physical stuff, like factories, power plants, data centers, or ships.',
        whyCares: 'Following where Big Tech and governments are spending capex shows you which suppliers are about to get flooded with orders.'
    },
    'pick-and-shovel': {
        title: 'Pick-and-Shovel Play',
        plain: 'Selling the essential tools or parts to everyone chasing a boom, instead of trying to guess which single famous brand wins.',
        whyCares: 'During a gold rush, most miners go broke, the stores selling picks, shovels, and jeans make steady money from everyone.'
    },
    'economic moat': {
        title: 'Economic Moat',
        plain: 'A hard-to-copy advantage, like a monopoly, special patents, years-long permits, or high switching costs, that protects a company from rivals.',
        whyCares: 'Without a moat, high profits attract copycats who slash prices. With a moat, a company can keep raising prices for years.'
    },
    'margin of safety': {
        title: 'Margin of Safety',
        plain: 'Buying a stock well below what the business is actually worth so that even if your math is a little off, you are still protected.',
        whyCares: 'Coined by Ben Graham and championed by Warren Buffett, it is the seatbelt that keeps a good company bought at a bad price from hurting you.'
    },
    's-curve': {
        title: 'S-Curve (Technology Adoption Curve)',
        plain: 'The classic path new technology follows: slow in science labs, painfully slow in early trials, then sudden explosive mainstream growth once costs drop.',
        whyCares: 'Buying too early on the flat bottom burns years waiting; spotting the "knee" of the curve right before liftoff is where huge returns happen.'
    },
    "wright's law": {
        title: "Wright's Law",
        plain: 'A rule of thumb showing that every time humanity doubles how many units of a new tech it builds, the cost to make each one drops by a steady percentage.',
        whyCares: 'It explains why solar panels and batteries got 80%+ cheaper, and helps predict when robots, small reactors, or solid-state power become affordable.'
    },
    'catalyst stack': {
        title: '3-Leg Catalyst Stack',
        plain: 'Stacking three separate real-world events (like a new law, a cost drop, and a supply crunch) that together force Wall Street to re-price a stock.',
        whyCares: 'Just like an upset parlay, you want multiple clear, trackable triggers pushing in the same direction instead of relying on hope.'
    },
    'kill switch': {
        title: 'Kill Switch (Invalidation Rule)',
        plain: 'A clear, pre-written fact or number that proves your investment idea is wrong so you walk away instead of stubbornly holding a loser.',
        whyCares: 'Deciding what would change your mind BEFORE you buy protects you from falling in love with a story.'
    },
    'pre-mortem': {
        title: 'Red-Team Pre-Mortem',
        plain: 'Pretending it is five years from now and your investment completely flopped, then listing the three most realistic reasons why it failed.',
        whyCares: 'Visionary thinkers spot big ideas easily; a pre-mortem forces you to hunt your own blind spots before risking real cash.'
    },
    'p/e ratio': {
        title: 'P/E Ratio (Price-to-Earnings)',
        plain: 'How many dollars investors are paying today for every $1 of annual profit a company makes. A P/E of 20 means paying $20 for $1 of yearly profit.',
        whyCares: 'It is the quickest yardstick for whether a stock is cheap or pricey, though fast-growing or turnaround companies can look artificially high.'
    },
    'forward p/e': {
        title: 'Forward P/E',
        plain: 'The stock price divided by what Wall Street expects the company to earn over the next 12 months, rather than last year.',
        whyCares: 'Markets care more about where profits are heading than where they have been, especially when new factories or contracts are ramping up.'
    },
    'ev/ebitda': {
        title: 'EV/EBITDA',
        plain: 'Total company value (including its debt, minus its cash) divided by its core operating cash earnings before interest, taxes, and accounting write-offs.',
        whyCares: 'Hedge funds prefer this over P/E when comparing heavy industrial, steel, or energy companies that carry very different debt loads.'
    },
    'free cash flow': {
        title: 'Free Cash Flow (FCF)',
        plain: 'The real leftover cash sitting in the company bank account after paying all operating bills AND buying new equipment or factories.',
        whyCares: 'Accounting profits can be dressed up; real cash cannot. Positive free cash flow lets a company pay down debt, buy rivals, or survive recessions.'
    },
    'roic': {
        title: 'ROIC (Return on Invested Capital)',
        plain: 'How much yearly profit a company generates for every dollar of cash and debt invested into the business.',
        whyCares: 'One of the #1 metrics hedge funds check, a company earning 20%+ ROIC is a compounding machine; one earning 4% is barely treading water.'
    },
    'debt-to-equity': {
        title: 'Debt-to-Equity Ratio',
        plain: 'How much borrowed money a company owes compared to what the shareholders actually own outright.',
        whyCares: 'High debt works great in booms, but during a recession or high-interest-rate crunch, heavy debt can crush a stock or force bankruptcy.'
    },
    'beta': {
        title: 'Beta (Volatility Score)',
        plain: 'How wildly a stock bounces compared to the overall stock market. Beta 1.0 moves with the market; 1.8 swings 80% harder; 0.6 is calmer.',
        whyCares: 'Helps position-sizing: a Beta 2.2 stock can drop 20% on a normal bumpy week even when nothing is wrong with the business.'
    },
    '50-day moving average': {
        title: '50-Day Moving Average (50-DMA)',
        plain: 'The stock’s average closing price over the last 50 trading days (about 2.5 months), a smooth line showing its short-term trend.',
        whyCares: 'Analysts watch if a stock is way stretched above its 50-DMA (overheated) or pulling back right to it (a cleaner entry window).'
    },
    '200-day moving average': {
        title: '200-Day Moving Average (200-DMA)',
        plain: 'The stock’s average price over the last 200 trading days (almost a full year), Wall Street’s dividing line between a long-term uptrend and downtrend.',
        whyCares: 'Big institutional funds often buy when strong companies dip toward their 200-DMA and get cautious when stocks stay trapped below it.'
    },
    'rsi': {
        title: 'RSI (Relative Strength Index)',
        plain: 'A 0-to-100 momentum speedometer. Above 70 usually means a stock has sprinted too fast ("overbought"); below 30 means heavy panic selling ("oversold").',
        whyCares: 'Keeps you from buying right after a hype spike and helps spot calm pullback windows in great businesses.'
    },
    'short interest': {
        title: 'Short Interest',
        plain: 'The percentage of a company’s available shares that skeptical traders have borrowed and bet will go DOWN.',
        whyCares: 'High short interest (10%+) is a double signal: smart skeptics see a real flaw, OR if good news hits, shorts scramble to buy back and trigger a sharp rally.'
    },
    'insider sentiment': {
        title: 'Insider Buying / Sentiment',
        plain: 'Whether the company’s own CEO, CFO, and board members are buying shares with their own personal cash, or mostly selling.',
        whyCares: 'Executives sell stock for lots of boring reasons (taxes, buying a house), but they usually only buy with personal cash for one reason: they think it is cheap.'
    },
    'institutional ownership': {
        title: 'Institutional Ownership',
        plain: 'The slice of a company owned by giant pension funds, mutual funds, and hedge funds rather than everyday individual investors.',
        whyCares: 'Big institutions move prices over months, not minutes. Watching when funds start silently accumulating an overlooked sector is a major clue.'
    },
    'barbell strategy': {
        title: 'Barbell Strategy',
        plain: 'Splitting your money into two extremes, putting 80%–85% into rock-solid, cash-generating leaders and capping risky moonshots at 15%–20%, while skipping the fragile middle.',
        whyCares: 'Popularized by Nassim Taleb: it lets you chase massive 20-year upside without ever risking a wipeout.'
    },
    'convexity': {
        title: 'Convexity',
        plain: 'A fancy math word for "limited downside, huge upside", when good news helps you way more than bad news hurts you.',
        whyCares: 'If a stock is backed by government price floors on the downside but can triple if commercial scale hits, that payoff curve is convex.'
    },
    'goes': {
        title: 'GOES (Grain-Oriented Electrical Steel)',
        plain: 'Ultra-specialized magnetic steel folded inside the core of big power transformers so electricity moves efficiently without overheating.',
        whyCares: 'The U.S. has only one domestic producer of GOES, making it a hidden chokepoint behind data centers and electric grid upgrades.'
    },
    'feoc': {
        title: 'FEOC (Foreign Entity of Concern)',
        plain: 'A U.S. legal rule (mainly aimed at Chinese state-linked companies) that disqualifies supply chains using restricted materials from getting U.S. tax credits or grants.',
        whyCares: 'Forces automakers, utilities, and defense contractors to buy non-Chinese minerals and components, even if they cost more.'
    },
    'dpa': {
        title: 'DPA (Defense Production Act)',
        plain: 'A U.S. national-security law that lets the federal government directly fund factories, guarantee loans, or bump critical domestic supplies to the front of the line.',
        whyCares: 'When Washington uses DPA money on transformers, minerals, or ship modules, it acts like non-dilutive venture capital.'
    },
    'ppi': {
        title: 'PPI (Producer Price Index)',
        plain: 'Tracks what prices are doing at the factory wholesale level before goods reach everyday consumers.',
        whyCares: 'If transformer PPI is up 88% while order backlogs keep growing, suppliers have massive pricing power.'
    },
    'appropriated': {
        title: 'Appropriated vs. Authorized Money',
        plain: 'In Congress, "authorized" just means permission on paper; "appropriated" means the actual checkbook is open and real cash can be spent.',
        whyCares: 'Headlines celebrate authorizations, but stocks only earn real revenue once money is appropriated and awarded.'
    },
    'offtake agreement': {
        title: 'Offtake Agreement',
        plain: 'A binding contract where a big customer agrees in advance to buy a factory’s or refinery’s future output at an agreed price or price floor.',
        whyCares: 'Turns a risky science project into a bankable business because lenders can see guaranteed buyers lined up.'
    },
    'dilution': {
        title: 'Share Dilution',
        plain: 'When a cash-burning company prints and sells brand-new shares to stay alive, shrinking each existing stockholder’s slice of the pie.',
        whyCares: 'The #1 silent killer of early-stage 20-year tech bets, even if the tech succeeds, heavy dilution can wreck early investors.'
    },
    'hyperscaler': {
        title: 'Hyperscaler',
        plain: 'The handful of giant cloud and AI companies, like Microsoft, Amazon, Google, and Meta, that build massive football-field-sized data centers.',
        whyCares: 'Their $750B+ yearly capital spending wave is the primary engine driving demand for power grids, cooling, and nuclear electricity.'
    },
    'usv': {
        title: 'USV (Unmanned Surface Vessel)',
        plain: 'An autonomous, uncrewed sea drone boat that patrols oceans, tracks threats, or inspects undersea cables without a human crew onboard.',
        whyCares: 'Much cheaper and faster to mass-produce than billion-dollar warships, making them a top focus in the FY2027 defense budget.'
    },
    'smr': {
        title: 'SMR (Small Modular Reactor)',
        plain: 'A compact, factory-built nuclear power reactor designed to be shipped and assembled faster than massive old-school nuclear plants.',
        whyCares: 'Huge long-term potential for 24/7 data-center power, but most designs are still years from commercial revenue, making timing crucial.'
    },
    'ldes': {
        title: 'LDES (Long-Duration Energy Storage)',
        plain: 'Giant grid batteries (like iron-air, thermal, or flow systems) that store electricity for 10 to 100+ hours instead of just 2 to 4 hours.',
        whyCares: 'Essential shock absorber for keeping lights and AI servers running when wind and solar dip for days.'
    },
    'midstream': {
        title: 'Midstream Processing',
        plain: 'The middle step between digging raw rock out of the ground (upstream) and selling finished products (downstream), specifically chemical refining and separation.',
        whyCares: 'China’s real grip on critical minerals is not just mining; it controls ~90% of midstream refining, making ex-China refiners a prized chokepoint.'
    },
    'pullback': {
        title: 'Pullback / Drawdown',
        plain: 'A temporary dip in a stock’s price from a recent high. A "pullback" is usually a healthy 5%–15% breather; a "drawdown" is a deeper drop.',
        whyCares: 'Buying a great long-term winner during a normal pullback beats chasing it after a vertical spike.'
    },
    'market cap': {
        title: 'Market Cap (Market Capitalization)',
        plain: 'The total price tag to buy every single share of a company today (Share Price × Total Shares).',
        whyCares: 'Tells you how big the boat is, a $2B small-cap can double much faster than a $200B giant, but it also bounces way harder.'
    },
    'gross margin': {
        title: 'Gross Margin',
        plain: 'The percentage of every sales dollar left over after paying just the direct cost of making the product or service.',
        whyCares: 'Software companies often keep 70%+ gross margins; steelmakers might keep 10%–20%. Rising margins signal strengthening pricing power.'
    },
    'operating margin': {
        title: 'Operating Margin',
        plain: 'The slice of revenue left as profit after paying factory costs, worker salaries, R&D, and overhead, before interest and taxes.',
        whyCares: 'Shows how efficiently management actually runs the day-to-day business.'
    },
    'sector rotation': {
        title: 'Sector Rotation',
        plain: 'When big institutional investors shift money out of one crowded group of stocks (like software) and into another (like grid hardware or defense).',
        whyCares: 'Even a great story can sit flat for a year until big money actually rotates into its neighborhood.'
    },
    'valuation multiple': {
        title: 'Valuation Multiple',
        plain: 'A shorthand price tag comparing a stock’s price to its sales or profits (like 25x earnings). Higher multiples mean Wall Street expects huge future growth.',
        whyCares: 'When a stock is priced for perfection at 50x earnings, even a tiny hiccup can cause a steep drop.'
    },
    'consensus': {
        title: 'Market Consensus ("What Is Priced In")',
        plain: 'The mainstream story that almost every analyst and news anchor already agrees on, which means it is already baked into today’s stock price.',
        whyCares: 'You rarely get rich betting on what everyone already knows; big gains come when reality surprises the consensus.'
    },
    'cash runway': {
        title: 'Cash Runway',
        plain: 'How many months or years a young, unprofitable company can keep paying its bills with the cash it has on hand before running dry.',
        whyCares: 'If a futuristic company only has 14 months of cash runway, it will likely have to sell new shares (diluting you) soon.'
    },
    'pricing power': {
        title: 'Pricing Power',
        plain: 'A company’s ability to raise prices without losing customers, usually because buyers have no good alternative.',
        whyCares: 'Warren Buffett calls pricing power the single most important test when evaluating a business.'
    },
    'sympathy mover': {
        title: 'Sympathy Mover',
        plain: 'A stock that jumps or drops purely because a closely related company, customer, or rival announced big news.',
        whyCares: 'Understanding which tickers move each other stops you from getting blindsided when a stock drops on zero company news.'
    },
    'causal proxy': {
        title: 'Causal Proxy (Weather → Oil Logic)',
        plain: 'A measurable, real-world physical signal, like Gulf hurricane tracks, winter cold snaps, shipping-lane delays, or transformer waitlists, that causes a downstream commodity or stock price to move BEFORE quarterly earnings report it.',
        whyCares: 'Popularized in pop culture by Eduardo Saverin’s weather-to-oil-futures trade in The Social Network, hedge funds use causal proxies to spot real-world supply and demand shocks weeks ahead of Wall Street.'
    },
    'alternative data': {
        title: 'Alternative Data (Alt-Data)',
        plain: 'Non-financial real-world clues, like satellite weather maps, ship-tracking GPS, power-grid load meters, factory permit logs, or wholesale price indexes, used to predict business results before official financial reports come out.',
        whyCares: 'Every investor gets the same quarterly earnings report on the same day; alternative data gives you an early look at physical reality.'
    },
    'futures contract': {
        title: 'Futures Contract (Oil / Gas / Power Futures)',
        plain: 'A binding contract to buy or sell a physical commodity, like a barrel of crude oil, natural gas, or megawatt-hour of electricity, at a locked-in price on a specific future date.',
        whyCares: 'When a hurricane threatens Gulf rigs or a deep freeze hits Europe, futures prices jump immediately, pulling energy and utility stocks right behind them.'
    },
    'spot price': {
        title: 'Spot Price',
        plain: 'What a physical commodity (oil, natural gas, uranium, rare earths, electricity) costs if you buy it for immediate delivery RIGHT NOW, as opposed to months from now.',
        whyCares: 'Spiking spot prices above long-term averages signal an immediate physical shortage, often sparking sharp rallies in producers and refiners.'
    },
    'degree days': {
        title: 'Heating & Cooling Degree Days (HDD / CDD)',
        plain: 'The exact weather-math metric energy traders use to measure how much colder or hotter the weather is than a comfortable 65°F baseline, directly predicting how hard furnaces and air conditioners will run.',
        whyCares: 'A 10-day spike in winter Heating Degree Days across Europe or Texas can drain natural gas storage and send LNG and power stocks surging.'
    },
    'crack spread': {
        title: 'Refining Crack Spread',
        plain: 'The profit margin between buying raw crude oil and selling the refined gasoline, diesel, and jet fuel made from it.',
        whyCares: 'When storms shut down Gulf Coast refineries, crude oil might dip while gasoline/diesel jump, making refining margins explode for undamaged plants.'
    },
    'freight rate': {
        title: 'Ocean Freight & Container Rate Index',
        plain: 'What it costs right now to ship a cargo container or tanker across major sea lanes (like the Red Sea, Suez Canal, or Panama Canal).',
        whyCares: 'Spiking freight rates warn of global supply-chain choke points, inflation pressure, and urgent government demand for naval security and autonomous sea drones.'
    },
    'esg': {
        title: 'ESG (Environmental, Social & Governance)',
        plain: 'Wall Street’s standard checklist for judging corporate responsibility, though paid Wall Street ESG scores mostly measure financial risk TO the company, often missing real-world mental-health harm, propaganda, or oil lobbying.',
        whyCares: 'That is why our workbench uses a transparent 16-Factor Planet & Human Environment Score covering physical ecology, mental/emotional harm, and civic/information impact.'
    },
    'greenwashing': {
        title: 'Greenwashing',
        plain: 'When a company spends big money on glossy "eco-friendly" commercials and press releases while its actual core business keeps polluting or lobbying against clean rules.',
        whyCares: 'Checking real revenue mix and Senate lobbying spend cuts right through corporate PR spin.'
    },
    'attention economy': {
        title: 'Attention Economy (Attention Extraction)',
        plain: 'Business models, like ad-driven social media, that make money by keeping your eyeballs glued to a screen as long as possible, often by pushing outrage, anxiety, or endless scrolling.',
        whyCares: 'Even if a social-media giant has low smokestack pollution, extracting human focus and harming teen mental health is a real environmental cost.'
    },
    'dark patterns': {
        title: 'Dark Patterns (Manipulative Design)',
        plain: 'Sneaky app, website, or marketing tricks, like impossible-to-find cancel buttons, fake countdown timers, or addictive auto-play, designed to push people into choices they wouldn’t calmly make.',
        whyCares: 'Companies built on dark patterns face growing consumer backlash and sudden regulatory crackdowns.'
    },
    'regulatory capture': {
        title: 'Regulatory Capture',
        plain: 'When powerful companies spend millions lobbying politicians and regulators until the government referees start protecting the industry instead of protecting the public.',
        whyCares: 'We cross-check live Senate lobbying filings so you can see who is spending heavily to shape or block safety and climate rules.'
    },
    'externalities': {
        title: 'Negative Externalities (Hidden Costs)',
        plain: 'Real-world damage caused by a company, like polluted air, teen anxiety, or disinformation, that the company doesn’t have to pay for on its own accounting sheet, leaving society to pick up the tab.',
        whyCares: 'Spotting big hidden externalities helps you see both ethical trade-offs AND future lawsuit or regulation risks.'
    }
};

export const JARGON_ALIASES = {
    'p/e': 'p/e ratio',
    'pe ratio': 'p/e ratio',
    'fcf': 'free cash flow',
    'moat': 'economic moat',
    'moats': 'economic moat',
    '50-dma': '50-day moving average',
    '200-dma': '200-day moving average',
    'barbell': 'barbell strategy',
    'backlogs': 'backlog',
    'asymmetric': 'asymmetry',
    'pick-and-shovels': 'pick-and-shovel',
    'hyperscalers': 'hyperscaler',
    'usvs': 'usv',
    'smrs': 'smr',
    'pre-mortems': 'pre-mortem',
    'kill switches': 'kill switch',
    'offtake': 'offtake agreement',
    'offtakes': 'offtake agreement',
    'drawdown': 'pullback',
    'multiples': 'valuation multiple',
    'multiple': 'valuation multiple',
    'appropriations': 'appropriated',
    'alt-data': 'alternative data',
    'oil futures': 'futures contract',
    'futures': 'futures contract',
    'hdd': 'degree days',
    'cdd': 'degree days',
    'freight rates': 'freight rate',
    'causal proxies': 'causal proxy',
    'externality': 'externalities',
    'dark pattern': 'dark patterns'
};
