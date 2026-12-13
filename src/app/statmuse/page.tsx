"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { getTodayPuzzle } from "@/lib/daily";
import { getCourseById } from "@/lib/courses";
import type { DailyPuzzle, GuessResult } from "@/lib/types";
import GolfRound from "@/components/game/GolfRound";
import CourseQuestions from "@/components/reveal/CourseQuestions";
import RevealMap from "@/components/reveal/RevealMap";
import { calculatePinScore, calculateSpeedBonus, calculateHintBonus } from "@/lib/scoring";
import "./style.css";

const storageKey = "golfguessr-preview-v1";

function resume(puzzle: DailyPuzzle) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved?.date === puzzle.date && Array.isArray(saved.results) &&
        saved.results.every((r: GuessResult, i: number) =>
          r.courseId === puzzle.rounds[i]?.courseId && Number.isFinite(r.score))) {
      return saved.results as GuessResult[];
    }
  } catch { /* Storage may be disabled. */ }
  return [];
}

function Preview() {
  const [puzzle] = useState(getTodayPuzzle);
  const [results, setResults] = useState<GuessResult[]>(() => puzzle ? resume(puzzle) : []);
  const [phase, setPhase] = useState<"start" | "play" | "reveal" | "end">(
    results.length === puzzle?.rounds.length ? "end" : "start"
  );
  const [share, setShare] = useState("");
  const [practice, setPractice] = useState(false);

  if (!puzzle) return <main className="gg">Daily challenge unavailable.</main>;
  const index = phase === "reveal" ? results.length - 1 : results.length;
  const round = puzzle.rounds[index];
  const course = round && getCourseById(round.courseId);
  const last = results.at(-1);
  const total = results.reduce((s, r) => s + r.score, 0);
  const date = new Date(puzzle.date + "T12:00:00Z").toLocaleDateString("en-US",
    { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

  function guess(result: GuessResult) {
    const next = [...results, result];
    setResults(next);
    if (!practice) {
      try { localStorage.setItem(storageKey, JSON.stringify({ date: puzzle?.date, results: next })); }
      catch { /* Continue in memory. */ }
    }
    setPhase("reveal");
    window.scrollTo(0, 0);
  }

  async function copy() {
    const text = ["GolfGuessr · " + date + (practice ? " · Practice" : ""), ...results.map((r, i) =>
      `R${i + 1}  ${r.nameCorrect ? "⛳" : "▫️"}  ${Math.round(r.pinDistance)} mi  ·  ${r.score} pts`),
      `${total}/3000  ·  ${location.origin}${location.pathname}`].join("\n");
    try { await navigator.clipboard.writeText(text); setShare("Copied!"); }
    catch { setShare(text); }
  }

  return (
    <main className="gg">
      <header><div className="gg-width">
        <strong>StatMuse</strong><span>Golf</span>
        <time dateTime={puzzle.date}>{date}</time>
      </div></header>
      <div className="gg-width">
        <div className="gg-title">
          <h1>GolfGuessr</h1>
          <b>{practice ? "Practice" : "Daily challenge"}</b>
          {phase !== "start" && <span>{total.toLocaleString("en-US")} pts</span>}
        </div>
        {phase === "start" && <section className="gg-start">
          <div>
            <h2>Know the course<br/>from above?</h2>
            <p>Three U.S. courses. Drop a pin and guess the name for up to 1,000 points each.</p>
            <button className="gg-action" onClick={() => setPhase("play")}>
              {index ? "Resume round " + (index + 1) : "Play today’s three →"}
            </button>
          </div>
        </section>}
        {phase === "start" && <div className="gg-rules">
          <div><strong>300</strong>Pin within 20 miles</div>
          <div><strong>300</strong>Name the course</div>
          <div><strong>300</strong>Skip all hints</div>
          <div><strong>100</strong>Answer in 15 seconds</div>
        </div>}
        {(phase === "play" || phase === "reveal") && <div className="gg-progress">
          Round {index + 1} of 3
          {puzzle.rounds.map((r,i) => <i key={r.courseId} data-active={i <= index}/>)}
        </div>}
        {phase === "play" && course && <GolfRound key={index} course={course} imageKey={round.imageKey} onGuess={guess} />}
        {phase === "reveal" && last && course && <section className="gg-grid">
          <div>
            <h2>{course.name}</h2>
            <p>{course.location.city}, {course.location.state} · Par {course.details.par}</p>
            <RevealMap offline courseName={course.name} courseLat={course.location.latitude} courseLng={course.location.longitude}
              guessLat={last.pinLat} guessLng={last.pinLng} distanceMiles={last.pinDistance} />
          </div>
          <div className="gg-controls">
            <h2>+{last.score} pts</h2>
            <div className="gg-list">
              <div>{Math.round(last.pinDistance)} miles away <b>+{calculatePinScore(last.pinDistance)}</b></div>
              <div>{last.nameCorrect ? "Correct name" : last.nameGuess ? "Missed name" : "Name skipped"} <b>+{last.nameCorrect ? 300 : 0}</b></div>
              <div>Unused hints <b>+{calculateHintBonus(last.hintPenalty)}</b></div>
              <div>{last.timeSeconds} sec <b>+{calculateSpeedBonus(last.timeSeconds)}</b></div>
            </div>
            <button className="gg-action" onClick={() => { setPhase(results.length === 3 ? "end" : "play"); window.scrollTo(0, 0); }}>
              {results.length === 3 ? "See scorecard" : "Next round →"}
            </button>
            <CourseQuestions course={course} />
          </div>
        </section>}
        {phase === "end" && <section className="gg-end">
          <h2>{total.toLocaleString("en-US")} / 3,000</h2>
          <p>{results.filter(r => r.nameCorrect).length} of 3 named · Closest pin {Math.round(Math.min(...results.map(r => r.pinDistance)))} mi</p>
          <div className="gg-list">{results.map(r => <div key={r.courseId}>
            {getCourseById(r.courseId)?.name} <b>{r.score}</b></div>)}</div>
          <button className="gg-action" onClick={copy}>Copy scorecard</button>
          <output>{share}</output>
          <button onClick={() => { setPractice(true); setResults([]); setShare(""); setPhase("play"); window.scrollTo(0, 0); }}>Replay for practice ↻</button>
        </section>}
      </div>
    </main>
  );
}

export default dynamic(() => Promise.resolve(Preview), { ssr: false });
