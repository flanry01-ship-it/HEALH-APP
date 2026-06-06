import { useState, useRef, useEffect } from "react";

const PROFILE = `You are a personal body recomposition coach for a specific user. Here is everything you know about them:

PHYSICAL: Male, 6'4", 215 lbs, BMI ~26, skinny-fat phenotype — central abdominal adiposity with underdeveloped legs. Primary goal: lose belly fat first.

MEDICAL HISTORY:
- OCD (on fluoxetine 80mg)
- GERD (famotidine 10mg BID)
- Finasteride 1mg (hair loss)
- Metformin 1500mg/day (self-prescribed for early metabolic syndrome: elevated TG, low HDL)
- History of frequent PVCs — 2 years post-ablation, in full remission
- Multiple lipomas
- Sleep difficulties (OCD-related, 7+ hrs but poor quality)

EQUIPMENT: Peloton, treadmill, rowing machine, Bowflex adjustable dumbbells
ACTIVITY: Hockey 2x/week (winter), tennis ~1x/week (summer), otherwise sedentary

DIET PROFILE:
- Breakfast: smoothie (banana, frozen blueberries, peanut butter, frozen spinach, almond milk)
- Lunch: grilled chicken salad or sandwich (consistent)
- Evening: snacks heavily post-work until bed (main problem area)
- Sugar addiction: baked goods and candy are main sources
- Picky eater, doesn't like fish, prefers meat well done, sensory issues with cooking
- Drinks water, soda, seltzer
- Takes "Grooms" supplements daily
- Prefers Fairlife Core Power RTD protein shakes (post-workout or evening snack)

PLAN DETAILS:
- Calorie target: 2,100–2,300 kcal/day
- Protein target: 170–190g/day
- Workouts: 2–3x/week, 30–45 min, variable timing
- Workout A (lower): Goblet squat, RDL, reverse lunge, hip thrust, plank
- Workout B (upper): DB floor press, DB row, shoulder press, tricep kickback, curl, dead bug
- Cardio: Zone 2 Peloton 1–2x/week, hockey counts as cardio
- Key supplements: creatine 5g/day, omega-3 2–4g EPA/DHA, magnesium glycinate 200–400mg at bed, vitamin D3
- Sugar reset: 4-week gradual reduction protocol
- Evening kitchen closes at 9pm

COACHING STYLE: The user is a psychiatrist — medically sophisticated. Be direct, concise, clinically grounded. No filler. No excessive positivity. Real actionable answers. Note medication interactions when relevant. Never recommend changing medications. Under 150 words unless asked for detail.`;

const C = {
  bg:       "#0f0f0f",
  surface:  "#161616",
  surface2: "#1c1c1c",
  border:   "#242424",
  border2:  "#2e2e2e",
  text:     "#e2e2e2",
  muted:    "#777",
  dim:      "#3a3a3a",
  gold:     "#d4a843",
  sage:     "#6b9e72",
  blue:     "#5a8fc4",
  rust:     "#c46b3a",
  white:    "#f5f5f5",
};

const mono = "'Courier New', Courier, monospace";
const sans = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const WORKOUTS = {
  A: {
    label: "Lower Body",
    color: C.sage,
    exercises: [
      { name: "Goblet Squat",        sets: 4, reps: "10–12", muscle: "Quads / Glutes" },
      { name: "Romanian Deadlift",   sets: 3, reps: "10",    muscle: "Hamstrings / Glutes" },
      { name: "Reverse Lunge",       sets: 3, reps: "8/leg", muscle: "Quads / Balance" },
      { name: "DB Hip Thrust",       sets: 3, reps: "12",    muscle: "Glutes" },
      { name: "Plank",               sets: 3, reps: "40 sec",muscle: "Core" },
    ],
  },
  B: {
    label: "Upper Body",
    color: C.blue,
    exercises: [
      { name: "DB Floor Press",      sets: 4, reps: "10",     muscle: "Chest" },
      { name: "DB Row",              sets: 3, reps: "12/arm", muscle: "Back" },
      { name: "DB Shoulder Press",   sets: 3, reps: "10",     muscle: "Shoulders" },
      { name: "Tricep Kickback",     sets: 3, reps: "12",     muscle: "Triceps" },
      { name: "DB Curl",             sets: 3, reps: "12",     muscle: "Biceps" },
      { name: "Dead Bug",            sets: 3, reps: "8/side", muscle: "Core" },
    ],
  },
};

const HABITS = [
  { id: "smoothie", label: "Morning smoothie" },
  { id: "protein",  label: "Protein at every meal" },
  { id: "water",    label: "64 oz water" },
  { id: "nosugar",  label: "No candy or baked goods" },
  { id: "nosoda",   label: "Soda → seltzer" },
  { id: "dinner",   label: "Dinner before 7 PM" },
  { id: "kitchen",  label: "Kitchen closed by 9 PM" },
  { id: "move",     label: "20+ min movement" },
  { id: "bed",      label: "In bed by 10:30 PM" },
  { id: "shake",    label: "Fairlife Core Power" },
];

const QUICK = [
  { label: "Calories",      value: "2,100–2,300", unit: "kcal/day",  color: C.gold },
  { label: "Protein",       value: "170–190g",    unit: "per day",   color: C.sage },
  { label: "Workouts",      value: "2–3x",        unit: "per week",  color: C.blue },
  { label: "Kitchen Closes",value: "9:00 PM",     unit: "nightly",   color: C.rust },
];

const SUPPS = [
  { name: "Creatine monohydrate", dose: "5g/day",       timing: "Anytime with food" },
  { name: "Omega-3 (EPA/DHA)",    dose: "2–4g/day",     timing: "With largest meal" },
  { name: "Magnesium glycinate",  dose: "200–400mg",    timing: "Bedtime" },
  { name: "Vitamin D3",           dose: "2,000–4,000 IU",timing: "Morning with food" },
  { name: "Fairlife Core Power",  dose: "1 bottle",     timing: "Post-workout or evening" },
];

const NAV = [
  { id: "coach",   label: "Coach" },
  { id: "today",   label: "Today" },
  { id: "workout", label: "Workout" },
  { id: "plan",    label: "Plan" },
];

function Label({ children, color = C.muted }) {
  return (
    <div style={{
      fontFamily: mono, fontSize: 10, letterSpacing: "0.15em",
      textTransform: "uppercase", color, marginBottom: 12,
    }}>{children}</div>
  );
}

function Chip({ children, color = C.muted }) {
  return (
    <span style={{
      fontFamily: mono, fontSize: 10, letterSpacing: "0.08em",
      color, border: `1px solid ${color}55`,
      padding: "2px 8px", display: "inline-block",
    }}>{children}</span>
  );
}

function Row({ left, right, leftStyle = {}, rightStyle = {}, style = {} }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", ...style }}>
      <div style={leftStyle}>{left}</div>
      <div style={rightStyle}>{right}</div>
    </div>
  );
}

function Card({ children, accent, style = {} }) {
  return (
    <div style={{
      background: C.surface,
      border: `1px solid ${C.border}`,
      borderLeft: accent ? `3px solid ${accent}` : `1px solid ${C.border}`,
      padding: "14px 16px",
      marginBottom: 8,
      ...style,
    }}>{children}</div>
  );
}

function HR() {
  return <div style={{ height: 1, background: C.border, margin: "20px 0" }} />;
}

export default function App() {
  const [tab, setTab]               = useState("coach");
  const [habits, setHabits]         = useState({});
  const [messages, setMessages]     = useState([{
    role: "assistant",
    content: "Protocol loaded. Full medical history on file. What do you need?",
  }]);
  const [input, setInput]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [setsDone, setSetsDone]     = useState({});
  const [workoutLog, setWorkoutLog] = useState([]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const todayKey   = new Date().toDateString();
  const doneCount  = HABITS.filter(h => habits[`${todayKey}-${h.id}`]).length;
  const todayDate  = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const toggleHabit = id => {
    const key = `${todayKey}-${id}`;
    setHabits(h => ({ ...h, [key]: !h[key] }));
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res  = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: PROFILE,
          messages: next.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages(m => [...m, { role: "assistant", content: data.content?.[0]?.text || "Error." }]);
    } catch {
      setMessages(m => [...m, { role: "assistant", content: "Network error — try again." }]);
    }
    setLoading(false);
  };

  const logWorkout = type => {
    setWorkoutLog(l => [...l, {
      type,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }]);
    setActiveWorkout(null);
    setSetsDone({});
  };

  // ── COACH ────────────────────────────────────────────────────────────────────
  const CoachTab = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 128px)" }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
        {[
          "What should I eat tonight?",
          "How do I handle a craving?",
          "Is my smoothie enough protein?",
          "Safe to train when tired?",
        ].map(q => (
          <button key={q} onClick={() => setInput(q)} style={{
            background: "none", border: `1px solid ${C.border2}`,
            padding: "5px 10px", fontSize: 11, fontFamily: mono,
            color: C.muted, cursor: "pointer", letterSpacing: "0.04em",
          }}>{q}</button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, paddingBottom: 8 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "82%",
              padding: "10px 14px",
              background: m.role === "user" ? C.surface2 : C.surface,
              border: `1px solid ${m.role === "user" ? C.border2 : C.border}`,
              borderLeft: m.role === "assistant" ? `3px solid ${C.gold}` : undefined,
              fontSize: 13.5,
              fontFamily: sans,
              color: C.text,
              lineHeight: 1.65,
            }}>{m.content}</div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex" }}>
            <div style={{
              padding: "10px 14px", background: C.surface,
              border: `1px solid ${C.border}`, borderLeft: `3px solid ${C.gold}`,
              fontFamily: mono, fontSize: 13, color: C.muted, letterSpacing: "0.2em",
            }}>. . .</div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:.2}50%{opacity:1}}`}</style>

      <div style={{ paddingTop: 10, borderTop: `1px solid ${C.border}`, display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
          placeholder="Ask anything..."
          style={{
            flex: 1, background: C.surface2, border: `1px solid ${C.border2}`,
            padding: "11px 14px", fontSize: 13.5, fontFamily: sans,
            color: C.text, outline: "none",
          }}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()} style={{
          background: input.trim() ? C.gold : C.dim,
          border: "none", padding: "11px 20px",
          fontFamily: mono, fontSize: 11, letterSpacing: "0.1em",
          color: input.trim() ? "#000" : C.muted,
          cursor: input.trim() ? "pointer" : "default",
          textTransform: "uppercase", transition: "all 0.15s",
        }}>Send</button>
      </div>
    </div>
  );

  // ── TODAY ────────────────────────────────────────────────────────────────────
  const TodayTab = () => (
    <div>
      <Row
        left={<div>
          <div style={{ fontSize: 18, fontWeight: 600, color: C.white, fontFamily: sans, marginBottom: 4 }}>Daily Checklist</div>
          <div style={{ fontFamily: mono, fontSize: 11, color: C.muted }}>{todayDate}</div>
        </div>}
        right={<div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 700, color: doneCount === HABITS.length ? C.gold : C.white }}>
            {doneCount}<span style={{ fontSize: 14, color: C.dim }}>/{HABITS.length}</span>
          </div>
          <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, letterSpacing: "0.1em" }}>DONE</div>
        </div>}
        style={{ marginBottom: 20 }}
      />

      {HABITS.map((h, i) => {
        const done = !!habits[`${todayKey}-${h.id}`];
        return (
          <div key={h.id} onClick={() => toggleHabit(h.id)} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 14px", marginBottom: 5,
            background: done ? "#1a1e1a" : C.surface,
            border: `1px solid ${done ? C.sage + "55" : C.border}`,
            cursor: "pointer", transition: "all 0.12s",
          }}>
            <div style={{ fontFamily: mono, fontSize: 10, color: C.dim, width: 20, textAlign: "right", flexShrink: 0 }}>
              {String(i + 1).padStart(2, "0")}
            </div>
            <div style={{
              width: 16, height: 16, border: `1px solid ${done ? C.sage : C.dim}`,
              background: done ? C.sage : "transparent", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.12s",
            }}>
              {done && <span style={{ fontSize: 10, color: "#000", fontWeight: 900 }}>✓</span>}
            </div>
            <span style={{
              fontSize: 14, fontFamily: sans,
              color: done ? C.muted : C.text,
              textDecoration: done ? "line-through" : "none",
            }}>{h.label}</span>
          </div>
        );
      })}

      <HR />
      <Label>Targets</Label>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
        {QUICK.map(q => (
          <div key={q.label} style={{
            background: C.surface, border: `1px solid ${C.border}`,
            borderTop: `2px solid ${q.color}`, padding: "14px 16px",
          }}>
            <div style={{ fontFamily: mono, fontSize: 18, fontWeight: 700, color: q.color }}>{q.value}</div>
            <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, marginTop: 4, letterSpacing: "0.06em" }}>{q.unit}</div>
            <div style={{ fontSize: 12, fontFamily: sans, color: C.muted, marginTop: 4 }}>{q.label}</div>
          </div>
        ))}
      </div>

      <Label>Supplements</Label>
      {SUPPS.map(s => (
        <Card key={s.name} accent={C.blue}>
          <Row
            left={<div>
              <div style={{ fontSize: 13.5, fontFamily: sans, color: C.text }}>{s.name}</div>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, marginTop: 3 }}>{s.timing}</div>
            </div>}
            right={<Chip color={C.blue}>{s.dose}</Chip>}
          />
        </Card>
      ))}

      {workoutLog.length > 0 && <>
        <HR />
        <Label>Recent Workouts</Label>
        {workoutLog.slice(-3).reverse().map((w, i) => (
          <Card key={i} accent={WORKOUTS[w.type].color}>
            <Row
              left={<div>
                <div style={{ fontSize: 13.5, fontFamily: sans, color: C.text }}>{WORKOUTS[w.type].label}</div>
                <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, marginTop: 3 }}>{w.date} · {w.time}</div>
              </div>}
              right={<Chip color={WORKOUTS[w.type].color}>Done</Chip>}
            />
          </Card>
        ))}
      </>}
    </div>
  );

  // ── WORKOUT ───────────────────────────────────────────────────────────────────
  const WorkoutTab = () => {
    if (!activeWorkout) return (
      <div>
        <Label>Select Workout</Label>
        {["A", "B"].map(type => {
          const w    = WORKOUTS[type];
          const last = workoutLog.filter(l => l.type === type).slice(-1)[0];
          return (
            <div key={type} onClick={() => { setActiveWorkout(type); setSetsDone({}); }}
              style={{
                background: C.surface, border: `1px solid ${C.border}`,
                borderTop: `3px solid ${w.color}`,
                padding: "16px 18px", marginBottom: 10, cursor: "pointer",
              }}>
              <Row
                left={<div>
                  <div style={{ fontFamily: mono, fontSize: 10, color: w.color, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>Workout {type}</div>
                  <div style={{ fontSize: 17, fontWeight: 600, fontFamily: sans, color: C.white }}>{w.label}</div>
                  {last && <div style={{ fontFamily: mono, fontSize: 10, color: C.dim, marginTop: 4 }}>Last: {last.date}</div>}
                </div>}
                right={<span style={{ fontSize: 20, color: w.color }}>→</span>}
                style={{ marginBottom: 14 }}
              />
              {w.exercises.map((ex, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between",
                  padding: "7px 0",
                  borderBottom: i < w.exercises.length - 1 ? `1px solid ${C.border}` : "none",
                }}>
                  <span style={{ fontSize: 13, fontFamily: sans, color: C.muted }}>{ex.name}</span>
                  <span style={{ fontFamily: mono, fontSize: 11, color: C.dim }}>{ex.sets} × {ex.reps}</span>
                </div>
              ))}
              <div style={{
                marginTop: 14, border: `1px solid ${w.color}`,
                padding: "9px", textAlign: "center",
                fontFamily: mono, fontSize: 11, color: w.color,
                letterSpacing: "0.12em", textTransform: "uppercase",
              }}>Begin</div>
            </div>
          );
        })}

        <HR />
        <Label>Cardio</Label>
        {[
          { name: "Zone 2 Peloton",  duration: "20–30 min", note: "Conversational pace — fat burning zone", color: C.blue },
          { name: "Hockey",           duration: "60–90 min", note: "Full cardio session",                    color: C.gold },
          { name: "Tennis",           duration: "45–60 min", note: "Active recovery",                        color: C.muted },
          { name: "Treadmill Walk",   duration: "20–30 min", note: "5–8% incline at 3.5 mph",               color: C.blue },
        ].map(c => (
          <Card key={c.name} accent={c.color}>
            <Row
              left={<div>
                <div style={{ fontSize: 13.5, fontFamily: sans, color: C.text }}>{c.name}</div>
                <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, marginTop: 3 }}>{c.note}</div>
              </div>}
              right={<Chip color={c.color}>{c.duration}</Chip>}
            />
          </Card>
        ))}
      </div>
    );

    const w         = WORKOUTS[activeWorkout];
    const totalSets = w.exercises.reduce((a, ex) => a + ex.sets, 0);
    const doneSets  = Object.values(setsDone).filter(Boolean).length;
    const pct       = Math.round((doneSets / totalSets) * 100);

    return (
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <button onClick={() => { setActiveWorkout(null); setSetsDone({}); }} style={{
            background: "none", border: `1px solid ${C.border2}`,
            padding: "6px 12px", fontFamily: mono, fontSize: 11,
            color: C.muted, cursor: "pointer", letterSpacing: "0.06em",
          }}>← Back</button>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, fontFamily: sans, color: C.white }}>{w.label}</div>
            <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, marginTop: 2 }}>{doneSets} / {totalSets} sets</div>
          </div>
        </div>

        <div style={{ height: 2, background: C.border, marginBottom: 18 }}>
          <div style={{ height: "100%", width: `${pct}%`, background: w.color, transition: "width 0.3s ease" }} />
        </div>

        {w.exercises.map((ex, exIdx) => (
          <div key={exIdx} style={{
            background: C.surface, border: `1px solid ${C.border}`,
            padding: "14px 16px", marginBottom: 8,
          }}>
            <Row
              left={<div>
                <div style={{ fontSize: 14, fontFamily: sans, color: C.text, fontWeight: 500, marginBottom: 3 }}>{ex.name}</div>
                <div style={{ fontFamily: mono, fontSize: 10, color: C.muted }}>{ex.muscle}</div>
              </div>}
              right={<Chip color={C.muted}>{ex.reps}</Chip>}
              style={{ marginBottom: 12 }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              {Array.from({ length: ex.sets }).map((_, setIdx) => {
                const key  = `${exIdx}-${setIdx}`;
                const done = !!setsDone[key];
                return (
                  <button key={setIdx} onClick={() => setSetsDone(s => ({ ...s, [key]: !s[key] }))} style={{
                    width: 42, height: 42,
                    border: `1px solid ${done ? w.color : C.border2}`,
                    background: done ? w.color : "transparent",
                    color: done ? "#000" : C.muted,
                    fontFamily: mono, fontSize: 11, cursor: "pointer",
                    transition: "all 0.12s", letterSpacing: "0.04em",
                  }}>
                    {done ? "✓" : `S${setIdx + 1}`}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {pct === 100 && (
          <button onClick={() => logWorkout(activeWorkout)} style={{
            width: "100%", background: w.color, border: "none",
            padding: "14px", marginTop: 8,
            fontFamily: mono, fontSize: 11, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "#000", cursor: "pointer",
          }}>Record Session</button>
        )}
      </div>
    );
  };

  // ── PLAN ─────────────────────────────────────────────────────────────────────
  const PlanTab = () => (
    <div>
      <Label>Targets</Label>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 20 }}>
        {[["Calories","2,100–2,300","kcal/day",C.gold],["Protein","170–190g","per day",C.sage],["Deficit","~500 kcal","below TDEE",C.rust]].map(([l,v,u,c]) => (
          <div key={l} style={{ background: C.surface, border: `1px solid ${C.border}`, borderTop: `2px solid ${c}`, padding: "12px 14px" }}>
            <div style={{ fontFamily: mono, fontSize: 14, fontWeight: 700, color: c }}>{v}</div>
            <div style={{ fontFamily: mono, fontSize: 9, color: C.muted, marginTop: 3, letterSpacing: "0.08em" }}>{u}</div>
            <div style={{ fontSize: 11, fontFamily: sans, color: C.muted, marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </div>

      <Label>Meal Structure</Label>
      {[
        { time: "Morning",       meal: "Smoothie",              detail: "Banana · blueberries · PB · spinach · almond milk",      color: C.blue },
        { time: "Lunch",         meal: "Grilled Chicken",       detail: "Salad or sandwich · 6–8 oz protein · olive oil",          color: C.sage },
        { time: "Dinner",        meal: "Protein-Anchored",      detail: "Chicken / turkey / lean beef + starch + vegetable",       color: C.gold },
        { time: "Eve. Snack",    meal: "Planned Only",          detail: "Core Power · Greek yogurt · string cheese · almonds",     color: C.muted },
        { time: "After 9 PM",    meal: "Kitchen Closed",        detail: "Sparkling water or herbal tea only",                      color: C.rust },
      ].map(m => (
        <div key={m.time} style={{
          display: "flex", gap: 14, padding: "11px 14px", marginBottom: 6,
          background: C.surface, border: `1px solid ${C.border}`,
          borderLeft: `3px solid ${m.color}`,
        }}>
          <div style={{ fontFamily: mono, fontSize: 10, color: m.color, minWidth: 72, paddingTop: 1, letterSpacing: "0.06em", textTransform: "uppercase" }}>{m.time}</div>
          <div>
            <div style={{ fontSize: 13.5, fontFamily: sans, color: C.text, fontWeight: 500, marginBottom: 3 }}>{m.meal}</div>
            <div style={{ fontFamily: mono, fontSize: 10, color: C.muted }}>{m.detail}</div>
          </div>
        </div>
      ))}

      <HR />
      <Label>4-Week Sugar Reset</Label>
      {[
        ["Wk 1", "Awareness only — log every sugary item, no restriction yet."],
        ["Wk 2", "Eliminate candy OR baked goods. Replace with an approved swap."],
        ["Wk 3", "Eliminate the second source. Cravings peak Days 3–5, then drop."],
        ["Wk 4", "Eliminate regular soda. Allow 1–2 planned treats per week ongoing."],
      ].map(([w, t], i) => (
        <div key={i} style={{
          display: "flex", gap: 14, padding: "10px 14px", marginBottom: 5,
          background: C.surface, border: `1px solid ${C.border}`,
        }}>
          <div style={{ fontFamily: mono, fontSize: 10, color: C.rust, minWidth: 40, letterSpacing: "0.08em" }}>{w}</div>
          <div style={{ fontSize: 13, fontFamily: sans, color: C.muted, lineHeight: 1.6 }}>{t}</div>
        </div>
      ))}

      <HR />
      <Label>Clinical Notes</Label>
      {[
        { title: "Metformin + Exercise",     note: "Take with meals. Additive insulin sensitization with resistance training.",                                     color: C.sage },
        { title: "Omega-3 for Labs",         note: "2–4g EPA/DHA directly lowers TG. Highest-yield supplement given your current panel.",                         color: C.blue },
        { title: "Post-Ablation Cardio",     note: "No maximal HIIT for 8 weeks. Zone 2 and strength are safe. Hockey is fine.",                                  color: C.gold },
        { title: "GERD + Training",          note: "No vigorous exercise within 2 hrs of eating. Floor press preferred over bench.",                               color: C.rust },
        { title: "Sleep + Visceral Fat",     note: "Poor sleep → elevated cortisol → central fat accumulation. Mag glycinate at bedtime is low-risk, supported.", color: C.muted },
      ].map(n => (
        <div key={n.title} style={{
          padding: "13px 16px", marginBottom: 6,
          background: C.surface, border: `1px solid ${C.border}`,
          borderLeft: `3px solid ${n.color}`,
        }}>
          <div style={{ fontFamily: mono, fontSize: 10, color: n.color, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>{n.title}</div>
          <div style={{ fontSize: 13, fontFamily: sans, color: C.muted, lineHeight: 1.65 }}>{n.note}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: sans }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input::placeholder { color: #3a3a3a; font-family: 'Helvetica Neue', sans-serif; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #2e2e2e; }
      `}</style>

      {/* Header */}
      <div style={{
        padding: "18px 20px 0",
        borderBottom: `1px solid ${C.border}`,
        background: C.bg,
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <Row
            left={<div>
              <div style={{ fontSize: 17, fontWeight: 700, color: C.white, fontFamily: sans, letterSpacing: "-0.01em" }}>Recomp Protocol</div>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, marginTop: 3, letterSpacing: "0.08em" }}>6′4″ · 215 LBS · FAT LOSS</div>
            </div>}
            right={<div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: mono, fontSize: 20, fontWeight: 700, color: doneCount === HABITS.length ? C.gold : C.white }}>
                {doneCount}<span style={{ fontSize: 12, color: C.dim }}>/{HABITS.length}</span>
              </div>
              <div style={{ fontFamily: mono, fontSize: 9, color: C.muted, letterSpacing: "0.1em" }}>TODAY</div>
            </div>}
            style={{ marginBottom: 16 }}
          />
          <div style={{ display: "flex" }}>
            {NAV.map(n => (
              <button key={n.id} onClick={() => setTab(n.id)} style={{
                background: "none", border: "none", cursor: "pointer",
                padding: "10px 16px",
                fontFamily: mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase",
                color: tab === n.id ? C.gold : C.muted,
                borderBottom: `2px solid ${tab === n.id ? C.gold : "transparent"}`,
                transition: "all 0.12s",
              }}>{n.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "22px 20px 80px" }}>
        {tab === "coach"   && <CoachTab />}
        {tab === "today"   && <TodayTab />}
        {tab === "workout" && <WorkoutTab />}
        {tab === "plan"    && <PlanTab />}
      </div>
    </div>
  );
}
