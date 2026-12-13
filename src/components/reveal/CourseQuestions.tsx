import { getAnswerCardById } from "@/data/coursemuse/answer-cards";
import { getCoursePageContent } from "@/data/coursemuse/course-pages";
import { isCourseMuseCourseId } from "@/lib/coursemuse/constants";
import type { CourseMuseCourseId } from "@/lib/coursemuse/types";
import type { Course } from "@/lib/types";

// Explicit bindings prevent a club, adjacent layout or similarly named event
// from inheriting the wrong record. Production resolves these through Golf.
const prompts: Record<CourseMuseCourseId, [string, string][]> = {
  "augusta-national-golf-club": [
    ["player-tiger-augusta", "How big was Tiger’s winning margin in 1997?"],
    ["aug-low-18", "Who shot 63 at the Masters?"],
    ["aug-low-72", "Who set the 72-hole record in 2020?"],
  ],
  "pinehurst-no-2": [
    ["player-rory-pinehurst", "How close did Rory come in 2024?"],
    ["ph-us-open-winners", "Who’s won the U.S. Open here?"],
    ["ph-why-hard", "What makes these greens so difficult?"],
  ],
  "tpc-sawgrass-stadium-course": [
    ["rb-players-low-72-tpc", "What did Greg Norman shoot in 1994?"],
    ["rb-players-margin-tpc", "What was the biggest winning margin at THE PLAYERS?"],
  ],
  "bethpage-black": [
    ["beth-2019-pga-winner", "Who won the 2019 PGA Championship?"],
  ],
  "oakmont-country-club": [
    ["oak-us-open-winners-sample", "Which U.S. Open champions won here?"],
    ["oak-why-hard", "Why is Oakmont so hard?"],
  ],
};

export default function CourseQuestions({ course }: { course: Course }) {
  const fallback = <p>{course.clues.didYouKnow}</p>;
  if (!isCourseMuseCourseId(course.id)) return fallback;
  const page = getCoursePageContent(course.id);
  const items = prompts[course.id].flatMap(([id, question]) => {
    const card = getAnswerCardById(id);
    if (!page?.cardIds.includes(id) || !card?.lines.length ||
        (card.courseId && card.courseId !== course.id)) return [];
    return [{ card, question }];
  });
  if (!items.length) return fallback;

  return (
    <aside className="gg-questions" aria-label="Explore this course">
      <h3>More about {course.name}</h3>
      {items.map(({ card, question }) => (
        <details key={card.id} name={course.id}>
          <summary>{question}</summary>
          {card.lines.map(line => <p key={line}>{line}</p>)}
          <small>{card.sourceLabel} · {card.scope}</small>
        </details>
      ))}
      <a href={`/coursemuse/${course.id}`} target="_blank" rel="noopener noreferrer">
        Open course profile ↗ <span className="sr-only">(new tab)</span>
      </a>
    </aside>
  );
}
