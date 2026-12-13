export function parseRedirectLines(rawText = '') {
    const lines = String(rawText)
        .split(/\r?\n/)
        .map((line, idx) => ({ raw: line.trim(), lineNum: idx + 1 }))
        .filter(item => item.raw && !item.raw.startsWith('#'));

    return lines.map(item => {
        const parts = item.raw.split(/,|\s+->\s+|\t/).map(p => p.trim());
        return {
            lineNum: item.lineNum,
            source: parts[0] || '',
            target: parts[1] || ''
        };
    });
}

export function validateRedirects(rawText) {
    const rules = parseRedirectLines(rawText);
    const issues = [];
    const sourceMap = new Map();
    const seenSources = new Map();

    rules.forEach(rule => {
        if (!rule.source || !rule.target) {
            issues.push({
                severity: 'err',
                type: 'Malformed Row',
                line: rule.lineNum,
                detail: `Line ${rule.lineNum} is missing a destination URL ("${rule.source}"). Use format: /old-path, /new-path`
            });
            return;
        }

        if (!rule.source.startsWith('/') && !rule.source.startsWith('http')) {
            issues.push({
                severity: 'warn',
                type: 'Missing Leading Slash',
                line: rule.lineNum,
                detail: `Line ${rule.lineNum}: "${rule.source}" should start with "/" so server rules match reliably.`
            });
        }

        if (!rule.target.startsWith('/') && !rule.target.startsWith('http')) {
            issues.push({
                severity: 'warn',
                type: 'Missing Leading Slash',
                line: rule.lineNum,
                detail: `Line ${rule.lineNum}: Destination "${rule.target}" should start with "/" or "https://".`
            });
        }

        if (rule.source === rule.target) {
            issues.push({
                severity: 'err',
                type: 'Self-Redirect',
                line: rule.lineNum,
                detail: `Line ${rule.lineNum}: "${rule.source}" redirects to itself — remove this rule to prevent infinite browser loops.`
            });
        }

        if (seenSources.has(rule.source)) {
            issues.push({
                severity: 'err',
                type: 'Duplicate Source URL',
                line: rule.lineNum,
                detail: `Line ${rule.lineNum}: "${rule.source}" was already mapped on line ${seenSources.get(rule.source)} ("${sourceMap.get(rule.source)}"). Pick one final destination.`
            });
        } else {
            seenSources.set(rule.source, rule.lineNum);
            sourceMap.set(rule.source, rule.target);
        }
    });

    // Detect loops and chains
    const reportedLoops = new Set();
    sourceMap.forEach((target, source) => {
        if (source === target) return;
        const visited = [source];
        let curr = target;
        let steps = 0;

        while (sourceMap.has(curr) && steps < 10) {
            if (visited.includes(curr)) {
                const loopKey = [...visited].sort().join('|');
                if (!reportedLoops.has(loopKey)) {
                    reportedLoops.add(loopKey);
                    issues.push({
                        severity: 'err',
                        type: 'Redirect Loop',
                        line: seenSources.get(source),
                        detail: `Infinite loop detected: ${visited.join(' -> ')} -> ${curr}. Break the cycle before deploying.`
                    });
                }
                return;
            }
            visited.push(curr);
            curr = sourceMap.get(curr);
            steps += 1;
        }

        if (visited.length > 1) {
            issues.push({
                severity: 'warn',
                type: 'Redirect Chain',
                line: seenSources.get(source),
                detail: `Chain detected (${visited.length} hops): ${visited.join(' -> ')} -> ${curr}. Point "${source}" directly to "${curr}".`
            });
        }
    });

    const errorCount = issues.filter(i => i.severity === 'err').length;
    const warnCount = issues.filter(i => i.severity === 'warn').length;

    return {
        rules,
        issues,
        errorCount,
        warnCount,
        cleanCount: Math.max(0, rules.length - errorCount)
    };
}

export function autoCleanRedirects(rawText) {
    const rules = parseRedirectLines(rawText);
    const norm = (u) => {
        if (!u) return '';
        if (u.startsWith('/') || u.startsWith('http')) return u;
        return `/${u}`;
    };

    const map = new Map();
    rules.forEach(r => {
        const s = norm(r.source);
        const t = norm(r.target);
        if (!s || !t || s === t) return;
        if (!map.has(s)) {
            map.set(s, t);
        }
    });

    const cleanedLines = [];
    map.forEach((target, source) => {
        const visited = new Set([source]);
        let finalTarget = target;
        let isLoop = false;
        let hops = 0;

        while (map.has(finalTarget) && hops < 10) {
            if (visited.has(finalTarget)) {
                isLoop = true;
                break;
            }
            visited.add(finalTarget);
            finalTarget = map.get(finalTarget);
            hops += 1;
        }

        if (!isLoop && source !== finalTarget) {
            cleanedLines.push(`${source}, ${finalTarget}`);
        }
    });

    return cleanedLines.join('\n');
}

// Strip optional CSV header row when uploading Screaming Frog / Sheets redirect CSVs
export function normalizeUploadedRedirectCsv(rawText = '') {
    const lines = String(rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) return '';
    const firstLower = lines[0].toLowerCase();
    const startIdx = (firstLower.includes('source') || firstLower.includes('old') || firstLower.includes('from')) ? 1 : 0;
    return lines.slice(startIdx).map(line => {
        const cols = line.split(/,|\t/).map(c => c.trim().replace(/^"|"$/g, ''));
        if (cols.length >= 2) return `${cols[0]}, ${cols[1]}`;
        return line;
    }).join('\n');
}

export function generateDeployableRedirects(rawText, format = 'cloudflare') {
    const cleanText = autoCleanRedirects(rawText);
    const rules = parseRedirectLines(cleanText);
    if (format === 'htaccess') {
        return [
            '# Apache / WordPress 301 Redirects (Generated by Digital Strategy Lab)',
            ...rules.map(r => `Redirect 301 ${r.source} ${r.target}`)
        ].join('\n');
    }
    if (format === 'nginx') {
        return [
            '# Nginx 301 Redirects (Generated by Digital Strategy Lab)',
            ...rules.map(r => `rewrite ^${r.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$ ${r.target} permanent;`)
        ].join('\n');
    }
    return [
        '# Cloudflare Pages / Netlify _redirects (Generated by Digital Strategy Lab)',
        ...rules.map(r => `${r.source} ${r.target} 301`)
    ].join('\n');
}
