import { addDaysToStudyDate } from '../utils/srs.js';

export function readingIndex(chapters) {
    return chapters.flatMap((chapter, ch) =>
        chapter.words.map((entry, index) => ({
            ...entry,
            ch,
            index,
            key: entry.word.toLowerCase(),
            scene: chapter.scenes.findLastIndex(([start]) => start <= entry.at),
        })),
    );
}

// Recognition only. Never upgrade spelling, usage or the main SRS from this history.
export function readingQueue(entries, records, today, limit = 12) {
    const unique = [...new Set(entries.map((e) => e.key))];
    const fresh = unique.filter((key) => !records[key]);
    const due = unique
        .filter((key) => records[key]?.due <= today)
        .sort((a, b) => records[a].due.localeCompare(records[b].due));
    const started = unique.filter((key) => records[key]?.first === today).length;
    return { due, fresh, next: fresh.slice(0, Math.max(0, limit - started)), started };
}

export function rated(previous, grade, today, ch) {
    const level = grade === 'yes' ? Math.min(4, (previous?.level || 0) + 1) : 0;
    const days = [1, 2, 4, 7, 14][level];
    return { level, grade, ch, first: previous?.first || today, due: addDaysToStudyDate(today, days) };
}

export function sentenceAt(text, offset) {
    const boundaries = [...text.matchAll(/[.!?]+[”’]*\s+/g)]
        .filter((m) => !/\b(Mr|Mrs|St|Dr)$/.test(text.slice(0, m.index)))
        .map((m) => m.index + m[0].length);
    return text
        .slice(
            boundaries.findLast((n) => n <= offset) || 0,
            boundaries.find((n) => n > offset),
        )
        .trim();
}
