export const WINGS = [
  {
    "id": 1,
    "code": "WING 01",
    "title": "Your Money & Time",
    "subtitle": "Personal finance, debt gravity & investor psychology",
    "summary": "Before Wall Street or central banks make sense, you have to see how time, inflation, debt, and human panic reshape every dollar you earn."
  },
  {
    "id": 2,
    "code": "WING 02",
    "title": "Wall Street Plumbing",
    "subtitle": "Stock exchanges, hedge funds, bonds, options & leverage",
    "summary": "Pull back the curtain on how stocks actually get priced, who wins inside 2-and-20 hedge funds, why bonds drop when rates rise, and how leverage wipes accounts out."
  },
  {
    "id": 3,
    "code": "WING 03",
    "title": "The Boardroom Engine",
    "subtitle": "Financial statements, business valuation & capital stacks",
    "summary": "Step inside the company itself: learn why profitable businesses still go broke, how investors calculate what anything is worth, and who gets paid first in a sale or bankruptcy."
  },
  {
    "id": 4,
    "code": "WING 04",
    "title": "Nations & Global Flows",
    "subtitle": "Tax codes, social contracts, central banks & global trade",
    "summary": "Zoom all the way out: compare billionaire tax mechanics against European social-service states, pilot a central bank through inflation, and trace tariffs and currencies worldwide."
  }
];

export const MODULES = [
  {
    "id": "cash-vs-investing",
    "num": "01",
    "wing": 1,
    "title": "The Idle Cash Leak",
    "kicker": "Checking vs. HYSA vs. Index vs. Hedge Fund",
    "lead": "Nobody explains compound interest and early retirement contributions in plain English when you start out, which is why so many people barely contribute to their first retirement plan because they feel too young to care. Drag the levers to watch identical dollars take four wildly different paths.",
    "lenses": {
      "everyday": {
        "headline": "Cash feels safe, but inflation is a silent tax on standing still.",
        "body": "Checking accounts exist for bills and emergencies, not long-term wealth. A High-Yield Savings Account (HYSA) helps you tread water against inflation, while a low-cost Index Fund lets you own a slice of thousands of real businesses growing over decades.",
        "formula": "Real Growth \u2248 Account Return \u2212 Inflation \u2212 Annual Fees"
      },
      "mechanics": {
        "headline": "Compounding works on returns\u2014and against you on fees and taxes.",
        "body": "Using the Rule of 72 (72 \u00f7 return %), money at 8% doubles every ~9 years; at 0.05% in checking it takes 1,440 years. Notice how a 2-and-20 hedge fund charging 2% of assets + 20% of profits needs huge outperformance just to tie a 0.03% index fund after fees.",
        "formula": "Real Value = Nominal \u00d7 (1 + r)^t \u00f7 (1 + inflation)^t"
      },
      "boardroom": {
        "headline": "Capital allocation is always a trade-off between Liquidity, Real Return, and Tax Drag.",
        "body": "Household treasury management mirrors corporate treasury: hold 3\u20136 months of operating expenses in liquid, risk-free instruments (HYSA / T-Bills) to prevent forced liquidation during shocks, and deploy surplus long-duration capital into tax-advantaged compounding engines.",
        "formula": "Net Real CAGR = [(1 + r_nom \u2212 fee \u2212 tax_drag) / (1 + \u03c0)] \u2212 1"
      }
    },
    "boardroomQuestions": [
      "What is the exact opportunity cost in basis points of holding excess idle cash beyond our 6-month liquidity buffer?",
      "How does an unexpected Year-3 cash shock force distressed asset sales if we skip liquid reserves?",
      "Why does tax-wrapper location (Roth IRA vs. Traditional 401(k) vs. Taxable) alter ending wealth by 15%\u201330% without changing investment risk?"
    ],
    "watchLessons": [
      {
        "title": "Compound Interest & Saving vs. Investing Basics",
        "source": "Khan Academy \u2014 Finance & Capital Markets",
        "duration": "10 min lesson",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/interest-tutorial",
        "beforeWatch": "Notice why the curve stays stubbornly flat for the first 7\u201310 years, then suddenly goes nearly vertical\u2014most people quit right before the steep part starts.",
        "scenarioLabel": "Load 30-Yr Compounding Gap",
        "scenarioKey": "long-horizon"
      },
      {
        "title": "Why Fees & Inflation Quietly Destroy Returns",
        "source": "The Plain Bagel \u2014 Investing Fundamentals",
        "duration": "12 min",
        "url": "https://www.youtube.com/results?search_query=The+Plain+Bagel+how+fees+and+inflation+affect+investing",
        "beforeWatch": "Watch how a seemingly tiny 2% annual fee doesn't eat 2% of your ending wealth\u2014over 30 years it eats nearly half of your total compounding gain.",
        "scenarioLabel": "Load High-Inflation + Fee Drag",
        "scenarioKey": "inflation-shock"
      }
    ],
    "bsDetector": "Any savings account paying 0.05% while inflation runs at 3% isn't 'preserving your money'\u2014it is guaranteeing a ~2.95% purchasing-power loss every year.",
    "instinctCheck": {
      "prompt": "You have $15,000 saved and zero other cash. You might need $6,000 for a reliable car repair or rent gap within 12 months. Where should that first $6,000 live?",
      "options": [
        "Put all $15,000 into an S&P 500 Index Fund so none of it loses to inflation.",
        "Park the $6,000 emergency buffer in an FDIC-insured HYSA (earning ~4% with zero crash risk) and invest the remaining long-term $9,000.",
        "Leave all $15,000 in a 0.05% big-bank checking account just to be extra safe."
      ],
      "correct": 1,
      "explanation": "Matching time horizon to asset risk is rule #1 of personal and corporate finance. Short-term cash belongs in liquid HYSA/T-Bills so a sudden shock never forces you to sell stocks at a 30% loss."
    }
  },
  {
    "id": "debt-and-leverage",
    "num": "02",
    "wing": 1,
    "title": "Debt & Credit Gravity",
    "kicker": "APR traps, amortization & payoff vs. invest math",
    "lead": "Compound interest doesn't care which side you're on. At 24.9% APR, debt acts like quicksand; at a fixed 4% on an appreciating asset, it can act like a lever. See the exact crossover line.",
    "lenses": {
      "everyday": {
        "headline": "Paying off a 24% credit card is like finding a guaranteed, tax-free 24% investment.",
        "body": "When you only make minimum payments on high-interest debt, nearly every dollar pays yesterday's interest instead of shrinking what you owe. Adding even $100/month extra breaks the gravity well years earlier.",
        "formula": "Monthly Interest = Remaining Balance \u00d7 (APR \u00f7 12)"
      },
      "mechanics": {
        "headline": "Amortization front-loads interest; the Payoff vs. Invest decision is pure spread math.",
        "body": "If your debt APR is higher than your realistic after-tax investment return, paying down debt wins with zero risk. If your debt is fixed at 3.5%\u20134.5% while diversified investments average 7%\u20138% over decades, investing the extra cash typically builds higher net worth.",
        "formula": "Arbitrage Spread = Expected After-Tax Return \u2212 Debt APR"
      },
      "boardroom": {
        "headline": "Evaluate every liability by Cost of Debt, Collateral Quality, and Refinancing Risk.",
        "body": "CFOs distinguish productive leverage (low fixed-rate debt funding cash-flowing or appreciating assets) from toxic debt (floating-rate unsecured liabilities funding depreciating consumption). Notice how guaranteed debt extinguishment delivers infinite Sharpe ratio.",
        "formula": "Risk-Adjusted Hurdle: Pay Debt if r_debt > r_invest \u00d7 (1 \u2212 t_capgains)"
      }
    },
    "boardroomQuestions": [
      "At what exact interest-rate threshold does paying down debt beat deploying surplus cash into risk assets?",
      "Why does early mortgage amortization barely reduce principal during Years 1\u20137, and how does one extra payment per year bend the curve?",
      "How does keeping Credit Utilization under 10%\u201330% lower your lifetime cost of capital across mortgages and business loans?"
    ],
    "watchLessons": [
      {
        "title": "How Credit Cards, APR & Loan Amortization Actually Work",
        "source": "Khan Academy \u2014 Debt & Interest",
        "duration": "11 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/housing/mortgages-tutorial/v/introduction-to-mortgage-loans",
        "beforeWatch": "Watch how the exact same fixed monthly payment shifts from ~80% interest in Year 1 to ~95% principal near the end of the loan.",
        "scenarioLabel": "Load 24.9% Credit Card Trap",
        "scenarioKey": "cc-trap"
      },
      {
        "title": "Pay Off Debt vs. Invest: Finding the Crossover Point",
        "source": "The Plain Bagel \u2014 Debt Strategy",
        "duration": "9 min",
        "url": "https://www.youtube.com/results?search_query=The+Plain+Bagel+pay+off+debt+or+invest",
        "beforeWatch": "Notice why comparing a guaranteed debt interest rate against a volatile stock return requires adjusting for both taxes and risk.",
        "scenarioLabel": "Load 4.5% Low-Rate Loan vs. Invest",
        "scenarioKey": "low-rate-spread"
      }
    ],
    "bsDetector": "A 'low minimum monthly payment' isn't a favor from your lender\u2014it is mathematically engineered to keep your principal alive collecting interest for 15+ years.",
    "instinctCheck": {
      "prompt": "You receive a $3,000 bonus. You carry a $3,000 credit card balance at 23% APR and also want to invest in an index fund that historically averages ~8% per year. What is the strongest financial move?",
      "options": [
        "Invest the $3,000 in the index fund because the stock market always grows over time.",
        "Split it 50/50 so you're doing a little bit of both.",
        "Wipe out the 23% APR credit card immediately\u2014locking in a guaranteed, risk-free 23% annual return."
      ],
      "correct": 2,
      "explanation": "Even the greatest investors in history struggle to average 23% a year consistently. Eliminating 23% APR debt guarantees that return with zero volatility and zero taxes."
    }
  },
  {
    "id": "risk-and-psychology",
    "num": "03",
    "wing": 1,
    "title": "The Panic Simulator",
    "kicker": "20-year live crash replay & the cost of emotion",
    "lead": "Most investors don't lose money because markets fail\u2014they lose because scary headlines convince them to sell at the bottom and buy back after the recovery. Play 20 years of live headlines and see if you beat a calm robot.",
    "lenses": {
      "everyday": {
        "headline": "Volatility is the price of admission for long-term wealth.",
        "body": "Stock markets routinely drop 15%\u201335% every few years. Those drops feel terrifying in real time, yet every major diversified market crash in US history eventually recovered\u2014meaning the only way to lock in a permanent loss was panicking into cash.",
        "formula": "Behavior Gap = Fund Return \u2212 Average Investor Return (typically 1.5%\u20133%/yr)"
      },
      "mechanics": {
        "headline": "Asset allocation (Stocks vs. Bonds) controls drawdown depth and Sequence-of-Returns Risk.",
        "body": "Adding uncorrelated Bonds dampens crash depth so you can stay invested psychologically\u2014and gives you dry powder to rebalance by buying discounted stocks during panics.",
        "formula": "Portfolio Return = w_stocks \u00d7 r_stocks + w_bonds \u00d7 r_bonds + w_cash \u00d7 r_cash"
      },
      "boardroom": {
        "headline": "Risk management means designing a portfolio you won't abandon at maximum drawdown.",
        "body": "Institutional investment committees write Investment Policy Statements (IPS) BEFORE crises hit specifically to remove human discretion at peak fear. Notice how missing just the 10 best recovery days\u2014which cluster right next to the worst crash days\u2014halves 20-year returns.",
        "formula": "Max Drawdown = (Trough \u2212 Prior Peak) \u00f7 Prior Peak"
      }
    },
    "boardroomQuestions": [
      "Why do the stock market's single best rally days almost always occur during brutal bear markets when fear is highest?",
      "How does an automated rebalancing rule force you to sell high and buy low without relying on willpower?",
      "Why does a 50% crash require a +100% gain just to get back to even?"
    ],
    "watchLessons": [
      {
        "title": "Behavioral Finance & Why Humans Misread Risk",
        "source": "Yale Open Courses \u2014 Robert Shiller (Financial Markets)",
        "duration": "15 min segment",
        "url": "https://oyc.yale.edu/economics/econ-252",
        "beforeWatch": "Pay attention to how loss aversion makes a $1,000 drop feel roughly twice as painful as a $1,000 gain feels good\u2014driving panic sales at the exact wrong moment.",
        "scenarioLabel": "Load 2000\u20132020 Twin Crash Replay",
        "scenarioKey": "twin-crash"
      },
      {
        "title": "Asset Allocation & Diversification Explained",
        "source": "Khan Academy \u2014 Stocks, Bonds & Risk",
        "duration": "9 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/investment-vehicles-tutorial",
        "beforeWatch": "Watch how mixing two bumpy assets that move slightly differently creates a smoother ride than either asset alone.",
        "scenarioLabel": "Load Balanced 60/35/5 Mix",
        "scenarioKey": "balanced-mix"
      }
    ],
    "bsDetector": "Waiting until 'things feel calmer and safer' before buying back in guarantees you will pay much higher prices\u2014markets always rally months before the headlines turn cheerful.",
    "instinctCheck": {
      "prompt": "A sudden recession hits and your diversified index fund drops 32% in four months. You don't need this money for 15 years. What does history say is the worst possible move?",
      "options": [
        "Keep your regular monthly contributions running so you buy more shares while they're on sale.",
        "Sell everything into cash to 'wait out the storm' and plan to buy back once the economy feels healthy again.",
        "Rebalance by shifting a small slice from bonds into discounted stocks."
      ],
      "correct": 1,
      "explanation": "Selling into cash during a 32% drawdown turns temporary paper volatility into a permanent loss\u2014and almost nobody rings a bell telling you when to buy back in before the rebound."
    }
  },
  {
    "id": "how-stocks-work",
    "num": "04",
    "wing": 2,
    "title": "Inside the Stock Market",
    "kicker": "Order books, market makers, IPOs & market cap",
    "lead": "A stock ticker isn't a magic scoreboard\u2014it is simply the price of the very last handshake between a real buyer and a real seller. Submit orders into a live order book and watch price discovery happen.",
    "lenses": {
      "everyday": {
        "headline": "A share is a tiny slice of a real business, traded in a nonstop global auction.",
        "body": "When you buy Apple stock today, Apple doesn't get your money\u2014another investor selling their shares does. Apple only raised cash at its IPO. Every second, buyers post Bids (what they'll pay) and sellers post Asks (what they want).",
        "formula": "Company Value (Market Cap) = Share Price \u00d7 Total Shares"
      },
      "mechanics": {
        "headline": "Market orders eat liquidity and cause slippage; Limit orders set your price boundary.",
        "body": "Notice the Bid-Ask Spread in the order book below. Market Makers earn tiny fractions of a cent providing instant trades on both sides. When big news hits, sellers yank their Ask orders upward\u2014causing the price to gap instantly.",
        "formula": "Slippage = Average Fill Price \u2212 Quoted Midpoint Price"
      },
      "boardroom": {
        "headline": "Public equity markets aggregate forward expectations, liquidity depth, and cost of equity.",
        "body": "CFOs monitor stock liquidity, float, and institutional ownership closely: shallow order books raise volatility and widen spreads, increasing the company's equity risk premium when issuing shares for M&A or employee compensation.",
        "formula": "Enterprise Value = Market Cap + Total Debt \u2212 Cash"
      }
    },
    "boardroomQuestions": [
      "Why does a 10-for-1 stock split change a stock from $1,000 to $100 without making the company 1% cheaper?",
      "How does an illiquid order book turn a large institutional Market Order into an accidental 5% self-inflicted price spike?",
      "Why can a company announce record profits and still watch its stock fall 10% that afternoon?"
    ],
    "watchLessons": [
      {
        "title": "What It Actually Means to Buy a Company's Stock",
        "source": "Khan Academy \u2014 Stocks & Bonds",
        "duration": "10 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/stock-and-bonds/stocks-intro-tutorial/v/what-it-means-to-buy-a-company-s-stock",
        "beforeWatch": "Notice the strict difference between Primary Markets (raising cash for the business) and Secondary Markets (investors trading existing slices).",
        "scenarioLabel": "Trigger Big Market Buy Order",
        "scenarioKey": "big-market-buy"
      },
      {
        "title": "How Stock Exchanges, Bid-Ask Spreads & Market Makers Work",
        "source": "The Plain Bagel \u2014 Market Plumbing",
        "duration": "11 min",
        "url": "https://www.youtube.com/results?search_query=The+Plain+Bagel+how+does+the+stock+market+work+order+book",
        "beforeWatch": "Look for why 'zero-commission trading' still has a real hidden cost called the Bid-Ask Spread.",
        "scenarioLabel": "Trigger Surprise Earnings Beat",
        "scenarioKey": "earnings-beat"
      }
    ],
    "bsDetector": "Calling a $12 stock 'cheap' and a $400 stock 'expensive' is like calling a $3 slice of pizza cheaper than a $15 whole pie\u2014without knowing total share count (Market Cap), share price means nothing.",
    "instinctCheck": {
      "prompt": "Company A trades at $25/share with 400 million shares. Company B trades at $250/share with 20 million shares. Which company is actually worth more in total?",
      "options": [
        "Company B, because its share price is 10x higher.",
        "Company A ($10 billion Market Cap) is twice as large as Company B ($5 billion Market Cap).",
        "They are worth the exact same amount because both trade on the same exchange."
      ],
      "correct": 1,
      "explanation": "Market Cap = Price \u00d7 Shares. Company A = $25 \u00d7 400M = $10B. Company B = $250 \u00d7 20M = $5B. Always judge value by Market Cap and profits, never raw share price."
    }
  },
  {
    "id": "hedge-funds-and-funds",
    "num": "05",
    "wing": 2,
    "title": "The Wall Street Zoo",
    "kicker": "Index ETFs vs. Hedge Funds (2-and-20), PE & VC",
    "lead": "Why do hedge fund billionaires own yachts even when their clients barely beat an index fund? Step into a $1,000,000 Fund Arena to see how 2-and-20 fees, leverage, short selling, and VC power laws actually split the money.",
    "lenses": {
      "everyday": {
        "headline": "Wall Street has very different buckets\u2014and very different fee bills.",
        "body": "An Index ETF charges pennies (0.03%) to own the whole market. Active Mutual Funds charge more to try to pick winners. Hedge Funds can bet on stocks falling (Short Selling) and use borrowed money\u2014charging '2-and-20' fees that often hand managers a giant slice of the gains.",
        "formula": "2-and-20 Annual Fee = 2% of Total Fund + 20% of Annual Profits"
      },
      "mechanics": {
        "headline": "Fee asymmetry and Short Squeezes explain most Wall Street headlines.",
        "body": "When a Hedge Fund earns +14% gross, 2-and-20 cuts the investor down to ~9.6% net\u2014while the manager collects the 2% fee even in a losing year! Meanwhile, Short Selling flips normal risk upside down: max profit is +100%, while losses have no ceiling.",
        "formula": "Short P/L = Shares \u00d7 (Entry Price \u2212 Exit Price) \u2212 Borrow Fees"
      },
      "boardroom": {
        "headline": "Understand institutional capital pools: Public Index, Long/Short Alpha, LBO Private Equity, and Power-Law VC.",
        "body": "Every capital pool demands a different corporate playbook. Public index holders want durable long-term compounding; Hedge Funds chase near-term catalysts; Private Equity relies on EBITDA margin expansion + financial leverage (LBOs); Venture Capital requires asymmetric 20x+ category winners.",
        "formula": "Net Investor Alpha = Gross Alpha \u2212 Management Fee \u2212 Performance Carry"
      }
    },
    "boardroomQuestions": [
      "Why did Warren Buffett win his famous $1 million 10-year bet pitting a simple S&P 500 Index Fund against a basket of elite Hedge Funds?",
      "How does a Private Equity Leveraged Buyout (LBO) turn a modest 25% improvement in business value into a 100%+ gain for equity sponsors?",
      "Why does Venture Capital funding force startups to pursue blitzscaling instead of steady 10% annual profitability?"
    ],
    "watchLessons": [
      {
        "title": "How Hedge Funds Actually Work (Long/Short, Fees & Risk)",
        "source": "Patrick Boyle \u2014 Wall Street & Hedge Fund Mechanics",
        "duration": "14 min",
        "url": "https://www.youtube.com/results?search_query=Patrick+Boyle+how+do+hedge+funds+work",
        "beforeWatch": "Notice why most real hedge funds aren't trying to beat the S&P 500 in a roaring bull market\u2014they're trying to deliver smooth, uncorrelated returns for pensions.",
        "scenarioLabel": "Load 2008 Crash (-32% Market)",
        "scenarioKey": "crash-arena"
      },
      {
        "title": "Short Selling & Short Squeezes Explained Clearly",
        "source": "Khan Academy \u2014 Shorting Stock",
        "duration": "10 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/stock-and-bonds/shorting-stock/v/shorting-stock",
        "beforeWatch": "Watch how forced buying by panicked short sellers creates a self-feeding upward rocket (a short squeeze).",
        "scenarioLabel": "Trigger +250% Short Squeeze",
        "scenarioKey": "short-squeeze"
      }
    ],
    "bsDetector": "If a fund charges '2-and-20', the manager gets rich from the 2% fee on your assets even if they underperform a simple index fund for a decade\u2014always compare returns NET of all fees.",
    "instinctCheck": {
      "prompt": "A hedge fund manages $100M under a classic '2-and-20' fee structure. It earns a 12% gross return ($12M profit) in Year 1. Roughly how much goes to the fund manager vs. the investors?",
      "options": [
        "Manager keeps $2M; investors keep $10M.",
        "Manager takes $2M management fee + ~$2M performance fee (~$4M total, ~33% of all gains); investors keep ~$8M.",
        "Manager only gets paid if they beat the S&P 500."
      ],
      "correct": 1,
      "explanation": "Under classic 2-and-20 without a hurdle rate, the manager takes 2% of assets ($2M) plus 20% of the remaining profit ($2M)\u2014keeping a full third of the entire profit while investors bore 100% of the downside risk."
    }
  },
  {
    "id": "bonds-options-leverage",
    "num": "06",
    "wing": 2,
    "title": "Bonds, Options & Leverage",
    "kicker": "The Bond Seesaw, options as insurance & margin wipeouts",
    "lead": "Three tools run the machinery behind Wall Street: Bonds (the world's biggest market, larger than stocks), Options (insurance contracts often misused as lottery tickets), and Leverage (the amplifier that causes almost every financial blowup).",
    "lenses": {
      "everyday": {
        "headline": "Why 'safe' bonds fell in 2022\u2014and why borrowed leverage turns bumps into cliffs.",
        "body": "If you hold an older bond paying 3% interest and brand-new bonds suddenly pay 6%, nobody will pay full price for your old 3% bond\u2014so its price falls like a seesaw. Meanwhile, buying stocks with 4x borrowed leverage means a normal 25% market dip wipes out 100% of your cash.",
        "formula": "Bond Price Change \u2248 \u2212Duration \u00d7 Change in Interest Rates"
      },
      "mechanics": {
        "headline": "Duration governs bond sensitivity; Options create asymmetric payoffs; Margin enforces liquidation.",
        "body": "A 30-year bond has much higher Duration than a 2-year bond\u2014making it wildly sensitive to interest rate moves. A Call Option caps your max loss at the premium paid while keeping upside open, whereas Margin borrowing magnifies losses linearly until the broker forces a Margin Call.",
        "formula": "Equity Remaining = Portfolio Value \u2212 Borrowed Margin Debt"
      },
      "boardroom": {
        "headline": "Treasury desks manage Duration mismatch, Tail-Risk Hedging, and Debt Covenants.",
        "body": "Silicon Valley Bank collapsed in 2023 without holding bad credit\u2014it held safe US Treasuries with high Duration funded by short-term deposits, violating basic asset-liability matching when rates jumped +5%. Always stress-test interest-rate sensitivity and margin liquidity.",
        "formula": "Modified Duration = Macaulay Duration \u00f7 (1 + y/m)"
      }
    },
    "boardroomQuestions": [
      "How did holding 'risk-free' 10-year US Treasury bonds bankrupt Silicon Valley Bank when the Fed hiked rates in 2022\u20132023?",
      "Why do 80%+ of short-dated out-of-the-money options expire worthless even when the buyer guessed the general direction right?",
      "At 4x leverage, why does a 20% drop leave you with only 20% of your original equity\u2014triggering a forced Margin Call?"
    ],
    "watchLessons": [
      {
        "title": "Relationship Between Bond Prices and Interest Rates",
        "source": "Khan Academy \u2014 Bond Mechanics",
        "duration": "12 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/stock-and-bonds/bonds-tutorial/v/relationship-between-bond-prices-and-interest-rates",
        "beforeWatch": "Watch how the seesaw flips instantaneously when new market rates move above or below your bond's fixed coupon.",
        "scenarioLabel": "Simulate 2022 Rate Shock (+4% Jump)",
        "scenarioKey": "rate-shock"
      },
      {
        "title": "Options Explained Simply (Calls, Puts & Insurance vs. Gambling)",
        "source": "The Plain Bagel \u2014 Derivatives",
        "duration": "11 min",
        "url": "https://www.youtube.com/results?search_query=The+Plain+Bagel+options+trading+explained",
        "beforeWatch": "Notice how every option buyer needs TWO things to be right: the direction AND the exact timing before expiration.",
        "scenarioLabel": "Load 5x Margin Wipeout Test",
        "scenarioKey": "margin-wipeout"
      }
    ],
    "bsDetector": "'Safe government bonds can't lose money' is only true if you hold them all the way to maturity\u2014if you have to sell a 30-year bond early after rates spike, you can lose 30%+ overnight.",
    "instinctCheck": {
      "prompt": "You put $10,000 of your own cash into a trading account and borrow $40,000 on margin (5x total leverage = $50,000 position). The stock drops a completely routine 20% to $40,000. How much of YOUR $10,000 is left?",
      "options": [
        "$8,000 (down 20%, matching the stock).",
        "$5,000 (down 50%).",
        "$0 \u2014 the $10,000 drop wipes out 100% of your equity while you still owe the broker $40,000 (forced Margin Call)."
      ],
      "correct": 2,
      "explanation": "Debt never shrinks when your assets fall. On a $50,000 position funded with $40,000 of debt, a 20% drop ($10,000) comes 100% out of your $10,000 equity cushion\u2014instant wipeout."
    }
  },
  {
    "id": "three-statements",
    "num": "07",
    "wing": 3,
    "title": "The Three-Statement X-Ray",
    "kicker": "Income, Balance Sheet & Cash Flow \u2014 Profit \u2260 Cash",
    "lead": "Every company on Earth tells its story through three interlocking scoreboards. Click real business events at RoastCraft Coffee Co. to watch all three update simultaneously\u2014and see how a wildly 'profitable' company can still run out of cash and die.",
    "lenses": {
      "everyday": {
        "headline": "Profit on paper doesn't pay Friday's payroll\u2014cash in the bank does.",
        "body": "The Income Statement shows if you sold things for more than they cost. The Balance Sheet is a snapshot of what you own vs. owe today. The Cash Flow Statement tracks real dollars entering and leaving the checking account.",
        "formula": "Balance Sheet Golden Rule: Assets = Liabilities + Owner's Equity"
      },
      "mechanics": {
        "headline": "Working capital traps (Accounts Receivable & Inventory) separate Net Income from Operating Cash.",
        "body": "When RoastCraft sells $100k of coffee on 90-day payment terms, Revenue and Profit jump immediately\u2014yet Bank Cash increases by $0! Meanwhile, Depreciation cuts Net Income on paper while costing $0 in actual cash.",
        "formula": "Free Cash Flow = Operating Cash Flow \u2212 Capital Expenditures (CapEx)"
      },
      "boardroom": {
        "headline": "Cash Conversion Cycle & Earnings Quality are the CFO's true diagnostic dashboard.",
        "body": "Fast-growing businesses frequently suffer 'growth-induced insolvency' when receivable days (DSO) and inventory days (DIO) outpace payable days (DPO). Always reconcile Net Income to Operating Cash Flow before trusting headline earnings.",
        "formula": "Cash Conversion Cycle = DIO + DSO \u2212 DPO"
      }
    },
    "boardroomQuestions": [
      "If a company reports +$50M in Net Income but \u2212$30M in Operating Cash Flow for three straight years, what accounting red flags should you inspect first?",
      "Why does buying an $80,000 coffee roaster hit the Cash Flow Statement immediately but NOT show up as an $80,000 expense on today's Income Statement?",
      "How does Amazon achieve a negative Cash Conversion Cycle\u2014getting paid by customers weeks before paying its suppliers?"
    ],
    "watchLessons": [
      {
        "title": "Income Statement, Balance Sheet & Cash Flow Connected",
        "source": "Khan Academy \u2014 Accounting & Financial Statements",
        "duration": "13 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/accounting-and-financial-stateme",
        "beforeWatch": "Trace how a single number\u2014Net Income\u2014flows out of the Income Statement into both Retained Earnings on the Balance Sheet and the top line of the Cash Flow Statement.",
        "scenarioLabel": "Run 'Profitable Bankruptcy' Trap",
        "scenarioKey": "profitable-bankruptcy"
      },
      {
        "title": "How to Read Financial Statements Like an Executive",
        "source": "The Plain Bagel \u2014 Financial Statements 101",
        "duration": "12 min",
        "url": "https://www.youtube.com/results?search_query=The+Plain+Bagel+how+to+read+financial+statements",
        "beforeWatch": "Notice why seasoned analysts look at the Cash Flow Statement FIRST before getting excited about revenue growth.",
        "scenarioLabel": "Run Healthy Cash-Collecting Quarter",
        "scenarioKey": "healthy-quarter"
      }
    ],
    "bsDetector": "'Adjusted EBITDA' removes interest, taxes, depreciation, and sometimes stock pay\u2014Charlie Munger famously called it 'bullsh*t earnings' whenever companies use it to hide real cash burn.",
    "instinctCheck": {
      "prompt": "A fast-growing wholesaler ships $500,000 of goods to big-box stores that won't pay their invoices for 120 days, after paying $350,000 cash upfront to its factories. What shows up on today's statements?",
      "options": [
        "+$150,000 Profit AND +$150,000 Bank Cash right away.",
        "+$150,000 Accounting Profit on the Income Statement, but \u2212$350,000 Bank Cash outflow until customers actually pay.",
        "$0 Revenue and $0 Profit until the checks clear."
      ],
      "correct": 1,
      "explanation": "Under accrual accounting, revenue and profit are booked when goods ship\u2014even though cash hasn't arrived. If the company lacks a cash buffer or credit line to bridge those 120 days, it can go bankrupt while showing huge 'profits.'"
    }
  },
  {
    "id": "valuation-engine",
    "num": "08",
    "wing": 3,
    "title": "What Is Anything Worth?",
    "kicker": "DCF valuation, P/E multiples, ROIC & interest-rate gravity",
    "lead": "Whether you're valuing a corner bakery, a rental duplex, or a trillion-dollar software giant, one universal law rules them all: an asset is worth the present value of all the real cash it will produce over its lifetime.",
    "lenses": {
      "everyday": {
        "headline": "A dollar promised 10 years from now is worth much less than a dollar in your hand today.",
        "body": "Buying a business is like buying a money-printing machine. You ask three simple questions: How much real cash does it spit out each year? How fast will that cash grow? And how risky or long is the wait?",
        "formula": "Intrinsic Value = Sum of All Future Cash Flows Shrunk Back to Today"
      },
      "mechanics": {
        "headline": "Discounted Cash Flow (DCF) reveals why rising interest rates hammer high-growth stocks.",
        "body": "Because future cash flows are divided by (1 + Discount Rate)^Year, raising the discount rate from 7% to 11% barely dents next year's cash\u2014but slashes cash coming in Year 10 by a third! Compare a Steady Utility against a Hype Startup below.",
        "formula": "Present Value = FCF_t \u00f7 (1 + WACC)^t"
      },
      "boardroom": {
        "headline": "Value creation happens ONLY when Return on Invested Capital (ROIC) exceeds WACC.",
        "body": "Growth by itself doesn't create value\u2014if a business earns 6% ROIC while its capital costs 9% (WACC), every dollar it reinvests destroys shareholder wealth. CFOs compare reinvestment ROIC against share buybacks (when Price < Intrinsic Value) and dividends.",
        "formula": "Enterprise Value = \u03a3 [FCF_t / (1+WACC)^t] + [FCF_N(1+g) / (WACC\u2212g)] / (1+WACC)^N"
      }
    },
    "boardroomQuestions": [
      "Why did a 3% increase in interest rates in 2022 crush unprofitable software stocks by 60%\u201380% while cash-rich grocery chains barely blinked?",
      "When do stock buybacks create genuine value for long-term owners vs. destroy value by overpaying at market peaks?",
      "Why can a company with a P/E Ratio of 30 actually be cheaper than a dying company with a P/E Ratio of 9?"
    ],
    "watchLessons": [
      {
        "title": "Valuation in Four Lessons (DCF, Story & Numbers)",
        "source": "Aswath Damodaran \u2014 NYU Stern Valuation Course",
        "duration": "15 min",
        "url": "https://www.youtube.com/results?search_query=Aswath+Damodaran+valuation+in+four+lessons",
        "beforeWatch": "Notice Damodaran's golden rule: every valuation must connect a believable business STORY to four real levers\u2014growth, margin, reinvestment, and risk.",
        "scenarioLabel": "Load High-Growth SaaS Preset",
        "scenarioKey": "saas-growth"
      },
      {
        "title": "Present Value & Discounting Future Cash Flows",
        "source": "Khan Academy \u2014 Time Value of Money",
        "duration": "10 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/interest-tutorial/present-value/v/time-value-of-money",
        "beforeWatch": "Watch how the discount rate acts like gravity pulling distant promises back down to Earth.",
        "scenarioLabel": "Test +3% Rate Spike on Growth Stock",
        "scenarioKey": "rate-spike-dcf"
      }
    ],
    "bsDetector": "Whenever someone tells you a stock is 'cheap' solely because it fell 50% from its peak, ask: 'Cheap compared to what future Free Cash Flow?' A stock down 50% can still be wildly overpriced.",
    "instinctCheck": {
      "prompt": "Interest rates jump sharply from 2% to 6%. Which company's fair valuation gets hit hardest by the Discounted Cash Flow (DCF) math?",
      "options": [
        "A mature utility company paying steady cash dividends starting this quarter.",
        "A high-growth tech company whose big cash profits won't arrive until Years 7\u201315.",
        "Both drop by the exact same percentage."
      ],
      "correct": 1,
      "explanation": "Higher discount rates compound across time (1+r)^t. Cash arriving 10 years out gets discounted far more aggressively than cash arriving this year\u2014which is why 'long-duration' growth stocks swing violently with interest rates."
    }
  },
  {
    "id": "capital-structure",
    "num": "09",
    "wing": 3,
    "title": "Who Gets Paid First?",
    "kicker": "Debt vs. Equity, Cap Tables, Dilution & Exit Waterfalls",
    "lead": "How a company funds itself decides who wins in a boom\u2014and who walks away with $0 in a bust. Drag the Sale Price slider to watch money pour down the corporate waterfall from Senior Banks down to Founder & Employee Common Stock.",
    "lenses": {
      "everyday": {
        "headline": "Lenders get paid FIRST (capped upside); owners get whatever is left LAST (unlimited upside).",
        "body": "When a company sells or goes bankrupt, cash doesn't get split evenly. Banks with senior loans get 100% first, then bondholders, then preferred investors (like VCs), and finally founders and regular employees holding common stock.",
        "formula": "Payout Order: Senior Debt \u2192 Unsecured Bonds \u2192 Preferred Equity \u2192 Common Stock"
      },
      "mechanics": {
        "headline": "Liquidation Preferences & Debt Tax Shields reshape who actually makes money.",
        "body": "If VCs invested $40M with a 2x Liquidation Preference, they collect the first $80M of a sale before common shareholders see $1! Meanwhile, moderate Debt lowers corporate taxes because interest is tax-deductible (the Tax Shield).",
        "formula": "Annual Debt Tax Shield = Interest Expense \u00d7 Corporate Tax Rate"
      },
      "boardroom": {
        "headline": "Optimal Capital Structure balances WACC minimization against Financial Distress Risk.",
        "body": "Adding cheap tax-deductible debt lowers WACC and boosts Return on Equity (ROE) up to an inflection point\u2014beyond which credit spreads widen, covenants tighten, and distress risk destroys Enterprise Value.",
        "formula": "WACC = (E/V \u00d7 r_e) + (D/V \u00d7 r_d \u00d7 (1 \u2212 Tax Rate))"
      }
    },
    "boardroomQuestions": [
      "How can a startup sell for $60 million\u2014making headlines as a 'big exit'\u2014while employees with vested stock options receive $0?",
      "Why does Apple issue billions in corporate bonds even while sitting on tens of billions in cash?",
      "At what Debt-to-EBITDA ratio does the Debt Tax Shield stop helping and start threatening equity survival?"
    ],
    "watchLessons": [
      {
        "title": "Corporate Capital Structure, Debt vs. Equity & Bankruptcy",
        "source": "Khan Academy \u2014 Raising Capital",
        "duration": "11 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/stock-and-bonds/stocks-intro-tutorial/v/bonds-vs-stocks",
        "beforeWatch": "Pay attention to why bonds carry lower risk than stocks of the exact same company\u2014they sit higher up in the repayment line.",
        "scenarioLabel": "Load '$45M Startup Wipeout' Exit",
        "scenarioKey": "startup-trap"
      },
      {
        "title": "Venture Capital Cap Tables, Dilution & Liquidation Preferences",
        "source": "Y Combinator / Startup School \u2014 Cap Tables",
        "duration": "12 min",
        "url": "https://www.youtube.com/results?search_query=Y+Combinator+cap+tables+dilution+liquidation+preference+explained",
        "beforeWatch": "Watch how a 'participating preferred' or '2x liquidation preference' clause can quietly double-dip out of the founder/employee pool.",
        "scenarioLabel": "Load '$220M Home-Run Exit'",
        "scenarioKey": "homerun-exit"
      }
    ],
    "bsDetector": "A headline saying 'Startup X sold for $75 Million!' tells you nothing about whether employees got rich\u2014if the company raised $80M in preferred VC funding, common stockholders may get literally $0.",
    "instinctCheck": {
      "prompt": "A company has $30M in Senior Bank Debt, $40M in VC Preferred Stock (1x preference), and Common Stock owned by founders/employees. The company sells for $65M. How much do Common Stockholders receive?",
      "options": [
        "$25M, split proportionally across all shareholders.",
        "$0 \u2014 Senior Bank Debt takes $30M first, leaving $35M which goes entirely to VC Preferred Stock (still $5M short of their $40M preference).",
        "$35M, because founders control the board."
      ],
      "correct": 1,
      "explanation": "The waterfall is legally binding: Senior Debt ($30M) gets paid in full first, leaving $35M for Preferred Equity (owed $40M). Nothing reaches the Common Stock bucket."
    }
  },
  {
    "id": "taxes-and-social-contract",
    "num": "10",
    "wing": 4,
    "title": "The Tax Engine & Social Contract",
    "kicker": "Progressive brackets, Buy-Borrow-Die & global tax models",
    "lead": "Billionaires truly do not pay their fair share of taxes, governments quietly subsidize the wealthy at massive scale, and the self made billionaire myth collapses fast once you trace public rules and subsidies. Test the mechanics side by side to see how different public life looks when asset wealth is taxed like real work.",
    "lenses": {
      "everyday": {
        "headline": "Tax codes treat money earned by WORK completely differently from money earned by OWNING ASSETS.",
        "body": "Wages get taxed every single paycheck. Stock wealth is not taxed until sold, letting ultra wealthy owners live on cheap bank loans backed by shares while collecting government subsidies and paying lower effective rates than working households. Seeing the real math makes it obvious how differently our world would work if everyone paid a fair share.",
        "formula": "Effective Tax Rate = Total Taxes Paid \u00f7 True Economic Income"
      },
      "mechanics": {
        "headline": "Nations trade off lower taxes vs. broad public services\u2014funded largely via VAT & middle-class rates.",
        "body": "Compare the US (~27% tax-to-GDP) with Denmark (~46%) or Germany (~39%). European social democracies don't fund healthcare and free college solely from billionaires\u2014they pair high top rates with a 19%\u201325% VAT consumption tax and higher middle-income brackets, while cutting household out-of-pocket medical/tuition bills dramatically.",
        "formula": "Net Household Welfare = Take-Home Pay \u2212 Out-of-Pocket (Health + Edu + Care)"
      },
      "boardroom": {
        "headline": "Global tax strategy navigates Statutory vs. Effective Rates, Capital Mobility, and Tax Incidence.",
        "body": "Governments face real trade-offs: taxing immobile bases (property, VAT, payroll) raises reliable revenue, while steep corporate or wealth taxes face profit shifting, valuation disputes, and capital flight. CFOs optimize jurisdictional nexus, R&D credits, and capital structure around these exact rules.",
        "formula": "Economic Incidence \u2260 Legal Payer (Corporate & VAT taxes split across owners, workers & buyers)"
      }
    },
    "boardroomQuestions": [
      "Why does repealing the Stepped-Up Basis at death close the 'Buy-Borrow-Die' loop more cleanly than trying to value illiquid private assets every year?",
      "Why do Nordic social democracies maintain relatively competitive ~22% corporate tax rates while taxing personal consumption (VAT 25%) and wages heavily?",
      "How do progressive marginal brackets guarantee that earning $1 more NEVER reduces your net take-home pay?"
    ],
    "watchLessons": [
      {
        "title": "How Marginal Tax Brackets Actually Work (Myth Busted)",
        "source": "Khan Academy \u2014 Income Taxes",
        "duration": "8 min",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/taxes-topic/taxes/v/basics-of-us-income-tax-rate-schedule",
        "beforeWatch": "Watch how your income fills separate stacked buckets\u2014moving into a higher bracket NEVER taxes your earlier dollars at the higher rate.",
        "scenarioLabel": "Compare Surgeon vs. $10B Founder",
        "scenarioKey": "billionaire-xray"
      },
      {
        "title": "How Different Countries Tax & Spend (US vs. Europe OECD)",
        "source": "Marginal Revolution University \u2014 Public Finance",
        "duration": "11 min",
        "url": "https://mru.org/courses/principles-economics-microeconomics",
        "beforeWatch": "Look closely at the two columns: how much taxes take from a paycheck vs. how much families save on healthcare, childcare, and college.",
        "scenarioLabel": "Compare US vs. Denmark Social Contract",
        "scenarioKey": "denmark-model"
      }
    ],
    "bsDetector": "Two opposite myths fail the math test: (1) 'Getting a raise into a higher bracket means taking home less pay' (false\u2014brackets are marginal), and (2) 'Europe pays for free college solely by taxing billionaires' (false\u2014broad 20%\u201325% VAT and middle-class taxes do the heavy lifting).",
    "instinctCheck": {
      "prompt": "A founder owns $2 billion in company stock that rises by $200 million this year. They sell $0 of stock, take a $1 salary, and borrow $15 million from a bank using their stock as collateral to fund their lifestyle. Under current US rules, how much federal income tax do they owe on that $15M loan?",
      "options": [
        "37% ordinary income tax (~$5.55M).",
        "20% long-term capital gains tax ($3.0M).",
        "$0 \u2014 borrowed loan proceeds are not counted as taxable income, and unrealized stock gains are not taxed until sold."
      ],
      "correct": 2,
      "explanation": "That is the heart of 'Buy, Borrow, Die': unrealized gains aren't taxed until sold, loans aren't income, and under Stepped-Up Basis at death, the estate can pay off the loans without ever paying capital gains tax on decades of growth."
    }
  },
  {
    "id": "central-banks-and-fed",
    "num": "11",
    "wing": 4,
    "title": "The Central Bank Cockpit",
    "kicker": "Pilot the Fed through inflation, recessions & QE",
    "lead": "Take the Chair's seat at the Federal Reserve for 8 quarters. Pull the Policy Interest Rate and QE/QT levers to tame inflation without crashing the job market\u2014while wrestling with the real-world 6-to-12-month policy lag.",
    "lenses": {
      "everyday": {
        "headline": "The Central Bank sets the price of borrowing to keep prices stable AND keep people employed.",
        "body": "When prices surge (Inflation), the Fed hikes interest rates to make mortgages, car loans, and business loans pricier so spending cools off. When a recession hits, it slashes rates (or prints bank reserves via Quantitative Easing) to jump-start borrowing and hiring.",
        "formula": "Dual Mandate Target: ~2.0% Inflation + ~4.0%\u20134.5% Unemployment"
      },
      "mechanics": {
        "headline": "Commercial banks create most money when they issue loans\u2014and Fed policy hits with a brutal lag.",
        "body": "Contrary to textbook myths, private banks don't just lend out old deposits\u2014approving a $400k mortgage creates $400k of brand-new checking deposits! Hiking rates slows new loan creation, cools demand 2\u20134 quarters later, and often inverts the Yield Curve.",
        "formula": "Real Policy Rate = Federal Funds Rate \u2212 Core Inflation"
      },
      "boardroom": {
        "headline": "Monetary regime shifts drive corporate refinancing risk, credit spreads, and WACC across every industry.",
        "body": "CFOs watch the 2s10s Yield Curve and Real Policy Rate like hawks: when the Fed keeps Real Rates deeply positive (+2%+) to break entrenched inflation expectations, floating-rate borrowers face rapid interest-coverage compression and credit tightening.",
        "formula": "Taylor Rule Guide: r* \u2248 Inflation + 0.5(Inflation \u2212 2%) \u2212 0.5(Unemp \u2212 4.2%) + 2%"
      }
    },
    "boardroomQuestions": [
      "Why is fighting 1970s-style Stagflation (high inflation + high unemployment simultaneously) the hardest nightmare a Central Bank can face?",
      "Why did cutting rates too early in the 1970s trigger a second, even worse wave of inflation?",
      "How does Quantitative Easing (QE) inflate stock and housing prices faster than it raises everyday grocery prices?"
    ],
    "watchLessons": [
      {
        "title": "How The Economic Machine Works (Credit Cycles & Central Banks)",
        "source": "Ray Dalio \u2014 30-Minute Animated Classic",
        "duration": "31 min",
        "url": "https://www.youtube.com/watch?v=PHe0bXAIuk0",
        "beforeWatch": "Watch how credit creates spending booms\u2014and why 'one person's spending is another person's income' causes recessions to spiral when everyone stops borrowing at once.",
        "scenarioLabel": "Load 2022 Inflation Surge Mission",
        "scenarioKey": "inflation-2022"
      },
      {
        "title": "How the Federal Reserve Controls Interest Rates & Money",
        "source": "Federal Reserve Education / Marginal Revolution University",
        "duration": "10 min",
        "url": "https://mru.org/courses/principles-economics-macroeconomics/monetary-policy-and-the-fed",
        "beforeWatch": "Notice why the Fed controls short-term overnight rates directly, while bond markets decide long-term 10-year and 30-year mortgage rates based on future expectations.",
        "scenarioLabel": "Load 1970s Stagflation Nightmare",
        "scenarioKey": "stagflation-70s"
      }
    ],
    "bsDetector": "'The Fed just prints paper bills in a basement' is outdated\u2014modern money expands mostly through commercial bank loans and electronic reserves, which is why interest rates govern the entire credit faucet.",
    "instinctCheck": {
      "prompt": "Inflation has jumped to 7.5% while unemployment is a tight 3.6%. What is the classic textbook Central Bank move\u2014and what is its unavoidable side effect?",
      "options": [
        "Slash interest rates to 0% so mortgages get cheaper for families.",
        "Raise interest rates above inflation (positive real rate) to cool borrowing and demand\u2014accepting slower growth and higher unemployment risk.",
        "Launch massive Quantitative Easing to buy up corporate bonds."
      ],
      "correct": 1,
      "explanation": "Breaking high inflation requires positive real interest rates to slow credit growth and anchor expectations. The painful trade-off is cooler hiring, higher mortgage payments, and recession risk if overdone."
    }
  },
  {
    "id": "international-finance",
    "num": "12",
    "wing": 4,
    "title": "The Global Money Web",
    "kicker": "FX rates, tariffs, carry trades & US Dollar reserve power",
    "lead": "Pull a single policy lever in Washington, Tokyo, or Brussels and watch shockwaves ripple across five continents. Test how interest-rate gaps, tariffs, and risk panics move exchange rates, consumer prices, and emerging-market debt.",
    "lenses": {
      "everyday": {
        "headline": "A 'strong dollar' isn't automatically good or bad\u2014it creates instant winners and losers.",
        "body": "When the US Dollar gets stronger, your vacation to Europe and imported TVs get cheaper\u2014but American factories selling goods overseas look more expensive to foreign buyers. Meanwhile, a Tariff acts like a border tax paid by the US importer and largely passed onto shoppers.",
        "formula": "Balance of Payments: Current Account (Trade) + Capital Account (Investment) \u2248 0"
      },
      "mechanics": {
        "headline": "Interest rate differentials drive FX flows, Carry Trades, and Emerging Market debt crises.",
        "body": "Capital chases higher interest rates. When the US Fed hikes rates far above Japan or Europe, global money floods into US Dollars\u2014powering the Yen Carry Trade and squeezing developing nations that borrowed in USD while collecting local-currency taxes.",
        "formula": "Local Debt Burden = USD Debt \u00d7 (Local Currency per USD Exchange Rate)"
      },
      "boardroom": {
        "headline": "Multinational CFOs hedge FX translation risk, tariff pass-through, and sovereign currency mismatches.",
        "body": "Because the US Dollar serves as the Global Reserve Currency (~58% of central bank reserves and ~88% of FX trades), the US enjoys 'Exorbitant Privilege'\u2014recycling its Trade Deficit right back into cheap Treasury financing. For multinationals, unhedged FX swings can erase an entire year's operating margin.",
        "formula": "Real Exchange Rate = Nominal FX \u00d7 (P_domestic \u00f7 P_foreign)"
      }
    },
    "boardroomQuestions": [
      "Why does a US Trade Deficit mechanically mean foreign nations are investing hundreds of billions of dollars right back into US Treasuries, stocks, and factories?",
      "How did a tiny +0.25% rate hike by the Bank of Japan in August 2024 briefly trigger a global stock panic via the Yen Carry Trade unwind?",
      "Why can an Emerging Market nation default on USD-denominated debt even when its local economy is still growing?"
    ],
    "watchLessons": [
      {
        "title": "Exchange Rates, Balance of Payments & Trade Deficits",
        "source": "Marginal Revolution University \u2014 International Finance",
        "duration": "12 min",
        "url": "https://mru.org/courses/principles-economics-macroeconomics/exchange-rates",
        "beforeWatch": "Notice why running a trade deficit does NOT mean money is vanishing out of the country\u2014watch the Capital Account mirror image.",
        "scenarioLabel": "Simulate 25% Broad Tariff Shock",
        "scenarioKey": "tariff-shock"
      },
      {
        "title": "Why the US Dollar Rules Global Finance (Exorbitant Privilege)",
        "source": "Patrick Boyle / International Macro",
        "duration": "14 min",
        "url": "https://www.youtube.com/results?search_query=why+is+the+US+dollar+the+global+reserve+currency+explained",
        "beforeWatch": "Watch how the dollar's reserve status lowers US borrowing costs\u2014while exporting sudden dollar squeezes to emerging economies whenever the Fed hikes.",
        "scenarioLabel": "Trigger Carry Trade & EM Debt Squeeze",
        "scenarioKey": "em-squeeze"
      }
    ],
    "bsDetector": "'Foreign countries pay our tariffs' fails basic customs accounting\u2014the US importing company writes the check to US Customs at the port, and studies consistently show domestic businesses and shoppers absorb the bulk of the cost.",
    "instinctCheck": {
      "prompt": "An emerging-market country borrows $10 billion in US Dollars to build power plants, while collecting taxes in its local currency. The US Fed hikes rates sharply and the local currency falls 33% against the Dollar. What happens to that country's debt burden?",
      "options": [
        "It stays unchanged because the interest rate on the loan was fixed.",
        "It becomes 50% heavier overnight in local-currency terms\u2014creating a severe Sovereign Debt crisis even if the country didn't borrow a single extra dollar.",
        "It shrinks by 33% because the US Dollar is stronger."
      ],
      "correct": 1,
      "explanation": "If a currency drops 33% (e.g., from 1.0 to 1.5 local units per USD), every $1 of USD debt now requires 50% more local tax revenue to repay. This 'Original Sin' currency mismatch triggers most emerging-market crises."
    }
  }
];

export function getModuleById(id) {
    return MODULES.find(m => m.id === id) || MODULES[0];
}

export function getModulesForWing(wingId) {
    return MODULES.filter(m => m.wing === Number(wingId));
}
