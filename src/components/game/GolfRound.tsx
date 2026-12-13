"use client";

import { useState } from "react";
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
      <div className="gg-photo">
        <ClueImage src={course.images[imageKey]} onReady={() => setReady(true)} />
        <div className="gg-clock">
          <Timer running={ready} elapsed={elapsed} onTick={setElapsed} />
          <span>{900 + calculateSpeedBonus(elapsed) - hints.hintPenalty} pts left</span>
        </div>
      </div>
      <div className="gg-controls">
        <div>
          <h2>Need a hint?</h2>
          <HintPanel clues={course.clues} onHintsUsedChange={(hintsUsed, hintPenalty) => setHints({ hintsUsed, hintPenalty })} />
        </div>
        <div>
          <h2>Name the course <small>Optional</small></h2>
          <GuessInput onChange={(_, value) => setName(value)} />
        </div>
        <div>
          <h2>{pin ? "Tap to move your pin" : "Drop a pin on the map"}</h2>
          <MapGuess offline pin={pin} onPinChange={(lat, lng) => setPin({ lat, lng })} />
        </div>
        <button className="gg-action" disabled={!ready || !pin} onClick={submit}>Lock in guess →</button>
      </div>
    </div>
  );
}
