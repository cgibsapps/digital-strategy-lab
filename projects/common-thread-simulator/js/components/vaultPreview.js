import { escapeHtml } from "../utils/helpers.js";

export function renderVaultPreview(container, state, handlers) {
    const v = state.vault;
    const isVerified = v.smsDone && v.photoDone && v.livenessDone;

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Step 2 &bull; Peer-Blind, Platform-Verified Preview</span>
                <h2 id="vaultHeading">How Human Verification Works Without Spoiling the Blind Reveal</h2>
                <p>Try the interactive verification preview below. Nothing is uploaded or stored. Everything runs right inside your browser.</p>
            </div>
            <span class="ct-pill-note" style="${isVerified ? "background:var(--ct-secondary-tint); color:var(--ct-secondary); border-color:var(--ct-secondary);" : ""}">
                ${isVerified ? "✓ Verified for Door Check-In (Hidden From Pool)" : "Simulation Ready"}
            </span>
        </div>

        <div class="vault-grid">
            <div class="vault-box">
                <div style="display:flex; align-items:center; gap:0.9rem; margin-bottom:0.85rem;">
                    ${v.previewUrl
                        ? `<img src="${escapeHtml(v.previewUrl)}" alt="Local simulated vault photo preview" class="avatar-preview">`
                        : `<div class="avatar-preview" aria-hidden="true">${isVerified ? "✓" : "DC"}</div>`}
                    <div>
                        <strong style="display:block; font-size:0.96rem;">Private Verification Vault</strong>
                        <span style="font-size:0.82rem; color:var(--ct-muted);">
                            ${v.photoDone
                                ? "Photo locked in private host vault • EXIF/GPS metadata stripped"
                                : "Optional: preview with a sample check or pick any local image"}
                        </span>
                    </div>
                </div>

                <div class="ct-pill-group">
                    <button type="button" id="runLivenessDemoBtn" class="ct-btn-primary">
                        ${isVerified ? "Re-Run 3-Second Liveness Demo" : "Run 3-Second Liveness Demo"}
                    </button>
                    <label class="ct-btn-secondary" style="cursor:pointer;">
                        Test Local Photo (Never Uploaded)
                        <input type="file" id="localPhotoInput" accept="image/*" style="display:none;">
                    </label>
                </div>
            </div>

            <div>
                <strong style="font-size:0.9rem; display:block; margin-bottom:0.25rem;">What Happens Behind the Scenes</strong>
                <ul class="vault-checks">
                    <li class="${v.smsDone ? "done" : ""}">${v.smsDone ? "✓" : "1."} SMS Phone &amp; 21+ Gate: keeps it to one real person per account (hidden from other guests).</li>
                    <li class="${v.photoDone ? "done" : ""}">${v.photoDone ? "✓" : "2."} Solo Face Photo + EXIF/GPS Strip: stored privately in the host vault only.</li>
                    <li class="${v.livenessDone ? "done" : ""}">${v.livenessDone ? "✓" : "3."} 3-Second Liveness Match: confirms a live person, then auto-deletes raw video frames.</li>
                    <li class="${isVerified ? "done" : ""}">${isVerified ? "✓" : "4."} Host Check-In Ready: guests stay photo-blind until walk-in, and your host checks you in at the door.</li>
                </ul>
            </div>
        </div>
    `;

    container.querySelector("#runLivenessDemoBtn").addEventListener("click", handlers.onRunDemo);
    container.querySelector("#localPhotoInput").addEventListener("change", (evt) => {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => handlers.onLocalPhoto(reader.result);
        reader.readAsDataURL(file);
    });
}
