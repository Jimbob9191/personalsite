"use client";

import { useEffect, useState } from "react";

const WORDS = ["Designing", "Branding", "Prompting", "Tinkering", "Fixing"];
const TYPE_MS = 90;
const DELETE_MS = 50;
const HOLD_MS = 1800;

/** Types each word, holds it, deletes it, then types the next. */
export default function RoleTyper() {
  const [word, setWord] = useState(0);
  const [length, setLength] = useState(WORDS[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const full = WORDS[word].length;
    let delay: number;
    let step: () => void;

    if (reduce) {
      // No typing: swap whole words.
      delay = HOLD_MS;
      step = () => {
        const next = (word + 1) % WORDS.length;
        setWord(next);
        setLength(WORDS[next].length);
      };
    } else if (!deleting && length === full) {
      delay = HOLD_MS;
      step = () => setDeleting(true);
    } else if (deleting && length === 0) {
      delay = TYPE_MS * 3;
      step = () => {
        setDeleting(false);
        setWord((w) => (w + 1) % WORDS.length);
      };
    } else {
      delay = deleting ? DELETE_MS : TYPE_MS;
      step = () => setLength((n) => n + (deleting ? -1 : 1));
    }

    const t = setTimeout(step, delay);
    return () => clearTimeout(t);
  }, [word, length, deleting]);

  const text = WORDS[word].slice(0, length);
  return (
    <p className="muted">
      <span className="sr-only">{WORDS.join(", ")}</span>
      <span aria-hidden="true">
        {text}
        <span className="caret" />
      </span>
    </p>
  );
}
