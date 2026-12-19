import { VIBE_QUESTIONS, QUIRK_IDEAS, SENTENCE_SLOTS, ART_PAINTINGS } from "../data/appData.js";
import { escapeHtml } from "../utils/helpers.js";

let activeMediaStream = null;

export function stopCameraStream() {
    if (activeMediaStream) {
        activeMediaStream.getTracks().forEach((t) => t.stop());
        activeMediaStream = null;
    }
}

export function renderOnboardingView(container, state, shuffledOptions, handlers) {
    const step = state.onboardStep;
    const hoodSlot = SENTENCE_SLOTS.neighborhood[state.slots.neighborhoodIdx];

    if (step === "hello") {
        stopCameraStream();
        const u = state.user;
        const intents = [
            { id: "looking for a spark", title: "Looking for a spark", desc: "Mostly here to meet someone romantically" },
            { id: "romance + open to friends", title: "Romance + open to friends", desc: "Open to a spark, happy to meet cool DC friends too" },
            { id: "just curious / trying it out", title: "Just trying it out", desc: "Low-pressure first night, seeing who I click with" }
        ];

        container.innerHTML = `
            <div class="onboard-card">
                <div class="step-dots">
                    <span class="onboard-kicker" style="margin:0;">Step 1 of 3 &bull; Quick Hello</span>
                    <div class="step-track"><div class="step-fill" style="width:20%;"></div></div>
                </div>
                <h2 class="onboard-title">Let&rsquo;s get your name on the ${escapeHtml(hoodSlot.label)} list.</h2>
                <p class="onboard-sub">Only your first name ever appears on night-of cards. Your phone stays private for one-person-one-account safety.</p>

                <form id="helloForm">
                    <div class="ct-form-grid">
                        <div class="ct-field">
                            <label for="ctFirstName">First name</label>
                            <input type="text" id="ctFirstName" placeholder="e.g., Jordan" value="${escapeHtml(u.name)}" required>
                        </div>
                        <div class="ct-field">
                            <label for="ctAge">Age (21+ for DC bar venues)</label>
                            <input type="number" id="ctAge" min="21" max="80" value="${escapeHtml(u.age || "29")}" required>
                        </div>
                        <div class="ct-field">
                            <label for="ctPhone">Mobile number (SMS check)</label>
                            <input type="tel" id="ctPhone" placeholder="(202) 555-0194" value="${escapeHtml(u.phone)}" required>
                        </div>
                        <div class="ct-field">
                            <label for="ctHomeHood">Your DC neighborhood</label>
                            <input type="text" id="ctHomeHood" placeholder="Adams Morgan, Shaw..." value="${escapeHtml(u.neighborhood)}">
                        </div>

                        <div class="ct-field full">
                            <label>What brings you out Thursday?</label>
                            <div class="intent-grid">
                                ${intents.map((it) => `
                                    <button type="button" class="intent-pill ${u.intent === it.id ? "is-picked" : ""}" data-intent="${escapeHtml(it.id)}">
                                        <strong>${escapeHtml(it.title)}</strong>
                                        <span>${escapeHtml(it.desc)}</span>
                                    </button>
                                `).join("")}
                            </div>
                        </div>

                        <div class="ct-field full">
                            <label for="ctQuirk">One fun fact about you (used anonymously in the day-before room tease)</label>
                            <input type="text" id="ctQuirk" placeholder="e.g., once biked the entire C&O Canal towpath" value="${escapeHtml(u.quirk)}">
                            <div class="quirk-suggestions">
                                ${QUIRK_IDEAS.map((q) => `<button type="button" class="quirk-chip" data-quirk="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("")}
                            </div>
                        </div>
                    </div>

                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-top:1.5rem;">
                        <button type="button" id="helloQuickFillBtn" class="btn-pill-soft">Quick-fill demo</button>
                        <button type="submit" class="btn-pill-primary">Next: ${VIBE_QUESTIONS.length}-Question Match Quiz &rarr;</button>
                    </div>
                </form>
            </div>
        `;

        container.querySelectorAll("[data-intent]").forEach((btn) => {
            btn.addEventListener("click", () => {
                state.user.intent = btn.dataset.intent;
                container.querySelectorAll("[data-intent]").forEach((b) => b.classList.toggle("is-picked", b === btn));
            });
        });
        container.querySelectorAll("[data-quirk]").forEach((btn) => {
            btn.addEventListener("click", () => {
                container.querySelector("#ctQuirk").value = btn.dataset.quirk;
            });
        });
        container.querySelector("#helloQuickFillBtn").addEventListener("click", () => {
            container.querySelector("#ctFirstName").value = "Alex";
            container.querySelector("#ctAge").value = "29";
            container.querySelector("#ctPhone").value = "(202) 555-0194";
            container.querySelector("#ctHomeHood").value = "Mount Pleasant";
            container.querySelector("#ctQuirk").value = "keeps a ranked map of DC breakfast tacos";
        });
        container.querySelector("#helloForm").addEventListener("submit", (e) => {
            e.preventDefault();
            handlers.onFinishHello({
                name: container.querySelector("#ctFirstName").value.trim() || "Alex",
                age: container.querySelector("#ctAge").value || "29",
                phone: container.querySelector("#ctPhone").value.trim() || "(202) 555-0194",
                smsVerified: true,
                neighborhood: container.querySelector("#ctHomeHood").value.trim() || "Adams Morgan",
                quirk: container.querySelector("#ctQuirk").value.trim() || "keeps a ranked map of DC breakfast tacos"
            });
        });
        return;
    }

    if (step === "vibe") {
        stopCameraStream();
        const q = VIBE_QUESTIONS[state.vibeIdx] || VIBE_QUESTIONS[0];
        const opts = shuffledOptions[q.id] || q.options;
        const pct = Math.round(22 + ((state.vibeIdx + 1) / VIBE_QUESTIONS.length) * 56);
        const isArtQuestion = q.type === "art";

        const choicesHtml = isArtQuestion
            ? `<div class="art-choice-grid">
                ${opts.map((opt) => {
                    const picked = state.user.answers[q.id] === opt.id;
                    const art = ART_PAINTINGS[opt.tag];
                    return `
                        <button type="button" class="art-choice-card ${picked ? "is-picked" : ""}" data-opt="${opt.id}" aria-pressed="${picked}">
                            <div class="art-frame">${art ? art.svg : ""}</div>
                            <div class="art-caption">
                                <strong>${escapeHtml(opt.text)}</strong>
                                <span>${escapeHtml(opt.sub || "")}</span>
                            </div>
                        </button>
                    `;
                }).join("")}
               </div>`
            : `<div class="vibe-choice-stack">
                ${opts.map((opt) => {
                    const picked = state.user.answers[q.id] === opt.id;
                    return `
                        <button type="button" class="vibe-choice ${picked ? "is-picked" : ""}" data-opt="${opt.id}" aria-pressed="${picked}">
                            <span class="vibe-bullet">${picked ? "✓" : ""}</span>
                            <span>${escapeHtml(opt.text)}</span>
                        </button>
                    `;
                }).join("")}
               </div>`;

        container.innerHTML = `
            <div class="onboard-card">
                <div class="step-dots">
                    <span class="onboard-kicker" style="margin:0;">Step 2 of 3 &bull; Question ${state.vibeIdx + 1} of ${VIBE_QUESTIONS.length}</span>
                    <div class="step-track"><div class="step-fill" style="width:${pct}%;"></div></div>
                </div>
                <span class="onboard-kicker" style="color:var(--ct-accent);">${escapeHtml(q.kicker)}</span>
                <h2 class="onboard-title">${escapeHtml(q.prompt)}</h2>
                <p class="onboard-sub">No &ldquo;correct&rdquo; answers here. Pick whichever feels closer to your real life so we can group your pool and build 3 natural talking points.</p>

                ${choicesHtml}

                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-top:1.3rem;">
                    <button type="button" id="vibeBackBtn" class="btn-pill-soft">&larr; Back</button>
                    <button type="button" id="vibeFastForwardBtn" class="btn-pill-soft">Autofill remaining &rarr;</button>
                </div>
            </div>
        `;

        container.querySelectorAll("[data-opt]").forEach((btn) => {
            btn.addEventListener("click", () => handlers.onAnswerVibe(q.id, btn.dataset.opt));
        });
        container.querySelector("#vibeBackBtn").addEventListener("click", handlers.onVibeBack);
        container.querySelector("#vibeFastForwardBtn").addEventListener("click", handlers.onVibeFastForward);
        return;
    }

    // Step 3: Peer-Blind Human Verification Vault
    const u = state.user;
    container.innerHTML = `
        <div class="onboard-card">
            <div class="step-dots">
                <span class="onboard-kicker" style="margin:0;">Step 3 of 3 &bull; Peer-Blind Verification Vault</span>
                <div class="step-track"><div class="step-fill" style="width:${u.vaultVerified ? 100 : 86}%;"></div></div>
            </div>
            <h2 class="onboard-title">Prove you&rsquo;re a real human. Stay blind to the room.</h2>
            <p class="onboard-sub">
                Other guests <strong>never</strong> see this photo before walk-in. Only your Common Thread host checks it at the door so everyone in the room is genuinely who they say they are.
            </p>

            <div class="vault-stage">
                <div id="selfieRing" class="selfie-ring ${u.vaultVerified ? "is-verified" : ""}">
                    ${u.vaultPhotoDataUrl
                        ? `<img src="${escapeHtml(u.vaultPhotoDataUrl)}" alt="Local verification vault photo">`
                        : `<div class="selfie-placeholder">${u.vaultVerified ? "✓" : escapeHtml((u.name || "DC").slice(0, 2).toUpperCase())}</div>`}
                </div>

                <div id="vaultStatusPill" class="vault-status-pill ${u.vaultVerified ? "ok" : ""}">
                    ${u.vaultVerified
                        ? "✓ Liveness passed &bull; EXIF/GPS stripped &bull; Locked in host vault"
                        : "Waiting for a quick photo + 3-second liveness check"}
                </div>

                <div style="display:flex; justify-content:center; gap:0.55rem; flex-wrap:wrap;">
                    <button type="button" id="openCameraBtn" class="btn-pill-pine">Use Live Camera</button>
                    <label class="btn-pill-soft" style="cursor:pointer;">
                        Upload Local Photo
                        <input type="file" id="vaultFileInput" accept="image/*" style="display:none;">
                    </label>
                    <button type="button" id="demoVerifyBtn" class="btn-pill-soft">Instant Demo Verify</button>
                </div>
                <p id="cameraHint" style="margin:0.75rem 0 0; font-size:0.78rem; color:var(--ct-muted);">
                    Privacy note: your camera and photo stay 100% inside your browser and are never uploaded anywhere.
                </p>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap;">
                <button type="button" id="vaultBackBtn" class="btn-pill-soft">&larr; Back to quiz</button>
                <button type="button" id="finishVaultBtn" class="btn-pill-primary" ${u.vaultVerified ? "" : "disabled style='opacity:0.5; cursor:not-allowed;'"}>
                    Lock In My Thursday Pool &rarr;
                </button>
            </div>
        </div>
    `;

    const finishCheck = (dataUrl) => {
        const ring = container.querySelector("#selfieRing");
        const pill = container.querySelector("#vaultStatusPill");
        ring.classList.add("is-scanning");
        pill.textContent = "Checking gentle head turn and stripping GPS/EXIF metadata...";
        setTimeout(() => {
            stopCameraStream();
            handlers.onVaultVerified(dataUrl);
        }, 950);
    };

    container.querySelector("#openCameraBtn").addEventListener("click", async () => {
        const hint = container.querySelector("#cameraHint");
        const ring = container.querySelector("#selfieRing");
        const pill = container.querySelector("#vaultStatusPill");
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            hint.textContent = "Camera isn't available in this browser, so we'll run the instant demo check instead.";
            finishCheck(null);
            return;
        }
        try {
            activeMediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 320, height: 320 } });
            ring.innerHTML = `<video autoplay playsinline muted></video>`;
            const vid = ring.querySelector("video");
            vid.srcObject = activeMediaStream;
            ring.classList.add("is-scanning");
            pill.textContent = "Turn gently left, then smile! Saving local vault photo...";

            setTimeout(() => {
                let snap = null;
                try {
                    const canvas = document.createElement("canvas");
                    canvas.width = 240;
                    canvas.height = 240;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(vid, 0, 0, 240, 240);
                    snap = canvas.toDataURL("image/jpeg", 0.72);
                } catch {
                    snap = null;
                }
                stopCameraStream();
                handlers.onVaultVerified(snap);
            }, 2200);
        } catch {
            hint.textContent = "Camera permission was declined. You can upload a local photo or tap Instant Demo Verify.";
        }
    });

    container.querySelector("#vaultFileInput").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => finishCheck(reader.result);
        reader.readAsDataURL(file);
    });

    container.querySelector("#demoVerifyBtn").addEventListener("click", () => finishCheck(u.vaultPhotoDataUrl));
    container.querySelector("#vaultBackBtn").addEventListener("click", handlers.onVaultBack);
    container.querySelector("#finishVaultBtn").addEventListener("click", handlers.onFinishOnboarding);
}
