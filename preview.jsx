import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const chapters = [
  "A. Financial Management Function",
  "B. Financial Management Environment",
  "C. Working Capital Management",
  "D. Investment Appraisal",
  "E. Business Finance",
  "F. Business Valuations",
  "G. Risk Management",
  "H. Employability and Technology Skills"
];

const sections = ["A", "B", "C"];
const EXAM_DATE = new Date("2026-06-05T09:00:00");

export default function UltimateTracker() {
  const [user, setUser] = useState(localStorage.getItem("user") || "");
  const [inputUser, setInputUser] = useState("");

  const [isStudying, setIsStudying] = useState(false);
  const [totalTime, setTotalTime] = useState(Number(localStorage.getItem("time") || 0));

  const [progress, setProgress] = useState(JSON.parse(localStorage.getItem("progress") || "{}"));
  const [dailyLog, setDailyLog] = useState(JSON.parse(localStorage.getItem("daily") || "{}"));

  const [tab, setTab] = useState("tracker");

  const [pomodoro, setPomodoro] = useState(1500);
  const [isPomodoro, setIsPomodoro] = useState(false);

  // ---------- LOGIN ----------
  const login = () => {
    if (!inputUser) return;
    localStorage.setItem("user", inputUser);
    setUser(inputUser);
  };

  // ---------- MAIN TIMER (FIXED) ----------
  useEffect(() => {
    if (!isStudying) return;

    const id = setInterval(() => {
      setTotalTime(prev => {
        const next = prev + 1;
        localStorage.setItem("time", next);
        return next;
      });

      const today = new Date().toDateString();

      setDailyLog(prev => {
        const updated = {
          ...prev,
          [today]: (prev[today] || 0) + 1
        };
        localStorage.setItem("daily", JSON.stringify(updated));
        return updated;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isStudying]);

  // ---------- POMODORO ----------
  useEffect(() => {
    if (!isPomodoro) return;

    const id = setInterval(() => {
      setPomodoro(prev => {
        if (prev <= 1) {
          alert("🔥 Pomodoro Done!");
          return 1500;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isPomodoro]);

  // ---------- PWA ----------
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  const format = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const update = (ch, key) => {
    const updated = {
      ...progress,
      [ch]: {
        ...progress[ch],
        [key]: !progress[ch]?.[key]
      }
    };
    setProgress(updated);
    localStorage.setItem("progress", JSON.stringify(updated));
  };

  const calcProgress = (ch) => {
    const keys = ["rev", ...sections.map(s => `sh_${s}`), ...sections.map(s => `kit_${s}`)];
    const done = keys.filter(k => progress[ch]?.[k]).length;
    return Math.round((done / keys.length) * 100);
  };

  const weak = chapters.filter(c => progress[c]?.flag);

  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const daysLeft = Math.floor((EXAM_DATE - now) / (1000 * 60 * 60 * 24));

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-white">
        <div className="bg-[#121826] p-6 rounded">
          <input
            className="p-2 text-black"
            value={inputUser}
            onChange={(e) => setInputUser(e.target.value)}
          />
          <Button onClick={login}>Enter</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0b0f1a] text-white min-h-screen p-6">
      <h1 className="text-green-400 text-xl mb-2">Welcome {user}</h1>

      <div className="text-sm mb-4">📅 Exam in: {daysLeft} days</div>

      {/* TIMERS */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Card>
          <CardContent className="p-3">
            Study: {format(totalTime)}
            <Button onClick={() => setIsStudying(!isStudying)}>
              {isStudying ? "Pause" : "Start"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            Pomodoro: {format(pomodoro)}
            <Button onClick={() => setIsPomodoro(!isPomodoro)}>
              {isPomodoro ? "Pause" : "Start"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* TABS */}
      <div className="flex gap-3 mb-4 text-xs">
        <button onClick={() => setTab("tracker")}>Tracker</button>
        <button onClick={() => setTab("weak")}>Weak</button>
      </div>

      {/* WEAK */}
      {tab === "weak" && (
        <div>
          {weak.map((c, i) => (
            <div key={i}>🚩 {c}</div>
          ))}
        </div>
      )}

      {/* TRACKER */}
      {tab === "tracker" && (
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th>Chapter</th>
              <th>Rev</th>
              {sections.map(s => <th key={s}>SH {s}</th>)}
              {sections.map(s => <th key={s}>Kit {s}</th>)}
              <th>Flag</th>
              <th>%</th>
            </tr>
          </thead>

          <tbody>
            {chapters.map((ch, i) => (
              <tr key={i}>
                <td>{ch}</td>

                <td><input type="checkbox" onChange={() => update(ch, "rev")} /></td>

                {sections.map(s => (
                  <td key={s}>
                    <input type="checkbox" onChange={() => update(ch, `sh_${s}`)} />
                  </td>
                ))}

                {sections.map(s => (
                  <td key={s}>
                    <input type="checkbox" onChange={() => update(ch, `kit_${s}`)} />
                  </td>
                ))}

                {/* FIXED FLAG */}
                <td
                  onClick={() => update(ch, "flag")}
                  style={{ cursor: "pointer", color: progress[ch]?.flag ? "red" : "gray" }}
                >
                  🚩
                </td>

                <td>{calcProgress(ch)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}