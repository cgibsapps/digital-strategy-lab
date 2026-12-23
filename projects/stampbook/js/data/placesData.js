/**
 * Stampbook — Canonical Place Graph (387 Verified Destinations)
 * Checking off a child place (e.g., Machu Picchu or Zion National Park)
 * ripples upward to parent states, countries, and continents automatically.
 */
export const PLACES = [
  {
    "id": "cont-na",
    "name": "North America",
    "type": "continent",
    "region": "North America",
    "note": "23 sovereign countries from Arctic tundra to Caribbean reefs."
  },
  {
    "id": "cont-sa",
    "name": "South America",
    "type": "continent",
    "region": "South America",
    "note": "12 sovereign countries spanning the Andes, Amazon, and Patagonia."
  },
  {
    "id": "cont-eu",
    "name": "Europe",
    "type": "continent",
    "region": "Europe",
    "note": "44 sovereign countries packed with rail-connected capitals and coasts."
  },
  {
    "id": "cont-af",
    "name": "Africa",
    "type": "continent",
    "region": "Africa",
    "note": "54 sovereign countries across savannas, deserts, reefs, and highlands."
  },
  {
    "id": "cont-as",
    "name": "Asia",
    "type": "continent",
    "region": "Asia",
    "note": "48 sovereign countries from the Himalayas to Pacific archipelagos."
  },
  {
    "id": "cont-oc",
    "name": "Oceania",
    "type": "continent",
    "region": "Oceania",
    "note": "14 sovereign countries across Australia, New Zealand, and the Pacific."
  },
  {
    "id": "cont-an",
    "name": "Antarctica",
    "type": "continent",
    "region": "Antarctica",
    "note": "Earth's southernmost continent — expedition cruises depart mainly from Ushuaia."
  },
  {
    "id": "ctry-algeria",
    "name": "Algeria",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-angola",
    "name": "Angola",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-benin",
    "name": "Benin",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-botswana",
    "name": "Botswana",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-burkina-faso",
    "name": "Burkina Faso",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-burundi",
    "name": "Burundi",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-cabo-verde",
    "name": "Cabo Verde",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-cameroon",
    "name": "Cameroon",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-central-african-republic",
    "name": "Central African Republic",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-chad",
    "name": "Chad",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-comoros",
    "name": "Comoros",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-congo-republic-of-the",
    "name": "Congo (Republic of the)",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-democratic-republic-of-the-congo",
    "name": "Democratic Republic of the Congo",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-djibouti",
    "name": "Djibouti",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-egypt",
    "name": "Egypt",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-equatorial-guinea",
    "name": "Equatorial Guinea",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-eritrea",
    "name": "Eritrea",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-eswatini",
    "name": "Eswatini",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-ethiopia",
    "name": "Ethiopia",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-gabon",
    "name": "Gabon",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-gambia",
    "name": "Gambia",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-ghana",
    "name": "Ghana",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-guinea",
    "name": "Guinea",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-guinea-bissau",
    "name": "Guinea-Bissau",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-ivory-coast-cote-d-ivoire",
    "name": "Ivory Coast (Cote d'Ivoire)",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-kenya",
    "name": "Kenya",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-lesotho",
    "name": "Lesotho",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-liberia",
    "name": "Liberia",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-libya",
    "name": "Libya",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-madagascar",
    "name": "Madagascar",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-malawi",
    "name": "Malawi",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-mali",
    "name": "Mali",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-mauritania",
    "name": "Mauritania",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-mauritius",
    "name": "Mauritius",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-morocco",
    "name": "Morocco",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-mozambique",
    "name": "Mozambique",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-namibia",
    "name": "Namibia",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-niger",
    "name": "Niger",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-nigeria",
    "name": "Nigeria",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-rwanda",
    "name": "Rwanda",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-sao-tome-and-principe",
    "name": "Sao Tome and Principe",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-senegal",
    "name": "Senegal",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-seychelles",
    "name": "Seychelles",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-sierra-leone",
    "name": "Sierra Leone",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-somalia",
    "name": "Somalia",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-south-africa",
    "name": "South Africa",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-south-sudan",
    "name": "South Sudan",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-sudan",
    "name": "Sudan",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-tanzania",
    "name": "Tanzania",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-togo",
    "name": "Togo",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-tunisia",
    "name": "Tunisia",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-uganda",
    "name": "Uganda",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-zambia",
    "name": "Zambia",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-zimbabwe",
    "name": "Zimbabwe",
    "type": "country",
    "region": "Africa",
    "parents": [
      "cont-af"
    ]
  },
  {
    "id": "ctry-afghanistan",
    "name": "Afghanistan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-armenia",
    "name": "Armenia",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-azerbaijan",
    "name": "Azerbaijan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-bahrain",
    "name": "Bahrain",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-bangladesh",
    "name": "Bangladesh",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-bhutan",
    "name": "Bhutan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-brunei",
    "name": "Brunei",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-cambodia",
    "name": "Cambodia",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-china",
    "name": "China",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-cyprus",
    "name": "Cyprus",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-georgia",
    "name": "Georgia",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-india",
    "name": "India",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-indonesia",
    "name": "Indonesia",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-iran",
    "name": "Iran",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-iraq",
    "name": "Iraq",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-israel",
    "name": "Israel",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-japan",
    "name": "Japan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-jordan",
    "name": "Jordan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-kazakhstan",
    "name": "Kazakhstan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-kuwait",
    "name": "Kuwait",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-kyrgyzstan",
    "name": "Kyrgyzstan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-laos",
    "name": "Laos",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-lebanon",
    "name": "Lebanon",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-malaysia",
    "name": "Malaysia",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-maldives",
    "name": "Maldives",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-mongolia",
    "name": "Mongolia",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-myanmar",
    "name": "Myanmar",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-nepal",
    "name": "Nepal",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-north-korea",
    "name": "North Korea",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-oman",
    "name": "Oman",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-pakistan",
    "name": "Pakistan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-palestine",
    "name": "Palestine",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-philippines",
    "name": "Philippines",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-qatar",
    "name": "Qatar",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-saudi-arabia",
    "name": "Saudi Arabia",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-singapore",
    "name": "Singapore",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-south-korea",
    "name": "South Korea",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-sri-lanka",
    "name": "Sri Lanka",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-syria",
    "name": "Syria",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-tajikistan",
    "name": "Tajikistan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-thailand",
    "name": "Thailand",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-timor-leste",
    "name": "Timor-Leste",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-turkey",
    "name": "Turkey",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-turkmenistan",
    "name": "Turkmenistan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-united-arab-emirates",
    "name": "United Arab Emirates",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-uzbekistan",
    "name": "Uzbekistan",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-vietnam",
    "name": "Vietnam",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-yemen",
    "name": "Yemen",
    "type": "country",
    "region": "Asia",
    "parents": [
      "cont-as"
    ]
  },
  {
    "id": "ctry-albania",
    "name": "Albania",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-andorra",
    "name": "Andorra",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-austria",
    "name": "Austria",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-belarus",
    "name": "Belarus",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-belgium",
    "name": "Belgium",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-bosnia-and-herzegovina",
    "name": "Bosnia and Herzegovina",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-bulgaria",
    "name": "Bulgaria",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-croatia",
    "name": "Croatia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-czechia",
    "name": "Czechia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-denmark",
    "name": "Denmark",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-estonia",
    "name": "Estonia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-finland",
    "name": "Finland",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-france",
    "name": "France",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-germany",
    "name": "Germany",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-greece",
    "name": "Greece",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-hungary",
    "name": "Hungary",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-iceland",
    "name": "Iceland",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-ireland",
    "name": "Ireland",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-italy",
    "name": "Italy",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-latvia",
    "name": "Latvia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-liechtenstein",
    "name": "Liechtenstein",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-lithuania",
    "name": "Lithuania",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-luxembourg",
    "name": "Luxembourg",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-malta",
    "name": "Malta",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-moldova",
    "name": "Moldova",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-monaco",
    "name": "Monaco",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-montenegro",
    "name": "Montenegro",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-netherlands",
    "name": "Netherlands",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-north-macedonia",
    "name": "North Macedonia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-norway",
    "name": "Norway",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-poland",
    "name": "Poland",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-portugal",
    "name": "Portugal",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-romania",
    "name": "Romania",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-russia",
    "name": "Russia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-san-marino",
    "name": "San Marino",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-serbia",
    "name": "Serbia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-slovakia",
    "name": "Slovakia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-slovenia",
    "name": "Slovenia",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-spain",
    "name": "Spain",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-sweden",
    "name": "Sweden",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-switzerland",
    "name": "Switzerland",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-ukraine",
    "name": "Ukraine",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-united-kingdom",
    "name": "United Kingdom",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-vatican-city",
    "name": "Vatican City",
    "type": "country",
    "region": "Europe",
    "parents": [
      "cont-eu"
    ]
  },
  {
    "id": "ctry-antigua-and-barbuda",
    "name": "Antigua and Barbuda",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-bahamas",
    "name": "Bahamas",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-barbados",
    "name": "Barbados",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-belize",
    "name": "Belize",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-canada",
    "name": "Canada",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-costa-rica",
    "name": "Costa Rica",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-cuba",
    "name": "Cuba",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-dominica",
    "name": "Dominica",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-dominican-republic",
    "name": "Dominican Republic",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-el-salvador",
    "name": "El Salvador",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-grenada",
    "name": "Grenada",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-guatemala",
    "name": "Guatemala",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-haiti",
    "name": "Haiti",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-honduras",
    "name": "Honduras",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-jamaica",
    "name": "Jamaica",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-mexico",
    "name": "Mexico",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-nicaragua",
    "name": "Nicaragua",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-panama",
    "name": "Panama",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-saint-kitts-and-nevis",
    "name": "Saint Kitts and Nevis",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-saint-lucia",
    "name": "Saint Lucia",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-saint-vincent-and-the-grenadines",
    "name": "Saint Vincent and the Grenadines",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-trinidad-and-tobago",
    "name": "Trinidad and Tobago",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-united-states",
    "name": "United States",
    "type": "country",
    "region": "North America",
    "parents": [
      "cont-na"
    ]
  },
  {
    "id": "ctry-australia",
    "name": "Australia",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-fiji",
    "name": "Fiji",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-kiribati",
    "name": "Kiribati",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-marshall-islands",
    "name": "Marshall Islands",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-micronesia",
    "name": "Micronesia",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-nauru",
    "name": "Nauru",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-new-zealand",
    "name": "New Zealand",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-palau",
    "name": "Palau",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-papua-new-guinea",
    "name": "Papua New Guinea",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-samoa",
    "name": "Samoa",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-solomon-islands",
    "name": "Solomon Islands",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-tonga",
    "name": "Tonga",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-tuvalu",
    "name": "Tuvalu",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-vanuatu",
    "name": "Vanuatu",
    "type": "country",
    "region": "Oceania",
    "parents": [
      "cont-oc"
    ]
  },
  {
    "id": "ctry-argentina",
    "name": "Argentina",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-bolivia",
    "name": "Bolivia",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-brazil",
    "name": "Brazil",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-chile",
    "name": "Chile",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-colombia",
    "name": "Colombia",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-ecuador",
    "name": "Ecuador",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-guyana",
    "name": "Guyana",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-paraguay",
    "name": "Paraguay",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-peru",
    "name": "Peru",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-suriname",
    "name": "Suriname",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-uruguay",
    "name": "Uruguay",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "ctry-venezuela",
    "name": "Venezuela",
    "type": "country",
    "region": "South America",
    "parents": [
      "cont-sa"
    ]
  },
  {
    "id": "us-al",
    "name": "Alabama",
    "abbr": "AL",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ak",
    "name": "Alaska",
    "abbr": "AK",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-az",
    "name": "Arizona",
    "abbr": "AZ",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ar",
    "name": "Arkansas",
    "abbr": "AR",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ca",
    "name": "California",
    "abbr": "CA",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-co",
    "name": "Colorado",
    "abbr": "CO",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ct",
    "name": "Connecticut",
    "abbr": "CT",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-de",
    "name": "Delaware",
    "abbr": "DE",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-fl",
    "name": "Florida",
    "abbr": "FL",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ga",
    "name": "Georgia",
    "abbr": "GA",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-hi",
    "name": "Hawaii",
    "abbr": "HI",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-id",
    "name": "Idaho",
    "abbr": "ID",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-il",
    "name": "Illinois",
    "abbr": "IL",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-in",
    "name": "Indiana",
    "abbr": "IN",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ia",
    "name": "Iowa",
    "abbr": "IA",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ks",
    "name": "Kansas",
    "abbr": "KS",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ky",
    "name": "Kentucky",
    "abbr": "KY",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-la",
    "name": "Louisiana",
    "abbr": "LA",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-me",
    "name": "Maine",
    "abbr": "ME",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-md",
    "name": "Maryland",
    "abbr": "MD",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ma",
    "name": "Massachusetts",
    "abbr": "MA",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-mi",
    "name": "Michigan",
    "abbr": "MI",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-mn",
    "name": "Minnesota",
    "abbr": "MN",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ms",
    "name": "Mississippi",
    "abbr": "MS",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-mo",
    "name": "Missouri",
    "abbr": "MO",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-mt",
    "name": "Montana",
    "abbr": "MT",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ne",
    "name": "Nebraska",
    "abbr": "NE",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-nv",
    "name": "Nevada",
    "abbr": "NV",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-nh",
    "name": "New Hampshire",
    "abbr": "NH",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-nj",
    "name": "New Jersey",
    "abbr": "NJ",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-nm",
    "name": "New Mexico",
    "abbr": "NM",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ny",
    "name": "New York",
    "abbr": "NY",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-nc",
    "name": "North Carolina",
    "abbr": "NC",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-nd",
    "name": "North Dakota",
    "abbr": "ND",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-oh",
    "name": "Ohio",
    "abbr": "OH",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ok",
    "name": "Oklahoma",
    "abbr": "OK",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-or",
    "name": "Oregon",
    "abbr": "OR",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-pa",
    "name": "Pennsylvania",
    "abbr": "PA",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ri",
    "name": "Rhode Island",
    "abbr": "RI",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-sc",
    "name": "South Carolina",
    "abbr": "SC",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-sd",
    "name": "South Dakota",
    "abbr": "SD",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-tn",
    "name": "Tennessee",
    "abbr": "TN",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-tx",
    "name": "Texas",
    "abbr": "TX",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-ut",
    "name": "Utah",
    "abbr": "UT",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-vt",
    "name": "Vermont",
    "abbr": "VT",
    "type": "us_state",
    "region": "North America",
    "subregion": "Northeast",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-va",
    "name": "Virginia",
    "abbr": "VA",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-wa",
    "name": "Washington",
    "abbr": "WA",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-wv",
    "name": "West Virginia",
    "abbr": "WV",
    "type": "us_state",
    "region": "North America",
    "subregion": "South",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-wi",
    "name": "Wisconsin",
    "abbr": "WI",
    "type": "us_state",
    "region": "North America",
    "subregion": "Midwest",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-wy",
    "name": "Wyoming",
    "abbr": "WY",
    "type": "us_state",
    "region": "North America",
    "subregion": "West",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "us-dc",
    "name": "Washington, D.C.",
    "abbr": "DC",
    "type": "us_territory",
    "region": "North America",
    "subregion": "Capital District",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true,
    "note": "Federal district — toggleable alongside the 50 states."
  },
  {
    "id": "au-nsw",
    "name": "New South Wales",
    "abbr": "NSW",
    "type": "au_state",
    "region": "Oceania",
    "subregion": "State",
    "note": "Sydney Opera House, Blue Mountains, Byron Bay",
    "parents": [
      "ctry-australia",
      "cont-oc"
    ]
  },
  {
    "id": "au-vic",
    "name": "Victoria",
    "abbr": "VIC",
    "type": "au_state",
    "region": "Oceania",
    "subregion": "State",
    "note": "Melbourne laneways, Great Ocean Road, Twelve Apostles",
    "parents": [
      "ctry-australia",
      "cont-oc"
    ]
  },
  {
    "id": "au-qld",
    "name": "Queensland",
    "abbr": "QLD",
    "type": "au_state",
    "region": "Oceania",
    "subregion": "State",
    "note": "Great Barrier Reef, Daintree Rainforest, Whitsundays",
    "parents": [
      "ctry-australia",
      "cont-oc"
    ]
  },
  {
    "id": "au-wa",
    "name": "Western Australia",
    "abbr": "WA",
    "type": "au_state",
    "region": "Oceania",
    "subregion": "State",
    "note": "Perth, Ningaloo Reef, Margaret River, Kimberley",
    "parents": [
      "ctry-australia",
      "cont-oc"
    ]
  },
  {
    "id": "au-sa",
    "name": "South Australia",
    "abbr": "SA",
    "type": "au_state",
    "region": "Oceania",
    "subregion": "State",
    "note": "Adelaide, Barossa Valley, Kangaroo Island",
    "parents": [
      "ctry-australia",
      "cont-oc"
    ]
  },
  {
    "id": "au-tas",
    "name": "Tasmania",
    "abbr": "TAS",
    "type": "au_state",
    "region": "Oceania",
    "subregion": "State",
    "note": "Hobart, Cradle Mountain, Freycinet Peninsula",
    "parents": [
      "ctry-australia",
      "cont-oc"
    ]
  },
  {
    "id": "au-act",
    "name": "Australian Capital Territory",
    "abbr": "ACT",
    "type": "au_state",
    "region": "Oceania",
    "subregion": "Mainland Territory",
    "note": "Canberra national museums & bush capital",
    "parents": [
      "ctry-australia",
      "cont-oc"
    ]
  },
  {
    "id": "au-nt",
    "name": "Northern Territory",
    "abbr": "NT",
    "type": "au_state",
    "region": "Oceania",
    "subregion": "Mainland Territory",
    "note": "Uluru-Kata Tjuta, Kakadu, Red Centre",
    "parents": [
      "ctry-australia",
      "cont-oc"
    ]
  },
  {
    "id": "np-acadia",
    "name": "Acadia National Park",
    "shortName": "Acadia",
    "type": "us_park",
    "region": "North America",
    "subregion": "ME",
    "note": "Weekend-friendly coastal granite peaks in Maine",
    "parents": [
      "us-me",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-american-samoa",
    "name": "American Samoa National Park",
    "shortName": "American Samoa",
    "type": "us_park",
    "region": "North America",
    "subregion": "US Territory",
    "note": "Remote South Pacific coral reefs & rainforest (US Territory)",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-arches",
    "name": "Arches National Park",
    "shortName": "Arches",
    "type": "us_park",
    "region": "North America",
    "subregion": "UT",
    "note": "Utah Mighty 5 — over 2,000 natural sandstone arches",
    "parents": [
      "us-ut",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-badlands",
    "name": "Badlands National Park",
    "shortName": "Badlands",
    "type": "us_park",
    "region": "North America",
    "subregion": "SD",
    "note": "Dramatic layered buttes & prairie wildlife in South Dakota",
    "parents": [
      "us-sd",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-big-bend",
    "name": "Big Bend National Park",
    "shortName": "Big Bend",
    "type": "us_park",
    "region": "North America",
    "subregion": "TX",
    "note": "Rio Grande canyons & dark-sky Chihuahuan Desert",
    "parents": [
      "us-tx",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-biscayne",
    "name": "Biscayne National Park",
    "shortName": "Biscayne",
    "type": "us_park",
    "region": "North America",
    "subregion": "FL",
    "note": "95% underwater coral reefs & mangrove keys near Miami",
    "parents": [
      "us-fl",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-black-canyon-of-the-gunnison",
    "name": "Black Canyon of the Gunnison National Park",
    "shortName": "Black Canyon of the Gunnison",
    "type": "us_park",
    "region": "North America",
    "subregion": "CO",
    "note": "Steep, dramatic dark-walled gorge in western Colorado",
    "parents": [
      "us-co",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-bryce-canyon",
    "name": "Bryce Canyon National Park",
    "shortName": "Bryce Canyon",
    "type": "us_park",
    "region": "North America",
    "subregion": "UT",
    "note": "Utah Mighty 5 — amphitheaters packed with crimson hoodoos",
    "parents": [
      "us-ut",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-canyonlands",
    "name": "Canyonlands National Park",
    "shortName": "Canyonlands",
    "type": "us_park",
    "region": "North America",
    "subregion": "UT",
    "note": "Utah Mighty 5 — vast mesa overlooks carved by two rivers",
    "parents": [
      "us-ut",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-capitol-reef",
    "name": "Capitol Reef National Park",
    "shortName": "Capitol Reef",
    "type": "us_park",
    "region": "North America",
    "subregion": "UT",
    "note": "Utah Mighty 5 — Waterpocket Fold cliffs & historic orchards",
    "parents": [
      "us-ut",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-carlsbad-caverns",
    "name": "Carlsbad Caverns National Park",
    "shortName": "Carlsbad Caverns",
    "type": "us_park",
    "region": "North America",
    "subregion": "NM",
    "note": "Vast underground limestone chambers in southern New Mexico",
    "parents": [
      "us-nm",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-channel-islands",
    "name": "Channel Islands National Park",
    "shortName": "Channel Islands",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA",
    "note": "Boat-access 'Galapagos of North America' off Southern California",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-congaree",
    "name": "Congaree National Park",
    "shortName": "Congaree",
    "type": "us_park",
    "region": "North America",
    "subregion": "SC",
    "note": "Old-growth bottomland hardwood boardwalk near Columbia, SC",
    "parents": [
      "us-sc",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-crater-lake",
    "name": "Crater Lake National Park",
    "shortName": "Crater Lake",
    "type": "us_park",
    "region": "North America",
    "subregion": "OR",
    "note": "Deepest lake in the US inside a collapsed volcanic caldera",
    "parents": [
      "us-or",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-cuyahoga-valley",
    "name": "Cuyahoga Valley National Park",
    "shortName": "Cuyahoga Valley",
    "type": "us_park",
    "region": "North America",
    "subregion": "OH",
    "note": "Easy Midwest getaway — waterfalls & towpath trail near Cleveland",
    "parents": [
      "us-oh",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-death-valley",
    "name": "Death Valley National Park",
    "shortName": "Death Valley",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA, NV",
    "note": "Lowest, driest, and hottest spot in North America",
    "parents": [
      "us-ca",
      "us-nv",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-denali",
    "name": "Denali National Park",
    "shortName": "Denali",
    "type": "us_park",
    "region": "North America",
    "subregion": "AK",
    "note": "Six million acres around North America's tallest peak",
    "parents": [
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-dry-tortugas",
    "name": "Dry Tortugas National Park",
    "shortName": "Dry Tortugas",
    "type": "us_park",
    "region": "North America",
    "subregion": "FL",
    "note": "Ferry/seaplane fort & reef 70 miles west of Key West",
    "parents": [
      "us-fl",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-everglades",
    "name": "Everglades National Park",
    "shortName": "Everglades",
    "type": "us_park",
    "region": "North America",
    "subregion": "FL",
    "note": "Subtropical 'River of Grass' wetlands & airboat country",
    "parents": [
      "us-fl",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-gates-of-the-arctic",
    "name": "Gates of the Arctic National Park",
    "shortName": "Gates of the Arctic",
    "type": "us_park",
    "region": "North America",
    "subregion": "AK",
    "note": "Roadless Arctic wilderness above the Arctic Circle",
    "parents": [
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-gateway-arch",
    "name": "Gateway Arch National Park",
    "shortName": "Gateway Arch",
    "type": "us_park",
    "region": "North America",
    "subregion": "MO",
    "note": "Compact urban national park on the St. Louis riverfront",
    "parents": [
      "us-mo",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-glacier",
    "name": "Glacier National Park",
    "shortName": "Glacier",
    "type": "us_park",
    "region": "North America",
    "subregion": "MT",
    "note": "Going-to-the-Sun Road, alpine lakes & Crown of the Continent",
    "parents": [
      "us-mt",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-glacier-bay",
    "name": "Glacier Bay National Park",
    "shortName": "Glacier Bay",
    "type": "us_park",
    "region": "North America",
    "subregion": "AK",
    "note": "Tidewater glaciers & whale-filled fjords in Southeast Alaska",
    "parents": [
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-grand-canyon",
    "name": "Grand Canyon National Park",
    "shortName": "Grand Canyon",
    "type": "us_park",
    "region": "North America",
    "subregion": "AZ",
    "note": "Mile-deep Colorado River gorge & one of the 7 Natural Wonders",
    "parents": [
      "us-az",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-grand-teton",
    "name": "Grand Teton National Park",
    "shortName": "Grand Teton",
    "type": "us_park",
    "region": "North America",
    "subregion": "WY",
    "note": "Jagged alpine peaks rising abruptly above Jackson Hole",
    "parents": [
      "us-wy",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-great-basin",
    "name": "Great Basin National Park",
    "shortName": "Great Basin",
    "type": "us_park",
    "region": "North America",
    "subregion": "NV",
    "note": "Ancient bristlecone pines, Lehman Caves & Wheeler Peak",
    "parents": [
      "us-nv",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-great-sand-dunes",
    "name": "Great Sand Dunes National Park",
    "shortName": "Great Sand Dunes",
    "type": "us_park",
    "region": "North America",
    "subregion": "CO",
    "note": "North America's tallest sand dunes beneath snowy peaks",
    "parents": [
      "us-co",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-great-smoky-mountains",
    "name": "Great Smoky Mountains National Park",
    "shortName": "Great Smoky Mountains",
    "type": "us_park",
    "region": "North America",
    "subregion": "NC, TN",
    "note": "Most-visited US National Park — misty Blue Ridge trails",
    "parents": [
      "us-nc",
      "us-tn",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-guadalupe-mountains",
    "name": "Guadalupe Mountains National Park",
    "shortName": "Guadalupe Mountains",
    "type": "us_park",
    "region": "North America",
    "subregion": "TX",
    "note": "Fossilized reef mountains & the highest point in Texas",
    "parents": [
      "us-tx",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-haleakala",
    "name": "Haleakala National Park",
    "shortName": "Haleakala",
    "type": "us_park",
    "region": "North America",
    "subregion": "HI",
    "note": "Volcanic sunrise crater & silversword landscapes on Maui",
    "parents": [
      "us-hi",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-hawaii-volcanoes",
    "name": "Hawaii Volcanoes National Park",
    "shortName": "Hawaii Volcanoes",
    "type": "us_park",
    "region": "North America",
    "subregion": "HI",
    "note": "Active lava landscapes of Kilauea & Mauna Loa on Big Island",
    "parents": [
      "us-hi",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-hot-springs",
    "name": "Hot Springs National Park",
    "shortName": "Hot Springs",
    "type": "us_park",
    "region": "North America",
    "subregion": "AR",
    "note": "Historic Bathhouse Row thermal springs in Arkansas",
    "parents": [
      "us-ar",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-indiana-dunes",
    "name": "Indiana Dunes National Park",
    "shortName": "Indiana Dunes",
    "type": "us_park",
    "region": "North America",
    "subregion": "IN",
    "note": "Easy Chicago day-trip along Lake Michigan's singing sands",
    "parents": [
      "us-in",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-isle-royale",
    "name": "Isle Royale National Park",
    "shortName": "Isle Royale",
    "type": "us_park",
    "region": "North America",
    "subregion": "MI",
    "note": "Ferry-only island wilderness of wolves & moose in Lake Superior",
    "parents": [
      "us-mi",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-joshua-tree",
    "name": "Joshua Tree National Park",
    "shortName": "Joshua Tree",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA",
    "note": "Mojave-Colorado desert crossroads & stargazing boulders",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-katmai",
    "name": "Katmai National Park",
    "shortName": "Katmai",
    "type": "us_park",
    "region": "North America",
    "subregion": "AK",
    "note": "Brooks Falls brown bears catching leaping salmon",
    "parents": [
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-kenai-fjords",
    "name": "Kenai Fjords National Park",
    "shortName": "Kenai Fjords",
    "type": "us_park",
    "region": "North America",
    "subregion": "AK",
    "note": "Exit Glacier & boat-access tidewater glaciers near Seward",
    "parents": [
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-kings-canyon",
    "name": "Kings Canyon National Park",
    "shortName": "Kings Canyon",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA",
    "note": "Glacier-carved granite valleys next door to Sequoia",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-kobuk-valley",
    "name": "Kobuk Valley National Park",
    "shortName": "Kobuk Valley",
    "type": "us_park",
    "region": "North America",
    "subregion": "AK",
    "note": "Subarctic Great Kobuk Sand Dunes & caribou migration",
    "parents": [
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-lake-clark",
    "name": "Lake Clark National Park",
    "shortName": "Lake Clark",
    "type": "us_park",
    "region": "North America",
    "subregion": "AK",
    "note": "Fly-in volcanoes, turquoise lakes & wild salmon rivers",
    "parents": [
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-lassen-volcanic",
    "name": "Lassen Volcanic National Park",
    "shortName": "Lassen Volcanic",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA",
    "note": "Boiling mud pots, fumaroles & four volcano types in NorCal",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-mammoth-cave",
    "name": "Mammoth Cave National Park",
    "shortName": "Mammoth Cave",
    "type": "us_park",
    "region": "North America",
    "subregion": "KY",
    "note": "World's longest known cave system in south-central Kentucky",
    "parents": [
      "us-ky",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-mesa-verde",
    "name": "Mesa Verde National Park",
    "shortName": "Mesa Verde",
    "type": "us_park",
    "region": "North America",
    "subregion": "CO",
    "note": "Ancestral Puebloan cliff dwellings carved into canyon walls",
    "parents": [
      "us-co",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-mount-rainier",
    "name": "Mount Rainier National Park",
    "shortName": "Mount Rainier",
    "type": "us_park",
    "region": "North America",
    "subregion": "WA",
    "note": "Glaciated 14,411-ft stratovolcano & wildflower meadows",
    "parents": [
      "us-wa",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-new-river-gorge",
    "name": "New River Gorge National Park",
    "shortName": "New River Gorge",
    "type": "us_park",
    "region": "North America",
    "subregion": "WV",
    "note": "America's newest national park — whitewater & iconic steel arch bridge",
    "parents": [
      "us-wv",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-north-cascades",
    "name": "North Cascades National Park",
    "shortName": "North Cascades",
    "type": "us_park",
    "region": "North America",
    "subregion": "WA",
    "note": "Jagged 'American Alps' peaks & emerald Diablo Lake",
    "parents": [
      "us-wa",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-olympic",
    "name": "Olympic National Park",
    "shortName": "Olympic",
    "type": "us_park",
    "region": "North America",
    "subregion": "WA",
    "note": "Temperate rainforest, tidepools & glaciated peaks on one peninsula",
    "parents": [
      "us-wa",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-petrified-forest",
    "name": "Petrified Forest National Park",
    "shortName": "Petrified Forest",
    "type": "us_park",
    "region": "North America",
    "subregion": "AZ",
    "note": "Rainbow-colored fossilized logs & Painted Desert badlands",
    "parents": [
      "us-az",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-pinnacles",
    "name": "Pinnacles National Park",
    "shortName": "Pinnacles",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA",
    "note": "Volcanic talus caves & endangered California condors",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-redwood",
    "name": "Redwood National Park",
    "shortName": "Redwood",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA",
    "note": "Earth's tallest trees along Northern California's foggy coast",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-rocky-mountain",
    "name": "Rocky Mountain National Park",
    "shortName": "Rocky Mountain",
    "type": "us_park",
    "region": "North America",
    "subregion": "CO",
    "note": "Trail Ridge Road & 100+ peaks over 11,000 feet near Denver",
    "parents": [
      "us-co",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-saguaro",
    "name": "Saguaro National Park",
    "shortName": "Saguaro",
    "type": "us_park",
    "region": "North America",
    "subregion": "AZ",
    "note": "Iconic giant saguaro cactus forests flanking Tucson",
    "parents": [
      "us-az",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-sequoia",
    "name": "Sequoia National Park",
    "shortName": "Sequoia",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA",
    "note": "Home to General Sherman, the world's largest tree by volume",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-shenandoah",
    "name": "Shenandoah National Park",
    "shortName": "Shenandoah",
    "type": "us_park",
    "region": "North America",
    "subregion": "VA",
    "note": "Skyline Drive overlooks & Blue Ridge waterfalls — 90 mins from DC",
    "parents": [
      "us-va",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-theodore-roosevelt",
    "name": "Theodore Roosevelt National Park",
    "shortName": "Theodore Roosevelt",
    "type": "us_park",
    "region": "North America",
    "subregion": "ND",
    "note": "Painted Canyon badlands & wild bison in western North Dakota",
    "parents": [
      "us-nd",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-virgin-islands",
    "name": "Virgin Islands National Park",
    "shortName": "Virgin Islands",
    "type": "us_park",
    "region": "North America",
    "subregion": "US Territory",
    "note": "Turquoise bays & coral reefs on St. John (USVI)",
    "parents": [
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-voyageurs",
    "name": "Voyageurs National Park",
    "shortName": "Voyageurs",
    "type": "us_park",
    "region": "North America",
    "subregion": "MN",
    "note": "Water-based boreal lakes & northern lights on the Canadian border",
    "parents": [
      "us-mn",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-white-sands",
    "name": "White Sands National Park",
    "shortName": "White Sands",
    "type": "us_park",
    "region": "North America",
    "subregion": "NM",
    "note": "275 square miles of luminous white gypsum sand dunes",
    "parents": [
      "us-nm",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-wind-cave",
    "name": "Wind Cave National Park",
    "shortName": "Wind Cave",
    "type": "us_park",
    "region": "North America",
    "subregion": "SD",
    "note": "Rare boxwork cave formations beneath rolling bison prairie",
    "parents": [
      "us-sd",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-wrangell-st-elias",
    "name": "Wrangell-St. Elias National Park",
    "shortName": "Wrangell-St. Elias",
    "type": "us_park",
    "region": "North America",
    "subregion": "AK",
    "note": "Largest US National Park — bigger than Switzerland",
    "parents": [
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-yellowstone",
    "name": "Yellowstone National Park",
    "shortName": "Yellowstone",
    "type": "us_park",
    "region": "North America",
    "subregion": "WY, MT, ID",
    "note": "World's first national park — Old Faithful, bison & geyser basins",
    "parents": [
      "us-wy",
      "us-mt",
      "us-id",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "np-yosemite",
    "name": "Yosemite National Park",
    "shortName": "Yosemite",
    "type": "us_park",
    "region": "North America",
    "subregion": "CA",
    "note": "El Capitan, Half Dome & granite waterfalls in the Sierra Nevada",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "np-zion",
    "name": "Zion National Park",
    "shortName": "Zion",
    "type": "us_park",
    "region": "North America",
    "subregion": "UT",
    "note": "Utah Mighty 5 — Angels Landing, The Narrows & soaring red cliffs",
    "parents": [
      "us-ut",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "nw-grand-canyon",
    "name": "Grand Canyon",
    "type": "natural_wonder",
    "region": "North America",
    "note": "Arizona, United States — also checks off Grand Canyon National Park & Arizona!",
    "parents": [
      "np-grand-canyon",
      "us-az",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "nw-great-barrier-reef",
    "name": "Great Barrier Reef",
    "type": "natural_wonder",
    "region": "Oceania",
    "note": "Queensland, Australia — Earth's largest coral reef system.",
    "parents": [
      "au-qld",
      "ctry-australia",
      "cont-oc"
    ],
    "quickWin": false
  },
  {
    "id": "nw-rio-harbor",
    "name": "Harbor of Rio de Janeiro",
    "type": "natural_wonder",
    "region": "South America",
    "note": "Guanabara Bay framed by Sugarloaf Mountain and granite peaks.",
    "parents": [
      "ctry-brazil",
      "cont-sa"
    ],
    "quickWin": false
  },
  {
    "id": "nw-everest",
    "name": "Mount Everest (Qomolangma)",
    "type": "natural_wonder",
    "region": "Asia",
    "note": "Nepal / Tibet border — Base Camp trek or summit expedition.",
    "parents": [
      "ctry-nepal",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "nw-aurora",
    "name": "Aurora Borealis (Northern Lights)",
    "type": "natural_wonder",
    "region": "Europe",
    "note": "Visible across Iceland, Norway, Finland, Canada, or Alaska.",
    "parents": [],
    "quickWin": true
  },
  {
    "id": "nw-paricutin",
    "name": "Paricutin Volcano",
    "type": "natural_wonder",
    "region": "North America",
    "note": "Michoacan, Mexico — the cinder-cone volcano born in a cornfield in 1943.",
    "parents": [
      "ctry-mexico",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "nw-victoria-falls",
    "name": "Victoria Falls (Mosi-oa-Tunya)",
    "type": "natural_wonder",
    "region": "Africa",
    "note": "'The Smoke That Thunders' on the Zambia-Zimbabwe border.",
    "parents": [
      "ctry-zambia",
      "ctry-zimbabwe",
      "cont-af"
    ],
    "quickWin": false
  },
  {
    "id": "aw-giza",
    "name": "Great Pyramid of Giza",
    "type": "ancient_wonder",
    "region": "Africa",
    "note": "Giza, Egypt — the ONLY Ancient Wonder still standing intact today.",
    "parents": [
      "ctry-egypt",
      "cont-af"
    ],
    "quickWin": false
  },
  {
    "id": "aw-babylon",
    "name": "Site of the Hanging Gardens of Babylon",
    "type": "ancient_wonder",
    "region": "Asia",
    "note": "Babylon ruins (south of Baghdad, Iraq) — historic site; no structure survives.",
    "parents": [
      "ctry-iraq",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "aw-artemis",
    "name": "Ruins of the Temple of Artemis",
    "type": "ancient_wonder",
    "region": "Asia",
    "note": "Ephesus (Selcuk, Turkey) — single reconstructed column marks the ancient site.",
    "parents": [
      "ctry-turkey",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "aw-olympia",
    "name": "Sanctuary of Olympia (Statue of Zeus Site)",
    "type": "ancient_wonder",
    "region": "Europe",
    "note": "Peloponnese, Greece — original workshop & temple ruins remain.",
    "parents": [
      "ctry-greece",
      "cont-eu"
    ],
    "quickWin": false
  },
  {
    "id": "aw-halicarnassus",
    "name": "Site of the Mausoleum at Halicarnassus",
    "type": "ancient_wonder",
    "region": "Asia",
    "note": "Bodrum, Turkey — open-air foundation ruins; sculptures in London.",
    "parents": [
      "ctry-turkey",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "aw-rhodes",
    "name": "Harbor of Rhodes (Colossus Site)",
    "type": "ancient_wonder",
    "region": "Europe",
    "note": "Rhodes, Greece — medieval Mandraki Harbor where the bronze giant stood.",
    "parents": [
      "ctry-greece",
      "cont-eu"
    ],
    "quickWin": false
  },
  {
    "id": "aw-alexandria",
    "name": "Citadel of Qaitbay (Alexandria Lighthouse Site)",
    "type": "ancient_wonder",
    "region": "Africa",
    "note": "Alexandria, Egypt — 15th-century fortress built directly on Pharos foundations.",
    "parents": [
      "ctry-egypt",
      "cont-af"
    ],
    "quickWin": false
  },
  {
    "id": "new7-great-wall",
    "name": "Great Wall of China",
    "type": "new_wonder",
    "region": "Asia",
    "note": "Northern China — Mutianyu & Jinshanling are classic visitable sections.",
    "parents": [
      "ctry-china",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "new7-petra",
    "name": "Petra",
    "type": "new_wonder",
    "region": "Asia",
    "note": "Southern Jordan — rose-red Nabataean city carved straight into sandstone cliffs.",
    "parents": [
      "ctry-jordan",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "new7-colosseum",
    "name": "The Colosseum",
    "type": "new_wonder",
    "region": "Europe",
    "note": "Rome, Italy — iconic Flavian Amphitheatre at the heart of ancient Rome.",
    "parents": [
      "ctry-italy",
      "cont-eu"
    ],
    "quickWin": true
  },
  {
    "id": "new7-chichen-itza",
    "name": "Chichen Itza",
    "type": "new_wonder",
    "region": "North America",
    "note": "Yucatan, Mexico — El Castillo Mayan step-pyramid & cenote country.",
    "parents": [
      "ctry-mexico",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "new7-machu-picchu",
    "name": "Machu Picchu",
    "type": "new_wonder",
    "region": "South America",
    "note": "Cusco Region, Peru — 15th-century Incan citadel high in the Andes.",
    "parents": [
      "ctry-peru",
      "cont-sa"
    ],
    "quickWin": false
  },
  {
    "id": "new7-taj-mahal",
    "name": "Taj Mahal",
    "type": "new_wonder",
    "region": "Asia",
    "note": "Agra, India — white marble mausoleum glowing at sunrise on the Yamuna River.",
    "parents": [
      "ctry-india",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "new7-christ-redeemer",
    "name": "Christ the Redeemer",
    "type": "new_wonder",
    "region": "South America",
    "note": "Rio de Janeiro, Brazil — Art Deco statue atop Corcovado Mountain.",
    "parents": [
      "ctry-brazil",
      "cont-sa"
    ],
    "quickWin": false
  },
  {
    "id": "sum-everest",
    "name": "Mount Everest — Asia (8,849 m)",
    "type": "summit",
    "region": "Asia",
    "note": "Nepal / China — Earth's highest peak above sea level.",
    "parents": [
      "nw-everest",
      "ctry-nepal",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "sum-aconcagua",
    "name": "Aconcagua — South America (6,961 m)",
    "type": "summit",
    "region": "South America",
    "note": "Mendoza, Argentina — highest peak outside Asia; non-technical high-altitude trek.",
    "parents": [
      "ctry-argentina",
      "cont-sa"
    ],
    "quickWin": false
  },
  {
    "id": "sum-denali",
    "name": "Denali — North America (6,190 m)",
    "type": "summit",
    "region": "North America",
    "note": "Alaska, USA — also checks off Denali National Park & Alaska.",
    "parents": [
      "np-denali",
      "us-ak",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": false
  },
  {
    "id": "sum-kilimanjaro",
    "name": "Mount Kilimanjaro — Africa (5,895 m)",
    "type": "summit",
    "region": "Africa",
    "note": "Tanzania — world's tallest free-standing mountain; trek-accessible summit.",
    "parents": [
      "ctry-tanzania",
      "cont-af"
    ],
    "quickWin": false
  },
  {
    "id": "sum-elbrus",
    "name": "Mount Elbrus — Europe (5,642 m)",
    "type": "summit",
    "region": "Europe",
    "note": "Caucasus Mountains, Russia — dormant twin-cone stratovolcano.",
    "parents": [
      "ctry-russia",
      "cont-eu"
    ],
    "quickWin": false
  },
  {
    "id": "sum-vinson",
    "name": "Mount Vinson — Antarctica (4,892 m)",
    "type": "summit",
    "region": "Antarctica",
    "note": "Ellsworth Mountains — Antarctica's highest massif.",
    "parents": [
      "cont-an"
    ],
    "quickWin": false
  },
  {
    "id": "sum-kosciuszko",
    "name": "Mount Kosciuszko / Puncak Jaya — Oceania",
    "type": "summit",
    "region": "Oceania",
    "note": "NSW, Australia (2,228 m, Bass list — day hike!) or Puncak Jaya, Indonesia (4,884 m, Messner list).",
    "parents": [
      "au-nsw",
      "ctry-australia",
      "cont-oc"
    ],
    "quickWin": true
  },
  {
    "id": "stop-tokyo",
    "name": "Tokyo, Japan",
    "type": "landmark",
    "region": "Asia",
    "note": "World's ultimate ramen, izakaya & kissaten coffee metropolis.",
    "parents": [
      "ctry-japan",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "stop-oaxaca",
    "name": "Oaxaca, Mexico",
    "type": "landmark",
    "region": "North America",
    "note": "Seven moles, mezcal palenques & vibrant street markets.",
    "parents": [
      "ctry-mexico",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "stop-bangkok",
    "name": "Bangkok, Thailand",
    "type": "landmark",
    "region": "Asia",
    "note": "Night markets, boat noodles & Michelin-starred street stalls.",
    "parents": [
      "ctry-thailand",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "stop-istanbul",
    "name": "Istanbul, Turkey",
    "type": "landmark",
    "region": "Asia",
    "note": "Simit, baklava & Turkish coffee straddling two continents.",
    "parents": [
      "ctry-turkey",
      "cont-as",
      "cont-eu"
    ],
    "quickWin": false
  },
  {
    "id": "stop-hanoi",
    "name": "Hanoi, Vietnam",
    "type": "landmark",
    "region": "Asia",
    "note": "Egg coffee, bun cha & plastic-stool Old Quarter classics.",
    "parents": [
      "ctry-vietnam",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "stop-addis",
    "name": "Addis Ababa, Ethiopia",
    "type": "landmark",
    "region": "Africa",
    "note": "Birthplace of Arabica coffee ceremonies & injera feasts.",
    "parents": [
      "ctry-ethiopia",
      "cont-af"
    ],
    "quickWin": false
  },
  {
    "id": "stop-naples",
    "name": "Naples, Italy",
    "type": "landmark",
    "region": "Europe",
    "note": "Original Neapolitan wood-fired pizza & standing-bar espresso.",
    "parents": [
      "ctry-italy",
      "cont-eu"
    ],
    "quickWin": true
  },
  {
    "id": "stop-lima",
    "name": "Lima, Peru",
    "type": "landmark",
    "region": "South America",
    "note": "Ceviche capital of the world & Pacific cliffside gastronomy.",
    "parents": [
      "ctry-peru",
      "cont-sa"
    ],
    "quickWin": false
  },
  {
    "id": "stop-glacier-express",
    "name": "Glacier Express (Switzerland)",
    "type": "landmark",
    "region": "Europe",
    "note": "8-hour panoramic Alpine train between Zermatt and St. Moritz.",
    "parents": [
      "ctry-switzerland",
      "cont-eu"
    ],
    "quickWin": false
  },
  {
    "id": "stop-shinkansen",
    "name": "Tokaido Shinkansen (Japan)",
    "type": "landmark",
    "region": "Asia",
    "note": "Bullet train past Mt. Fuji linking Tokyo, Kyoto & Osaka.",
    "parents": [
      "ctry-japan",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "stop-rocky-mountaineer",
    "name": "Rocky Mountaineer (Canada)",
    "type": "landmark",
    "region": "North America",
    "note": "Glass-dome rail journey through Banff and the Canadian Rockies.",
    "parents": [
      "ctry-canada",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "stop-west-highland",
    "name": "West Highland Line (Scotland, UK)",
    "type": "landmark",
    "region": "Europe",
    "note": "Glasgow to Mallaig across the iconic Glenfinnan Viaduct.",
    "parents": [
      "ctry-united-kingdom",
      "cont-eu"
    ],
    "quickWin": true
  },
  {
    "id": "stop-california-zephyr",
    "name": "Amtrak California Zephyr (USA)",
    "type": "landmark",
    "region": "North America",
    "note": "Chicago to San Francisco across the Rockies and Sierra Nevada.",
    "parents": [
      "us-co",
      "us-ut",
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "stop-tranzalpine",
    "name": "TranzAlpine (New Zealand)",
    "type": "landmark",
    "region": "Oceania",
    "note": "Christchurch to Greymouth across the Southern Alps.",
    "parents": [
      "ctry-new-zealand",
      "cont-oc"
    ],
    "quickWin": false
  },
  {
    "id": "stop-angkor-wat",
    "name": "Angkor Wat (Cambodia)",
    "type": "landmark",
    "region": "Asia",
    "note": "World's largest religious monument rising from Siem Reap jungle.",
    "parents": [
      "ctry-cambodia",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "stop-pompeii",
    "name": "Pompeii (Italy)",
    "type": "landmark",
    "region": "Europe",
    "note": "Roman city frozen in time beneath Mount Vesuvius.",
    "parents": [
      "ctry-italy",
      "cont-eu"
    ],
    "quickWin": true
  },
  {
    "id": "stop-acropolis",
    "name": "Acropolis of Athens (Greece)",
    "type": "landmark",
    "region": "Europe",
    "note": "The Parthenon overlooking Athens since the 5th century BCE.",
    "parents": [
      "ctry-greece",
      "cont-eu"
    ],
    "quickWin": true
  },
  {
    "id": "stop-tikal",
    "name": "Tikal (Guatemala)",
    "type": "landmark",
    "region": "North America",
    "note": "Towering Mayan temple pyramids emerging above rainforest canopy.",
    "parents": [
      "ctry-guatemala",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "stop-galapagos",
    "name": "Galapagos Islands (Ecuador)",
    "type": "landmark",
    "region": "South America",
    "note": "Volcanic archipelago of fearless wildlife & Darwinian evolution.",
    "parents": [
      "ctry-ecuador",
      "cont-sa"
    ],
    "quickWin": false
  },
  {
    "id": "stop-santorini",
    "name": "Santorini (Greece)",
    "type": "landmark",
    "region": "Europe",
    "note": "Whitewashed caldera cliffs over the deep-blue Aegean Sea.",
    "parents": [
      "ctry-greece",
      "cont-eu"
    ],
    "quickWin": true
  },
  {
    "id": "stop-iceland-ring",
    "name": "Iceland Ring Road & Blue Lagoon",
    "type": "landmark",
    "region": "Europe",
    "note": "Geothermal springs, black-sand beaches & active volcanic rifts.",
    "parents": [
      "ctry-iceland",
      "cont-eu"
    ],
    "quickWin": true
  },
  {
    "id": "stop-azores",
    "name": "The Azores (Portugal)",
    "type": "landmark",
    "region": "Europe",
    "note": "Mid-Atlantic volcanic crater lakes & hot springs — 5h flight from US East Coast.",
    "parents": [
      "ctry-portugal",
      "cont-eu"
    ],
    "quickWin": true
  },
  {
    "id": "stop-bali",
    "name": "Bali (Indonesia)",
    "type": "landmark",
    "region": "Asia",
    "note": "Volcanic rice terraces, reef breaks & temple highland towns.",
    "parents": [
      "ctry-indonesia",
      "cont-as"
    ],
    "quickWin": false
  },
  {
    "id": "stop-bora-bora",
    "name": "Bora Bora / South Pacific Atolls",
    "type": "landmark",
    "region": "Oceania",
    "note": "Turquoise lagoon waters & volcanic spires in the South Pacific.",
    "parents": [
      "cont-oc"
    ],
    "quickWin": false
  },
  {
    "id": "stop-zanzibar",
    "name": "Zanzibar Archipelago (Tanzania)",
    "type": "landmark",
    "region": "Africa",
    "note": "Spice-island Stone Town & Indian Ocean coral sandbars.",
    "parents": [
      "ctry-tanzania",
      "cont-af"
    ],
    "quickWin": false
  },
  {
    "id": "stop-patagonia",
    "name": "Patagonia Glaciers (Perito Moreno & Torres del Paine)",
    "type": "landmark",
    "region": "South America",
    "note": "Calving ice fields & granite towers across Argentina and Chile.",
    "parents": [
      "ctry-argentina",
      "ctry-chile",
      "cont-sa"
    ],
    "quickWin": false
  },
  {
    "id": "stop-blue-ridge",
    "name": "Blue Ridge Parkway (VA & NC)",
    "type": "landmark",
    "region": "North America",
    "note": "469-mile scenic mountain drive linking Shenandoah & Great Smoky Mountains.",
    "parents": [
      "np-shenandoah",
      "np-great-smoky-mountains",
      "us-va",
      "us-nc",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  },
  {
    "id": "stop-pacific-coast",
    "name": "Pacific Coast Highway — Big Sur (CA)",
    "type": "landmark",
    "region": "North America",
    "note": "Bixby Bridge, coastal redwoods & cliffside ocean pullouts.",
    "parents": [
      "us-ca",
      "ctry-united-states",
      "cont-na"
    ],
    "quickWin": true
  }
];

export const PLACE_BY_ID = new Map(PLACES.map(p => [p.id, p]));

export function getAncestorIds(placeId) {
    const visited = new Set();
    const queue = [...(PLACE_BY_ID.get(placeId)?.parents || [])];
    while (queue.length) {
        const cur = queue.shift();
        if (!cur || visited.has(cur) || cur === placeId) continue;
        visited.add(cur);
        const node = PLACE_BY_ID.get(cur);
        if (node && Array.isArray(node.parents)) {
            node.parents.forEach(pid => {
                if (!visited.has(pid)) queue.push(pid);
            });
        }
    }
    return Array.from(visited);
}
