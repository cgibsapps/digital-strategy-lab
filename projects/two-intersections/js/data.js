window.ESSAY_02_DATA = {
    maxFeet: 1200,
    dcSpots: [
        { ft: 60, name: 'Calvert St Rowhouses & Stoops', cat: 'Homes' },
        { ft: 170, name: 'Tryst (Coffee & Couches)', cat: 'Cafe' },
        { ft: 270, name: 'The Diner (24/7 Corner Classic)', cat: 'Restaurant' },
        { ft: 380, name: 'Lost City Books', cat: 'Bookshop' },
        { ft: 480, name: 'Lapis (Afghan Bistro)', cat: 'Restaurant' },
        { ft: 590, name: 'Tsehay Ethiopian & Retrobottega', cat: 'Restaurants' },
        { ft: 710, name: 'The Grill From Ipanema & Garlic Girl Vintage', cat: 'Food + Shop' },
        { ft: 840, name: 'Roofers Union & Jack Rose Dining Saloon', cat: 'Bars + Dining' },
        { ft: 960, name: 'Madam’s Organ & Live Music', cat: 'Nightlife' },
        { ft: 1120, name: 'Harris Teeter (Kalorama Rd Grocery)', cat: 'Grocery · 5 min walk' }
    ],
    txSpots: [
        { ft: 70, name: 'FM 1385 & Winn Ridge Blvd Exit', cat: 'Zero Sidewalk' },
        { ft: 280, name: 'Grass Shoulder & Drainage Culvert', cat: 'Unpaved Edge' },
        { ft: 520, name: '55 MPH Arterial Lanes & Turn Bay', cat: 'No Crosswalk' },
        { ft: 780, name: 'Utility Easement & Gravel Drop-Off', cat: 'Zero Pedestrian Path' },
        { ft: 1080, name: 'Hashtag India (2965 FM 1385) — Nearest Restaurant', cat: 'Strip Plaza · No Walk Path' }
    ],
    dcDirectory: [
        { name: 'Harris Teeter (Kalorama Rd)', type: 'Full Grocery · 5 min walk' },
        { name: 'Lapis', type: 'Restaurant' },
        { name: 'The Diner', type: 'Restaurant' },
        { name: 'Tsehay Ethiopian', type: 'Restaurant' },
        { name: 'Retrobottega', type: 'Italian Market & Deli' },
        { name: 'The Grill From Ipanema', type: 'Restaurant' },
        { name: 'Tryst', type: 'Coffeehouse & Bar' },
        { name: 'Lost City Books', type: 'Independent Bookshop' },
        { name: 'Garlic Girl Vintage', type: 'Neighborhood Shop' },
        { name: 'Roofers Union', type: 'Restaurant & Rooftop' },
        { name: 'Jack Rose Dining Saloon', type: 'Dining & Whiskey Bar' },
        { name: 'Madam’s Organ', type: 'Live Music & Bar' }
    ],
    errands: {
        restaurant: {
            title: 'Walk to the Nearest Restaurant',
            dc: {
                target: 'Lapis, The Diner, Tsehay, or Retrobottega',
                mode: 'Walk on wide, shaded sidewalks',
                time: '3 to 6 min on foot',
                sidewalk: '100% continuous sidewalks + crosswalks',
                options: '30+ restaurants, cafes, bars & shops along 18th St NW',
                verdict: 'Dinner is a casual stroll. You can change your mind three times just looking in the windows.'
            },
            tx: {
                target: 'Hashtag India (2965 FM 1385)',
                mode: 'Car required — unsafe to walk along FM 1385',
                time: '4 min drive / dangerous grass-shoulder walk',
                sidewalk: 'Broken or missing sidewalks along FM 1385',
                options: '1 small strip center reachable only by stepping beside high-speed lanes',
                verdict: 'Even when a great restaurant sits right down the road, missing sidewalks lock you inside a car.'
            }
        },
        groceries: {
            title: 'Weekly Full Grocery Run',
            dc: {
                target: 'Harris Teeter on Kalorama Rd NW',
                mode: 'Walk with tote bags (plus Retrobottega on the way)',
                time: '5 to 8 min walk each way',
                sidewalk: 'Continuous brick & concrete sidewalks door to door',
                options: 'Full supermarket + corner markets + bakery within 0.3 miles',
                verdict: 'You can grab fresh produce for tonight’s dinner without touching car keys.'
            },
            tx: {
                target: 'Nearest Full Grocery Corridor (toward US-380)',
                mode: 'Mandatory car trip on congested FM 1385',
                time: '~2 hour walk each way (or 15–25 min drive in traffic)',
                sidewalk: 'Barely any sidewalks for miles',
                options: 'Zero walkable full grocery stores near Winn Ridge Blvd',
                verdict: 'Forgetting milk isn’t a 5-minute errand. Without a car, basic groceries are a two-hour highway trek.'
            }
        },
        afternoon: {
            title: 'Spontaneous Coffee, Bookshop & Dinner',
            dc: {
                target: 'Tryst → Lost City Books → Garlic Girl Vintage → Jack Rose',
                mode: 'One relaxed walking loop',
                time: 'Zero minutes spent parking or sitting at signals',
                sidewalk: 'Tree-lined 18th St NW the entire afternoon',
                options: 'Coffee, books, vintage shops, dinner & Madam’s Organ on one stretch',
                verdict: 'Your neighborhood functions like an open-air living room where stops chain together effortlessly.'
            },
            tx: {
                target: 'Multiple separate strip centers across North Dallas',
                mode: '3 separate car trips + 3 parking lots',
                time: '40+ min spent in traffic & turning onto FM 1385',
                sidewalk: 'Zero walkable links between destinations',
                options: 'Every single stop requires buckling back in and re-entering arterial traffic',
                verdict: 'Spontaneous plans turn into logistics. If you have to drive three separate times, you usually just stay home.'
            }
        }
    }
};
