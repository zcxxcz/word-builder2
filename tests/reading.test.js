import test from 'node:test';
import assert from 'node:assert/strict';
import { readingIndex, readingQueue, rated, sentenceAt } from '../src/reader/reading.js';
import { addDaysToStudyDate } from '../src/utils/srs.js';

test('locates words in each scene, sharing a single recognition record across chapters', () => {
    const entries = readingIndex([
        { scenes: [[0], [3]], words: [{ word: 'Gate', at: 3 }] },
        {
            scenes: [[0]],
            words: [
                { word: 'gate', at: 2 },
                { word: 'oak', at: 5 },
            ],
        },
    ]);
    assert.deepEqual(
        entries.map((w) => [w.ch, w.scene]),
        [
            [0, 1],
            [1, 0],
            [1, 0],
        ],
    );
    const first = '2026-12-31';
    const records = { gate: rated(null, 'maybe', first, 0) };
    assert.deepEqual(readingQueue(entries, records, first, 1).next, []);
    const batch = readingQueue(entries, records, '2027-01-01', 1);
    assert.deepEqual(batch.due, ['gate']);
    assert.deepEqual(batch.next, ['oak']);
    const retry = rated(records.gate, 'yes', '2027-01-01', 1);
    assert.equal(retry.first, first);
    assert.equal(retry.due, '2027-01-03');
    assert.equal(retry.ch, 1);
    assert.equal(rated(retry, 'no', '2027-01-03', 1).due, '2027-01-04');
});

test('twelve fresh words daily leaves two catch-up days for a 144-word reader', () => {
    const entries = Array.from({ length: 144 }, (_, n) => ({ key: 'test' + n }));
    const records = {};
    for (let d = 0; d < 14; d++) {
        const date = addDaysToStudyDate('2026-12-21', d);
        const { due, next } = readingQueue(entries, records, date);
        assert.equal(next.length, d < 12 ? 12 : 0);
        for (const word of due.concat(next)) records[word] = rated(records[word], 'yes', date, 0);
        assert.deepEqual(readingQueue(entries, records, date).next, []);
    }
    assert.equal(Object.keys(records).length, 144);
});

test('sentence audio keeps honorifics, punctuation and closing quotes', () => {
    const text = 'A ship. “Look, Mr. Smith!” A boat.';
    assert.equal(sentenceAt(text, text.indexOf('Smith')), '“Look, Mr. Smith!”');
    assert.equal(sentenceAt(text, text.indexOf('boat')), 'A boat.');
});
