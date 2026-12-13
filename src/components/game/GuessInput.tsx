"use client";

import { useState, useRef, useEffect } from "react";
import { searchCoursesWithDecoys } from "@/lib/courses";

interface GuessInputProps {
  onChange: (courseId: string | null, courseName: string) => void;
  disabled?: boolean;
}

export default function GuessInput({ onChange, disabled = false }: GuessInputProps) {
  const [query, setQuery] = useState("");

  const [isOpen, setIsOpen] = useState(false);

  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasSelection = selectedName !== null;

  const results = hasSelection ? [] : searchCoursesWithDecoys(query);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(id: string | null, name: string) {
    setQuery(name);

    setSelectedName(name);
    setIsOpen(false);
    onChange(id, name);
  }

  function handleInputChange(value: string) {
    setQuery(value);
    setIsOpen(true);
    setHighlightIndex(-1);
    if (hasSelection) {

      setSelectedName(null);
    }
    onChange(null, value);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!isOpen || !results.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && highlightIndex >= 0) {
      e.preventDefault();
      const match = results[highlightIndex];
      handleSelect(match.id ?? null, match.name);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative min-w-0 w-full flex items-center gap-2">
      <input
        ref={inputRef}
        aria-label="Course name"
        type="text"
        value={query}
        onChange={(e) => handleInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (results.length > 0 && !hasSelection) setIsOpen(true);
        }}
        disabled={disabled}
        placeholder="Type a course name…"
        className={`
          flex-1 min-w-0 w-full rounded-lg border bg-card px-4 py-3 text-base text-cream
          placeholder:text-cream/30 outline-none transition-colors
          ${hasSelection
            ? "border-accent/40 bg-accent/5"
            : "border-cream/15 focus:border-accent/40"
          }
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        `}
      />
      {!hasSelection && <span className="shrink-0 text-sm font-medium text-accent">(+300)</span>}

      {hasSelection && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-accent text-sm">
          ✓
        </div>
      )}

      {isOpen && results.length > 0 && (
        <ul className="absolute top-full left-0 right-0 z-[1000] mt-1 w-full max-h-60 overflow-y-auto rounded-lg border border-cream/15 bg-card shadow-xl">
          {results.map((course, i) => (
            <li key={course.id ?? `decoy-${course.name}`}>
              <button
                type="button"
                onClick={() => handleSelect(course.id ?? null, course.name)}
                className={`
                  w-full px-4 py-2.5 text-left text-sm transition-colors
                  ${i === highlightIndex
                    ? "bg-accent/15 text-accent"
                    : "text-cream/80 hover:bg-cream/5"
                  }
                `}
              >
                {course.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
