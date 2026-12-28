export const COUNTRIES_MONEY = [
    {
        id: 'jp', country: 'Japan', code: 'JPY', symbol: '¥', fallbackRate: 152.0, sampleBill: 8500,
        tipStatus: 'Do Not Tip (Culturally Refused)', tipTone: 'green',
        tipNote: 'Tipping is not practiced in Japan and staff may chase you down the block to return extra cash. Great service is baked into the price with zero awkward order at the counter tip screens.',
        taxNote: '10% consumption tax (8% takeaway) is almost always included in displayed menu prices. Tourists can claim tax-free shopping on purchases over ¥5,000 with a passport.'
    },
    {
        id: 'eu-pt', country: 'Portugal / Spain / Italy / France (Eurozone)', code: 'EUR', symbol: '€', fallbackRate: 0.94, sampleBill: 65,
        tipStatus: 'Optional / Round Up (5–10%)', tipTone: 'blue',
        tipNote: 'Servers earn a base wage; rounding up the bill or leaving 5–10% cash for standout sit-down service is appreciated, never mandatory like the U.S.',
        taxNote: 'VAT (typically 10–23%) is baked into all listed menu and retail prices. Watch for small "coperto" (bread/table) charges of €2–€4 in Italy.'
    },
    {
        id: 'gb', country: 'United Kingdom', code: 'GBP', symbol: '£', fallbackRate: 0.79, sampleBill: 55,
        tipStatus: 'Check Bill First (10–12.5%)', tipTone: 'blue',
        tipNote: 'Many London and city restaurants automatically add a 12.5% optional service charge, check the receipt so you do not double-tip. Zero tipping at pubs for drinks at the bar.',
        taxNote: '20% VAT is always included in displayed prices.'
    },
    {
        id: 'mx', country: 'Mexico', code: 'MXN', symbol: 'MX$', fallbackRate: 20.1, sampleBill: 850,
        tipStatus: 'Expected at Sit-Down Spots (10–15%)', tipTone: 'amber',
        tipNote: '10%–15% ("propina") is standard at sit-down restaurants; check that propina is not already added. Small coins for street stalls or baggers are appreciated.',
        taxNote: '16% IVA tax is usually included in menu prices, double-check at upscale resort restaurants.'
    },
    {
        id: 'ca', country: 'Canada', code: 'CAD', symbol: 'C$', fallbackRate: 1.40, sampleBill: 80,
        tipStatus: 'Expected (15–20%)', tipTone: 'amber',
        tipNote: 'Very similar to U.S. tipping culture: 15–20% for sit-down dining and bars. Card machines will prompt percentages automatically.',
        taxNote: 'Provincial + Federal sales tax (5%–15% GST/HST) is added at checkout, NOT included on menus.'
    },
    {
        id: 'ch', country: 'Switzerland', code: 'CHF', symbol: 'CHF ', fallbackRate: 0.88, sampleBill: 75,
        tipStatus: 'Included / Round Up Only', tipTone: 'green',
        tipNote: 'Service is legally included in all restaurant and hotel bills. Rounding up to the nearest 2–5 CHF for great service is plenty.',
        taxNote: '8.1% VAT is fully included in all listed prices.'
    },
    {
        id: 'au', country: 'Australia', code: 'AUD', symbol: 'A$', fallbackRate: 1.54, sampleBill: 95,
        tipStatus: 'Not Expected (Optional 10% Fine Dining)', tipTone: 'green',
        tipNote: 'Hospitality staff earn strong statutory wages; zero tipping at cafes or pubs. Note that some restaurants add a 10–15% Sunday or public-holiday surcharge.',
        taxNote: '10% GST is always included in menu and shop prices.'
    },
    {
        id: 'nz', country: 'New Zealand', code: 'NZD', symbol: 'NZ$', fallbackRate: 1.69, sampleBill: 90,
        tipStatus: 'Not Expected', tipTone: 'green',
        tipNote: 'Tipping is not part of Kiwi culture. Paying the exact menu price with a smile is completely normal.',
        taxNote: '15% GST is included in all displayed prices.'
    },
    {
        id: 'kr', country: 'South Korea', code: 'KRW', symbol: '₩', fallbackRate: 1410.0, sampleBill: 45000,
        tipStatus: 'Do Not Tip', tipTone: 'green',
        tipNote: 'Tipping is not expected anywhere, restaurants, cafes, or taxis, and leaving cash on the table can cause confusion.',
        taxNote: '10% VAT is included in almost all menu and store prices.'
    },
    {
        id: 'th', country: 'Thailand', code: 'THB', symbol: '฿', fallbackRate: 34.4, sampleBill: 950,
        tipStatus: 'Small Change / 10% Upscale', tipTone: 'blue',
        tipNote: 'Street food needs no tip; at casual sit-down restaurants leaving 20–50 THB change is kind. Upscale spots often add a 10% service charge + 7% VAT.',
        taxNote: 'Casual spots include tax; upscale hotels/restaurants often display "++" meaning +10% service and +7% VAT.'
    },
    {
        id: 'za', country: 'South Africa', code: 'ZAR', symbol: 'R', fallbackRate: 18.1, sampleBill: 650,
        tipStatus: 'Expected (10–15%)', tipTone: 'amber',
        tipNote: '10–15% is standard and important for restaurant servers, tour guides, and car guards (R5–R10).',
        taxNote: '15% VAT is included in all displayed prices.'
    },
    {
        id: 'br', country: 'Brazil', code: 'BRL', symbol: 'R$', fallbackRate: 5.95, sampleBill: 220,
        tipStatus: '10% Service Usually On Bill', tipTone: 'blue',
        tipNote: 'Most sit-down restaurants automatically add a 10% "taxa de serviço" to the bill, no extra tip needed beyond that.',
        taxNote: 'Local taxes are built into menu prices.'
    },
    {
        id: 'se', country: 'Sweden', code: 'SEK', symbol: 'kr ', fallbackRate: 10.9, sampleBill: 550,
        tipStatus: 'Included / Optional Round-Up', tipTone: 'green',
        tipNote: 'Nearly cashless society where service is included. Rounding up 5–10% at dinner is optional and never expected at cafes.',
        taxNote: '12% food VAT / 25% standard VAT is always included on menus.'
    },
    {
        id: 'no', country: 'Norway', code: 'NOK', symbol: 'kr ', fallbackRate: 11.1, sampleBill: 600,
        tipStatus: 'Included / Optional 5–10%', tipTone: 'green',
        tipNote: 'Service is included in wages; rounding up for attentive dinner service is welcome but never required.',
        taxNote: 'VAT is always included in listed prices.'
    },
    {
        id: 'is', country: 'Iceland', code: 'ISK', symbol: 'kr ', fallbackRate: 138.0, sampleBill: 9500,
        tipStatus: 'Not Expected (Included)', tipTone: 'green',
        tipNote: 'Service is built into prices across restaurants, tours, and taxis. Tap-to-pay cards work virtually everywhere.',
        taxNote: 'VAT (11% food / 24% standard) is always included.'
    },
    {
        id: 'pl', country: 'Poland', code: 'PLN', symbol: 'zł ', fallbackRate: 4.08, sampleBill: 180,
        tipStatus: 'Optional 10% Sit-Down', tipTone: 'blue',
        tipNote: 'Leaving ~10% in cash or telling the server the total before tapping your card is customary for good sit-down meals.',
        taxNote: 'VAT is always included in menu prices.'
    },
    {
        id: 'cz', country: 'Czechia (Prague)', code: 'CZK', symbol: 'Kč ', fallbackRate: 23.8, sampleBill: 950,
        tipStatus: 'Round Up / ~10%', tipTone: 'blue',
        tipNote: 'Tell your server the total you want to pay when handing over cash or card (roughly +10% for great service). Watch closely for DCC on Prague ATMs!',
        taxNote: 'VAT is always included in displayed prices.'
    },
    {
        id: 'tr', country: 'Türkiye', code: 'TRY', symbol: '₺', fallbackRate: 34.8, sampleBill: 1400,
        tipStatus: '5–10% Sit-Down Appreciated', tipTone: 'blue',
        tipNote: 'Leaving 5–10% cash for table service is warmly appreciated (check first whether a 10% service fee is already printed).',
        taxNote: 'KDV tax is included in listed prices.'
    },
    {
        id: 'sg', country: 'Singapore', code: 'SGD', symbol: 'S$', fallbackRate: 1.34, sampleBill: 65,
        tipStatus: 'Not Expected', tipTone: 'green',
        tipNote: 'No tipping at hawker centers, taxis, or cafes. Full-service restaurants automatically add a 10% service charge.',
        taxNote: 'Hawker centers include tax; sit-down restaurants list "++" (+10% service + 9% GST).'
    },
    {
        id: 'in', country: 'India', code: 'INR', symbol: '₹', fallbackRate: 84.5, sampleBill: 2200,
        tipStatus: '5–10% If No Service Charge', tipTone: 'blue',
        tipNote: 'Check if a 5–10% service charge is already on the bill; if not, 5–10% cash is customary at sit-down restaurants.',
        taxNote: '5%–18% GST is usually added on top of restaurant menu prices.'
    }
];
