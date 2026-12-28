"use client";

import { useEffect, useState } from "react";

const DEFAULT_WORDS = ["tenang.", "terarah.", "terkendali.", "tercatat rapi."];

export function Typewriter({
  words = DEFAULT_WORDS,
  typingSpeed = 75,
  deletingSpeed = 35,
  pause = 1700,
}: {
  words?: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pause?: number;
}) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      setReduced(query.matches);
    }
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduced || words.length === 0) return;

    const current = words[wordIndex % words.length];

    if (!deleting && text === current) {
      const timeout = setTimeout(() => setDeleting(true), pause);
      return () => clearTimeout(timeout);
    }

    if (deleting && text === "") {
      const timeout = setTimeout(() => {
        setDeleting(false);
        setWordIndex((index) => (index + 1) % words.length);
      }, 220);
      return () => clearTimeout(timeout);
    }

    const timeout = setTimeout(
      () => {
        setText(
          deleting
            ? current.slice(0, Math.max(0, text.length - 1))
            : current.slice(0, text.length + 1),
        );
      },
      deleting ? deletingSpeed : typingSpeed,
    );

    return () => clearTimeout(timeout);
  }, [
    text,
    deleting,
    wordIndex,
    words,
    reduced,
    typingSpeed,
    deletingSpeed,
    pause,
  ]);

  const displayed = reduced ? (words[0] ?? "") : text;

  return (
    <span className="inline-flex items-baseline">
      <span>{displayed}</span>
      <span className="typewriter-caret" aria-hidden="true" />
    </span>
  );
}
