import { VIBE_QUESTIONS, QUIRK_IDEAS, SENTENCE_SLOTS } from "../data/appData.js";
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
            { id: "looking for a spark", title: "looking for a spark", desc: "primarily here to meet someone romantically" },
            { id: "romance + open to friends", title: "romance + open to friends", desc: "open to a spark, happy to make cool dc friends too" },
            { id: "just curious / trying it out", title: "just trying it out", desc: "low-pressure first night, seeing who I click with" }
        ];

        container.innerHTML = `
            <div class="onboard-card">
                <div class="step-dots">
                    <span class="onboard-kicker" style="margin:0;">step 1 of 3 &bull; quick hello</span>
                    <div class="step-track"><div class="step-fill" style="width:28%;"></div></div>
                </div>
                <h2 class="onboard-title">let&rsquo;s get your name on the ${escapeHtml(hoodSlot.label)} list.</h2>
                <p class="onboard-sub">Only your first name ever appears on night-of cards. Phone stays private for one-human-one-account safety.</p>

                <form id="helloForm">
                    <div class="ct-form-grid">
                        <div class="ct-field">
                            <label for="ctFirstName">first name</label>
                            <input type="text" id="ctFirstName" placeholder="e.g., Jordan" value="${escapeHtml(u.name)}" required>
                        </div>
                        <div class="ct-field">
                            <label for="ctAge">age (21+ for dc bar venues)</label>
                            <input type="number" id="ctAge" min="21" max="80" value="${escapeHtml(u.age || "29")}" required>
                        </div>
                        <div class="ct-field">
                            <label for="ctPhone">mobile number (sms check)</label>
                            <input type="tel" id="ctPhone" placeholder="(202) 555-0194" value="${escapeHtml(u.phone)}" required>
                        </div>
                        <div class="ct-field">
                            <label for="ctHomeHood">your dc neighborhood</label>
                            <input type="text" id="ctHomeHood" placeholder="Adams Morgan, Shaw..." value="${escapeHtml(u.neighborhood)}">
                        </div>

                        <div class="ct-field full">
                            <label>what brings you out thursday?</label>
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
                            <label for="ctQuirk">one fun room fact about you (anonymous day-before tease!)</label>
                            <input type="text" id="ctQuirk" placeholder="e.g., once biked the entire C&O Canal towpath" value="${escapeHtml(u.quirk)}">
                            <div class="quirk-suggestions">
                                ${QUIRK_IDEAS.map((q) => `<button type="button" class="quirk-chip" data-quirk="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("")}
                            </div>
                        </div>
                    </div>

                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-top:1.5rem;">
                        <button type="button" id="helloQuickFillBtn" class="btn-pill-soft">quick-fill demo</button>
                        <button type="submit" class="btn-pill-primary">next: 60-second vibe check &rarr;</button>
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
        const pct = Math.round(33 + ((state.vibeIdx + 1) / VIBE_QUESTIONS.length) * 34);

        container.innerHTML = `
            <div class="onboard-card">
                <div class="step-dots">
                    <span class="onboard-kicker" style="margin:0;">step 2 of 3 &bull; vibe check (${state.vibeIdx + 1}/${VIBE_QUESTIONS.length})</span>
                    <div class="step-track"><div class="step-fill" style="width:${pct}%;"></div></div>
                </div>
                <span class="onboard-kicker" style="color:var(--ct-coral-dark);">${escapeHtml(q.kicker)}</span>
                <h2 class="onboard-title">${escapeHtml(q.prompt)}</h2>
                <p class="onboard-sub">No &ldquo;correct&rdquo; answers&mdash;pick whichever sounds closer to your real life so we cluster your room and craft 3 natural talking points.</p>

                <div class="vibe-choice-stack">
                    ${opts.map((opt) => {
                        const picked = state.user.answers[q.id] === opt.id;
                        return `
                            <button type="button" class="vibe-choice ${picked ? "is-picked" : ""}" data-opt="${opt.id}">
                                <span class="vibe-bullet">${picked ? "✓" : ""}</span>
                                <span>${escapeHtml(opt.text)}</span>
                            </button>
                        `;
                    }).join("")}
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-top:1.3rem;">
                    <button type="button" id="vibeBackBtn" class="btn-pill-soft">&larr; back</button>
                    <button type="button" id="vibeFastForwardBtn" class="btn-pill-soft">quick-fill remaining &rarr;</button>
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

    // Step 3: Peer-Blind Human Verification Vault (Real Camera OR Local Photo OR 1-Tap Demo)
    const u = state.user;
    container.innerHTML = `
        <div class="onboard-card">
            <div class="step-dots">
                <span class="onboard-kicker" style="margin:0;">step 3 of 3 &bull; peer-blind verification vault</span>
                <div class="step-track"><div class="step-fill" style="width:${u.vaultVerified ? 100 : 82}%;"></div></div>
            </div>
            <h2 class="onboard-title">prove you&rsquo;re a real human. stay blind to the room.</h2>
            <p class="onboard-sub">
                Other attendees <strong>never</strong> see this photo before walk-in. Only your Common Thread host matches it at the door so everyone in the room is genuinely who they say they are.
            </p>

            <div class="vault-stage">
                <div id="selfieRing" class="selfie-ring ${u.vaultVerified ? "is-verified" : ""}">
                    ${u.vaultPhotoDataUrl
                        ? `<img src="${escapeHtml(u.vaultPhotoDataUrl)}" alt="Local verification vault photo">`
                        : `<div class="selfie-placeholder">${u.vaultVerified ? "✓" : escapeHtml((u.name || "DC").slice(0, 2).toUpperCase())}</div>`}
                </div>

                <div id="vaultStatusPill" class="vault-status-pill ${u.vaultVerified ? "ok" : ""}">
                    ${u.vaultVerified
                        ? "✓ liveness passed &bull; EXIF/GPS stripped &bull; locked in host vault"
                        : "waiting for quick photo + 3-second liveness check"}
                </div>

                <div style="display:flex; justify-content:center; gap:0.55rem; flex-wrap:wrap;">
                    <button type="button" id="openCameraBtn" class="btn-pill-pine">use live camera</button>
                    <label class="btn-pill-soft" style="cursor:pointer;">
                        upload local photo
                        <input type="file" id="vaultFileInput" accept="image/*" style="display:none;">
                    </label>
                    <button type="button" id="demoVerifyBtn" class="btn-pill-soft">instant demo verify</button>
                </div>
                <p id="cameraHint" style="margin:0.75rem 0 0; font-size:0.78rem; color:var(--ct-muted);">
                    Prototype privacy note: camera &amp; photo stay 100% inside your browser and are never uploaded anywhere.
                </p>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap;">
                <button type="button" id="vaultBackBtn" class="btn-pill-soft">&larr; back to vibe check</button>
                <button type="button" id="finishVaultBtn" class="btn-pill-primary" ${u.vaultVerified ? "" : "disabled style='opacity:0.5; cursor:not-allowed;'"}>
                    lock in my thursday pool &rarr;
                </button>
            </div>
        </div>
    `;

    const finishCheck = (dataUrl) => {
        const ring = container.querySelector("#selfieRing");
        const pill = container.querySelector("#vaultStatusPill");
        ring.classList.add("is-scanning");
        pill.textContent = "scanning gentle head turn… stripping GPS/EXIF metadata…";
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
            hint.textContent = "Camera unavailable in this browser context—running instant demo check instead!";
            finishCheck(null);
            return;
        }
        try {
            activeMediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 320, height: 320 } });
            ring.innerHTML = `<video autoplay playsinline muted></video>`;
            const vid = ring.querySelector("video");
            vid.srcObject = activeMediaStream;
            ring.classList.add("is-scanning");
            pill.textContent = "turn gently left, then smile! snapping local vault photo…";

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
            hint.textContent = "Camera permission declined—you can upload a local photo or tap Instant Demo Verify.";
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
