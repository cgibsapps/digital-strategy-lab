const DOH_ENDPOINT = 'https://cloudflare-dns.com/dns-query';

export function cleanDomainInput(raw = '') {
    return String(raw || '')
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/^www\./, '')
        .replace(/\/.*$/, '')
        .replace(/[^a-z0-9.-]/g, '');
}

async function queryDoh(name, type) {
    const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;
    const res = await fetch(url, {
        headers: { Accept: 'application/dns-json' }
    });
    if (!res.ok) throw new Error(`DoH ${type} failed (${res.status})`);
    const data = await res.json();
    const answers = Array.isArray(data?.Answer) ? data.Answer : [];
    return answers.map(a => ({
        name: (a.name || name).replace(/\.$/, ''),
        type,
        ttl: Number(a.TTL) || 0,
        value: String(a.data || '').replace(/^"|"$/g, '').replace(/"\s*"/g, '')
    }));
}

function detectMailProvider(mxRecords = []) {
    const joined = mxRecords.map(r => r.value.toLowerCase()).join(' ');
    if (!joined) return { id: null, label: 'No MX records detected' };
    if (joined.includes('google') || joined.includes('aspmx')) return { id: 'google', label: 'Google Workspace detected' };
    if (joined.includes('outlook') || joined.includes('protection.outlook') || joined.includes('microsoft')) return { id: 'm365', label: 'Microsoft 365 detected' };
    if (joined.includes('cloudflare')) return { id: null, label: 'Cloudflare Email Routing' };
    if (joined.includes('protonmail')) return { id: null, label: 'Proton Mail' };
    if (joined.includes('mimecast') || joined.includes('pphosted')) return { id: null, label: 'Enterprise Email Gateway (Mimecast/Proofpoint)' };
    return { id: null, label: 'Custom / Third-Party Mail Host' };
}

export async function inspectLiveDomainDns(rawDomain) {
    const domain = cleanDomainInput(rawDomain);
    if (!domain || !domain.includes('.')) {
        throw new Error('Enter a valid domain name like cgibsonlab.com or example.org.');
    }

    const [aRecs, aaaaRecs, wwwRecs, mxRecs, txtRecs, dmarcRecs] = await Promise.all([
        queryDoh(domain, 'A').catch(() => []),
        queryDoh(domain, 'AAAA').catch(() => []),
        queryDoh(`www.${domain}`, 'CNAME').catch(() => []),
        queryDoh(domain, 'MX').catch(() => []),
        queryDoh(domain, 'TXT').catch(() => []),
        queryDoh(`_dmarc.${domain}`, 'TXT').catch(() => [])
    ]);

    const spfRecs = txtRecs.filter(r => /v=spf1/i.test(r.value));
    const dmarcValid = dmarcRecs.filter(r => /v=dmarc1/i.test(r.value));

    const records = [
        ...aRecs.map(r => ({ ...r, category: 'web', hostLabel: '@' })),
        ...aaaaRecs.map(r => ({ ...r, category: 'web', hostLabel: '@' })),
        ...wwwRecs.map(r => ({ ...r, category: 'web', hostLabel: 'www' })),
        ...mxRecs.map(r => ({ ...r, category: 'email', hostLabel: '@' })),
        ...spfRecs.map(r => ({ ...r, type: 'TXT (SPF)', category: 'email', hostLabel: '@' })),
        ...dmarcValid.map(r => ({ ...r, type: 'TXT (DMARC)', category: 'email', hostLabel: '_dmarc' }))
    ];

    const maxWebTtl = Math.max(0, ...aRecs.map(r => r.ttl), ...wwwRecs.map(r => r.ttl));
    const mailProvider = detectMailProvider(mxRecs);

    const diagnostics = {
        ttlOk: maxWebTtl > 0 && maxWebTtl <= 600,
        maxWebTtl,
        hasMx: mxRecs.length > 0,
        hasSpf: spfRecs.length > 0,
        hasDmarc: dmarcValid.length > 0,
        mailProvider
    };

    return {
        domain,
        sourceMode: 'live',
        checkedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        records,
        diagnostics
    };
}
