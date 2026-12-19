// Keep frequent position updates separate from the persisted repertoire.
const key = "glockenspiel-practice-v1";
export type Bookmark = { song: string; index: number; note: string };

export function readSession(): Bookmark | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      typeof saved?.song === "string" &&
      typeof saved.note === "string" &&
      Number.isSafeInteger(saved.index) &&
      saved.index >= 0
    )
      return saved;
  } catch {
    // Storage may be disabled or contain a broken bookmark.
  }
}

export function saveSession(bookmark?: Bookmark) {
  try {
    if (bookmark) localStorage.setItem(key, JSON.stringify(bookmark));
    else localStorage.removeItem(key);
  } catch {
    // A storage restriction must not interrupt practice.
  }
}

// Save the library offset separately so closing a tab does not overwrite
// the settings or imported scores changed in another one.
const scrollKey = "glockenspiel-library-scroll-";
export function saveScroll(tab: number) {
  try {
    localStorage.setItem(scrollKey + tab, String(window.scrollY));
  } catch {
    // Scrolling still works without storage.
  }
}
export function readScroll(tab: number) {
  try {
    return Number(localStorage.getItem(scrollKey + tab)) || 0;
  } catch {
    return 0;
  }
}
