import { computeReveal } from "../services/matchingService.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderMorningRevealView(container, state, userProfile, pool, handlers) {
    const rev = state.reveal;
    const votedCount = Object.keys(rev.votes).length;
    const results = rev.revealed ? computeReveal(userProfile, pool, rev.votes) : null;

    if (!rev.revealed) {
        container.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:1rem; flex-wrap:wrap; margin-bottom:0.75rem;">
                <div>
                    <span class="onboard-kicker">friday 9:00 am &bull; private 24-hour voting window</span>
                    <h2 class="onboard-title" style="margin-bottom:0.25rem;">who did you click with last night?</h2>
                    <p style="margin:0; font-size:0.9rem; color:var(--ct-muted);">
                        100% double-opt-in. Nobody ever sees an unrequited pick, and splitting <strong>Spark</strong> from <strong>Friend</strong> keeps everything honest.
                    </p>
                </div>
                <button type="button" id="quickFillVotesBtn" class="btn-pill-soft">auto-fill sample votes</button>
            </div>

            <div class="vote-list">
                ${pool.map((p, i) => {
                    const v = rev.votes[p.id] || "";
                    const note = state.live.notes[p.id];
                    return `
                        <div class="vote-row-card">
                            <div>
                                <strong style="font-size:0.98rem;">R${i + 1}: ${escapeHtml(p.name)}</strong>
                                <span style="font-size:0.82rem; color:var(--ct-muted); margin-left:0.35rem;">${escapeHtml(p.neighborhood)} &bull; ${escapeHtml(p.intent)}</span>
                                ${note ? `<div><span class="vote-note-chip">Your note: &ldquo;${escapeHtml(note)}&rdquo;</span></div>` : ""}
                            </div>
                            <div class="signal-group" role="group" aria-label="Private choice for ${escapeHtml(p.name)}">
                                <button type="button" class="sig-btn spark ${v === "spark" ? "is-on" : ""}" data-pid="${p.id}" data-sig="spark">&#10024; spark</button>
                                <button type="button" class="sig-btn friend ${v === "friend" ? "is-on" : ""}" data-pid="${p.id}" data-sig="friend">&#127807; friend</button>
                                <button type="button" class="sig-btn pass ${v === "pass" ? "is-on" : ""}" data-pid="${p.id}" data-sig="pass">pass</button>
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-top:1.25rem;">
                <span style="font-size:0.84rem; color:var(--ct-muted);">${votedCount} of ${pool.length} selected</span>
                <button type="button" id="unlockRevealBtn" class="btn-pill-primary">
                    submit private picks &amp; reveal matches &rarr;
                </button>
            </div>
        `;

        container.querySelectorAll("[data-pid]").forEach((btn) => {
            btn.addEventListener("click", () => handlers.onVote(btn.dataset.pid, btn.dataset.sig));
        });
        container.querySelector("#quickFillVotesBtn").addEventListener("click", handlers.onQuickFillVotes);
        container.querySelector("#unlockRevealBtn").addEventListener("click", handlers.onUnlockReveal);
        return;
    }

    // Mutual Match Reveal + Real Working 72-Hour Chat!
    const activeSpark = results.sparks.find((s) => s.partner.id === rev.activeChatPartnerId) || results.sparks[0] || null;
    const activeChatMsgs = activeSpark ? (rev.chats[activeSpark.partner.id] || []) : [];

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:1rem; flex-wrap:wrap; margin-bottom:0.75rem;">
            <div>
                <span class="onboard-kicker" style="color:var(--ct-coral-dark);">friday morning &bull; mutual connections unlocked</span>
                <h2 class="onboard-title" style="margin-bottom:0.25rem;">good news, ${escapeHtml((state.user.name || "friend").toLowerCase())}.</h2>
                <p style="margin:0; font-size:0.9rem; color:var(--ct-muted);">
                    Mutual Sparks open a <strong>72-hour chat</strong> pre-loaded with a DC date idea matched to your shared answers so plans actually happen.
                </p>
            </div>
            <button type="button" id="editVotesBtn" class="btn-pill-soft">change my picks</button>
        </div>

        ${results.sparks.length === 0 && results.friends.length === 0 ? `
            <div class="hub-card" style="text-align:center; padding:2rem;">
                <h3>No mutual matches on those picks yet!</h3>
                <p style="color:var(--ct-muted);">Tap <strong>change my picks</strong> above (or try a couple Spark &amp; Friend selections) to test the 72-hour match chat.</p>
            </div>
        ` : `
            <div class="reveal-grid">
                ${results.sparks.map((m) => `
                    <article class="match-reveal-card is-spark">
                        <div style="display:flex; align-items:center; gap:0.75rem;">
                            <div class="avatar-badge" style="background:${escapeHtml(m.partner.color)};">${escapeHtml(m.partner.name.slice(0, 1))}</div>
                            <div>
                                <span style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--ct-coral-dark);">&#10024; mutual spark &bull; 71h 58m left</span>
                                <h3 style="font-family:var(--ct-serif); margin:0.1rem 0 0; font-size:1.25rem;">${escapeHtml(m.partner.name)} (${escapeHtml(m.partner.neighborhood)})</h3>
                            </div>
                        </div>
                        <div style="font-size:0.86rem; line-height:1.48; background:rgba(255,255,255,0.75); border-radius:12px; padding:0.7rem 0.85rem;">
                            <strong style="display:block; font-size:0.76rem; text-transform:uppercase; color:var(--ct-sage); margin-bottom:0.2rem;">tailored dc date idea</strong>
                            ${escapeHtml(m.dateSpot)}
                        </div>
                        <button type="button" class="btn-pill-pine" data-openchat="${m.partner.id}" style="width:100%;">
                            ${activeSpark && activeSpark.partner.id === m.partner.id ? "chat open below ↓" : `open 72h chat with ${escapeHtml(m.partner.name.toLowerCase())}`}
                        </button>
                    </article>
                `).join("")}

                ${results.friends.map((m) => `
                    <article class="match-reveal-card is-friend">
                        <div style="display:flex; align-items:center; gap:0.75rem;">
                            <div class="avatar-badge" style="background:${escapeHtml(m.partner.color)};">${escapeHtml(m.partner.name.slice(0, 1))}</div>
                            <div>
                                <span style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--ct-sage);">&#127807; mutual friend</span>
                                <h3 style="font-family:var(--ct-serif); margin:0.1rem 0 0; font-size:1.25rem;">${escapeHtml(m.partner.name)} (${escapeHtml(m.partner.neighborhood)})</h3>
                            </div>
                        </div>
                        <p style="margin:0; font-size:0.86rem; color:var(--ct-muted); line-height:1.48;">
                            Both of you felt a great friend vibe. Opt into a casual Saturday morning DC coffee walk with your mutual Friend group!
                        </p>
                        <button type="button" id="joinPodBtn" class="btn-pill-soft" style="background:#fff; width:100%;">
                            ${rev.friendPodJoined ? "✓ In for Saturday Coffee Walk!" : "opt into saturday coffee walk pod"}
                        </button>
                    </article>
                `).join("")}
            </div>
        `}

        ${activeSpark ? `
            <section class="chat-panel" aria-label="72-hour match chat with ${escapeHtml(activeSpark.partner.name)}">
                <div class="chat-head">
                    <div>
                        <strong style="font-family:var(--ct-serif); font-size:1.1rem;">${escapeHtml(activeSpark.partner.name)}</strong>
                        <span style="font-size:0.78rem; color:var(--ct-pine-muted); margin-left:0.5rem;">${escapeHtml(activeSpark.partner.neighborhood)} &bull; chat closes in 71h 58m</span>
                    </div>
                    <span class="live-badge">date nudge loaded</span>
                </div>

                <div id="ctChatMessages" class="chat-messages">
                    <div class="chat-bubble is-system">
                        You and ${escapeHtml(activeSpark.partner.name)} both picked <strong>Spark</strong>! Based on your overlap, we suggest: <em>${escapeHtml(activeSpark.dateSpot)}</em>.
                    </div>
                    ${activeChatMsgs.map((msg) => `
                        <div class="chat-bubble ${msg.from === "me" ? "is-me" : "is-them"}">${escapeHtml(msg.text)}</div>
                    `).join("")}
                </div>

                <div class="chat-quick-replies">
                    <button type="button" class="quirk-chip" data-quick="So glad we matched! Down for ${escapeHtml(activeSpark.dateSpot)} this weekend?">Suggest the DC spot</button>
                    <button type="button" class="quirk-chip" data-quick="Had the best time talking last night—still laughing about the mystery clues!">Mention last night</button>
                </div>

                <form id="ctChatForm" class="chat-form">
                    <input type="text" id="ctChatInput" placeholder="send ${escapeHtml(activeSpark.partner.name.toLowerCase())} a note..." autocomplete="off" required>
                    <button type="submit" class="btn-pill-primary" style="padding:0.62rem 1.25rem;">send</button>
                </form>
            </section>
        ` : ""}
    `;

    container.querySelector("#editVotesBtn").addEventListener("click", handlers.onEditVotes);
    container.querySelectorAll("[data-openchat]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onOpenChat(btn.dataset.openchat));
    });
    const podBtn = container.querySelector("#joinPodBtn");
    if (podBtn) podBtn.addEventListener("click", handlers.onToggleFriendPod);

    if (activeSpark) {
        const msgBox = container.querySelector("#ctChatMessages");
        msgBox.scrollTop = msgBox.scrollHeight;

        container.querySelectorAll("[data-quick]").forEach((btn) => {
            btn.addEventListener("click", () => handlers.onSendChat(activeSpark.partner, btn.dataset.quick));
        });
        container.querySelector("#ctChatForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const inp = container.querySelector("#ctChatInput");
            const txt = inp.value.trim();
            if (!txt) return;
            inp.value = "";
            handlers.onSendChat(activeSpark.partner, txt);
        });
    }
}
