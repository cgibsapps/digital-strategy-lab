// Universal Modal Controller: Smart Paste Intake + Inline Editors (Pages, Colleagues, Staff, Meetings, Calendar, Campaigns, Non-Task Notes)

import { escapeHtml } from './privacyEngine.js';
import { smartParsePaste } from './smartParser.js';
import { COMPLETED_CATEGORIES } from './exportEngine.js';
import { recordCompletion } from './stateStore.js';

export function createModalController({ getState, persistAndRender, showToast, setActiveTab }) {
  const backdrop = document.getElementById('modalBackdrop');
  const box = document.getElementById('modalBox');

  let smartType = 'outreach';
  let smartFields = {};

  function closeModal() {
    backdrop.hidden = true;
    box.innerHTML = '';
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) closeModal();
  });

  function openModalHtml(html, bindFn) {
    box.innerHTML = html;
    backdrop.hidden = false;
    box.querySelector('[data-close-modal]')?.addEventListener('click', closeModal);
    if (bindFn) bindFn();
  }

  // =========================================================================
  // 1. SMART PASTE & QUICK ADD MODAL
  // =========================================================================
  function openSmartPasteModal(initialType = 'outreach') {
    const state = getState();
    smartType = initialType;
    smartFields = {
      rawPaste: '',
      title: '',
      contactId: state.gatekeepers[0]?.id || '',
      pageId: '',
      site: 'alum',
      url: '',
      channel: 'Wrike',
      dueDate: state.simDate || '2027-01-15',
      priority: 'Needs Update',
      leadWeeks: 8,
      month: Number((state.simDate || '2027-01-15').split('-')[1]) || 1,
      category: 'Access & Tools',
      effort: '20 min',
      audience: 'Alumni & Friends',
      notes: ''
    };
    renderSmartPasteModal();
  }

  function renderSmartPasteModal() {
    const state = getState();
    const types = [
      { id: 'outreach', label: '1. Colleague / Wrike Task' },
      { id: 'page',     label: '2. Web Page' },
      { id: 'cleanup',  label: '3. Solo Cleanup Task' },
      { id: 'mailchimp',label: '4. Mailchimp Send' },
      { id: 'calendar', label: '5. Calendar Event' },
      { id: 'note',     label: '6. Non-Task Note' },
      { id: 'completed',label: '7. Completed Win' }
    ];

    let specificFieldsHtml = '';

    if (smartType === 'outreach') {
      specificFieldsHtml = `
        <div class="grid-2" style="gap:10px;">
          <div>
            <label class="field-label">Colleague / Requester</label>
            <select id="spContact" class="select-input">
              ${state.gatekeepers.map(g => `<option value="${g.id}" ${g.id === smartFields.contactId ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">Channel</label>
            <select id="spChannel" class="select-input">
              ${['Wrike', 'Email', 'Teams', 'Email + Teams', 'In-Person'].map(c => `<option ${c === smartFields.channel ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div>
            <label class="field-label">Linked Web Page (Optional)</label>
            <select id="spPage" class="select-input">
              <option value="">General / No Specific Page</option>
              ${state.pages.map(p => `<option value="${p.id}" ${p.id === smartFields.pageId ? 'selected' : ''}>${escapeHtml(p.title)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">Target Due Date</label>
            <input id="spDue" type="date" class="text-input" value="${escapeHtml(smartFields.dueDate)}">
          </div>
        </div>
      `;
    } else if (smartType === 'page') {
      specificFieldsHtml = `
        <div class="grid-3" style="gap:10px;">
          <div>
            <label class="field-label">Domain</label>
            <select id="spSite" class="select-input">
              <option value="alum" ${smartFields.site === 'alum' ? 'selected' : ''}>alum.howard.edu</option>
              <option value="giving" ${smartFields.site === 'giving' ? 'selected' : ''}>giving.howard.edu</option>
              <option value="dar" ${smartFields.site === 'dar' ? 'selected' : ''}>dar.howard.edu</option>
            </select>
          </div>
          <div>
            <label class="field-label">Health Status</label>
            <select id="spPriority" class="select-input">
              ${['Urgent Fix', 'Needs Update', 'Watch', 'Healthy'].map(st => `<option ${st === smartFields.priority ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">Lead Time (Weeks)</label>
            <input id="spLeadWeeks" type="number" min="1" max="52" class="text-input" value="${smartFields.leadWeeks}">
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div>
            <label class="field-label">Page URL</label>
            <input id="spUrl" type="text" class="text-input" placeholder="https://giving.howard.edu/..." value="${escapeHtml(smartFields.url)}">
          </div>
          <div>
            <label class="field-label">Owner / Contact</label>
            <select id="spContact" class="select-input">
              ${state.gatekeepers.map(g => `<option value="${g.id}" ${g.id === smartFields.contactId ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
    } else if (smartType === 'cleanup') {
      specificFieldsHtml = `
        <div class="grid-3" style="gap:10px;">
          <div>
            <label class="field-label">Domain</label>
            <select id="spSite" class="select-input">
              <option value="all" ${smartFields.site === 'all' ? 'selected' : ''}>All Domains</option>
              <option value="alum" ${smartFields.site === 'alum' ? 'selected' : ''}>alum.howard.edu</option>
              <option value="giving" ${smartFields.site === 'giving' ? 'selected' : ''}>giving.howard.edu</option>
              <option value="dar" ${smartFields.site === 'dar' ? 'selected' : ''}>dar.howard.edu</option>
            </select>
          </div>
          <div>
            <label class="field-label">Est. Effort</label>
            <input id="spEffort" type="text" class="text-input" value="${escapeHtml(smartFields.effort)}" placeholder="15 min">
          </div>
          <div>
            <label class="field-label">Category</label>
            <input id="spCategory" type="text" class="text-input" value="${escapeHtml(smartFields.priority === 'Urgent Fix' ? 'Urgent Fix' : 'Solo Quick Fix')}">
          </div>
        </div>
      `;
    } else if (smartType === 'mailchimp') {
      specificFieldsHtml = `
        <div class="grid-2" style="gap:10px;">
          <div>
            <label class="field-label">Target Send Date</label>
            <input id="spDue" type="date" class="text-input" value="${escapeHtml(smartFields.dueDate)}">
          </div>
          <div>
            <label class="field-label">Target Audience / Segment</label>
            <input id="spAudience" type="text" class="text-input" value="${escapeHtml(smartFields.audience)}">
          </div>
        </div>
      `;
    } else if (smartType === 'calendar') {
      specificFieldsHtml = `
        <div class="grid-3" style="gap:10px;">
          <div>
            <label class="field-label">Event / Campaign Date</label>
            <input id="spDue" type="date" class="text-input" value="${escapeHtml(smartFields.dueDate)}">
          </div>
          <div>
            <label class="field-label">First Outreach Lead (Weeks)</label>
            <input id="spLeadWeeks" type="number" min="1" max="52" class="text-input" value="${smartFields.leadWeeks}">
          </div>
          <div>
            <label class="field-label">Domain</label>
            <select id="spSite" class="select-input">
              <option value="alum" ${smartFields.site === 'alum' ? 'selected' : ''}>alum</option>
              <option value="giving" ${smartFields.site === 'giving' ? 'selected' : ''}>giving</option>
              <option value="dar" ${smartFields.site === 'dar' ? 'selected' : ''}>dar</option>
              <option value="all" ${smartFields.site === 'all' ? 'selected' : ''}>all</option>
            </select>
          </div>
        </div>
      `;
    } else if (smartType === 'note') {
      specificFieldsHtml = `
        <div>
          <label class="field-label">Knowledge Category (Non-Task Reference)</label>
          <select id="spCategory" class="select-input">
            ${['Access & Tools', 'Routing & Politics', 'Drupal / Tech Rules', 'Vendors & Contractors', 'General Reference'].map(c => `<option ${c === smartFields.category ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
      `;
    } else if (smartType === 'completed') {
      specificFieldsHtml = `
        <div class="grid-3" style="gap:10px;">
          <div>
            <label class="field-label">Completion Date</label>
            <input id="spDue" type="date" class="text-input" value="${escapeHtml(smartFields.dueDate)}">
          </div>
          <div>
            <label class="field-label">Work Category</label>
            <select id="spCompCat" class="select-input">
              ${COMPLETED_CATEGORIES.map(c => `<option>${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">Est. Mins Saved</label>
            <input id="spMinsSaved" type="number" min="0" max="600" class="text-input" value="30">
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div>
            <label class="field-label">Domain / Team</label>
            <input id="spDomain" type="text" class="text-input" value="${escapeHtml(smartFields.site + '.howard.edu')}" placeholder="giving.howard.edu / Annual Giving">
          </div>
          <div style="display:flex;align-items:flex-end;padding-bottom:6px;">
            <label style="display:flex;align-items:center;gap:7px;cursor:pointer;">
              <input id="spProactive" type="checkbox" checked>
              <span class="small"><strong>Proactive Win</strong> (self-initiated without waiting)</span>
            </label>
          </div>
        </div>
        <div>
          <label class="field-label">Before State (Optional — Anti-Amnesia Proof)</label>
          <input id="spBefore" type="text" class="text-input" placeholder="What was broken, stale, or manual before you fixed it?">
        </div>
      `;
    }

    const html = `
      <div class="modal-header">
        <div>
          <div class="card-kicker" style="color:var(--terracotta);">Self-Service Intake &bull; Zero Coding Required</div>
          <h2 id="modalTitle" style="margin:0;">+ Add Item or Smart-Paste a Request</h2>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>&times; Close</button>
      </div>

      <label class="field-label">Step 1: Pick What You're Adding (or Paste Below &amp; Auto-Detect)</label>
      <div class="type-picker-grid">
        ${types.map(t => `<button type="button" class="type-chip ${t.id === smartType ? 'is-active' : ''}" data-pick-smart-type="${t.id}">${t.label}</button>`).join('')}
      </div>

      <div class="paste-zone">
        <label class="field-label" for="spRawPaste" style="color:var(--navy);">Step 2 (Optional): Paste a Wrike Request, Outlook Email, or Teams Message</label>
        <textarea id="spRawPaste" class="textarea-input" style="min-height:82px;margin-bottom:8px;" placeholder="Paste any project request, email thread, or rough notes here... e.g. 'From Maria Martineau: Can we update Charter Day Sponsorship with 3 new Gold sponsors by Jan 15? https://giving.howard.edu/CharterDaySponsorship'">${escapeHtml(smartFields.rawPaste)}</textarea>
        <div class="action-row">
          <button type="button" class="btn btn-primary btn-sm" id="spRunParseBtn">Auto-Fill Fields From Paste</button>
          <button type="button" class="btn btn-secondary btn-sm" id="spAutoDetectBtn">Auto-Detect Category + Fill</button>
        </div>
      </div>

      <form id="spSaveForm" class="stack" style="gap:11px;">
        <div>
          <label class="field-label" for="spTitle">Title / Summary *</label>
          <input id="spTitle" type="text" class="text-input" required value="${escapeHtml(smartFields.title)}" placeholder="Clear action title or note heading...">
        </div>
        ${specificFieldsHtml}
        <div>
          <label class="field-label" for="spNotes">Details / Context / Suggested Action</label>
          <textarea id="spNotes" class="textarea-input" style="min-height:85px;" placeholder="Key links, requirements, or reference details...">${escapeHtml(smartFields.notes)}</textarea>
        </div>
        <div class="action-row" style="justify-content:flex-end;margin-top:6px;">
          <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-accent">Save to Workbench</button>
        </div>
      </form>
    `;

    openModalHtml(html, () => {
      box.querySelectorAll('[data-pick-smart-type]').forEach(btn => {
        btn.addEventListener('click', () => {
          smartFields.rawPaste = document.getElementById('spRawPaste')?.value || '';
          smartFields.title = document.getElementById('spTitle')?.value || '';
          smartFields.notes = document.getElementById('spNotes')?.value || '';
          smartType = btn.dataset.pickSmartType;
          renderSmartPasteModal();
        });
      });

      const runParse = (switchType) => {
        const raw = document.getElementById('spRawPaste')?.value || '';
        if (!raw.trim()) { showToast('Paste some text first'); return; }
        const parsed = smartParsePaste(raw, getState());
        smartFields.rawPaste = raw;
        smartFields.title = parsed.title;
        smartFields.contactId = parsed.contactId;
        smartFields.pageId = parsed.pageId;
        smartFields.site = parsed.site;
        smartFields.url = parsed.detectedUrl || smartFields.url;
        smartFields.channel = parsed.channel;
        smartFields.dueDate = parsed.dueDate;
        smartFields.priority = parsed.priority;
        smartFields.notes = parsed.notes;
        if (switchType) smartType = parsed.suggestedType;
        renderSmartPasteModal();
        showToast(`Parsed: ${parsed.contactName || 'General'} • Due ${parsed.dueDate}`);
      };

      document.getElementById('spRunParseBtn')?.addEventListener('click', () => runParse(false));
      document.getElementById('spAutoDetectBtn')?.addEventListener('click', () => runParse(true));

      document.getElementById('spSaveForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const st = getState();
        const title = document.getElementById('spTitle').value.trim();
        const notes = document.getElementById('spNotes').value.trim();
        if (!title) return;

        if (smartType === 'outreach') {
          st.outreach.unshift({
            id: 'out-' + Date.now(),
            title,
            contactId: document.getElementById('spContact').value,
            pageId: document.getElementById('spPage').value,
            channel: document.getElementById('spChannel').value,
            sentDate: st.simDate,
            dueDate: document.getElementById('spDue').value || st.simDate,
            defaultAction: 'publish clean placeholder update unless edits arrive',
            status: 'Waiting',
            notes: notes || 'Added via Smart Paste intake.'
          });
          setActiveTab('outreach');
        } else if (smartType === 'page') {
          const site = document.getElementById('spSite').value;
          const url = document.getElementById('spUrl').value.trim() || `https://${site}.howard.edu/`;
          st.pages.unshift({
            id: 'pg-' + Date.now(),
            site,
            title,
            url,
            category: 'Transient',
            ownerTeam: 'comms',
            contactId: document.getElementById('spContact').value,
            frequency: 'On Request / Campaign',
            leadWeeks: Number(document.getElementById('spLeadWeeks').value) || 8,
            status: document.getElementById('spPriority').value,
            embedTarget: 'TBD Team Contact',
            embedDone: false,
            whyUpdate: notes || 'Added via Smart Paste intake.',
            suggestedUpdate: 'Verify copy, GiveCampus/ticket links, and launch date.',
            peakMonths: [Number(st.simDate.split('-')[1]) || 1],
            lastUpdated: st.simDate
          });
          setActiveTab('ecosystem');
        } else if (smartType === 'cleanup') {
          st.cleanupQueue.unshift({
            id: 'cl-' + Date.now(),
            category: document.getElementById('spCategory').value.trim() || 'Solo Fix',
            site: document.getElementById('spSite').value,
            title,
            count: '1 item',
            effort: document.getElementById('spEffort').value.trim() || '15 min',
            waitNeeded: 'None (Solo)',
            detail: notes || title,
            done: false
          });
          setActiveTab('ecosystem');
        } else if (smartType === 'mailchimp') {
          const sendDate = document.getElementById('spDue').value || st.simDate;
          const audience = document.getElementById('spAudience').value.trim() || 'Alumni & Friends';
          st.mailchimp.campaigns.unshift({
            id: 'mc-' + Date.now(),
            issue: title,
            sendDate,
            audience,
            openRate: '',
            ctr: '',
            topClick: notes.slice(0, 60) || 'TBD',
            webSynced: false,
            status: 'Planned'
          });
          setActiveTab('mailchimp');
        } else if (smartType === 'calendar') {
          const evDate = document.getElementById('spDue').value || '2027-01-15';
          const monthNum = Number(evDate.split('-')[1]) || 1;
          const monthRow = st.annualCalendar.find(m => m.month === monthNum) || st.annualCalendar[0];
          monthRow.anchors.push({
            date: evDate,
            title,
            leadWeeks: Number(document.getElementById('spLeadWeeks').value) || 8,
            site: document.getElementById('spSite').value,
            ownerId: st.gatekeepers[0]?.id || 'gk-kortnee'
          });
          monthRow.anchors.sort((a, b) => a.date.localeCompare(b.date));
          setActiveTab('calendar');
        } else if (smartType === 'note') {
          st.knowledgeNotes.unshift({
            id: 'kn-' + Date.now(),
            category: document.getElementById('spCategory').value,
            title,
            body: notes || title,
            updatedAt: st.simDate
          });
          setActiveTab('staff');
        } else if (smartType === 'completed') {
          recordCompletion(st, {
            date: document.getElementById('spDue').value || st.simDate,
            category: document.getElementById('spCompCat').value,
            domain: document.getElementById('spDomain').value.trim() || 'DAR Ecosystem',
            title,
            beforeState: document.getElementById('spBefore').value.trim(),
            afterOutcome: notes || 'Completed and verified live.',
            proactive: document.getElementById('spProactive').checked,
            minsSaved: Number(document.getElementById('spMinsSaved').value) || 25,
            source: 'Manual / Smart Paste'
          });
          setActiveTab('impact');
        }

        closeModal();
        persistAndRender();
        showToast('Saved to your workbench!');
      });
    });
  }

  // =========================================================================
  // 2. INLINE EDITORS (PAGES, KEY COLLEAGUES, TEAM STAFF, MEETINGS, NOTES, CAMPAIGNS)
  // =========================================================================
  function openPageEditor(pageId) {
    const st = getState();
    const pg = st.pages.find(p => p.id === pageId);
    if (!pg) return;

    const html = `
      <div class="modal-header">
        <div>
          <div class="card-kicker" style="color:var(--forest);">Edit Tracked Web Page</div>
          <h2 id="modalTitle" style="margin:0;">${escapeHtml(pg.title)}</h2>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>&times; Close</button>
      </div>
      <form id="editPageForm" class="stack" style="gap:10px;">
        <div class="grid-2" style="gap:10px;">
          <div><label class="field-label">Page Title</label><input id="epTitle" class="text-input" value="${escapeHtml(pg.title)}" required></div>
          <div><label class="field-label">URL</label><input id="epUrl" class="text-input" value="${escapeHtml(pg.url)}" required></div>
        </div>
        <div class="grid-3" style="gap:10px;">
          <div>
            <label class="field-label">Health Status</label>
            <select id="epStatus" class="select-input">
              ${['Urgent Fix', 'Needs Update', 'Watch', 'Healthy'].map(x => `<option ${x === pg.status ? 'selected' : ''}>${x}</option>`).join('')}
            </select>
          </div>
          <div><label class="field-label">Update Frequency</label><input id="epFreq" class="text-input" value="${escapeHtml(pg.frequency)}"></div>
          <div><label class="field-label">Lead Weeks</label><input id="epLead" type="number" class="text-input" value="${pg.leadWeeks}"></div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div>
            <label class="field-label">Primary Owner / Gatekeeper</label>
            <select id="epContact" class="select-input">
              ${st.gatekeepers.map(g => `<option value="${g.id}" ${g.id === pg.contactId ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
            </select>
          </div>
          <div><label class="field-label">Q8 Public Team Contact Embed</label><input id="epEmbed" class="text-input" value="${escapeHtml(pg.embedTarget)}"></div>
        </div>
        <div><label class="field-label">Current State / Why It Needs Updating</label><textarea id="epWhy" class="textarea-input" style="min-height:75px;">${escapeHtml(pg.whyUpdate)}</textarea></div>
        <div><label class="field-label">Suggested Next Action</label><textarea id="epSug" class="textarea-input" style="min-height:75px;">${escapeHtml(pg.suggestedUpdate)}</textarea></div>
        <div class="action-row" style="justify-content:space-between;margin-top:6px;">
          <button type="button" class="btn btn-danger btn-sm" id="epDeleteBtn">Delete Page</button>
          <div class="action-row">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save Changes</button>
          </div>
        </div>
      </form>
    `;

    openModalHtml(html, () => {
      document.getElementById('editPageForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        pg.title = document.getElementById('epTitle').value.trim();
        pg.url = document.getElementById('epUrl').value.trim();
        pg.status = document.getElementById('epStatus').value;
        pg.frequency = document.getElementById('epFreq').value.trim();
        pg.leadWeeks = Number(document.getElementById('epLead').value) || 4;
        pg.contactId = document.getElementById('epContact').value;
        pg.embedTarget = document.getElementById('epEmbed').value.trim();
        pg.whyUpdate = document.getElementById('epWhy').value.trim();
        pg.suggestedUpdate = document.getElementById('epSug').value.trim();
        pg.lastUpdated = st.simDate;
        closeModal();
        persistAndRender();
        showToast('Page updated');
      });
      document.getElementById('epDeleteBtn')?.addEventListener('click', () => {
        if (confirm(`Remove "${pg.title}" from your tracked pages?`)) {
          st.pages = st.pages.filter(p => p.id !== pg.id);
          closeModal();
          persistAndRender();
          showToast('Page removed');
        }
      });
    });
  }

  function openGatekeeperEditor(gkId = null) {
    const st = getState();
    const existing = gkId ? st.gatekeepers.find(g => g.id === gkId) : null;
    const g = existing || {
      id: 'gk-' + Date.now(),
      name: '', role: '', teamId: st.teams[0]?.id || 'comms',
      email: '', holds: '', responsiveness: 'Nudges',
      bestChannel: 'Email / Teams', privateNote: '', interviewAlias: ''
    };

    const html = `
      <div class="modal-header">
        <div>
          <div class="card-kicker" style="color:var(--teal);">${existing ? 'Edit Key Colleague' : 'Add Key Colleague / Gatekeeper'}</div>
          <h2 id="modalTitle" style="margin:0;">${existing ? escapeHtml(g.name) : 'New Information Gatekeeper'}</h2>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>&times; Close</button>
      </div>
      <form id="editGkForm" class="stack" style="gap:10px;">
        <div class="grid-2" style="gap:10px;">
          <div><label class="field-label">Name *</label><input id="egName" class="text-input" value="${escapeHtml(g.name)}" required></div>
          <div><label class="field-label">Title / Role *</label><input id="egRole" class="text-input" value="${escapeHtml(g.role)}" required></div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div><label class="field-label">Email(s)</label><input id="egEmail" class="text-input" value="${escapeHtml(g.email)}" placeholder="name@howard.edu"></div>
          <div>
            <label class="field-label">DAR Team / Unit</label>
            <select id="egTeam" class="select-input">
              ${st.teams.map(t => `<option value="${t.id}" ${t.id === g.teamId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div>
            <label class="field-label">Responsiveness</label>
            <select id="egResp" class="select-input">
              ${['Fast', 'Nudges', 'Slow'].map(r => `<option ${r === g.responsiveness ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </div>
          <div><label class="field-label">Best Way to Reach Them</label><input id="egChan" class="text-input" value="${escapeHtml(g.bestChannel)}"></div>
        </div>
        <div><label class="field-label">Pages, Data, or Approvals They Hold</label><input id="egHolds" class="text-input" value="${escapeHtml(g.holds)}"></div>
        <div><label class="field-label">Private Playbook Note (auto-polished in Interview Mode)</label><textarea id="egNote" class="textarea-input" style="min-height:65px;">${escapeHtml(g.privateNote)}</textarea></div>
        <div><label class="field-label">Optional Interview Mode Alias (for automatic scrubbing)</label><input id="egAlias" class="text-input" value="${escapeHtml(g.interviewAlias || '')}" placeholder="e.g., Director of Regional Events (Demo)"></div>
        <div class="action-row" style="justify-content:space-between;margin-top:6px;">
          ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="egDeleteBtn">Remove Colleague</button>` : `<span></span>`}
          <div class="action-row">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save Colleague</button>
          </div>
        </div>
      </form>
    `;

    openModalHtml(html, () => {
      document.getElementById('editGkForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        g.name = document.getElementById('egName').value.trim();
        g.role = document.getElementById('egRole').value.trim();
        g.email = document.getElementById('egEmail').value.trim();
        g.teamId = document.getElementById('egTeam').value;
        g.responsiveness = document.getElementById('egResp').value;
        g.bestChannel = document.getElementById('egChan').value.trim();
        g.holds = document.getElementById('egHolds').value.trim();
        g.privateNote = document.getElementById('egNote').value.trim();
        g.interviewAlias = document.getElementById('egAlias').value.trim();
        if (!existing) st.gatekeepers.push(g);
        closeModal();
        persistAndRender();
        showToast(existing ? 'Colleague updated' : 'Colleague added');
      });
      document.getElementById('egDeleteBtn')?.addEventListener('click', () => {
        if (confirm(`Remove "${g.name}" from Key Colleagues?`)) {
          st.gatekeepers = st.gatekeepers.filter(x => x.id !== g.id);
          closeModal();
          persistAndRender();
          showToast('Colleague removed');
        }
      });
    });
  }

  function openStaffEditor(teamId, staffIdx = -1) {
    const st = getState();
    const team = st.teams.find(t => t.id === teamId);
    if (!team) return;
    const existing = staffIdx >= 0 ? team.keyStaff[staffIdx] : null;
    const person = existing || { name: '', title: '', email: '', listedOnSite: false, notes: '' };

    const html = `
      <div class="modal-header">
        <div>
          <div class="card-kicker" style="color:var(--amber);">${escapeHtml(team.name)}</div>
          <h2 id="modalTitle" style="margin:0;">${existing ? 'Edit Staff Member' : 'Add Staff Member'}</h2>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>&times; Close</button>
      </div>
      <form id="editStaffForm" class="stack" style="gap:10px;">
        <div class="grid-2" style="gap:10px;">
          <div><label class="field-label">Full Name *</label><input id="esName" class="text-input" value="${escapeHtml(person.name)}" required></div>
          <div><label class="field-label">Exact Title *</label><input id="esTitle" class="text-input" value="${escapeHtml(person.title)}" required></div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div><label class="field-label">Email</label><input id="esEmail" class="text-input" value="${escapeHtml(person.email || '')}"></div>
          <div style="display:flex;align-items:flex-end;padding-bottom:6px;">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" id="esListed" ${person.listedOnSite ? 'checked' : ''}>
              <span>Listed on Meet the Team (Profiles.Howard.edu complete)</span>
            </label>
          </div>
        </div>
        <div><label class="field-label">Notes</label><input id="esNotes" class="text-input" value="${escapeHtml(person.notes || '')}"></div>
        <div class="action-row" style="justify-content:space-between;margin-top:6px;">
          ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="esDeleteBtn">Remove Staff</button>` : `<span></span>`}
          <div class="action-row">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save Staff</button>
          </div>
        </div>
      </form>
    `;

    openModalHtml(html, () => {
      document.getElementById('editStaffForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const updated = {
          name: document.getElementById('esName').value.trim(),
          title: document.getElementById('esTitle').value.trim(),
          email: document.getElementById('esEmail').value.trim(),
          listedOnSite: document.getElementById('esListed').checked,
          notes: document.getElementById('esNotes').value.trim()
        };
        if (existing) team.keyStaff[staffIdx] = updated;
        else team.keyStaff.push(updated);
        closeModal();
        persistAndRender();
        showToast('Roster updated');
      });
      document.getElementById('esDeleteBtn')?.addEventListener('click', () => {
        if (confirm(`Remove "${person.name}" from ${team.name}?`)) {
          team.keyStaff.splice(staffIdx, 1);
          closeModal();
          persistAndRender();
          showToast('Staff member removed');
        }
      });
    });
  }

  function openNoteEditor(noteId = null) {
    const st = getState();
    const existing = noteId ? st.knowledgeNotes.find(n => n.id === noteId) : null;
    const note = existing || { id: 'kn-' + Date.now(), category: 'General Reference', title: '', body: '', updatedAt: st.simDate };

    const html = `
      <div class="modal-header">
        <div>
          <div class="card-kicker" style="color:var(--indigo);">Knowledge &amp; Non-Task Details Vault</div>
          <h2 id="modalTitle" style="margin:0;">${existing ? 'Edit Reference Note' : 'Add Non-Task Detail / Rule'}</h2>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>&times; Close</button>
      </div>
      <form id="editNoteForm" class="stack" style="gap:10px;">
        <div class="grid-2" style="gap:10px;">
          <div><label class="field-label">Heading *</label><input id="enTitle" class="text-input" value="${escapeHtml(note.title)}" required></div>
          <div>
            <label class="field-label">Category</label>
            <select id="enCat" class="select-input">
              ${['Access & Tools', 'Routing & Politics', 'Drupal / Tech Rules', 'Vendors & Contractors', 'General Reference'].map(c => `<option ${c === note.category ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>
        <div><label class="field-label">Reference Details *</label><textarea id="enBody" class="textarea-input" style="min-height:120px;" required>${escapeHtml(note.body)}</textarea></div>
        <div class="action-row" style="justify-content:space-between;margin-top:6px;">
          ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="enDeleteBtn">Delete Note</button>` : `<span></span>`}
          <div class="action-row">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save Note</button>
          </div>
        </div>
      </form>
    `;

    openModalHtml(html, () => {
      document.getElementById('editNoteForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        note.title = document.getElementById('enTitle').value.trim();
        note.category = document.getElementById('enCat').value;
        note.body = document.getElementById('enBody').value.trim();
        note.updatedAt = st.simDate;
        if (!existing) st.knowledgeNotes.unshift(note);
        closeModal();
        persistAndRender();
        showToast('Knowledge note saved');
      });
      document.getElementById('enDeleteBtn')?.addEventListener('click', () => {
        if (confirm('Delete this reference note?')) {
          st.knowledgeNotes = st.knowledgeNotes.filter(n => n.id !== note.id);
          closeModal();
          persistAndRender();
          showToast('Note deleted');
        }
      });
    });
  }

  function openMeetingEditor(mtId = null) {
    const st = getState();
    const existing = mtId ? st.meetings.find(m => m.id === mtId) : null;
    const m = existing || { id: 'mt-' + Date.now(), team: '', status: 'Proposed', cadence: 'Biweekly', mode: 'Async Form First', pulls: '', asyncAlternative: '', convertedToAsync: false };

    const html = `
      <div class="modal-header">
        <div>
          <div class="card-kicker" style="color:var(--forest);">Meeting &amp; Async Cadence</div>
          <h2 id="modalTitle" style="margin:0;">${existing ? 'Edit Check-In' : 'Add Recurring Check-In'}</h2>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>&times; Close</button>
      </div>
      <form id="editMtForm" class="stack" style="gap:10px;">
        <div class="grid-3" style="gap:10px;">
          <div><label class="field-label">Team / Person *</label><input id="emTeam" class="text-input" value="${escapeHtml(m.team)}" required></div>
          <div>
            <label class="field-label">Status</label>
            <select id="emStatus" class="select-input">
              <option ${m.status === 'Current' ? 'selected' : ''}>Current</option>
              <option ${m.status === 'Proposed' ? 'selected' : ''}>Proposed</option>
            </select>
          </div>
          <div><label class="field-label">Cadence</label><input id="emCadence" class="text-input" value="${escapeHtml(m.cadence)}"></div>
        </div>
        <div><label class="field-label">Updates Pulled</label><input id="emPulls" class="text-input" value="${escapeHtml(m.pulls)}"></div>
        <div><label class="field-label">Async / Remote-First Alternative</label><input id="emAsync" class="text-input" value="${escapeHtml(m.asyncAlternative)}"></div>
        <div class="action-row" style="justify-content:space-between;margin-top:6px;">
          ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="emDeleteBtn">Delete</button>` : `<span></span>`}
          <div class="action-row">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save Check-In</button>
          </div>
        </div>
      </form>
    `;

    openModalHtml(html, () => {
      document.getElementById('editMtForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        m.team = document.getElementById('emTeam').value.trim();
        m.status = document.getElementById('emStatus').value;
        m.cadence = document.getElementById('emCadence').value.trim();
        m.pulls = document.getElementById('emPulls').value.trim();
        m.asyncAlternative = document.getElementById('emAsync').value.trim();
        if (!existing) st.meetings.push(m);
        closeModal();
        persistAndRender();
        showToast('Cadence updated');
      });
      document.getElementById('emDeleteBtn')?.addEventListener('click', () => {
        if (confirm('Remove this check-in row?')) {
          st.meetings = st.meetings.filter(x => x.id !== m.id);
          closeModal();
          persistAndRender();
          showToast('Check-in removed');
        }
      });
    });
  }

  function openCompletedWinEditor(winId = null) {
    const st = getState();
    const existing = winId ? (st.completedLog || []).find(w => w.id === winId) : null;
    const w = existing || {
      id: 'done-' + Date.now(),
      refKey: '',
      date: st.simDate || '2026-12-30',
      category: 'Web Page Update',
      domain: 'alum.howard.edu',
      title: '',
      beforeState: '',
      afterOutcome: '',
      proactive: true,
      minsSaved: 30,
      source: 'Manual Entry'
    };

    const html = `
      <div class="modal-header">
        <div>
          <div class="card-kicker" style="color:var(--forest);">${existing ? 'Edit Completed Receipt' : 'Log Completed Win + Before→After Proof'}</div>
          <h2 id="modalTitle" style="margin:0;">${existing ? escapeHtml(w.title) : 'Log a Completed Deliverable'}</h2>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>&times; Close</button>
      </div>
      <form id="editWinForm" class="stack" style="gap:10px;">
        <div>
          <label class="field-label">Deliverable / Win Title *</label>
          <input id="ewTitle" class="text-input" value="${escapeHtml(w.title)}" placeholder="e.g., Flipped Charter Day tickets to $750 & fixed double Sponsorship block" required>
        </div>
        <div class="grid-3" style="gap:10px;">
          <div>
            <label class="field-label">Date Completed *</label>
            <input id="ewDate" type="date" class="text-input" value="${escapeHtml(w.date)}" required>
          </div>
          <div>
            <label class="field-label">Category</label>
            <select id="ewCat" class="select-input">
              ${COMPLETED_CATEGORIES.map(c => `<option ${c === w.category ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">Est. Mins Saved / Reclaimed</label>
            <input id="ewMins" type="number" min="0" max="1200" class="text-input" value="${Number(w.minsSaved) || 0}">
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div>
            <label class="field-label">Domain or Team</label>
            <input id="ewDomain" class="text-input" value="${escapeHtml(w.domain)}" placeholder="giving.howard.edu / Corporate Giving">
          </div>
          <div style="display:flex;align-items:flex-end;padding-bottom:6px;">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
              <input id="ewProactive" type="checkbox" ${w.proactive !== false ? 'checked' : ''}>
              <span class="small"><strong>Proactive / Self-Initiated</strong> (unchecked = Requested)</span>
            </label>
          </div>
        </div>
        <div>
          <label class="field-label">BEFORE State (Optional — Prevents Institutional Amnesia)</label>
          <textarea id="ewBefore" class="textarea-input" style="min-height:68px;" placeholder="What was broken, outdated, or slow before you stepped in?">${escapeHtml(w.beforeState || '')}</textarea>
        </div>
        <div>
          <label class="field-label">AFTER / Outcome (Clear Plain-English Result)</label>
          <textarea id="ewAfter" class="textarea-input" style="min-height:68px;" placeholder="What is live now and why does it help alumni, donors, or leadership?">${escapeHtml(w.afterOutcome || '')}</textarea>
        </div>
        <div class="action-row" style="justify-content:space-between;margin-top:6px;">
          ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="ewDeleteBtn">Delete Entry</button>` : `<span></span>`}
          <div class="action-row">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save to Completed Ledger</button>
          </div>
        </div>
      </form>
    `;

    openModalHtml(html, () => {
      document.getElementById('editWinForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        w.title = document.getElementById('ewTitle').value.trim();
        w.date = document.getElementById('ewDate').value || st.simDate;
        w.category = document.getElementById('ewCat').value;
        w.minsSaved = Number(document.getElementById('ewMins').value) || 0;
        w.domain = document.getElementById('ewDomain').value.trim() || 'DAR Ecosystem';
        w.proactive = document.getElementById('ewProactive').checked;
        w.beforeState = document.getElementById('ewBefore').value.trim();
        w.afterOutcome = document.getElementById('ewAfter').value.trim();
        if (!existing) {
          if (!Array.isArray(st.completedLog)) st.completedLog = [];
          st.completedLog.unshift(w);
        }
        closeModal();
        persistAndRender();
        showToast(existing ? 'Completed receipt updated' : 'Logged to Completed Work Ledger!');
      });
      document.getElementById('ewDeleteBtn')?.addEventListener('click', () => {
        if (confirm(`Delete "${w.title}" from the Completed Work Ledger?`)) {
          st.completedLog = (st.completedLog || []).filter(x => x.id !== w.id);
          closeModal();
          persistAndRender();
          showToast('Completed entry removed');
        }
      });
    });
  }

  return {
    openSmartPasteModal,
    openPageEditor,
    openGatekeeperEditor,
    openStaffEditor,
    openNoteEditor,
    openMeetingEditor,
    openCompletedWinEditor,
    closeModal
  };
}
