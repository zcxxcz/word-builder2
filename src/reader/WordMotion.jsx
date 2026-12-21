import { useState } from 'react';

const motions = {
    glittering: 'stars',
    'milky way': 'stars',
    gaze: 'look',
    gape: 'look',
    glance: 'look',
    frown: 'look',
    blank: 'look',
    suspicious: 'look',
    dismayed: 'look',
    guilty: 'look',
    burst: 'look',
    dizzy: 'look',
    whisper: 'voice',
    mumble: 'voice',
    chant: 'voice',
    exclaim: 'voice',
    rumble: 'truck',
    jerk: 'truck',
    sputter: 'truck',
    load: 'truck',
    approach: 'truck',
    sway: 'sway',
    twirl: 'spin',
    stomp: 'stomp',
    peeling: 'peel',
    rip: 'tear',
    challenge: 'chess',
    misplace: 'lost',
    hysterics: 'look',
    moodily: 'look',
    separate: 'split',
    penny: 'coin',
    swoop: 'bird',
    sneak: 'stomp',
};

function Eyes({ word }) {
    const shocked = word === 'gape';
    const upset = ['burst', 'hysterics', 'dismayed', 'guilty', 'moodily'].includes(word);
    const brow = ['frown', 'suspicious'].includes(word);
    const look = { glance: '0 0;0 0;6 -1;6 -1;0 0;0 0', gaze: '0 0;5 0;5 0;5 0', guilty: '0 0;-4 4' };
    return (
        <g>
            <path fill="#f3b779" d="M90 108Q98 74 152 74T212 108" />
            <path fill="#303042" d="M90 91Q73 -4 150 2Q217 -4 212 92Z" />
            <rect x="102" y="11" width="96" height="83" rx="42" fill="#ffd9b3" />
            <path fill="#303042" d="M95 46Q102 -5 151 4T204 47L171 25L177 33L145 19Q125 40 95 46" />
            {[130, 170].map((x) => (
                <g key={x} transform={'translate(' + x + ' 53)'}>
                    <ellipse rx="12" ry="8" fill="#fffdf2">
                        <animate
                            attributeName="ry"
                            values={shocked ? '7;7;13;13' : '8;8;1;8;8;8;8'}
                            dur="1.6s"
                            fill="freeze"
                        />
                    </ellipse>
                    <g>
                        <animateTransform
                            attributeName="transform"
                            type="translate"
                            values={look[word] || '0 0;2 0'}
                            dur="1.5s"
                            fill="freeze"
                        />
                        <circle r="5" fill="#27283a" />
                        <circle cx="-1.5" cy="-2" r="1.5" fill="white" />
                    </g>
                    <g transform={x === 170 ? 'scale(-1 1)' : ''}>
                        <path
                            d="M-10 -13Q-1 -17 9 -13"
                            stroke="#332c35"
                            fill="none"
                            strokeWidth="3"
                            strokeLinecap="round"
                        >
                            <animateTransform
                                attributeName="transform"
                                type="rotate"
                                values={brow ? '0;26;26' : upset ? '0;-18;-18' : '0;0'}
                                dur="1.4s"
                                fill="freeze"
                            />
                            {shocked && (
                                <animate
                                    attributeName="d"
                                    values="M-10 -13Q-1 -17 9 -13;M-10 -21Q-1 -27 9 -21"
                                    dur=".6s"
                                    fill="freeze"
                                />
                            )}
                        </path>
                    </g>
                    {['burst', 'hysterics'].includes(word) && (
                        <ellipse fill="#429bc7" rx="3" ry="5">
                            <animate attributeName="cy" values="8;40" dur=".6s" repeatCount="4" />
                        </ellipse>
                    )}
                    {word === 'dizzy' && (
                        <path
                            d="M0 0q6 -3 5 3t-12 1t8 -12t10 12"
                            fill="none"
                            stroke="#332c35"
                            strokeWidth="2"
                        >
                            <animateTransform
                                attributeName="transform"
                                type="rotate"
                                from="0"
                                to="360"
                                dur=".6s"
                                repeatCount="4"
                            />
                        </path>
                    )}
                </g>
            ))}
            {upset ? (
                <path d="M142 78Q150 71 158 78" fill="none" stroke="#733f37" strokeWidth="3" />
            ) : (
                <ellipse cx="150" cy="76" rx="7" ry="1.5" fill="#683536">
                    {shocked && <animate attributeName="ry" values="1;1;9;9" dur="1s" fill="freeze" />}
                </ellipse>
            )}
        </g>
    );
}

function Drawing({ word, type }) {
    if (type === 'look') return <Eyes word={word} />;
    if (type === 'stars')
        return (
            <>
                <rect width="300" height="108" fill="#162845" />
                {Array.from({ length: 64 }, (_, i) => (
                    <circle
                        key={i}
                        cx={(37 * i) % 300}
                        cy={
                            word === 'glittering'
                                ? (59 * i) % 100
                                : 75 - ((37 * i) % 300) * 0.2 + ((i * 17) % 33) - 12
                        }
                        r={i % 3 === 0 ? 1.7 : 0.9}
                        fill="#ffedc0"
                    >
                        <animate
                            attributeName="opacity"
                            values="1;.2;1"
                            dur={0.55 + (i % 6) * 0.23 + 's'}
                            repeatCount="3"
                        />
                    </circle>
                ))}
                <path d="M0 97Q64 71 135 96T300 84V108H0Z" fill="#0b202f" />
            </>
        );
    if (type === 'truck')
        return (
            <>
                <path d="M0 90H300" stroke="#937856" strokeWidth="3" />
                <g>
                    <animateTransform
                        attributeName="transform"
                        type="translate"
                        values={
                            word === 'approach'
                                ? '-100 0;0 0;35 0'
                                : word === 'jerk'
                                  ? '0 0;0 0;25 -8;24 0;25 0'
                                  : word === 'rumble'
                                    ? '-36 0;-30 -3;-24 0;-18 -3;-12 0;-6 -3;0 0;6 -3;12 0;18 -3;24 0;30 -3;36 0'
                                    : '0 0;0 0'
                        }
                        dur="1.4s"
                        fill="freeze"
                    />
                    <path fill="#307a72" d="M72 52H162V28H199L213 57H233V80H72Z" />
                    <path fill="#fef5cf" d="M173 35H194L204 55H173Z" />
                    {[108, 201].map((x) => (
                        <circle key={x} cx={x} cy="79" r="12" fill="#302f38" />
                    ))}
                    {word === 'load' && (
                        <rect width="34" height="30" fill="#bb7742">
                            <animateTransform
                                attributeName="transform"
                                type="translate"
                                values="19 44;55 8;115 22"
                                dur="1.4s"
                                fill="freeze"
                            />
                        </rect>
                    )}
                    {word === 'sputter' &&
                        [0, 1, 2].map((i) => (
                            <circle key={i} fill="#918b85" r="6" cy="74" cx="67">
                                <animate
                                    attributeName="cx"
                                    values="67;14"
                                    begin={i * 0.22 + 's'}
                                    dur=".62s"
                                    repeatCount="3"
                                />
                                <animate
                                    attributeName="opacity"
                                    values=".9;0"
                                    dur=".62s"
                                    begin={i * 0.22 + 's'}
                                    repeatCount="3"
                                />
                            </circle>
                        ))}
                </g>
            </>
        );
    if (type === 'stomp')
        return (
            <>
                <path d="M30 94H270" stroke="#9b7f5c" strokeWidth="3" />
                {[0, 1].map((i) => (
                    <g key={i} transform={'translate(' + (90 + 69 * i) + ' 0)'}>
                        <g>
                            <animateTransform
                                attributeName="transform"
                                type="translate"
                                values={
                                    word === 'stomp'
                                        ? '0 0;0 -29;0 -35;0 0;0 0;0 0;0 0'
                                        : '0 0;8 -7;16 0;16 0'
                                }
                                keyTimes={word === 'stomp' ? '0;.29;.4;.45;.55;.8;1' : '0;.34;.68;1'}
                                begin={i * 0.6 + 's'}
                                dur="1.2s"
                                repeatCount="2"
                            />
                            <path d="M3 -4H30V76H3Z" fill="#497a81" />
                            <path d="M0 64H30Q34 75 51 77Q61 80 56 93H0Z" fill="#a74533" />
                        </g>
                    </g>
                ))}
            </>
        );
    if (type === 'tear')
        return (
            <g fill="#447d80" stroke="#365562" strokeWidth="2">
                <path d="M84 14H150L140 28L158 44L142 57L156 77L150 94H84Z">
                    <animateTransform
                        attributeName="transform"
                        type="translate"
                        values="0 0;0 0;-46 0"
                        dur="1s"
                        fill="freeze"
                    />
                </path>
                <path d="M216 14H150L140 28L158 44L142 57L156 77L150 94H216Z">
                    <animateTransform
                        attributeName="transform"
                        type="translate"
                        values="0 0;0 0;46 0"
                        dur="1s"
                        fill="freeze"
                    />
                </path>
            </g>
        );
    if (type === 'peel')
        return (
            <>
                <path d="M88 8H211V99H88Z" fill="#bd7d54" />
                <path d="M88 8H211V99H88Z" fill="#f6cc85">
                    <animate
                        attributeName="d"
                        values="M88 8H211L211 8V99H88Z;M88 8H120L211 89V99H88Z"
                        dur="2s"
                        fill="freeze"
                    />
                </path>
                <path fill="#fff9dc">
                    <animate
                        attributeName="d"
                        values="M211 8L211 8L211 8Z;M120 8L124 82L211 89Z"
                        dur="2s"
                        fill="freeze"
                    />
                </path>
            </>
        );
    if (type === 'voice')
        return (
            <>
                <path d="M42 50Q65 19 84 42Q98 28 135 51Q90 92 42 50" fill="#ba5442" />
                <ellipse cx="90" cy="51" rx="23" ry="4" fill="#572e37">
                    <animate
                        attributeName="ry"
                        values="3;13;4"
                        dur={word === 'chant' ? '.45s' : '.7s'}
                        repeatCount="4"
                    />
                </ellipse>
                {Array.from({ length: 14 }, (_, i) => (
                    <rect
                        key={i}
                        x={151 + 9 * i}
                        y="-4"
                        rx="2"
                        width="5"
                        height="8"
                        transform="translate(0 54)"
                        fill="#23655f"
                    >
                        <animateTransform
                            attributeName="transform"
                            additive="sum"
                            type="scale"
                            values={
                                '1 1;1 ' +
                                (['whisper', 'mumble'].includes(word) ? 1 : 3) * (1 + (i % 3)) +
                                ';1 1'
                            }
                            begin={i * 0.035 + 's'}
                            dur={word === 'chant' ? '.45s' : '.65s'}
                            repeatCount="4"
                        />
                    </rect>
                ))}
            </>
        );
    if (type === 'chess')
        return (
            <g fill="#315d5c" fontSize="60">
                <text x="66" y="74">
                    ♚
                </text>
                <text x="201" y="74">
                    ♞<animate attributeName="x" values="201;136;136" dur="1.6s" fill="freeze" />
                </text>
            </g>
        );
    if (type === 'lost')
        return (
            <>
                <rect width="68" height="32" x="115" fill="#69996b" y="51" />
                <text x="131" y="74" fill="white">
                    $
                </text>
                <rect x="102" y="10" width="94" height="61" fill="#c5915d">
                    <animate attributeName="y" values="10;40;40" dur="1.2s" fill="freeze" />
                </rect>
                <text x="145" y="35" fontSize="32">
                    ?
                </text>
            </>
        );
    if (type === 'split')
        return (
            <>
                {[-1, 1].map((k) => (
                    <g key={k}>
                        <animateTransform
                            attributeName="transform"
                            type="translate"
                            values={'0 0;' + k * 60 + ' 0'}
                            dur="1.4s"
                            fill="freeze"
                        />
                        {[32, 71].map((y) => (
                            <circle
                                key={y}
                                cx={150 + k * 16}
                                cy={y}
                                r="14"
                                fill={k === 1 ? '#bb6445' : '#347878'}
                            />
                        ))}
                    </g>
                ))}
            </>
        );
    if (type === 'coin')
        return (
            <g transform="translate(150 54)">
                <g>
                    <animateTransform
                        attributeName="transform"
                        type="scale"
                        values="1 1;.1 1;1 1"
                        dur=".8s"
                        repeatCount="3"
                    />
                    <circle r="39" fill="#bf7347" stroke="#754632" strokeWidth="3" />
                    <text x="0" y="12" textAnchor="middle" fontSize="36" fill="#fff0d7">
                        1¢
                    </text>
                </g>
            </g>
        );
    if (type === 'bird')
        return (
            <path fill="#274b50" d="M-31 -8Q-12 -9 0 0Q11 -10 32 -8L0 10Z">
                <animateMotion path="M38 21Q140 132 251 42" dur="1.4s" fill="freeze" />
            </path>
        );
    return (
        <g transform="translate(150 54)">
            <g>
                <animateTransform
                    attributeName="transform"
                    type="rotate"
                    values={type === 'spin' ? '0;360' : '-25;25;-25'}
                    dur="1.3s"
                    repeatCount="2"
                />
                <path d="M0 40V-40" stroke="#256b68" strokeWidth="7" strokeLinecap="round" />
                <circle cy="-30" r="15" fill="#b85335" />
            </g>
        </g>
    );
}

export default function WordMotion({ word }) {
    const [run, setRun] = useState(0);
    const type = motions[word];
    if (!type) return null;
    return (
        <div className="rk-motion">
            <button onClick={() => setRun(run + 1)}>{run ? '↻ 重播' : '▷ 动画提示'}</button>
            {run > 0 && (
                <svg key={run} viewBox="0 0 300 108" role="img" aria-label={word + ' 的动作示意'}>
                    <Drawing word={word} type={type} />
                </svg>
            )}
        </div>
    );
}
