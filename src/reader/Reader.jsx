import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { speak, stopSpeaking } from '../lib/tts';
import { getToday } from '../utils/srs';
import { readingIndex, readingQueue, rated, sentenceAt } from './reading';
import WordMotion from './WordMotion';
import './Reader.css';

function Plate({ pictures, ch, scene, title, point }) {
    return (
        <div
            className="rk-plate"
            role="img"
            aria-label={'场景插画 · ' + title}
            style={{
                backgroundImage: 'url("data:image/webp;base64,' + pictures[ch] + '")',
                backgroundPosition: (scene % 2) * 100 + '% ' + (Math.floor(scene / 2) * 100) / 3 + '%',
            }}
        >
            {point && <span className="rk-spot" style={{ left: point[0] + '%', top: point[1] + '%' }} />}
        </div>
    );
}

function Passage({ passage, words, onWord, active }) {
    const { en, hits } = passage;
    return (
        <div lang="en" className="rk-en">
            {hits.map(([a, b, index], i) => (
                <Fragment key={a}>
                    {en.slice(i ? hits[i - 1][1] : 0, a)}
                    {onWord ? (
                        <button
                            className={active === index ? 'rk-term selected' : 'rk-term'}
                            onClick={() => onWord(words[index], a)}
                        >
                            {en.slice(a, b)}
                        </button>
                    ) : index === active ? (
                        <mark>{en.slice(a, b)}</mark>
                    ) : (
                        en.slice(a, b)
                    )}
                </Fragment>
            ))}
            {en.slice(hits.at(-1)?.[1] || 0)}
        </div>
    );
}

function Definition({ entry }) {
    return (
        <div className="rk-gloss">
            <strong>{entry.cn}</strong>
            <div lang="en">{entry.definition}</div>
            {entry.note && <p>{entry.note}</p>}
            <WordMotion word={entry.key} key={entry.key} />
        </div>
    );
}

export default function Reader({ book, pictures, initial = {}, onSave, onExit, rate = 0.9 }) {
    const { chapters } = book;
    const entries = useMemo(() => readingIndex(chapters), [chapters]);
    const [data, setData] = useState(initial);
    const [page, setPage] = useState('read');
    const [translation, setTranslation] = useState({});
    const [lookup, setLookup] = useState(null);
    const [practice, setPractice] = useState(null);
    const [help, setHelp] = useState(0);
    const [query, setQuery] = useState('');
    const [audible, setAudible] = useState('');
    const [sync, setSync] = useState('');
    const saveChain = useRef(Promise.resolve());
    const latest = useRef(0);
    const lookupBox = useRef(null);
    const { ch = 0, scene = 0, bilingual = false, records = {}, done = {} } = data;
    const chapter = chapters[ch];
    const [start, title] = chapter.scenes[scene];
    const end = chapter.scenes[scene + 1]?.[0] ?? chapter.passages.length;
    const today = getToday();
    const queue = readingQueue(entries, records, today);
    const chapterEntries = entries.filter((w) => w.ch === ch);
    const currentKey = ch + '-' + scene;
    const total = chapters.reduce((n, c) => n + c.scenes.length, 0);
    const study = practice?.list[practice.position];
    const viewed = study && chapters[study.ch].passages[study.at];
    const [showImage, setShowImage] = useState(false);
    const [showZh, setShowZh] = useState(false);

    function save(changes) {
        const next = { ...data, ...changes };
        setData(next);
        const id = ++latest.current;
        setSync('保存中');
        saveChain.current = saveChain.current
            .then(() => onSave(next))
            .then(() => {
                if (latest.current === id) setSync('已保存');
            })
            .catch(() => {
                if (latest.current === id) setSync('保存失败，重试');
            });
    }
    function talk(message) {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
            setAudible('当前浏览器不支持朗读');
            return;
        }
        setAudible('');
        speak(message, { rate });
    }
    useEffect(() => () => stopSpeaking(), []);
    useEffect(() => {
        if (lookup) lookupBox.current?.showModal();
    }, [lookup]);

    function move(mode, at) {
        stopSpeaking();
        setLookup(null);
        setPage(mode);
        setTranslation({});
        setQuery('');
        if (at !== undefined)
            requestAnimationFrame(() =>
                document.getElementById('rk-p-' + at)?.scrollIntoView({ block: 'center' }),
            );
        else window.scrollTo({ top: 0, behavior: 'instant' });
    }
    function openScene(c, s, at) {
        save({ ch: c, scene: s });
        move('read', at);
    }
    function nextScene(step) {
        let c = ch,
            s = scene + step;
        if (s < 0) {
            c--;
            s = chapters[c].scenes.length - 1;
        }
        if (s >= chapters[ch].scenes.length) {
            c++;
            s = 0;
        }
        const completed = step === 1 ? { ...done, [currentKey]: true } : done;
        if (c >= chapters.length) {
            save({ done: completed });
            move('words');
            return;
        }
        save({ ch: c, scene: s, done: completed });
        move('read');
    }
    function launch(list, label) {
        if (!list.length) return;
        setPractice({ list, label, position: 0 });
        setHelp(0);
        setShowImage(false);
        setShowZh(false);
        move('drill');
    }
    function fromKeys(keys) {
        return keys.map(
            (key) =>
                entries.find((e) => e.key === key && e.ch === records[key]?.ch) ||
                entries.find((e) => e.key === key),
        );
    }
    function answer(grade) {
        const record = rated(records[study.key], grade, getToday(), study.ch);
        save({ records: { ...records, [study.key]: record } });
        setPractice({ ...practice, position: practice.position + 1 });
        setHelp(0);
        setShowImage(false);
        setShowZh(false);
        stopSpeaking();
        window.scrollTo(0, 0);
    }
    const filters = entries.filter((w) =>
        query
            ? [w.word, w.form, w.cn].some((s) => s.toLowerCase().includes(query.toLowerCase()))
            : w.ch === ch,
    );
    const difficult = Object.keys(records).filter((k) => records[k].grade !== 'yes');
    const todayKeys = [...queue.due, ...queue.next];
    const tabs = [
        ['read', '原文同步'],
        ['words', '章节词表'],
        ['daily', '记忆复习'],
    ];
    const sceneWords = chapterEntries.flatMap((e) => {
        const at = chapter.passages.findIndex(
            (p, i) => i >= start && i < end && p.hits.some((h) => h[2] === e.index),
        );
        if (at < 0) return [];
        const index = e.at >= start && e.at < end ? e.at : at;
        const p = chapter.passages[index];
        const [a, b] = p.hits.find((h) => h[2] === e.index);
        return [{ ...e, at: index, form: p.en.slice(a, b), scene }];
    });
    const point = lookup && chapters[lookup.entry.ch].scenes[lookup.entry.scene][2]?.[lookup.entry.key];

    return (
        <main className="rk">
            <header className="rk-head">
                <div className="rk-line">
                    {onExit && (
                        <button className="rk-back" onClick={onExit}>
                            ‹ 今日
                        </button>
                    )}
                    <div className="rk-name">{book.title}</div>
                    <div className="rk-save" role="status">
                        {sync.includes('失败') ? (
                            <button onClick={() => save({})}>{sync}</button>
                        ) : (
                            sync || (onExit ? '原著阅读' : '离线阅读')
                        )}
                    </div>
                </div>
                <nav>
                    {tabs.map(([id, label]) => (
                        <button
                            key={id}
                            aria-pressed={page === id || (page === 'drill' && id === 'daily')}
                            onClick={() => move(id)}
                        >
                            {label}
                        </button>
                    ))}
                </nav>
            </header>
            {audible && <p role="alert">{audible}</p>}
            {(page === 'read' || page === 'words') && (
                <div className="rk-chapters">
                    {chapters.map((c, i) => (
                        <button
                            key={i}
                            aria-pressed={ch === i}
                            onClick={() => {
                                if (ch !== i) {
                                    save({ ch: i, scene: 0 });
                                    move(page);
                                }
                            }}
                        >
                            第{'一二三四'[i]}章
                        </button>
                    ))}
                </div>
            )}
            {page === 'read' && (
                <>
                    <div className="rk-title">
                        <div className="rk-sub">
                            {chapter.title} {scene + 1} / {chapter.scenes.length}
                        </div>
                        <h1>{title}</h1>
                        <select
                            aria-label="选择阅读场景"
                            value={scene}
                            onChange={(e) => openScene(ch, Number(e.target.value))}
                        >
                            {chapter.scenes.map(([, t], i) => (
                                <option key={i} value={i}>
                                    {done[ch + '-' + i] ? '✓ ' : ''}
                                    {i + 1}. {t}
                                </option>
                            ))}
                        </select>
                    </div>
                    <section className="rk-intro">
                        <Plate pictures={pictures} ch={ch} scene={scene} title={title} />
                        <div>
                            <div className="rk-sub">本节词语 · {sceneWords.length}</div>
                            <div className="rk-tags">
                                {sceneWords.map((w) => (
                                    <button key={w.index} onClick={() => setLookup({ entry: w, at: w.at })}>
                                        {w.word}
                                    </button>
                                ))}
                            </div>
                            <p className="rk-muted">
                                {sceneWords.length
                                    ? '点词看释义，点段落下方的「译文」看中文。'
                                    : '读读这一节，看看故事发生了什么。'}
                            </p>
                        </div>
                    </section>
                    <div className="rk-tools">
                        <label>
                            <input
                                type="checkbox"
                                checked={bilingual}
                                onChange={() => {
                                    setTranslation({});
                                    save({ bilingual: !bilingual });
                                }}
                            />{' '}
                            中英对照
                        </label>
                        <button onClick={stopSpeaking}>停止朗读</button>
                    </div>
                    {chapter.passages.slice(start, end).map((p, i) => {
                        const at = i + start,
                            translated = translation[at] ?? bilingual;
                        return (
                            <article id={'rk-p-' + at} key={at} className="rk-paragraph">
                                <Passage
                                    passage={p}
                                    words={chapterEntries}
                                    onWord={(entry, offset) => setLookup({ entry, at, offset })}
                                />
                                {translated && <div className="rk-zh">{p.zh}</div>}
                                <div className="rk-buttons">
                                    <button
                                        aria-expanded={translated}
                                        onClick={() => setTranslation({ ...translation, [at]: !translated })}
                                    >
                                        {translated ? '收起译文' : '译文'}
                                    </button>
                                    <button onClick={() => talk(p.en)}>▷ 朗读本段</button>
                                </div>
                            </article>
                        );
                    })}
                    <footer>
                        <div className="rk-line">
                            <button disabled={!ch && !scene} onClick={() => nextScene(-1)}>
                                上一节
                            </button>
                            {sceneWords.length > 0 && (
                                <button onClick={() => launch(sceneWords, '本节词语')}>练本节词语</button>
                            )}
                            <button className="rk-primary" onClick={() => nextScene(1)}>
                                {scene + 1 < chapter.scenes.length
                                    ? '读完，下一节 →'
                                    : ch === chapters.length - 1
                                      ? '读完，回顾词表'
                                      : '读完，下一章 →'}
                            </button>
                        </div>
                        <p className="rk-muted">
                            已读 {Object.keys(done).length} / {total} 节 · {book.author} 原著 · 中文为辅助译文
                        </p>
                    </footer>
                </>
            )}
            {page === 'words' && (
                <>
                    <h1>{query ? '全书搜索' : chapter.title}</h1>
                    <input
                        className="rk-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value.trimStart())}
                        placeholder="搜四章的英文、原文词形或中文"
                        aria-label="搜索全书词语"
                    />
                    <div className="rk-line">
                        <span>{filters.length} 个词条</span>
                        <button disabled={!filters.length} onClick={() => launch(filters, '词表自测')}>
                            自测这些词 →
                        </button>
                    </div>
                    {filters.map((w) => (
                        <div className="rk-row" key={w.ch + '-' + w.index}>
                            <button onClick={() => setLookup({ entry: w, at: w.at })}>
                                <strong>{w.word}</strong>{' '}
                                {w.form.toLowerCase() !== w.key && <small>{w.form}</small>}
                                <span>{w.cn}</span>
                            </button>
                            <button onClick={() => openScene(w.ch, w.scene, w.at)}>
                                第{w.ch + 1}章原文 ↗
                            </button>
                        </div>
                    ))}
                </>
            )}
            {page === 'daily' && (
                <>
                    <div className="rk-card">
                        <div className="rk-sub">阅读词汇 · {today}</div>
                        <h1>今天认读 {todayKeys.length} 词</h1>
                        <p>
                            到期 {queue.due.length} 词 · 新学 {queue.next.length} 词
                        </p>
                        <p className="rk-muted">
                            先复习到期词，再按原文顺序每天新学 12 词。12 天读完 144
                            词，最后两天做混合自测。只需理解词义，不计入拼写等级。
                        </p>
                        <button
                            className="rk-primary"
                            disabled={!todayKeys.length}
                            onClick={() => launch(fromKeys(todayKeys), '今日认读')}
                        >
                            {todayKeys.length ? '开始认读 →' : '今日认读已完成'}
                        </button>
                    </div>
                    <div className="rk-card">
                        <h2>
                            读过的词 · {Object.keys(records).length} /{' '}
                            {queue.fresh.length + Object.keys(records).length}
                        </h2>
                        <p>
                            记得 {Object.values(records).filter((r) => r.grade === 'yes').length} 模糊或忘了{' '}
                            {difficult.length}
                        </p>
                        <div className="rk-buttons">
                            <button
                                disabled={!difficult.length}
                                onClick={() => launch(fromKeys(difficult), '重点回顾')}
                            >
                                重练易忘词
                            </button>
                            {[0, 1].map((i) => (
                                <button
                                    key={i}
                                    onClick={() =>
                                        launch(
                                            fromKeys(
                                                [...new Set(entries.map((e) => e.key))].filter(
                                                    (_, j) => j % 2 === i,
                                                ),
                                            ),
                                            '混合自测',
                                        )
                                    }
                                >
                                    混合自测 {i + 1}
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
            {page === 'drill' && practice && (
                <section className="rk-card">
                    <div className="rk-line">
                        <button onClick={() => move('daily')}>‹ 结束练习</button>
                        <span>
                            {practice.label} {Math.min(practice.position + 1, practice.list.length)} /{' '}
                            {practice.list.length}
                        </span>
                    </div>
                    {study ? (
                        <div key={study.key + practice.position}>
                            <div className="rk-target">
                                <h1>{study.word}</h1>
                                <button onClick={() => talk(study.word)}>▷ 发音</button>
                            </div>
                            {!help && <p className="rk-muted">想想它在故事里的意思，再核对答案。</p>}
                            {help > 0 && (
                                <>
                                    <div className="rk-sub">
                                        第 {study.ch + 1} 章 · {chapters[study.ch].scenes[study.scene][1]}
                                    </div>
                                    <Passage passage={viewed} active={study.index} />
                                    {showZh && <div className="rk-zh">{viewed.zh}</div>}
                                    <div className="rk-buttons">
                                        <button onClick={() => talk(viewed.en)}>▷ 朗读</button>
                                        <button onClick={() => setShowZh(!showZh)}>
                                            {showZh ? '收起译文' : '译文'}
                                        </button>
                                        <button onClick={() => setShowImage(!showImage)}>
                                            {showImage ? '收起图' : '插画提示'}
                                        </button>
                                    </div>
                                    {showImage && (
                                        <Plate
                                            pictures={pictures}
                                            ch={study.ch}
                                            scene={study.scene}
                                            title={study.word}
                                        />
                                    )}
                                </>
                            )}
                            {help < 2 ? (
                                <div className="rk-buttons">
                                    {!help && <button onClick={() => setHelp(1)}>原文提示</button>}
                                    <button className="rk-primary" onClick={() => setHelp(2)}>
                                        核对词义
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <Definition entry={study} />
                                    <div className="rk-buttons">
                                        <button onClick={() => answer('no')}>忘了</button>
                                        <button onClick={() => answer('maybe')}>模糊</button>
                                        <button className="rk-primary" onClick={() => answer('yes')}>
                                            记得 ✓
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <>
                            <h1>这一轮读完了</h1>
                            <button onClick={() => move('read')}>回到原文</button>
                        </>
                    )}
                </section>
            )}
            {lookup && (
                <dialog
                    ref={lookupBox}
                    className="rk-dialog"
                    onClose={() => {
                        stopSpeaking();
                        setLookup(null);
                    }}
                >
                    <div className="rk-line">
                        <strong>{lookup.entry.word}</strong>
                        <button onClick={() => lookupBox.current.close()}>关闭 ×</button>
                    </div>
                    <div className="rk-sub">
                        第 {lookup.entry.ch + 1} 章 · 原文词形{' '}
                        {lookup.offset !== undefined
                            ? chapters[lookup.entry.ch].passages[lookup.at].en.slice(
                                  lookup.offset,
                                  chapters[lookup.entry.ch].passages[lookup.at].hits.find(
                                      (h) => h[0] === lookup.offset,
                                  )[1],
                              )
                            : lookup.entry.form}
                    </div>
                    {point && (
                        <div className="rk-cue">
                            <Plate
                                pictures={pictures}
                                ch={lookup.entry.ch}
                                scene={point[2] ?? lookup.entry.scene}
                                title={lookup.entry.word}
                                point={point}
                            />
                        </div>
                    )}
                    <Definition entry={lookup.entry} />
                    <Passage
                        passage={chapters[lookup.entry.ch].passages[lookup.at]}
                        active={lookup.entry.index}
                    />
                    <details open={bilingual}>
                        <summary>查看中文译文</summary>
                        <p className="rk-zh">{chapters[lookup.entry.ch].passages[lookup.at].zh}</p>
                    </details>
                    <div className="rk-buttons">
                        <button onClick={() => talk(lookup.entry.word)}>▷ 单词</button>
                        <button
                            onClick={() => {
                                const p = chapters[lookup.entry.ch].passages[lookup.at];
                                talk(
                                    sentenceAt(
                                        p.en,
                                        lookup.offset ?? p.hits.find((h) => h[2] === lookup.entry.index)[0],
                                    ),
                                );
                            }}
                        >
                            ▷ 原句
                        </button>
                        <button onClick={stopSpeaking}>停止</button>
                        <button
                            className="rk-primary"
                            onClick={() =>
                                openScene(
                                    lookup.entry.ch,
                                    chapters[lookup.entry.ch].scenes.findLastIndex(([s]) => s <= lookup.at),
                                    lookup.at,
                                )
                            }
                        >
                            定位原文
                        </button>
                    </div>
                </dialog>
            )}
        </main>
    );
}
