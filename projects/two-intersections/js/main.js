(function () {
    'use strict';
    const DATA = window.ESSAY_02_DATA;

    const odoFeet = document.getElementById('odoFeet');
    const odoSub = document.getElementById('odoSub');
    const dcSpotsEl = document.getElementById('dcSpotsCount');
    const dcGroceryEl = document.getElementById('dcGroceryStatus');
    const txSidewalkEl = document.getElementById('txSidewalkStatus');
    const txGroceryEl = document.getElementById('txGroceryStatus');
    const dcStrip = document.getElementById('dcMapStrip');
    const txStrip = document.getElementById('txMapStrip');
    const centerRuler = document.getElementById('centerRuler');
    const zoomoutStage = document.getElementById('zoomoutStage');
    const dirGrid = document.getElementById('dcDirectoryGrid');

    function buildDcStreetSvg() {
        let buildings = '';
        const colors = ['#C86B55', '#B84A39', '#D69A6B', '#8E5B47', '#C98A5B', '#A34E3C'];
        for (let y = 56; y < 2380; y += 70) {
            const c1 = colors[(y / 70) % colors.length | 0];
            const c2 = colors[((y / 70) + 2) % colors.length | 0];
            buildings += `<rect x="16" y="${y}" width="110" height="56" rx="5" fill="${c1}" opacity="0.92"/>`;
            buildings += `<rect x="112" y="${y + 18}" width="14" height="20" rx="2" fill="#FFF7E8"/>`;
            buildings += `<rect x="334" y="${y + 6}" width="110" height="52" rx="5" fill="${c2}" opacity="0.92"/>`;
            buildings += `<rect x="334" y="${y + 20}" width="14" height="20" rx="2" fill="#FFF7E8"/>`;
            buildings += `<circle cx="154" cy="${y + 26}" r="13" fill="#2E5E4E" opacity="0.88"/>`;
            buildings += `<circle cx="306" cy="${y + 40}" r="13" fill="#3D7864" opacity="0.88"/>`;
        }

        let markers = '';
        DATA.dcSpots.forEach(spot => {
            const y = 76 + (spot.ft / DATA.maxFeet) * 2220;
            const isGrocery = spot.cat.indexOf('Grocery') !== -1;
            const fill = isGrocery ? '#2E5E4E' : '#FAF7F1';
            const stroke = isGrocery ? '#173A2E' : '#2E5E4E';
            const txtColor = isGrocery ? '#FFFFFF' : '#18241F';
            markers += `
                <g transform="translate(0, ${y.toFixed(0)})">
                    <line x1="132" y1="0" x2="328" y2="0" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.7"/>
                    <rect x="108" y="-16" width="244" height="30" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
                    <text x="230" y="3" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="${txtColor}" font-weight="600">${spot.name}</text>
                </g>
            `;
        });

        return `<svg viewBox="0 0 460 2460" width="100%" height="2460" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg">
            <rect width="460" height="2460" fill="#E9E0CE"/>
            <!-- Continuous 12ft Brick Sidewalks -->
            <rect x="130" y="0" width="46" height="2460" fill="#D9CCB5"/>
            <rect x="284" y="0" width="46" height="2460" fill="#D9CCB5"/>
            <rect x="176" y="0" width="108" height="2460" fill="#545B64"/>
            <line x1="230" y1="0" x2="230" y2="2460" stroke="#F0C76E" stroke-width="3" stroke-dasharray="18 16"/>
            <g fill="#F4EFE6" opacity="0.86">
                <rect x="182" y="420" width="96" height="12"/>
                <rect x="182" y="960" width="96" height="12"/>
                <rect x="182" y="1520" width="96" height="12"/>
                <rect x="182" y="2060" width="96" height="12"/>
            </g>
            ${buildings}
            ${markers}
        </svg>`;
    }

    function buildTxStreetSvg() {
        let traffic = '';
        for (let y = 90; y < 2320; y += 110) {
            traffic += `<rect x="150" y="${y}" width="26" height="46" rx="6" fill="#475364" stroke="#68778c" stroke-width="1"/>`;
            traffic += `<rect x="153" y="${y + 41}" width="20" height="4" rx="2" fill="#E03E2D"/>`;
            traffic += `<rect x="284" y="${y + 34}" width="26" height="46" rx="6" fill="#3d4756"/>`;
            traffic += `<rect x="287" y="${y + 36}" width="20" height="3" rx="1" fill="#FDE6B3"/>`;
        }

        let markers = '';
        DATA.txSpots.forEach(spot => {
            const y = 76 + (spot.ft / DATA.maxFeet) * 2220;
            const isDest = spot.name.indexOf('Hashtag India') !== -1;
            const fill = isDest ? '#3A1815' : '#14181F';
            const stroke = isDest ? '#F0A23B' : '#E03E2D';
            markers += `
                <g transform="translate(0, ${y.toFixed(0)})">
                    <line x1="40" y1="0" x2="420" y2="0" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.72"/>
                    <rect x="78" y="-16" width="304" height="30" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
                    <text x="230" y="3" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.2" fill="#FFE0DA" font-weight="600">${spot.name}</text>
                </g>
            `;
        });

        return `<svg viewBox="0 0 460 2460" width="100%" height="2460" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg">
            <!-- Unpaved grass shoulders & drainage ditches (NO SIDEWALKS) -->
            <rect width="460" height="2460" fill="#232B24"/>
            <rect x="0" y="0" width="84" height="2460" fill="#2b342b"/>
            <rect x="376" y="0" width="84" height="2460" fill="#2b342b"/>
            <line x1="94" y1="0" x2="94" y2="2460" stroke="#424e42" stroke-width="6" stroke-dasharray="8 14"/>
            <line x1="366" y1="0" x2="366" y2="2460" stroke="#424e42" stroke-width="6" stroke-dasharray="8 14"/>
            <!-- FM 1385 High-Speed Roadbed -->
            <rect x="116" y="0" width="228" height="2460" fill="#262C35"/>
            <line x1="224" y1="0" x2="224" y2="2460" stroke="#F0A23B" stroke-width="2.5"/>
            <line x1="236" y1="0" x2="236" y2="2460" stroke="#F0A23B" stroke-width="2.5"/>
            <!-- Strip-center parking apron around Hashtag India near bottom -->
            <rect x="348" y="2060" width="102" height="250" rx="6" fill="#323945" stroke="#535d6e" stroke-width="2"/>
            <rect x="378" y="2130" width="60" height="110" rx="4" fill="#4c3128" stroke="#F0A23B" stroke-width="2"/>
            ${traffic}
            ${markers}
        </svg>`;
    }

    if (dcStrip) dcStrip.innerHTML = buildDcStreetSvg();
    if (txStrip) txStrip.innerHTML = buildTxStreetSvg();

    if (dirGrid) {
        dirGrid.innerHTML = DATA.dcDirectory.map(item => `
            <div class="dir-item">
                <strong>${item.name}</strong>
                <span>${item.type}</span>
            </div>
        `).join('');
    }

    window.ScrollCore.initEssay({
        slug: 'two-intersections',
        trackSelector: '#corridorTrack',
        onScroll({ trackProgress, beatIndex, reducedMotion }) {
            const isZoomOut = beatIndex >= 4 || trackProgress >= 0.78;
            const feet = Math.round(window.ScrollCore.mapRange(trackProgress, 0, 0.78, 0, DATA.maxFeet));

            if (isZoomOut) {
                if (odoFeet) odoFeet.textContent = 'GROCERY SCALE';
                if (odoSub) odoSub.textContent = 'Map Zoomed Out';
                if (centerRuler) centerRuler.textContent = 'ZOOM';
                if (dcGroceryEl) dcGroceryEl.textContent = '5 min walk';
                if (txGroceryEl) txGroceryEl.textContent = '~2 hr walk';
            } else {
                if (odoFeet) odoFeet.textContent = feet.toLocaleString() + ' ft';
                if (odoSub) odoSub.textContent = 'Nearest Restaurant Walk';
                if (centerRuler) centerRuler.textContent = feet + 'ft';
                if (dcGroceryEl) dcGroceryEl.textContent = '0.3 mi ahead';
                if (txGroceryEl) txGroceryEl.textContent = 'Miles away';
            }

            const dcUnlocked = DATA.dcSpots.filter(s => s.ft <= feet).length;
            if (dcSpotsEl) dcSpotsEl.textContent = `${Math.max(1, dcUnlocked * 3)}+ spots`;
            if (txSidewalkEl) txSidewalkEl.textContent = 'Missing';

            const panPct = window.ScrollCore.clamp(trackProgress / 0.78, 0, 1);
            const panY = -(panPct * 1760);
            if (dcStrip && !reducedMotion) dcStrip.style.transform = `translateY(${panY.toFixed(1)}px)`;
            if (txStrip && !reducedMotion) txStrip.style.transform = `translateY(${panY.toFixed(1)}px)`;

            if (zoomoutStage) {
                zoomoutStage.classList.toggle('is-visible', isZoomOut);
            }
        }
    });

    // Final-Screen Payoff
    const dcMount = document.getElementById('dcReceiptBody');
    const txMount = document.getElementById('txReceiptBody');
    const copyBtn = document.getElementById('copyErrandBtn');
    let currentKey = 'restaurant';

    function renderErrand(key) {
        currentKey = key;
        const item = DATA.errands[key];
        if (!item) return;

        function buildHtml(side) {
            return `
                <div class="receipt-row"><span>Destination</span><strong>${side.target}</strong></div>
                <div class="receipt-row"><span>How you get there</span><strong>${side.mode}</strong></div>
                <div class="receipt-row"><span>Trip time</span><strong>${side.time}</strong></div>
                <div class="receipt-row"><span>Sidewalk access</span><strong>${side.sidewalk}</strong></div>
                <div class="receipt-row"><span>Nearby choices</span><strong>${side.options}</strong></div>
                <p class="receipt-verdict">${side.verdict}</p>
            `;
        }

        if (dcMount) dcMount.innerHTML = buildHtml(item.dc);
        if (txMount) txMount.innerHTML = buildHtml(item.tx);
    }

    document.querySelectorAll('[data-errand]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-errand]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            renderErrand(btn.dataset.errand);
        });
    });

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const item = DATA.errands[currentKey];
            const text = `Two Intersections — ${item.title}\n• Adams Morgan, DC (Calvert -> 18th St NW): ${item.dc.time} (${item.dc.target})\n• North Dallas, TX (FM 1385 & Winn Ridge Blvd): ${item.tx.time} (${item.tx.target})\nFrom cgibsonlab.com/projects/two-intersections/`;
            window.ScrollCore.copyText(text, copyBtn, 'Receipt Copied');
        });
    }

    renderErrand('restaurant');
})();
