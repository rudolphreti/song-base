// Keep frequent position updates separate from the persisted repertoire.
const key = "glockenspiel-practice-v1";
type Bookmark = { song: string; index: number; note: string };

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
