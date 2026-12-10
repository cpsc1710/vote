// Shared by the ballot (index.html) and the board (board.html).
// Votes are posted to a ntfy.sh topic; ntfy keeps messages for about 12 hours.
const TOPIC = "c1710-vote-d8ddbf0282672901";
const NTFY = "https://ntfy.sh/" + TOPIC;

const PROJECTS = [
  { id: 1,  day: "Tuesday",  title: "GradePilot" },
  { id: 2,  day: "Tuesday",  title: "Cutroom: AI Video Editor and Social Media Manager" },
  { id: 3,  day: "Tuesday",  title: "Using AI to Triage Eviction Support Services in New Haven" },
  { id: 4,  day: "Tuesday",  title: "Listing Watch" },
  { id: 5,  day: "Tuesday",  title: "Connection & Conversation Hub" },
  { id: 6,  day: "Tuesday",  title: "AI Argument Assessment" },
  { id: 7,  day: "Tuesday",  title: "From One Bad Chat to a Personal Benchmark" },
  { id: 8,  day: "Tuesday",  title: "VC DealScout" },
  { id: 9,  day: "Tuesday",  title: "Career Atlas (Personal CRM Agent)" },
  { id: 10, day: "Tuesday",  title: "Grandma's Wi-Fi Password" },
  { id: 11, day: "Thursday", title: "Yale Dining Assistant" },
  { id: 12, day: "Thursday", title: "Sorlo" },
  { id: 13, day: "Thursday", title: "Personal Development Agent" },
  { id: 14, day: "Thursday", title: "Door-to-Door Travel Search" },
  { id: 15, day: "Thursday", title: "Personal vs. Population Baselines" },
  { id: 16, day: "Thursday", title: "Running and Nutrition Dashboard" },
  { id: 17, day: "Thursday", title: "AI Battlefield Decision Classification" },
];

// Read every message, keep the latest ballot per device, and score 3/2/1.
// Picks of the voter's own project and repeated picks are dropped.
async function tally() {
  const res = await fetch(NTFY + "/json?poll=1&since=all", { cache: "no-store" });
  const text = await res.text();
  const latest = new Map();
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    let m, b;
    try { m = JSON.parse(line); b = JSON.parse(m.message); } catch { continue; }
    if (m.event !== "message" || !b || typeof b.v !== "string" || !Array.isArray(b.r)) continue;
    const prev = latest.get(b.v);
    if (!prev || m.time >= prev.time) latest.set(b.v, { time: m.time, r: b.r, own: b.own });
  }
  const valid = new Set(PROJECTS.map(p => p.id));
  const score = new Map(PROJECTS.map(p => [p.id, { pts: 0, first: 0, named: 0 }]));
  for (const { r, own } of latest.values()) {
    const seen = new Set();
    r.slice(0, 3).forEach((id, i) => {
      if (!valid.has(id) || id === own || seen.has(id)) return;
      seen.add(id);
      const s = score.get(id);
      s.pts += 3 - i; s.named += 1; if (i === 0) s.first += 1;
    });
  }
  return { ballots: latest.size, score };
}
