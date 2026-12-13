"use client";

import { useEffect, useState } from "react";
import type { Course, GuessResult, PuzzleRound } from "@/lib/types";
import { calculatePinDistance, calculateRoundScore, calculateSpeedBonus } from "@/lib/scoring";
import ClueImage from "./ClueImage";
import GuessInput from "./GuessInput";
import HintPanel from "./HintPanel";
import MapGuess from "./MapGuess";
import Timer from "./Timer";

type Props = {
  course: Course;
  imageKey: PuzzleRound["imageKey"];
  onGuess: (result: GuessResult) => void;
};

// Mount with a new key for each round. The host owns progress and identity.
export default function GolfRound({ course, imageKey, onGuess }: Props) {
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [expanded]);
  const [ready, setReady] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [name, setName] = useState("");
  const [hints, setHints] = useState({ hintsUsed: 0, hintPenalty: 0 });

  function submit() {
    if (!pin || !ready) return;
    const nameCorrect = name.trim().toLowerCase() === course.name.toLowerCase();
    const pinDistance = calculatePinDistance(pin.lat, pin.lng, course.location.latitude, course.location.longitude);
    const values = { nameCorrect, timeSeconds: elapsed, ...hints };
    onGuess({
      ...values, courseId: course.id, nameGuess: name,
      pinLat: pin.lat, pinLng: pin.lng, pinDistance,
      score: calculateRoundScore({ ...values, pinDistanceMiles: pinDistance }),
    });
  }

  return (
    <div className="gg-grid">
      <div className="gg-photo" inert={expanded}>
        <ClueImage src={course.images[imageKey]} onReady={() => setReady(true)} />
        <div className="gg-clock">
          <Timer running={ready} elapsed={elapsed} onTick={setElapsed} />
          <span>{900 + calculateSpeedBonus(elapsed) - hints.hintPenalty} pts left</span>
        </div>
      </div>
      <div className="gg-controls">
        <div inert={expanded}>
          <h2>Need a hint?</h2>
          <HintPanel clues={course.clues} onHintsUsedChange={(hintsUsed, hintPenalty) => setHints({ hintsUsed, hintPenalty })} />
        </div>
        <div inert={expanded}>
          <h2>Name the course <small>Optional</small></h2>
          <GuessInput onChange={(_, value) => setName(value)} />
        </div>
        <div className={expanded ? "gg-map gg-expanded" : "gg-map"}>
          <div className="gg-map-title">
            <h2>{pin ? "Move your pin" : "Drop a pin"}</h2>
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? "Done" : "Expand map"}
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d={expanded ? "M4 10l4 4 8-9" : "M3 8V3h5m4 0h5v5M3 12v5h5m4 0h5v-5"}/>
              </svg>
            </button>
          </div>
          <MapGuess expanded={expanded} offline pin={pin} onPinChange={(lat, lng) => setPin({ lat, lng })} />
        </div>
        <button className="gg-action" disabled={!ready || !pin || expanded} onClick={submit}>Lock in guess →</button>
      </div>
    </div>
  );
}
