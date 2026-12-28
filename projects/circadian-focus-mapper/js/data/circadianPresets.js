window.CIRCADIAN_PRESETS = {
    blockDefs: [
        { id: 'deep', label: 'Deep Strategy', durationMin: 120, color: '#2F6F5E', idealZone: 'peak', desc: 'Hard analysis, writing, or architecture' },
        { id: 'admin', label: 'Admin & Inbox', durationMin: 90, color: '#334E68', idealZone: 'trough', desc: 'Email, logistics, routine triage' },
        { id: 'workout', label: 'Hard Workout', durationMin: 60, color: '#C27D28', idealZone: 'rebound', desc: 'Late-day core body temp peak' },
        { id: 'convo', label: 'Tough Conversation', durationMin: 60, color: '#8A5A44', idealZone: 'peak-or-rebound', desc: 'High-stakes negotiation or feedback' }
    ],
    scenarios: {
        misaligned: {
            label: 'Misaligned Workday',
            morningLuxMin: 5,
            eveningLux: 'high',
            starts: { deep: 870, admin: 540, workout: 1230, convo: 810 } // Deep at 2:30 PM, Admin at 9 AM, Workout at 8:30 PM
        },
        aligned: {
            label: 'Morning Person + Long Walk Aligned',
            morningLuxMin: 25,
            eveningLux: 'low',
            starts: { deep: 570, admin: 840, workout: 1020, convo: 690 } // Deep at 9:30 AM, Admin at 2 PM, Workout at 5 PM
        }
    }
};
