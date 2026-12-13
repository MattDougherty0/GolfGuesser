"use client";

import { useState } from "react";
import CourseQuestions from "@/components/reveal/CourseQuestions";
import RevealMap from "@/components/reveal/RevealMap";
import { getCourseById } from "@/lib/courses";
import { COURSE_MUSE_DISPLAY_NAME, COURSE_MUSE_COURSE_IDS } from "@/lib/coursemuse/constants";
import { calculatePinDistance } from "@/lib/scoring";
import "../style.css";

export default function RevealGallery() {
  const [id, setId] = useState("augusta-national-golf-club");
  const course = getCourseById(id);
  if (!course) return <p>Course unavailable</p>;
  const { latitude, longitude, city, state } = course.location;
  // A fixed offset makes this a repeatable demo with no player or puzzle state.
  const guessLat = latitude + 1.3;
  const guessLng = longitude + 2.6;
  return (
    <main className="gg">
      <header><div className="gg-width">
        <strong>StatMuse</strong><span>Golf</span>
        <a className="ml-auto" href="/statmuse">Play GolfGuessr →</a>
      </div></header>
      <div className="gg-width">
        <div className="gg-title"><h1>Course reveals</h1><b>Sample pin</b></div>
        <nav className="gg-venues" aria-label="Sample courses">
          {COURSE_MUSE_COURSE_IDS.map(slug =>
            <button key={slug} aria-pressed={id === slug} onClick={() => setId(slug)}>
              {COURSE_MUSE_DISPLAY_NAME[slug]}
            </button>)}
        </nav>
        <section className="gg-grid" key={id}>
          <div>
            <h2>{course.name}</h2>
            <p>{city}, {state} · Par {course.details.par}</p>
            <RevealMap offline courseLat={latitude} courseLng={longitude}
              guessLat={guessLat} guessLng={guessLng} courseName={course.name}
              distanceMiles={calculatePinDistance(guessLat, guessLng, latitude, longitude)} />
          </div>
          <CourseQuestions course={course} />
        </section>
      </div>
    </main>
  );
}
