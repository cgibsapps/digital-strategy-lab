import { SAMPLE_CHAINS } from './data/sampleChainsData.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const state = {
    chainId: SAMPLE_CHAINS[0].id,
    method: 'master', // 'master' | 'interpolation' | 'original'
    sampleCount: 1,
    prominence: 'hook' // 'subtle' | 'hook'
};

const dom = {
    chainRoot: document.getElementById('dnaChainRoot'),
    simRoot: document.getElementById('clearanceSimRoot')
};

function getChain() {
    return SAMPLE_CHAINS.find(c => c.id === state.chainId) || SAMPLE_CHAINS[0];
}

function computeClearance() {
    if (state.method === 'original') {
        return {
            origPublishingShare: 0,
            origMasterShare: 0,
            newArtistShare: 100,
            upfrontEstimate: '$0',
            approvalsNeeded: '0 external approvals — you own 100% of both Master & Publishing.',
            mixtapeRisk: 'Cleared Immediately'
        };
    }

    const perPub = state.prominence === 'hook' ? 35 : 15;
    const perMaster = state.method === 'master' ? (state.prominence === 'hook' ? 20 : 10) : 0;

    let origPublishingShare = Math.min(85, perPub * state.sampleCount);
    let origMasterShare = Math.min(100 - origPublishingShare, perMaster * state.sampleCount);
    const newArtistShare = Math.max(0, 100 - origPublishingShare - origMasterShare);

    const baseUpfront = state.method === 'master' ? 5000 : 2000;
    const upfrontVal = baseUpfront * state.sampleCount * (state.prominence === 'hook' ? 2 : 1);
    const approvals = state.method === 'master'
        ? `${state.sampleCount * 2}+ separate sign-offs (Original Label Master + Original Songwriter Publisher per sample).`
        : `${state.sampleCount}+ publisher sign-offs (Original Master Label bypassed via studio replay!).`;

    const mixtapeRisk = newArtistShare <= 15
        ? 'High Risk of Being Blocked / Pulled From Streaming'
        : newArtistShare <= 45
            ? 'Expensive Clearance — Often Delayed Months or Years'
            : 'Manageable Clearance With Fair Publishing Split';

    return {
        origPublishingShare,
        origMasterShare,
        newArtistShare,
        upfrontEstimate: `~$${upfrontVal.toLocaleString('en-US')}`,
        approvalsNeeded: approvals,
        mixtapeRisk
    };
}

function renderChain() {
    const ch = getChain();
    dom.chainRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="dnaChainHead" class="panel-title">1. Trace Famous Sample DNA Across Decades</h2>
            <button type="button" class="btn-primary" id="copyDnaBtn">Copy Sample DNA Summary</button>
        </div>

        <div class="chain-pills" role="group" aria-label="Sample lineage chains">
            ${SAMPLE_CHAINS.map(c => `
                <button type="button" class="chip-btn" data-chain="${escapeHtml(c.id)}" aria-pressed="${c.id === state.chainId ? 'true' : 'false'}">${escapeHtml(c.label)}</button>
            `).join('')}
        </div>

        <div class="dna-timeline">
            <article class="dna-node origin">
                <span class="badge badge-amber">Origin &bull; ${escapeHtml(ch.origin.year)}</span>
                <h3>${escapeHtml(ch.origin.artist)} &mdash; ${escapeHtml(ch.origin.track)}</h3>
                <p style="margin:0;">${escapeHtml(ch.origin.note)}</p>
            </article>
            <article class="dna-node">
                <span class="badge badge-blue">Flip &bull; ${escapeHtml(ch.gen2.year)}</span>
                <h3>${escapeHtml(ch.gen2.artist)} &mdash; ${escapeHtml(ch.gen2.track)}</h3>
                <p style="margin:0;color:var(--text-muted);">${escapeHtml(ch.gen2.note)}</p>
            </article>
            <article class="dna-node">
                <span class="badge badge-green">Legacy &bull; ${escapeHtml(ch.gen3.year)}</span>
                <h3>${escapeHtml(ch.gen3.artist)} &mdash; ${escapeHtml(ch.gen3.track)}</h3>
                <p style="margin:0;color:var(--text-muted);">${escapeHtml(ch.gen3.note)}</p>
            </article>
        </div>

        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:0.7rem 0.95rem;font-size:0.82rem;color:#1e3a8a;">
            <strong>Why It Matters:</strong> ${escapeHtml(ch.whyFamous)}
        </div>
    `;
}

function renderSim() {
    const sim = computeClearance();
    const riskBadge = sim.newArtistShare >= 50 ? 'badge-green' : sim.newArtistShare >= 20 ? 'badge-amber' : 'badge-red';

    dom.simRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="clearSimHead" class="panel-title">2. Sample Clearance &amp; Royalty Split Simulator</h2>
            <span class="badge ${riskBadge}">${escapeHtml(sim.mixtapeRisk)}</span>
        </div>

        <div class="sim-controls">
            <div>
                <label class="field-label" for="methodSel">How the Audio Is Used</label>
                <select id="methodSel" class="field-select">
                    <option value="master" ${state.method === 'master' ? 'selected' : ''}>Direct Audio Sample (Needs Master + Publishing)</option>
                    <option value="interpolation" ${state.method === 'interpolation' ? 'selected' : ''}>Interpolation / Studio Replay (Publishing Only)</option>
                    <option value="original" ${state.method === 'original' ? 'selected' : ''}>100% Original Composition (No Samples)</option>
                </select>
            </div>
            <div>
                <label class="field-label" for="cntSel">Number of Samples in Track</label>
                <select id="cntSel" class="field-select" ${state.method === 'original' ? 'disabled' : ''}>
                    <option value="1" ${state.sampleCount === 1 ? 'selected' : ''}>1 Sample / Loop</option>
                    <option value="2" ${state.sampleCount === 2 ? 'selected' : ''}>2 Layered Samples</option>
                    <option value="3" ${state.sampleCount === 3 ? 'selected' : ''}>3+ Dense Mixtape Samples</option>
                </select>
            </div>
            <div>
                <label class="field-label" for="promSel">How Recognizable Is It?</label>
                <select id="promSel" class="field-select" ${state.method === 'original' ? 'disabled' : ''}>
                    <option value="subtle" ${state.prominence === 'subtle' ? 'selected' : ''}>Subtle Drum Chop / Background Texture</option>
                    <option value="hook" ${state.prominence === 'hook' ? 'selected' : ''}>Main Vocal Hook / Recognizable Melody</option>
                </select>
            </div>
        </div>

        <div class="split-bar-wrap">
            <span class="field-label">Estimated Royalty Ownership Split (100% Total)</span>
            <div class="split-bar" role="img" aria-label="Royalty split: New Artist ${sim.newArtistShare}%, Original Publisher ${sim.origPublishingShare}%, Original Master Label ${sim.origMasterShare}%">
                ${sim.newArtistShare > 0 ? `<div class="split-seg" style="width:${sim.newArtistShare}%;background:#15803d;">New Artist ${sim.newArtistShare}%</div>` : ''}
                ${sim.origPublishingShare > 0 ? `<div class="split-seg" style="width:${sim.origPublishingShare}%;background:#2563eb;">Orig. Publisher ${sim.origPublishingShare}%</div>` : ''}
                ${sim.origMasterShare > 0 ? `<div class="split-seg" style="width:${sim.origMasterShare}%;background:#dc2626;">Orig. Label ${sim.origMasterShare}%</div>` : ''}
            </div>
        </div>

        <div class="rights-grid">
            <div class="right-card">
                <strong>New Artist Keeps</strong>
                <span>${sim.newArtistShare}% of track royalties (plus pays ${sim.upfrontEstimate} typical upfront clearance advance).</span>
            </div>
            <div class="right-card">
                <strong>Legal Sign-Offs Required</strong>
                <span>${escapeHtml(sim.approvalsNeeded)}</span>
            </div>
            <div class="right-card">
                <strong>Why Mixtapes Stall</strong>
                <span>If even <em>one</em> sampled owner declines or asks for 100% publishing, the track cannot legally stream without replacing the sample.</span>
            </div>
        </div>
    `;
}

function renderAll() {
    renderChain();
    renderSim();
}

dom.chainRoot.addEventListener('click', async (e) => {
    const cBtn = e.target.closest('[data-chain]');
    if (cBtn) {
        state.chainId = cBtn.dataset.chain;
        renderChain();
        return;
    }

    const copyBtn = e.target.closest('#copyDnaBtn');
    if (copyBtn) {
        const ch = getChain();
        const sim = computeClearance();
        const text = [
            `SAMPLE DNA EXPLAINER — ${ch.label.toUpperCase()}`,
            `1. Origin (${ch.origin.year}): ${ch.origin.artist} — ${ch.origin.track}`,
            `2. Classic Flip (${ch.gen2.year}): ${ch.gen2.artist} — ${ch.gen2.track}`,
            `3. Legacy (${ch.gen3.year}): ${ch.gen3.artist} — ${ch.gen3.track}`,
            `Clearance Math (${state.method}, ${state.sampleCount} sample): New Artist keeps ~${sim.newArtistShare}% | Orig. Publisher ${sim.origPublishingShare}% | Orig. Master ${sim.origMasterShare}%`,
            '(Explored at cgibsonlab.com/projects/sample-dna-explainer/)'
        ].join('\n');
        try {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = 'Copied Sample DNA ✓';
            setTimeout(() => { copyBtn.textContent = 'Copy Sample DNA Summary'; }, 2200);
        } catch {
            copyBtn.textContent = 'Copy unavailable';
        }
    }
});

dom.simRoot.addEventListener('change', (e) => {
    if (e.target.id === 'methodSel') state.method = e.target.value;
    if (e.target.id === 'cntSel') state.sampleCount = Number(e.target.value);
    if (e.target.id === 'promSel') state.prominence = e.target.value;
    renderSim();
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
