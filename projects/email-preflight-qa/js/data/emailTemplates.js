export const EMAIL_TEMPLATES = [
    {
        id: 'science-dispatch',
        label: 'Weekly Science Dispatch',
        subject: 'Inside the Deep-Ocean Coral Reefs Scientists Just Mapped',
        preheader: '',
        buggyHtml: `<div style="font-family:Georgia,serif;">
  <div style="background:#0f172a;color:#facc15;padding:10px 14px;font-weight:bold;letter-spacing:1px;">EXPLORER WEEKLY DISPATCH</div>
  <img src="https://placehold.co/560x220/0f172a/facc15?text=Deep+Ocean+Coral+Feature" style="width:100%;display:block;margin:10px 0;border-radius:6px;">
  <h2 style="margin:10px 0 6px;">Hi {{first_name}},</h2>
  <p>Marine biologists just charted a thriving twilight-zone reef 400 feet below the surface using autonomous submersibles.</p>
  <p style="margin:14px 0;">
    <a class="cta-btn" href="https://example.org/stories/deep-ocean-reefs" style="display:inline-block;background:#1e293b;color:#334155;padding:10px 18px;text-decoration:none;font-weight:bold;border-radius:4px;">Read the Full Expedition</a>
  </p>
  <p style="font-size:12px;color:#64748b;">Sent by Editorial Science Team.</p>
</div>`,
        cleanPreheader: 'How autonomous submersibles discovered vibrant coral 400 feet beneath the surface.',
        cleanHtml: `<div style="font-family:Georgia,serif;">
  <div style="background:#0f172a;color:#facc15;padding:10px 14px;font-weight:bold;letter-spacing:1px;">EXPLORER WEEKLY DISPATCH</div>
  <img src="https://placehold.co/560x220/0f172a/facc15?text=Deep+Ocean+Coral+Feature" alt="Autonomous submersible illuminating deep-ocean coral reef" style="width:100%;display:block;margin:10px 0;border-radius:6px;">
  <h2 style="margin:10px 0 6px;">Hi {{first_name | default: 'Explorer'}},</h2>
  <p>Marine biologists just charted a thriving twilight-zone reef 400 feet below the surface using autonomous submersibles.</p>
  <p style="margin:14px 0;">
    <a class="cta-btn" href="https://example.org/stories/deep-ocean-reefs?utm_source=braze&utm_medium=email&utm_campaign=weekly_science_dec26&utm_content=hero_cta" style="display:inline-block;background:#facc15;color:#0f172a;padding:10px 18px;text-decoration:none;font-weight:bold;border-radius:4px;">Read the Full Expedition</a>
  </p>
  <p style="font-size:12px;color:#64748b;">Sent by Editorial Science Team &bull; <a href="https://example.org/preferences?utm_source=braze&utm_medium=email&utm_campaign=weekly_science_dec26&utm_content=unsubscribe">Manage Preferences / Unsubscribe</a></p>
</div>`
    },
    {
        id: 'expeditions-offer',
        label: 'Expeditions Flash Offer',
        subject: 'Save $500 on 2027 Small-Ship Arctic & Galápagos Voyages',
        preheader: 'Limited cabins remaining for spring departures — reserve by Friday.',
        buggyHtml: `<div style="font-family:Arial,sans-serif;">
  <div style="background:#111827;color:#ffffff;padding:12px 14px;font-weight:bold;">EXPEDITIONS TRAVEL ALERT</div>
  <img src="https://placehold.co/560x210/0369a1/ffffff?text=Galapagos+Small+Ship+Voyage" alt="Expedition vessel anchored off volcanic island" style="width:100%;display:block;margin:10px 0;border-radius:6px;">
  <h2 style="margin:10px 0 6px;">Travel With Field Photographers &amp; Naturalists</h2>
  <p>Book a 2027 departure before midnight Friday and receive $500 per guest in airfare credit.</p>
  <p style="margin:14px 0;">
    <a class="cta-btn" href="http://example.org/expeditions/flash-sale?utm_source=braze" style="display:inline-block;background:#2563eb;color:#ffffff;padding:10px 18px;text-decoration:none;font-weight:bold;border-radius:4px;">Explore 2027 Departures</a>
  </p>
  <p style="font-size:12px;color:#64748b;">Questions? Reply to our expedition specialists.</p>
</div>`,
        cleanPreheader: 'Limited cabins remaining for spring departures — reserve by Friday.',
        cleanHtml: `<div style="font-family:Arial,sans-serif;">
  <div style="background:#111827;color:#ffffff;padding:12px 14px;font-weight:bold;">EXPEDITIONS TRAVEL ALERT</div>
  <img src="https://placehold.co/560x210/0369a1/ffffff?text=Galapagos+Small+Ship+Voyage" alt="Expedition vessel anchored off volcanic island" style="width:100%;display:block;margin:10px 0;border-radius:6px;">
  <h2 style="margin:10px 0 6px;">Travel With Field Photographers &amp; Naturalists</h2>
  <p>Book a 2027 departure before midnight Friday and receive $500 per guest in airfare credit.</p>
  <p style="margin:14px 0;">
    <a class="cta-btn" href="https://example.org/expeditions/flash-sale?utm_source=braze&utm_medium=email&utm_campaign=expeditions_flash_dec26&utm_content=primary_cta" style="display:inline-block;background:#facc15;color:#0f172a;padding:10px 18px;text-decoration:none;font-weight:bold;border-radius:4px;">Explore 2027 Departures</a>
  </p>
  <p style="font-size:12px;color:#64748b;">Questions? Reply to our specialists &bull; <a href="https://example.org/unsubscribe?utm_source=braze&utm_medium=email&utm_campaign=expeditions_flash_dec26&utm_content=unsubscribe">Unsubscribe</a></p>
</div>`
    },
    {
        id: 'renewal-trigger',
        label: 'Subscriber Renewal Trigger',
        subject: 'Your Print + Digital Membership Renews in 7 Days',
        preheader: '',
        buggyHtml: `<div style="font-family:Arial,sans-serif;">
  <div style="background:#0f172a;color:#facc15;padding:10px 14px;font-weight:bold;">MEMBER RENEWAL REMINDER</div>
  <h2 style="margin:12px 0 6px;">Keep Unlimited Archive Access, {{first_name}}</h2>
  <p>Your annual membership supports global field reporting and unlocks 135+ years of digital archives.</p>
  <p style="margin:14px 0;">
    <a class="cta-btn" href="https://example.org/account/renew" style="display:inline-block;background:#15803d;color:#ffffff;padding:10px 18px;text-decoration:none;font-weight:bold;border-radius:4px;">Review My Renewal</a>
  </p>
  <p style="font-size:12px;color:#64748b;">Need help? Visit Member Care.</p>
</div>`,
        cleanPreheader: 'Keep unlimited digital archive access and monthly print delivery without interruption.',
        cleanHtml: `<div style="font-family:Arial,sans-serif;">
  <div style="background:#0f172a;color:#facc15;padding:10px 14px;font-weight:bold;">MEMBER RENEWAL REMINDER</div>
  <h2 style="margin:12px 0 6px;">Keep Unlimited Archive Access, {{first_name | default: 'Member'}}</h2>
  <p>Your annual membership supports global field reporting and unlocks 135+ years of digital archives.</p>
  <p style="margin:14px 0;">
    <a class="cta-btn" href="https://example.org/account/renew?utm_source=braze&utm_medium=email&utm_campaign=renewal_trigger_7d&utm_content=renew_btn" style="display:inline-block;background:#facc15;color:#0f172a;padding:10px 18px;text-decoration:none;font-weight:bold;border-radius:4px;">Review My Renewal</a>
  </p>
  <p style="font-size:12px;color:#64748b;">Need help? Visit Member Care &bull; <a href="https://example.org/unsubscribe?utm_source=braze&utm_medium=email&utm_campaign=renewal_trigger_7d&utm_content=unsubscribe">Manage Preferences / Unsubscribe</a></p>
</div>`
    }
];
