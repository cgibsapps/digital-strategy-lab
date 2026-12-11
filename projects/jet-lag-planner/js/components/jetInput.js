import { TIMEZONES } from '../data/timezonesData.js';
import { escapeHtml } from '../utils/circadianMath.js';

export function renderJetInput(container, state) {
    if (!container) return;

    const tzOpts = (selectedId) => TIMEZONES.map(tz => `
        <option value="${escapeHtml(tz.id)}" ${tz.id === selectedId ? 'selected' : ''}>${escapeHtml(tz.label)}</option>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="jetInHead" class="panel-title">1. Enter Your Flight Time Zones &amp; Normal Bedtime</h2>
            <span class="badge badge-blue">Zero Login &bull; Instant .ics File</span>
        </div>

        <div class="jet-form-grid">
            <div>
                <label class="field-label" for="homeTzSelect">Home Time Zone</label>
                <select id="homeTzSelect" class="field-select">${tzOpts(state.homeTzId)}</select>
            </div>
            <div>
                <label class="field-label" for="destTzSelect">Destination Time Zone</label>
                <select id="destTzSelect" class="field-select">${tzOpts(state.destTzId)}</select>
            </div>
            <div>
                <label class="field-label" for="departDateInput">Departure Date</label>
                <input id="departDateInput" type="date" class="field-input" value="${escapeHtml(state.departDate)}">
            </div>
            <div>
                <label class="field-label" for="bedtimeSelect">Normal Bedtime</label>
                <select id="bedtimeSelect" class="field-select">
                    <option value="21.5" ${state.normalBedHr === 21.5 ? 'selected' : ''}>9:30 PM (Early Bird)</option>
                    <option value="22.5" ${state.normalBedHr === 22.5 ? 'selected' : ''}>10:30 PM (Classic)</option>
                    <option value="23" ${state.normalBedHr === 23 ? 'selected' : ''}>11:00 PM (Standard)</option>
                    <option value="24" ${state.normalBedHr === 24 ? 'selected' : ''}>12:00 AM (Night Owl)</option>
                </select>
            </div>
        </div>
    `;
}
