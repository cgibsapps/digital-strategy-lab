window.BREATH_PATTERNS = {
    sigh: {
        id: 'sigh',
        label: 'Physiological Sigh',
        tag: 'Fastest Acute Reset',
        phases: [
            { key: 'inhale1', label: 'Inhale (Nose)', dur: 2.5, dir: 'up', from: 0.25, to: 0.80 },
            { key: 'inhale2', label: 'Quick Top-Off', dur: 1.0, dir: 'up', from: 0.80, to: 1.00 },
            { key: 'exhale',  label: 'Long Slow Exhale', dur: 6.5, dir: 'down', from: 1.00, to: 0.25 }
        ],
        useCase: 'Fastest evidence backed way to offload carbon dioxide and calm a spiked nervous system. Two or three slow cycles visibly drop your heart rate.',
        accent: '#2F6F5E'
    },
    coherent: {
        id: 'coherent',
        label: 'Coherent 5.5s',
        tag: 'HRV Resonance',
        phases: [
            { key: 'inhale', label: 'Smooth Inhale', dur: 5.5, dir: 'up', from: 0.25, to: 1.00 },
            { key: 'exhale', label: 'Smooth Exhale', dur: 5.5, dir: 'down', from: 1.00, to: 0.25 }
        ],
        useCase: 'At ~5.5 breaths per minute, breathing synchronizes with blood-pressure baroreceptors to maximize Heart Rate Variability.',
        accent: '#334E68'
    },
    box: {
        id: 'box',
        label: 'Box 4-4-4-4',
        tag: 'Pre-Meeting Composure',
        phases: [
            { key: 'inhale', label: 'Inhale', dur: 4.0, dir: 'up', from: 0.25, to: 1.00 },
            { key: 'hold1',  label: 'Hold Full', dur: 4.0, dir: 'hold', from: 1.00, to: 1.00 },
            { key: 'exhale', label: 'Exhale', dur: 4.0, dir: 'down', from: 1.00, to: 0.25 },
            { key: 'hold2',  label: 'Hold Empty', dur: 4.0, dir: 'hold', from: 0.25, to: 0.25 }
        ],
        useCase: 'Steadies CO2 tolerance and sharpens calm focus right before a tough conversation or presentation.',
        accent: '#C27D28'
    },
    sleep478: {
        id: 'sleep478',
        label: '4-7-8 Downshift',
        tag: 'Pre-Sleep Brake',
        phases: [
            { key: 'inhale', label: 'Quiet Inhale', dur: 4.0, dir: 'up', from: 0.25, to: 1.00 },
            { key: 'hold1',  label: 'Gentle Hold', dur: 7.0, dir: 'hold', from: 1.00, to: 1.00 },
            { key: 'exhale', label: 'Slow Exhale (2x)', dur: 8.0, dir: 'down', from: 1.00, to: 0.25 }
        ],
        useCase: 'Heavily exhale-weighted ratio keeps the parasympathetic vagal brake engaged longest, ideal at lights-out.',
        accent: '#334E68'
    },
    custom: {
        id: 'custom',
        label: 'Custom Ratio Lab',
        tag: 'Test Inhale vs Exhale',
        phases: [
            { key: 'inhale', label: 'Inhale', dur: 4.0, dir: 'up', from: 0.25, to: 1.00 },
            { key: 'hold1',  label: 'Top Hold', dur: 0.0, dir: 'hold', from: 1.00, to: 1.00 },
            { key: 'exhale', label: 'Exhale', dur: 6.0, dir: 'down', from: 1.00, to: 0.25 },
            { key: 'hold2',  label: 'Bottom Hold', dur: 0.0, dir: 'hold', from: 0.25, to: 0.25 }
        ],
        useCase: 'Experiment directly: make inhale longer than exhale to see heart rate stay elevated, then flip exhale longer to engage the vagal brake.',
        accent: '#2F6F5E'
    }
};
