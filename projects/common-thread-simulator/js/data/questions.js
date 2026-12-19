export const DIMENSIONS = [
    { id: "pace", label: "Weekend Pace", low: "Slow & Cozy", high: "Out & Moving" },
    { id: "depth", label: "Talk Style", low: "Playful Banter", high: "Deep Rabbit Holes" },
    { id: "battery", label: "Social Battery", low: "Small Circles", high: "Big Room Energy" },
    { id: "planning", label: "Plans vs. Flow", low: "Wing It Live", high: "Mapped Ahead" },
    { id: "play", label: "Curiosity & Play", low: "Grounded Classics", high: "Offbeat Experiments" }
];

// Balanced forced-choice everyday trade-offs (zero "hero" or "lazy" options)
export const QUESTIONS = [
    {
        id: "Q1",
        dim: "pace",
        prompt: "It's a sunny Saturday morning in DC with zero obligations. Which feels closer to your natural rhythm?",
        options: [
            { id: "A", text: "Slow coffee, a book or podcast on the couch, and wandering out after noon.", weights: { pace: -1.0, battery: -0.2 } },
            { id: "B", text: "Early farmers market run, Rock Creek trail walk, and grabbing lunch on the move.", weights: { pace: 1.0, planning: 0.2 } }
        ]
    },
    {
        id: "Q2",
        dim: "depth",
        prompt: "You just sat down with someone new at a neighborhood wine bar. What makes the first 10 minutes fly by?",
        options: [
            { id: "A", text: "Quick-witted banter, light teasing, and trading funny neighborhood stories.", weights: { depth: -1.0, play: 0.3 } },
            { id: "B", text: "Skipping warm-ups to unpack a weird opinion, big life pivot, or current obsession.", weights: { depth: 1.0, battery: -0.2 } }
        ]
    },
    {
        id: "Q3",
        dim: "battery",
        prompt: "After a busy work week, how does a great Thursday night actually recharge you?",
        options: [
            { id: "A", text: "A cozy corner booth with one or two people where you can actually hear each other.", weights: { battery: -1.0, depth: 0.2 } },
            { id: "B", text: "A lively group patio or trivia table where stories bounce around the whole crew.", weights: { battery: 1.0, pace: 0.2 } }
        ]
    },
    {
        id: "Q4",
        dim: "planning",
        prompt: "You're taking a long weekend trip with someone you really like. Which travel style feels easiest?",
        options: [
            { id: "A", text: "Pin three neighborhood cafes and leave the rest of the day open to stumble into surprises.", weights: { planning: -1.0, play: 0.2 } },
            { id: "B", text: "Lock in the must-try dinner spots and timing ahead so nobody wastes an hour debating.", weights: { planning: 1.0, pace: 0.2 } }
        ]
    },
    {
        id: "Q5",
        dim: "play",
        prompt: "Pick a weeknight outing you'd genuinely look forward to:",
        options: [
            { id: "A", text: "A neighborhood spot you already trust with great pasta, solid drinks, and easy conversation.", weights: { play: -1.0, planning: 0.2 } },
            { id: "B", text: "A quirky pop-up pottery class, indie film screening, or weird themed trivia night.", weights: { play: 1.0, pace: 0.2 } }
        ]
    },
    {
        id: "Q6",
        dim: "pace",
        prompt: "Sunday afternoon hits at 3:00 PM. Where are we most likely to find you?",
        options: [
            { id: "A", text: "Cooking something slow with music on, resetting the apartment, and guarding quiet time.", weights: { pace: -1.0, planning: 0.3 } },
            { id: "B", text: "Squeezing in a museum exhibit, bike ride, or spontaneous patio drink with friends.", weights: { pace: 1.0, battery: 0.3 } }
        ]
    },
    {
        id: "Q7",
        dim: "depth",
        prompt: "When a friend asks for advice on a messy personal decision, what's your instinct?",
        options: [
            { id: "A", text: "Keep it grounded and practical—help them laugh a little and pick one clear next step.", weights: { depth: -1.0, planning: 0.2 } },
            { id: "B", text: "Sit in the nuance with them and ask follow-up questions until the real feeling surfaces.", weights: { depth: 1.0, battery: -0.2 } }
        ]
    },
    {
        id: "Q8",
        dim: "battery",
        prompt: "At a housewarming where you only know the host, how do you usually play it?",
        options: [
            { id: "A", text: "Find one interesting person near the kitchen snacks and have a great 30-minute chat.", weights: { battery: -1.0, depth: 0.3 } },
            { id: "B", text: "Float around the room, join two or three different circles, and meet half the party.", weights: { battery: 1.0, play: 0.2 } }
        ]
    },
    {
        id: "Q9",
        dim: "planning",
        prompt: "Your dinner reservation unexpectedly falls through 20 minutes beforehand. What's your reaction?",
        options: [
            { id: "A", text: "Honestly kind of fun—let's walk down 14th Street and grab the first open patio seats.", weights: { planning: -1.0, play: 0.3 } },
            { id: "B", text: "Quickly pull up a saved backup list so we still land somewhere reliably delicious.", weights: { planning: 1.0, pace: -0.1 } }
        ]
    },
    {
        id: "Q10",
        dim: "play",
        prompt: "When you have a free evening to learn or make something just for fun, what pulls you in?",
        options: [
            { id: "A", text: "Perfecting a timeless skill—like a signature recipe, running a route faster, or a great book.", weights: { play: -1.0, pace: -0.1 } },
            { id: "B", text: "Going down a random rabbit hole—trying a niche hobby, obscure vinyl, or weird side project.", weights: { play: 1.0, depth: 0.2 } }
        ]
    }
];

export const DEMO_ANSWERS = {
    Q1: "B", Q2: "B", Q3: "A", Q4: "A", Q5: "B",
    Q6: "A", Q7: "B", Q8: "A", Q9: "A", Q10: "B"
};
