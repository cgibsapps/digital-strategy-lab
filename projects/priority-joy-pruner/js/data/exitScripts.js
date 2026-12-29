/**
 * Polite, Zero-Guilt Exit & Scale-Back Scripts for Pruned Commitments
 */
export function generateExitScript(title, action, tone = 'warm') {
    const clean = title || 'this commitment';
    if (action === 'shrink') {
        if (tone === 'pro') {
            return `Hi — I'm rebalancing my weekly workload so I can stay reliable on my core deliverables. Going forward, I'd like to scale back my time on "${clean}" by about half and focus on the highest-impact piece.`;
        }
        if (tone === 'short') {
            return `Hey! I need to cut back my weekly hours a bit right now, so I can stay involved with "${clean}" at about half my current cadence. Let me know if that still works!`;
        }
        return `Hey — I've really appreciated being part of "${clean}", and I'm doing an honest reset on my weekly bandwidth. I'd love to stay involved at half the time commitment so I can actually show up with good energy.`;
    }
    if (action === 'pause') {
        if (tone === 'pro') {
            return `Hi — I'm taking a 30-day pause from "${clean}" to clear a bottleneck on my main schedule. I'll check back in next month once my calendar has real room again.`;
        }
        if (tone === 'short') {
            return `Hey! I'm hitting pause on "${clean}" for the next 30 days to catch my breath. Let's reconnect next month!`;
        }
        return `Hey — I'm taking a quick 30-day breather from "${clean}" while I reset a really packed month. Thank you for understanding — I'll circle back next month with fresh energy.`;
    }
    // drop
    if (tone === 'pro') {
        return `Hi — after reviewing my weekly capacity honestly, I need to step back from "${clean}" so I don't overpromise and underdeliver. Happy to hand off any notes cleanly this week.`;
    }
    if (tone === 'short') {
        return `Hey! I'm cutting back my schedule this season, so I'm going to step out of "${clean}". Wishing everyone a great run with it!`;
    }
    return `Hey — I've been doing an honest audit of my week and realized I'm spread way too thin to give "${clean}" the energy it deserves. I'm going to step back for now, and I'm cheering you all on!`;
}
