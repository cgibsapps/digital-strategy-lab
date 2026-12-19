import { SENTENCE_SLOTS } from "../data/appData.js";
import { getThemeById } from "../data/themes.js";
import { escapeHtml, renderDoorQrSvg } from "../utils/helpers.js";

export function renderHubView(container, state, pool, handlers) {
    const poolSlot = SENTENCE_SLOTS.poolSize[state.slots.poolSizeIdx];
    const hoodSlot = SENTENCE_SLOTS.neighborhood[state.slots.neighborhoodIdx];
    const actSlot = SENTENCE_SLOTS.activity[state.slots.activityIdx];
    const themeObj = getThemeById(state.theme);
    const u = state.user;

    const avgCompat = Math.round(pool.reduce((acc, p) => acc + p.hiddenScore, 0) / pool.length);
    const teasers = [
        `Someone in tomorrow's room ${pool[0].quirk}.`,
        `Someone else ${pool[1].quirk}.`,
        u.quirk ? `And one local ${u.quirk} (yep, we snuck yours in anonymously!).` : `And someone else ${pool[2].quirk}.`
    ];

    container.innerHTML = `
        <section class="boarding-pass pass-style-${state.theme}" aria-label="Your Thursday Common Thread Boarding Pass">
            <div class="pass-top">
                <span class="live-badge"><span class="pulse-dot" aria-hidden="true"></span> ${escapeHtml(themeObj.passTitlePrefix)} (${poolSlot.value}/${poolSlot.value} verified)</span>
                <span class="live-badge">soft-75% pool locked</span>
            </div>
            <h2 class="pass-title">See you Thursday, ${escapeHtml(u.name || "Friend")}.</h2>
            <p class="pass-subline">
                Zero cryptic alley drops&mdash;here&rsquo;s your exact neighborhood venue and schedule 24 hours ahead.
            </p>

            <div class="pass-meta-grid">
                <div>
                    <span class="pass-meta-label">Where</span>
                    <span class="pass-meta-val">${escapeHtml(hoodSlot.venue)}</span>
                    <div class="pass-meta-detail">${escapeHtml(hoodSlot.address)} &bull; ${escapeHtml(hoodSlot.label)}</div>
                </div>
                <div>
                    <span class="pass-meta-label">When &amp; Format</span>
                    <span class="pass-meta-val">Thursday &bull; 7:00 PM</span>
                    <div class="pass-meta-detail">${poolSlot.rounds} rounds &times; ${poolSlot.mins} min (photo-blind)</div>
                </div>
                <div>
                    <span class="pass-meta-label">8:15 PM Wind-Down</span>
                    <span class="pass-meta-val">${escapeHtml(actSlot.label)}</span>
                    <div class="pass-meta-detail">${escapeHtml(actSlot.full)}</div>
                </div>
            </div>

            <div class="pass-bottom-row">
                <span class="pass-compat-note">
                    Quietly clustered around your answers (~${avgCompat}% room avg &bull; hidden live)
                </span>
                <button type="button" id="enterLiveNightBtn" class="pass-cta-btn">
                    ${u.checkedIn ? "Enter Round 1 →" : "Check In &amp; Start Thursday Night →"}
                </button>
            </div>
            ${state.theme === "matchbook" ? `<div class="mb-striker-strip pass-striker" aria-hidden="true"><span>COMMON THREAD DC &bull; ADMIT ONE VERIFIED LOCAL</span></div>` : ""}
        </section>

        <div class="hub-grid">
            <section class="hub-card is-highlight">
                <span class="onboard-kicker">Wednesday 6:00 PM &bull; Room Tease</span>
                <h3>3 fun facts floating around your room</h3>
                <p style="margin:0; font-size:0.86rem; color:var(--ct-muted);">Zero homework&mdash;just a playful preview before walk-in. The full mystery clue deck unlocks at the ${escapeHtml(actSlot.label)} hangout after your rounds.</p>
                <ul class="tease-bullets">
                    ${teasers.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
                </ul>
            </section>

            <section class="hub-card ${state.theme === "riso" ? "riso-stub-card" : ""}">
                <span class="onboard-kicker">Thursday 6:50 PM &bull; Door Check-In Pass</span>
                <h3>Peer-blind, host-verified</h3>
                <div class="qr-checkin-box">
                    ${renderDoorQrSvg((u.name || "CT") + hoodSlot.id)}
                    <div>
                        <strong style="display:block; font-size:0.92rem;">${escapeHtml(u.name || "Guest")} &bull; ${u.vaultVerified ? "Vault Verified ✓" : "Pending"}</strong>
                        <span style="font-size:0.8rem; color:var(--ct-muted); display:block; margin-top:0.2rem;">
                            Show this 10-second pass to your host at the ${escapeHtml(hoodSlot.venue)} entrance.
                        </span>
                    </div>
                </div>
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                    <button type="button" id="toggleCheckInBtn" class="btn-pill-soft" style="flex:1;">
                        ${u.checkedIn ? "✓ Checked In at Door" : "Simulate Host Door Scan"}
                    </button>
                    <button type="button" id="editVibeBtn" class="btn-pill-soft">Edit Profile</button>
                </div>
            </section>
        </div>
    `;

    container.querySelector("#toggleCheckInBtn").addEventListener("click", handlers.onToggleCheckIn);
    container.querySelector("#enterLiveNightBtn").addEventListener("click", handlers.onEnterLive);
    container.querySelector("#editVibeBtn").addEventListener("click", handlers.onEditProfile);
}
