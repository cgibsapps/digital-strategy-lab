import { QUESTIONS, DIMENSIONS } from "../data/questions.js";
import { scoreUserProfile } from "../services/matchingEngine.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderQuizRunner(container, state, handlers) {
    const answeredCount = Object.keys(state.answers).length;
    const isComplete = answeredCount === QUESTIONS.length;
    const currentQ = QUESTIONS[state.currentQuestionIdx] || QUESTIONS[0];
    const displayOptions = state.shuffledOptions[currentQ.id] || currentQ.options;
    const profile = scoreUserProfile(state.answers);

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Step 1 &bull; Anti-Steering Intake Quiz</span>
                <h2 id="quizHeading">Build Your 5-Dimension Vibe Profile (${answeredCount} / ${QUESTIONS.length})</h2>
                <p>Every choice is balanced and respectable—shuffled cleanly with Fisher-Yates randomization so there is no &ldquo;right&rdquo; answer to game.</p>
            </div>
            <div class="ct-pill-group">
                <button type="button" id="loadDemoProfileBtn" class="ct-btn-secondary">Load Quick Demo Profile</button>
                ${answeredCount > 0 ? `<button type="button" id="resetQuizBtn" class="ct-btn-secondary">Reset Quiz</button>` : ""}
            </div>
        </div>

        <div class="quiz-progress-bar" role="progressbar" aria-valuenow="${answeredCount}" aria-valuemin="0" aria-valuemax="${QUESTIONS.length}">
            <div class="quiz-progress-fill" style="width:${(answeredCount / QUESTIONS.length) * 100}%"></div>
        </div>

        <div class="quiz-card">
            <div class="quiz-meta">
                <span>Question ${state.currentQuestionIdx + 1} of ${QUESTIONS.length}</span>
                <span>${isComplete ? "Profile Ready — Feel free to tweak any answer" : "Pick whichever feels closer to your real life"}</span>
            </div>
            <h3 class="quiz-prompt">${escapeHtml(currentQ.prompt)}</h3>
            <div class="choice-grid">
                ${displayOptions.map((opt) => {
                    const picked = state.answers[currentQ.id] === opt.id;
                    return `
                        <button type="button" class="choice-btn ${picked ? "is-picked" : ""}" data-choice="${opt.id}" aria-pressed="${picked}">
                            ${escapeHtml(opt.text)}
                        </button>
                    `;
                }).join("")}
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; gap:0.5rem; flex-wrap:wrap;">
                <button type="button" id="prevQBtn" class="ct-btn-secondary" ${state.currentQuestionIdx === 0 ? "disabled" : ""}>&larr; Previous</button>
                <div class="ct-pill-group">
                    ${QUESTIONS.map((q, idx) => `
                        <button type="button"
                            class="ct-btn-pill ${idx === state.currentQuestionIdx ? "is-selected" : ""}"
                            data-jump="${idx}"
                            style="padding:0.24rem 0.55rem; font-size:0.76rem; ${state.answers[q.id] && idx !== state.currentQuestionIdx ? "background:var(--ct-secondary-tint); border-color:var(--ct-secondary);" : ""}">
                            ${idx + 1}
                        </button>
                    `).join("")}
                </div>
                <button type="button" id="nextQBtn" class="ct-btn-secondary" ${state.currentQuestionIdx === QUESTIONS.length - 1 ? "disabled" : ""}>Next &rarr;</button>
            </div>
        </div>

        <div class="profile-bars" aria-label="Your current 5-dimension profile">
            ${DIMENSIONS.map((d) => `
                <div class="dim-card">
                    <div class="dim-title">${escapeHtml(d.label)}</div>
                    <div class="dim-track">
                        <div class="dim-dot" style="left:${profile[d.id]}%;" title="${profile[d.id]} / 100"></div>
                    </div>
                    <div class="dim-poles">
                        <span>${escapeHtml(d.low)}</span>
                        <span>${escapeHtml(d.high)}</span>
                    </div>
                </div>
            `).join("")}
        </div>
    `;

    container.querySelector("#loadDemoProfileBtn").addEventListener("click", handlers.onLoadDemo);
    const resetBtn = container.querySelector("#resetQuizBtn");
    if (resetBtn) resetBtn.addEventListener("click", handlers.onReset);

    container.querySelectorAll("[data-choice]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onAnswer(currentQ.id, btn.dataset.choice));
    });
    container.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onJump(Number(btn.dataset.jump)));
    });
    container.querySelector("#prevQBtn").addEventListener("click", () => handlers.onJump(Math.max(0, state.currentQuestionIdx - 1)));
    container.querySelector("#nextQBtn").addEventListener("click", () => handlers.onJump(Math.min(QUESTIONS.length - 1, state.currentQuestionIdx + 1)));
}
