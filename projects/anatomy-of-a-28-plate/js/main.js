(function () {
    'use strict';

    const tower = document.getElementById('proportionalTower');
    const hudRemaining = document.getElementById('hudRemaining');
    const hudBarFill = document.getElementById('hudBarFill');
    const hudActiveLayer = document.getElementById('hudActiveLayer');

    window.ScrollCore.initEssay({
        slug: 'anatomy-of-a-28-plate',
        trackSelector: '#proportionalTower',
        onScroll() {
            if (!tower) return;
            const rect = tower.getBoundingClientRect();
            const anchorY = window.innerHeight * 0.42;
            const scrolledPx = window.ScrollCore.clamp(anchorY - rect.top, 0, tower.offsetHeight);
            const pctDown = window.ScrollCore.clamp(scrolledPx / Math.max(1, tower.offsetHeight), 0, 1);

            // Exact proportional descent from $28.00 down to $1.40 net profit sliver
            const remaining = Math.max(1.40, 28.00 - pctDown * 26.60);
            if (hudRemaining) {
                hudRemaining.textContent = '$' + remaining.toFixed(2);
                hudRemaining.classList.toggle('is-tiny', remaining <= 3.00);
            }
            if (hudBarFill) {
                hudBarFill.style.width = ((remaining / 28.00) * 100).toFixed(1) + '%';
            }

            let label = 'Scrolling through Ingredients (−$8.10)';
            if (scrolledPx > 2660) label = 'Bottom of the Plate: $1.40 Net Profit (5.0%)';
            else if (scrolledPx > 2315) label = 'Invisible Friction & 3% Swipe Fees (−$3.45)';
            else if (scrolledPx > 1735) label = '18th St Lease, Hoods & 24/7 Coolers (−$5.80)';
            else if (scrolledPx > 810) label = 'Real Hands & 14-Hour Kitchen Clock (−$9.25)';

            if (hudActiveLayer) hudActiveLayer.textContent = label;
        }
    });

    // Final Screen Payoff: Table-Level Survival Math (2 Plates + Cocktail Subsidy)
    const stress = {
        noDrinks: false,
        delivery: false,
        dairy: false,
        leaseReset: false
    };

    const marginHero = document.getElementById('stressMarginHero');
    const marginSub = document.getElementById('stressMarginSub');
    const marginLines = document.getElementById('stressReceiptLines');
    const stressVerdict = document.getElementById('stressVerdict');
    const copyBtn = document.getElementById('copyPlateBtn');

    function renderTableMath() {
        // Two-top dinner table: 2x $28 pasta ($56) + optionally 2x $17 cocktails ($34)
        const foodRev = 56.00;
        const drinkRev = (stress.noDrinks || stress.delivery) ? 0.00 : 34.00;
        const totalRev = foodRev + drinkRev;

        const foodCost = stress.dairy ? +(16.20 * 1.15).toFixed(2) : 16.20;
        const drinkCost = drinkRev > 0 ? +(drinkRev * 0.24).toFixed(2) : 0.00;
        const laborCost = 18.50 + (drinkRev > 0 ? 4.20 : 0);
        const rentCost = stress.leaseReset ? +(11.60 * 1.20).toFixed(2) : 11.60;
        const frictionCost = +(totalRev * 0.123).toFixed(2);
        const deliveryFee = stress.delivery ? +(foodRev * 0.25).toFixed(2) : 0.00;

        const totalCost = +(foodCost + drinkCost + laborCost + rentCost + frictionCost + deliveryFee).toFixed(2);
        const net = +(totalRev - totalCost).toFixed(2);
        const pct = ((net / totalRev) * 100).toFixed(1);

        if (marginHero) {
            marginHero.textContent = `${net >= 0 ? '+' : '−'}$${Math.abs(net).toFixed(2)}`;
            marginHero.className = `margin-hero-num ${net >= 0 ? 'is-positive' : 'is-negative'}`;
        }
        if (marginSub) {
            marginSub.textContent = `${pct}% net margin on a $${totalRev.toFixed(2)} two-person check`;
        }
        if (marginLines) {
            marginLines.innerHTML = `
                <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>2 Pasta Plates ($28 each)</span><span>+$${foodRev.toFixed(2)}</span></div>
                <div style="display:flex;justify-content:space-between;padding:4px 0;color:${drinkRev > 0 ? '#7ed4b4' : '#ff988d'};"><span>2 Cocktails / Wine ($17 each)</span><span>+$${drinkRev.toFixed(2)}</span></div>
                <div style="display:flex;justify-content:space-between;padding:4px 0;opacity:0.82;"><span>Ingredients + Drink Pour Cost</span><span>−$${(foodCost + drinkCost).toFixed(2)}</span></div>
                <div style="display:flex;justify-content:space-between;padding:4px 0;opacity:0.82;"><span>14-Hr Kitchen &amp; Bar Labor</span><span>−$${laborCost.toFixed(2)}</span></div>
                <div style="display:flex;justify-content:space-between;padding:4px 0;opacity:0.82;"><span>18th St Lease &amp; Utilities</span><span>−$${rentCost.toFixed(2)}</span></div>
                <div style="display:flex;justify-content:space-between;padding:4px 0;opacity:0.82;"><span>Card Fees, POS &amp; Overhead</span><span>−$${frictionCost.toFixed(2)}</span></div>
                ${deliveryFee > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#ff7e72;font-weight:700;"><span>Delivery App Commission (25%)</span><span>−$${deliveryFee.toFixed(2)}</span></div>` : ''}
            `;
        }
        if (stressVerdict) {
            if (net >= 12.0) {
                stressVerdict.textContent = 'This is how a neighborhood spot survives: the two pasta plates barely cleared $2.80, while the two $17 cocktails silently subsidized the entire kitchen.';
            } else if (net >= 0) {
                stressVerdict.textContent = 'Living on fumes: the dining room looks packed on Friday night, yet without the cocktail subsidy the restaurant barely clears enough to replace a broken oven.';
            } else {
                stressVerdict.textContent = `Packed dining room, red ink: the kitchen is actively paying $${Math.abs(net).toFixed(2)} out of pocket to serve this order. Multiply that across 60 tables a night and a beloved restaurant vanishes overnight.`;
            }
        }
    }

    document.querySelectorAll('[data-stress]').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.stress;
            stress[key] = !stress[key];
            btn.setAttribute('aria-pressed', String(stress[key]));
            const tag = btn.querySelector('.stress-tag');
            if (tag) tag.textContent = stress[key] ? 'ACTIVE' : 'OFF';
            renderTableMath();
        });
    });

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const flags = [
                stress.noDrinks ? 'No Drinks Ordered' : null,
                stress.delivery ? 'Delivery App (−25%)' : null,
                stress.dairy ? 'Dairy Spike (+15%)' : null,
                stress.leaseReset ? 'Lease Reset (+20%)' : null
            ].filter(Boolean);
            const txt = `Why Packed Restaurants Still Close (Anatomy of a $28 Plate)\nScenario: ${flags.length ? flags.join(' + ') : '2 Pasta Plates + 2 Cocktails (Normal Friday)'}\nTable Net: ${marginHero ? marginHero.textContent : ''} (${marginSub ? marginSub.textContent : ''})\nFrom cgibsonlab.com/projects/anatomy-of-a-28-plate/`;
            window.ScrollCore.copyText(txt, copyBtn, 'Table Math Copied');
        });
    }

    renderTableMath();
})();
