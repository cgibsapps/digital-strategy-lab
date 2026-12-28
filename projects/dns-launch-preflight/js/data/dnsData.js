export const REGISTRARS = [
    { id: 'godaddy', label: 'GoDaddy' },
    { id: 'namecheap', label: 'Namecheap' },
    { id: 'cloudflare', label: 'Cloudflare DNS' }
];

export const HOSTS = {
    flywheel: {
        id: 'flywheel',
        label: 'Flywheel Managed WP',
        targetIp: '151.101.66.159 (Flywheel Production IP)',
        note: 'Add primary domain inside Flywheel dashboard and trigger Auto-SSL immediately after A record propagates.'
    },
    digitalocean: {
        id: 'digitalocean',
        label: 'DigitalOcean Droplet',
        targetIp: '143.198.42.108 (DigitalOcean Droplet IP)',
        note: 'Confirm Nginx/Apache vhost, Let\'s Encrypt Certbot SSL renewal, and UFW firewall rules before switching A record.'
    }
};

export const EMAIL_SUITES = {
    m365: {
        id: 'm365',
        label: 'Microsoft 365 Email',
        protectedRecords: [
            { type: 'MX', host: '@', value: 'regalatathemall-com.mail.protection.outlook.com (Priority 0)', reason: 'Routes all inbound Microsoft 365 staff email' },
            { type: 'TXT', host: '@', value: 'v=spf1 include:spf.protection.outlook.com -all', reason: 'Prevents outgoing client email from landing in spam' },
            { type: 'CNAME', host: 'autodiscover', value: 'autodiscover.outlook.com', reason: 'Keeps Outlook desktop & mobile apps synced' }
        ]
    },
    google: {
        id: 'google',
        label: 'Google Workspace',
        protectedRecords: [
            { type: 'MX', host: '@', value: 'smtp.google.com (Priority 1)', reason: 'Routes all inbound Gmail / Google Workspace email' },
            { type: 'TXT', host: '@', value: 'v=spf1 include:_spf.google.com ~all', reason: 'Authenticates outgoing Gmail delivery' },
            { type: 'TXT', host: 'google._domainkey', value: 'v=DKIM1; k=rsa; p=MIIBIjANBg...', reason: 'DKIM cryptographic email signature' }
        ]
    }
};

export const CUTOVER_STEPS = [
    { id: 'ttl', phase: '48 Hours Before', label: 'Lower A & CNAME record TTL to 300 seconds (5 mins) at registrar' },
    { id: 'backup', phase: 'Launch Morning', label: 'Take full pre-launch backup of old site + tag final release commit in GitHub' },
    { id: 'redirects', phase: 'Launch Morning', label: 'Load & QA 301 redirect map for any changed legacy URLs' },
    { id: 'dnsSwap', phase: 'Cutover', label: 'Update ONLY A (@) and CNAME (www) — leave all MX/TXT email records untouched' },
    { id: 'ssl', phase: 'Post-Cutover (+15m)', label: 'Verify HTTPS SSL padlock & force HTTP -> HTTPS redirect' },
    { id: 'indexable', phase: 'Post-Cutover (+15m)', label: 'WordPress Settings -> Reading: UNCHECK "Discourage search engines"' },
    { id: 'forms', phase: 'Post-Cutover (+30m)', label: 'Submit live test on every Contact & Donation form and verify SMTP delivery' },
    { id: 'ga4', phase: 'Post-Cutover (+30m)', label: 'Verify GA4 real-time hits + submit fresh XML sitemap in Google Search Console' }
];
