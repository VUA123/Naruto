import { useCallback, useEffect, useState } from "react";

const BOOKMARKS_KEY = "ninja-archive-bookmarks";
const VISITED_KEY = "ninja-archive-visited";
const STORE_EVENT = "archive-store-change";

function readList(key: string): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key: string, values: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Storage may be blocked; the in-memory state still works for this session.
  }
  window.dispatchEvent(new Event(STORE_EVENT));
}

/** Shared bookmark + visit tracking, kept in sync across every component. */
export default function useArchiveStore() {
  const [bookmarks, setBookmarks] = useState<string[]>(() => readList(BOOKMARKS_KEY));
  const [visited, setVisited] = useState<string[]>(() => readList(VISITED_KEY));

  useEffect(() => {
    const sync = () => {
      setBookmarks(readList(BOOKMARKS_KEY));
      setVisited(readList(VISITED_KEY));
    };
    window.addEventListener(STORE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggleBookmark = useCallback(
    (path: string) => {
      const next = bookmarks.includes(path)
        ? bookmarks.filter((item) => item !== path)
        : [...bookmarks, path];
      writeList(BOOKMARKS_KEY, next);
      setBookmarks(next);
      return !bookmarks.includes(path);
    },
    [bookmarks],
  );

  const markVisited = useCallback(
    (path: string) => {
      if (visited.includes(path)) return;
      const next = [...visited, path];
      writeList(VISITED_KEY, next);
      setVisited(next);
    },
    [visited],
  );

  return {
    bookmarks,
    visited,
    isBookmarked: (path: string) => bookmarks.includes(path),
    toggleBookmark,
    markVisited,
  };
}
