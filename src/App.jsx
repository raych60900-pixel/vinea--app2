import React, { useState, useMemo, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────
   Vinèa – 感性が交差する、ワインでつながる出会いの場
   デザイントークン
   ・cellar ink   #17111A  (地下セラーの闇)
   ・bordeaux     #8E3B54  (グラスの縁の赤)
   ・candle gold  #C9A96A  (燭光)
   ・parchment    #F0E9DE  (ラベル紙)
   ・moss         #6E7A5E  (蔵の苔)
   Type: Shippori Mincho (display) / Zen Kaku Gothic New (body)
   Signature: 各記録に宿る「余韻バー」— 味わいの残響を長さで表す
────────────────────────────────────────────── */

const T = {
  ink: "#17111A",
  ink2: "#221825",
  ink3: "#2E2130",
  bordeaux: "#8E3B54",
  bordeauxDeep: "#5E2338",
  gold: "#C9A96A",
  goldDim: "#8A744C",
  parchment: "#F0E9DE",
  parchDim: "#B7AC9C",
  moss: "#6E7A5E",
};

const AROMA_TAGS = [
  "カシス", "スミレ", "革", "火打石", "白い花", "蜂蜜", "杏", "土", "黒胡椒",
  "ハーブ", "ミネラル", "樽香", "熟した苺", "柑橘", "紅茶",
];

const initialRecords = [
  { id: 1, name: "Barolo Serralunga 2018", color: "#4A1220", type: "赤", aroma: ["革", "スミレ", "土"], pairing: "ポルチーニのリゾット", note: "最初は硬いのに、30分後にふっと花が開いた。待つことも味のうちだと思った夜。", finish: 9, date: "6月28日" },
  { id: 2, name: "Chablis 1er Cru 2022", color: "#D8C46A", type: "白", aroma: ["火打石", "柑橘", "ミネラル"], pairing: "牡蠣のオイル漬け", note: "海辺の石を舐めたような冷たさ。静かな月曜にちょうどいい緊張感。", finish: 6, date: "6月21日" },
  { id: 3, name: "ナイアガラ オレンジ 2023", color: "#C97B3D", type: "オレンジ", aroma: ["杏", "蜂蜜", "紅茶"], pairing: "白カビチーズと胡桃", note: "懐かしい葡萄棚の匂い。祖父の家の縁側を思い出して、少し泣きそうになった。", finish: 8, date: "6月14日" },
];

const people = [
  { id: "a", name: "槙", region: "京都", stance: "まずは月に一度、静かに飲める人", aroma: ["革", "土", "紅茶", "スミレ"], lastNote: "枯れた薔薇の香りがするワインばかり選んでしまう。若い果実より、時間の匂いが好き。", records: 84 },
  { id: "b", name: "澄川", region: "東京・清澄白河", stance: "ラベルはまだ決めたくない", aroma: ["火打石", "ミネラル", "柑橘", "白い花"], lastNote: "シャブリの冷たさは孤独に似ていて、でも嫌いじゃない。牡蠣がいれば尚よし。", records: 132 },
  { id: "c", name: "ほたる", region: "長野", stance: "友情から始まる何かを信じたい", aroma: ["杏", "蜂蜜", "熟した苺", "紅茶"], lastNote: "自然派の濁りが好き。整いすぎたものより、揺らぎのある味に心が動く。", records: 47 },
  { id: "d", name: "冬吾", region: "札幌", stance: "語れる相手がいれば、それで十分", aroma: ["黒胡椒", "革", "樽香", "カシス"], lastNote: "雪の日のシラーは暖房より効く。今年の冬に飲むべき一本を探している。", records: 205 },
];

const communities = [
  { id: 1, name: "自然派ワインの会", members: 318, desc: "亜硫酸最少・野生酵母・濁りを愛でる。今月のテーマは「揺らぎ」。", premium: true },
  { id: 2, name: "ワイン × 読書", members: 142, desc: "一冊と一本を持ち寄る静かな夜会。感想は翌朝でも構いません。", premium: true },
  { id: 3, name: "今夜のペアリング", members: 561, desc: "冷蔵庫の余り物から名合わせを生む実験室。写真投稿歓迎。", premium: true },
  { id: 4, name: "はじまりの一杯", members: 890, desc: "入門者のための質問箱。恥ずかしい質問ほど歓迎されます。", premium: false },
];

function resonance(mine, theirs) {
  const overlap = theirs.filter((t) => mine.includes(t)).length;
  return Math.min(98, Math.round((overlap / Math.max(theirs.length, 1)) * 100) || 12);
}

/* ═══════════════════════════════════════════════
   オンボーディング
   葡萄畑が地平線まで広がる壮大感 × 蔓が人と人をつなぐ
═══════════════════════════════════════════════ */

function VineyardSVG({ step, selectedTags }) {
  /* 蔓は step が進むごとに伸びる。selectedTags が増えるたびに実が増える */
  const vineGrowth = [0.15, 0.45, 0.75, 1.0][step] || 0;
  const grapeCount = selectedTags ? selectedTags.length : 0;

  return (
    <svg viewBox="0 0 380 520" fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A0F22" />
          <stop offset="40%" stopColor="#2A1630" />
          <stop offset="70%" stopColor="#1E1228" />
          <stop offset="100%" stopColor="#17111A" />
        </linearGradient>
        <linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A2035" />
          <stop offset="100%" stopColor="#1E1528" />
        </linearGradient>
        <linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#251A30" />
          <stop offset="100%" stopColor="#1A1122" />
        </linearGradient>
        <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="rgba(201,169,106,0.25)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <radialGradient id="grapeGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="rgba(142,59,84,0.6)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="softGlow">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {/* 空 */}
      <rect width="380" height="520" fill="url(#sky)" />

      {/* 月 */}
      <circle cx="290" cy="68" r="50" fill="url(#moonGlow)"
        style={{ opacity: vineGrowth, transition: "opacity 1.8s ease" }} />
      <circle cx="290" cy="68" r="6" fill="rgba(201,169,106,0.6)"
        style={{ opacity: vineGrowth, transition: "opacity 2s ease 0.5s" }} />

      {/* 星 (人の灯) */}
      {[[45,42],[120,28],[180,55],[310,35],[82,70],[250,22],[340,60],[160,18],[55,95],[220,80],[320,95],[140,88]].map(([x,y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.5 : 1} fill={T.gold}
          style={{
            opacity: vineGrowth > 0.3 ? (0.15 + (i % 5) * 0.12) : 0,
            transition: `opacity 1.5s ease ${0.8 + i * 0.15}s`,
          }}>
          <animate attributeName="opacity"
            values={`${0.15 + (i%5)*0.12};${0.35 + (i%4)*0.1};${0.15 + (i%5)*0.12}`}
            dur={`${3 + (i%4)}s`} repeatCount="indefinite" begin={`${i*0.4}s`} />
        </circle>
      ))}

      {/* 遠景の丘陵 — 葡萄畑の列 */}
      <path d="M0 260 Q95 220 190 240 Q285 258 380 230 L380 320 L0 320Z" fill="url(#hill1)"
        style={{ opacity: vineGrowth > 0.1 ? 1 : 0, transition: "opacity 1.5s ease 0.3s" }} />
      {/* 遠景の畝（うね）ライン */}
      {[248, 255, 262, 269, 276, 283, 290, 297].map((y, i) => (
        <line key={`row-far-${i}`} x1="0" y1={y + Math.sin(i*1.2)*6}
          x2="380" y2={y + Math.cos(i*0.8)*4}
          stroke="rgba(110,122,94,0.12)" strokeWidth="0.7"
          style={{ opacity: vineGrowth > 0.2 ? 1 : 0, transition: `opacity 1s ease ${0.5+i*0.1}s` }} />
      ))}

      {/* 中景の丘 */}
      <path d="M-20 310 Q80 275 190 295 Q300 315 400 285 L400 400 L-20 400Z" fill="url(#hill2)"
        style={{ opacity: vineGrowth > 0.2 ? 1 : 0, transition: "opacity 1.2s ease 0.6s" }} />
      {/* 中景の畝 */}
      {[305, 315, 325, 335, 345, 355, 365].map((y, i) => (
        <line key={`row-mid-${i}`}
          x1={20 + i*4} y1={y + Math.sin(i*1.5)*5}
          x2={360 - i*4} y2={y + Math.cos(i)*5}
          stroke="rgba(110,122,94,0.18)" strokeWidth="1"
          style={{ opacity: vineGrowth > 0.3 ? 1 : 0, transition: `opacity 1s ease ${0.8+i*0.12}s` }} />
      ))}

      {/* 前景 — 主幹の蔓 */}
      <path d="M190 520 Q185 460 175 420 Q160 380 140 350 Q115 310 80 290"
        stroke={T.moss} strokeWidth="2.5" fill="none" strokeLinecap="round"
        strokeDasharray="300" strokeDashoffset={300 - 300 * vineGrowth}
        style={{ transition: "stroke-dashoffset 2.5s cubic-bezier(0.22,1,0.36,1)" }} />
      <path d="M190 520 Q195 450 210 410 Q230 370 260 345 Q290 320 320 310"
        stroke={T.moss} strokeWidth="2.5" fill="none" strokeLinecap="round"
        strokeDasharray="300" strokeDashoffset={300 - 300 * vineGrowth}
        style={{ transition: "stroke-dashoffset 2.5s cubic-bezier(0.22,1,0.36,1) 0.3s" }} />

      {/* 枝分かれ */}
      {[
        "M140 350 Q120 340 95 345 Q70 350 50 340",
        "M175 420 Q150 410 125 415 Q100 425 80 418",
        "M260 345 Q280 335 305 340 Q325 350 345 342",
        "M210 410 Q235 400 260 405 Q280 415 300 408",
        "M165 390 Q140 375 110 378",
        "M225 385 Q250 370 275 375",
      ].map((d, i) => (
        <path key={`branch-${i}`} d={d}
          stroke={i < 4 ? "rgba(110,122,94,0.6)" : "rgba(110,122,94,0.35)"}
          strokeWidth={i < 4 ? "1.5" : "1"} fill="none" strokeLinecap="round"
          strokeDasharray="180" strokeDashoffset={180 - 180 * Math.max(0, (vineGrowth - 0.3) / 0.7)}
          style={{ transition: `stroke-dashoffset 2s cubic-bezier(0.22,1,0.36,1) ${0.6 + i*0.2}s` }} />
      ))}

      {/* 葉 */}
      {[
        [80,290,12],[50,340,9],[95,345,10],[125,415,8],[80,418,11],
        [320,310,12],[345,342,9],[305,340,10],[300,408,8],[275,375,10],
        [110,378,8],[140,350,7],
      ].map(([cx,cy,r], i) => (
        <ellipse key={`leaf-${i}`} cx={cx} cy={cy} rx={r*0.6} ry={r*0.35}
          transform={`rotate(${-30+i*25},${cx},${cy})`}
          fill={i%3===0 ? "rgba(110,122,94,0.5)" : "rgba(90,108,72,0.35)"}
          style={{
            opacity: vineGrowth > 0.5 ? 1 : 0,
            transition: `opacity 0.8s ease ${1.2+i*0.12}s`,
          }} />
      ))}

      {/* 葡萄の実 — selectedTags に応じて実る (step 2) */}
      {[
        [88,296],[76,302],[96,304],[84,310],
        [314,316],[326,312],[318,324],[306,320],
        [130,355],[118,360],[98,350],[108,354],
        [270,350],[282,346],[262,358],[274,360],
        [54,344],[46,348],[62,350],[56,336],
      ].slice(0, grapeCount * 4).map(([cx,cy], i) => (
        <g key={`grape-${i}`}>
          <circle cx={cx} cy={cy} r="12" fill="url(#grapeGlow)" filter="url(#softGlow)"
            style={{ opacity: 0.6, transition: `opacity 0.6s ease ${i*0.08}s` }} />
          <circle cx={cx} cy={cy} r="3.5"
            fill={i%3===0 ? T.bordeaux : i%3===1 ? "#6B2A42" : "#A04468"}
            style={{ opacity: 1, transition: `opacity 0.5s ease ${i*0.08}s` }}>
            <animate attributeName="r" values="3.2;3.8;3.2" dur={`${2.5+i%3*0.5}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}

      {/* 人の灯 — 中景に浮かぶ温かい光 */}
      {[[60,295],[155,280],[250,290],[340,285],[105,300],[200,275],[300,295]].map(([cx,cy], i) => (
        <circle key={`person-${i}`} cx={cx} cy={cy} r="2"
          fill={T.gold}
          style={{
            opacity: vineGrowth > 0.6 ? 0.35 + (i%3)*0.15 : 0,
            transition: `opacity 1.2s ease ${1.5+i*0.2}s`,
          }}>
          <animate attributeName="r" values="1.8;2.6;1.8" dur={`${3+i%4}s`} repeatCount="indefinite" begin={`${i*0.6}s`} />
        </circle>
      ))}
    </svg>
  );
}


function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [selectedTags, setSelectedTags] = useState([]);
  const [fading, setFading] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => { setTimeout(() => setEntered(true), 100); }, []);

  const goNext = () => {
    setFading(true);
    setTimeout(() => { setStep((s) => s + 1); setFading(false); }, 500);
  };

  const finish = () => {
    setFading(true);
    setTimeout(() => onComplete(selectedTags), 700);
  };

  const toggleTag = (t) =>
    setSelectedTags((p) => (p.includes(t) ? p.filter((x) => x !== t) : p.length < 5 ? [...p, t] : p));

  const screens = [
    /* 0 — ロゴ + キャッチ */
    <div key="s0" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", position: "relative", zIndex: 2 }}>
      <div style={{ flex: 1 }} />
      <h1 style={{
        fontFamily: "'Shippori Mincho', serif", fontSize: 38, letterSpacing: "0.5em",
        color: T.parchment, margin: 0, textIndent: "0.5em",
        opacity: entered ? 1 : 0, transform: entered ? "translateY(0)" : "translateY(20px)",
        transition: "all 1.8s cubic-bezier(0.22,1,0.36,1) 0.4s",
      }}>
        Vinèa
      </h1>
      <div style={{
        width: 40, height: 1, background: `linear-gradient(90deg, transparent, ${T.gold}, transparent)`,
        margin: "20px 0", opacity: entered ? 1 : 0, transition: "opacity 1.5s ease 1.4s",
      }} />
      <p style={{
        fontFamily: "'Shippori Mincho', serif", fontSize: 13.5, color: T.parchDim,
        letterSpacing: "0.18em", lineHeight: 2.2, textAlign: "center", margin: 0, padding: "0 20px",
        opacity: entered ? 1 : 0, transition: "opacity 1.5s ease 1.8s",
      }}>
        余韻でつながる。<br/>この場所でしか、<br/>出会えなかった誰かと。
      </p>
      <div style={{ flex: 1.5 }} />
      <button onClick={goNext} style={{
        background: "transparent", border: `1px solid rgba(201,169,106,0.4)`,
        color: T.gold, fontFamily: "'Shippori Mincho', serif", fontSize: 13,
        padding: "12px 50px", borderRadius: 999, cursor: "pointer", letterSpacing: "0.25em",
        marginBottom: 60, opacity: entered ? 1 : 0, transition: "opacity 1.5s ease 2.5s",
      }}>
        はじめる
      </button>
    </div>,

    /* 1 — 世界観の説明 */
    <div key="s1" style={{ display: "flex", flexDirection: "column", height: "100%", position: "relative", zIndex: 2 }}>
      <div style={{ flex: 1 }} />
      <div style={{ padding: "0 28px", marginBottom: 40 }}>
        <p style={{
          fontFamily: "'Shippori Mincho', serif", fontSize: 11, color: T.gold,
          letterSpacing: "0.3em", margin: "0 0 14px",
        }}>
          ── コンセプト
        </p>
        <h2 style={{
          fontFamily: "'Shippori Mincho', serif", fontSize: 20, fontWeight: 600,
          color: T.parchment, lineHeight: 1.9, margin: "0 0 18px", letterSpacing: "0.06em",
        }}>
          ワインという<br/>共通言語で、<br/>感性がつながる。
        </h2>
        <p style={{
          fontSize: 12.5, color: "rgba(240,233,222,0.7)", lineHeight: 2.1, margin: 0,
        }}>
          恋愛や友情のラベルにとらわれない。<br/>
          飲んだワインの記録と余韻が、<br/>
          あなたの感性そのものとして相手に届く。<br/>
          葡萄畑のように、ゆっくりと<br/>
          関係が芽吹いていく場所。
        </p>
      </div>
      <div style={{ padding: "0 28px 60px", display: "flex", gap: 12 }}>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flex: 1 }}>
          {[0,1,2,3].map(i => (
            <div key={i} style={{ height: 2, flex: i===1?2:1, borderRadius: 1, background: i===1 ? T.gold : "rgba(240,233,222,0.15)", transition: "background 0.5s" }} />
          ))}
        </div>
        <button onClick={goNext} style={{
          background: T.bordeaux, border: "none", color: T.parchment,
          fontFamily: "'Shippori Mincho', serif", fontSize: 13,
          padding: "11px 32px", borderRadius: 999, cursor: "pointer", letterSpacing: "0.2em",
        }}>
          つぎへ
        </button>
      </div>
    </div>,

    /* 2 — 香りタグ選択 */
    <div key="s2" style={{ display: "flex", flexDirection: "column", height: "100%", position: "relative", zIndex: 2 }}>
      <div style={{ flex: 0.6 }} />
      <div style={{ padding: "0 28px" }}>
        <p style={{
          fontFamily: "'Shippori Mincho', serif", fontSize: 11, color: T.gold,
          letterSpacing: "0.3em", margin: "0 0 14px",
        }}>
          ── あなたの感性
        </p>
        <h2 style={{
          fontFamily: "'Shippori Mincho', serif", fontSize: 19, fontWeight: 600,
          color: T.parchment, lineHeight: 1.9, margin: "0 0 8px",
        }}>
          好きな香りを選んで、<br/>畑に最初の苗を植える。
        </h2>
        <p style={{ fontSize: 11.5, color: T.parchDim, margin: "0 0 22px", lineHeight: 1.9 }}>
          5つまで。選ぶたびに、葡萄が実ります。
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {AROMA_TAGS.map((t) => {
            const active = selectedTags.includes(t);
            return (
              <button key={t} onClick={() => toggleTag(t)} style={{
                fontSize: 12, padding: "7px 14px", borderRadius: 999,
                border: `1px solid ${active ? T.gold : "rgba(240,233,222,0.2)"}`,
                background: active ? "rgba(201,169,106,0.18)" : "rgba(240,233,222,0.04)",
                color: active ? T.gold : T.parchDim,
                cursor: "pointer", fontFamily: "'Zen Kaku Gothic New', sans-serif",
                transform: active ? "scale(1.05)" : "scale(1)",
                transition: "all 0.3s ease",
              }}>
                {active ? "✦ " : ""}{t}
              </button>
            );
          })}
        </div>
        {selectedTags.length > 0 && (
          <p style={{
            fontSize: 11, color: T.moss, marginTop: 16, letterSpacing: "0.05em",
            transition: "opacity 0.5s",
          }}>
            🍇 {selectedTags.length}つの苗が根付きました
          </p>
        )}
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ padding: "0 28px 60px", display: "flex", gap: 12 }}>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flex: 1 }}>
          {[0,1,2,3].map(i => (
            <div key={i} style={{ height: 2, flex: i===2?2:1, borderRadius: 1, background: i===2 ? T.gold : "rgba(240,233,222,0.15)", transition: "background 0.5s" }} />
          ))}
        </div>
        <button onClick={goNext} disabled={selectedTags.length === 0} style={{
          background: selectedTags.length > 0 ? T.bordeaux : "rgba(142,59,84,0.3)",
          border: "none", color: selectedTags.length > 0 ? T.parchment : T.parchDim,
          fontFamily: "'Shippori Mincho', serif", fontSize: 13,
          padding: "11px 32px", borderRadius: 999,
          cursor: selectedTags.length > 0 ? "pointer" : "default",
          letterSpacing: "0.2em", transition: "all 0.4s",
        }}>
          つぎへ
        </button>
      </div>
    </div>,

    /* 3 — 出発 */
    <div key="s3" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", position: "relative", zIndex: 2 }}>
      <div style={{ flex: 1 }} />
      <div style={{ textAlign: "center", padding: "0 32px" }}>
        <div style={{
          width: 72, height: 72, margin: "0 auto 24px", borderRadius: "50%",
          border: `1.5px solid ${T.gold}`,
          background: "radial-gradient(circle at 35% 30%, rgba(142,59,84,0.5), transparent)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 28, color: T.gold }}>🍷</span>
        </div>
        <h2 style={{
          fontFamily: "'Shippori Mincho', serif", fontSize: 20, fontWeight: 600,
          color: T.parchment, margin: "0 0 14px", lineHeight: 1.8,
        }}>
          あなたの畑が、<br/>広がりはじめます。
        </h2>
        <p style={{
          fontSize: 12, color: "rgba(240,233,222,0.65)", lineHeight: 2.1, margin: "0 0 6px",
        }}>
          記録するたびに蔓が伸び、<br/>
          共鳴する誰かの灯が見える。<br/>
          最初の一杯を、セラーに。
        </p>
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 18, flexWrap: "wrap" }}>
          {selectedTags.map(t => (
            <span key={t} style={{
              fontSize: 11, padding: "4px 11px", borderRadius: 999,
              border: `1px solid rgba(201,169,106,0.3)`, color: T.gold,
              fontFamily: "'Zen Kaku Gothic New', sans-serif",
            }}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div style={{ flex: 1.3 }} />
      <button onClick={finish} style={{
        background: `linear-gradient(180deg, ${T.bordeaux}, ${T.bordeauxDeep})`,
        border: "none", color: T.parchment,
        fontFamily: "'Shippori Mincho', serif", fontSize: 14,
        padding: "14px 54px", borderRadius: 999, cursor: "pointer",
        letterSpacing: "0.3em", marginBottom: 60,
        boxShadow: "0 6px 30px rgba(142,59,84,0.4)",
      }}>
        セラーへ
      </button>
    </div>,
  ];

  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 40, borderRadius: 24, overflow: "hidden",
      background: T.ink,
    }}>
      <VineyardSVG step={step} selectedTags={selectedTags} />
      <div style={{
        position: "absolute", inset: 0,
        opacity: fading ? 0 : 1,
        transition: "opacity 0.5s ease",
      }}>
        {screens[step]}
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════
   既存コンポーネント (変更なし)
═══════════════════════════════════════════════ */

function FinishBar({ value, color }) {
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 10, letterSpacing: "0.2em", color: T.parchDim }}>余韻</span>
        <span style={{ fontSize: 10, color: T.gold, fontFamily: "'Shippori Mincho', serif" }}>{value}秒</span>
      </div>
      <div style={{ height: 3, background: "rgba(240,233,222,0.08)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${value * 10}%`, borderRadius: 2,
          background: `linear-gradient(90deg, ${color || T.bordeaux}, transparent)`,
          transition: "width 1.2s cubic-bezier(0.22,1,0.36,1)",
        }} />
      </div>
    </div>
  );
}

function Tag({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      fontSize: 11, padding: "4px 10px", borderRadius: 999,
      border: `1px solid ${active ? T.gold : "rgba(240,233,222,0.18)"}`,
      background: active ? "rgba(201,169,106,0.14)" : "transparent",
      color: active ? T.gold : T.parchDim,
      cursor: onClick ? "pointer" : "default",
      fontFamily: "'Zen Kaku Gothic New', sans-serif",
    }}>
      {label}
    </button>
  );
}

function SectionTitle({ jp, sub }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <h2 style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 22, fontWeight: 600, color: T.parchment, margin: 0, letterSpacing: "0.06em" }}>{jp}</h2>
      {sub && <p style={{ fontSize: 11, color: T.parchDim, margin: "6px 0 0", letterSpacing: "0.05em" }}>{sub}</p>}
    </div>
  );
}

function Cellar({ records }) {
  return (
    <div>
      <SectionTitle jp="セラー" sub="あなたの飲んだ記録が、あなたの感性そのものとして伝わります" />
      {records.map((r) => (
        <article key={r.id} style={{ background: T.ink2, border: "1px solid rgba(240,233,222,0.07)", borderRadius: 14, padding: 18, marginBottom: 14 }}>
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <div aria-hidden style={{ width: 44, height: 60, borderRadius: "6px 6px 20px 20px", background: `linear-gradient(180deg, transparent 18%, ${r.color} 42%)`, border: "1px solid rgba(240,233,222,0.15)", flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <h3 style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 15, color: T.parchment, margin: 0 }}>{r.name}</h3>
                <span style={{ fontSize: 10, color: T.parchDim, whiteSpace: "nowrap" }}>{r.date}</span>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "8px 0" }}>
                {r.aroma.map((a) => <Tag key={a} label={a} />)}
              </div>
              <p style={{ fontSize: 12.5, lineHeight: 1.9, color: "rgba(240,233,222,0.82)", margin: "8px 0 0" }}>{r.note}</p>
              <p style={{ fontSize: 11, color: T.moss, margin: "8px 0 0" }}>◆ 合わせた料理 — {r.pairing}</p>
              <FinishBar value={r.finish} color={r.color} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function Discover({ myTags, onToast }) {
  const [modal, setModal] = useState(null);
  const ranked = useMemo(
    () => people.map((p) => ({ ...p, score: resonance(myTags, p.aroma) })).sort((a, b) => b.score - a.score),
    [myTags]
  );
  return (
    <div>
      <SectionTitle jp="探す" sub="プロフィールではなく、記録と香りの好みで人と出会う" />
      {ranked.map((p) => (
        <article key={p.id} style={{ background: T.ink2, border: "1px solid rgba(240,233,222,0.07)", borderRadius: 14, padding: 18, marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <h3 style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 16, color: T.parchment, margin: 0 }}>
              {p.name}
              <span style={{ fontSize: 10, color: T.parchDim, marginLeft: 8, fontFamily: "'Zen Kaku Gothic New', sans-serif" }}>{p.region} ・ 記録 {p.records}</span>
            </h3>
            <div style={{ textAlign: "right" }}>
              <span style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 20, color: T.gold }}>{p.score}</span>
              <span style={{ fontSize: 9, color: T.parchDim, marginLeft: 2 }}>% 共鳴</span>
            </div>
          </div>
          <p style={{ fontSize: 11, color: T.moss, margin: "6px 0 8px" }}>関係性志向 — {p.stance}</p>
          <p style={{ fontSize: 12.5, lineHeight: 1.9, color: "rgba(240,233,222,0.82)", margin: "0 0 10px", fontStyle: "italic" }}>「{p.lastNote}」</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {p.aroma.map((a) => <Tag key={a} label={a} active={myTags.includes(a)} />)}
          </div>
          <button onClick={() => setModal(p)} style={{
            width: "100%", padding: "10px 0", borderRadius: 10, border: `1px solid ${T.bordeaux}`,
            background: "linear-gradient(180deg, rgba(142,59,84,0.25), rgba(94,35,56,0.35))",
            color: T.parchment, fontSize: 13, letterSpacing: "0.15em", cursor: "pointer", fontFamily: "'Shippori Mincho', serif",
          }}>🥂 乾杯を送る</button>
        </article>
      ))}
      {modal && (
        <div onClick={() => setModal(null)} style={{ position: "absolute", inset: 0, background: "rgba(11,7,13,0.82)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, borderRadius: 24 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: T.ink3, borderRadius: 16, padding: 24, width: "80%", border: `1px solid ${T.goldDim}` }}>
            <h3 style={{ fontFamily: "'Shippori Mincho', serif", color: T.parchment, margin: "0 0 8px", fontSize: 16 }}>{modal.name} さんへ乾杯</h3>
            <p style={{ fontSize: 12, lineHeight: 1.9, color: T.parchDim, margin: "0 0 16px" }}>乾杯は無料で届きます。最初のメッセージを添える場合は 1通 ¥480(受け取る側は無料)。返信が始まれば、あとは言葉が続くだけ。</p>
            <button onClick={() => { setModal(null); onToast(`${modal.name} さんに乾杯を送りました 🥂`); }} style={{ width: "100%", padding: "10px 0", borderRadius: 10, border: "none", background: T.bordeaux, color: T.parchment, fontSize: 13, cursor: "pointer", marginBottom: 8 }}>乾杯だけ送る(無料)</button>
            <button onClick={() => { setModal(null); onToast("メッセージ付き乾杯を送りました(¥480)"); }} style={{ width: "100%", padding: "10px 0", borderRadius: 10, border: `1px solid ${T.gold}`, background: "transparent", color: T.gold, fontSize: 13, cursor: "pointer" }}>ひとこと添える — ¥480</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Post({ onAdd, onToast }) {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [pairing, setPairing] = useState("");
  const [tags, setTags] = useState([]);
  const [finish, setFinish] = useState(5);
  const [type, setType] = useState("赤");
  const colors = { 赤: "#4A1220", 白: "#D8C46A", ロゼ: "#D98A94", オレンジ: "#C97B3D", 泡: "#E8DDA8" };
  const toggle = (t) => setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : prev.length < 4 ? [...prev, t] : prev));
  const inputStyle = { width: "100%", boxSizing: "border-box", background: T.ink3, border: "1px solid rgba(240,233,222,0.12)", borderRadius: 10, padding: "10px 12px", color: T.parchment, fontSize: 13, fontFamily: "'Zen Kaku Gothic New', sans-serif" };

  return (
    <div>
      <SectionTitle jp="投稿する" sub="記録はそのまま、プロフィールを超えた自己表現になります" />
      <label style={{ fontSize: 11, color: T.parchDim, display: "block", marginBottom: 6 }}>銘柄</label>
      <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="例: Barolo Serralunga 2018" />
      <label style={{ fontSize: 11, color: T.parchDim, display: "block", margin: "14px 0 6px" }}>タイプ</label>
      <div style={{ display: "flex", gap: 6 }}>
        {Object.keys(colors).map((k) => <Tag key={k} label={k} active={type === k} onClick={() => setType(k)} />)}
      </div>
      <label style={{ fontSize: 11, color: T.parchDim, display: "block", margin: "14px 0 6px" }}>香りタグ(4つまで)</label>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {AROMA_TAGS.map((t) => <Tag key={t} label={t} active={tags.includes(t)} onClick={() => toggle(t)} />)}
      </div>
      <label style={{ fontSize: 11, color: T.parchDim, display: "block", margin: "14px 0 6px" }}>合わせた料理</label>
      <input style={inputStyle} value={pairing} onChange={(e) => setPairing(e.target.value)} placeholder="例: 牡蠣のオイル漬け" />
      <label style={{ fontSize: 11, color: T.parchDim, display: "block", margin: "14px 0 6px" }}>感想 — 味ではなく、その夜のことを書いても構いません</label>
      <textarea style={{ ...inputStyle, minHeight: 84, resize: "vertical" }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="最初は硬いのに、30分後にふっと花が開いた……" />
      <label style={{ fontSize: 11, color: T.parchDim, display: "block", margin: "14px 0 6px" }}>余韻の長さ — <span style={{ color: T.gold }}>{finish}秒</span></label>
      <input type="range" min={1} max={10} value={finish} onChange={(e) => setFinish(+e.target.value)} style={{ width: "100%", accentColor: T.bordeaux }} />
      <button onClick={() => {
        if (!name.trim()) { onToast("銘柄を入力してください"); return; }
        onAdd({ id: Date.now(), name, color: colors[type], type, aroma: tags, pairing: pairing || "—", note: note || "—", finish, date: "今日" });
        setName(""); setNote(""); setPairing(""); setTags([]); setFinish(5);
        onToast("セラーに記録しました 🍷");
      }} style={{
        width: "100%", marginTop: 20, padding: "12px 0", borderRadius: 10, border: "none",
        background: `linear-gradient(180deg, ${T.bordeaux}, ${T.bordeauxDeep})`, color: T.parchment,
        fontSize: 14, letterSpacing: "0.2em", cursor: "pointer", fontFamily: "'Shippori Mincho', serif",
      }}>セラーに記録する</button>
    </div>
  );
}

function Community({ isPremium, onUpgrade, onToast }) {
  return (
    <div>
      <SectionTitle jp="コミュニティ" sub="語り合うための“第三の場”。月額プランで参加できます" />
      {!isPremium && (
        <div style={{ background: "rgba(201,169,106,0.08)", border: `1px solid ${T.goldDim}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: T.parchment, margin: "0 0 4px", fontFamily: "'Shippori Mincho', serif" }}>月額プラン ¥1,480</p>
          <p style={{ fontSize: 11, color: T.parchDim, margin: "0 0 12px", lineHeight: 1.8 }}>メッセージ無制限 ・ 全コミュニティ参加 ・ 写真送信</p>
          <button onClick={onUpgrade} style={{ width: "100%", padding: "9px 0", borderRadius: 8, border: "none", background: T.gold, color: T.ink, fontSize: 12.5, cursor: "pointer", fontWeight: 600 }}>プランに加入する</button>
        </div>
      )}
      {communities.map((c) => {
        const locked = c.premium && !isPremium;
        return (
          <article key={c.id} style={{ background: T.ink2, border: "1px solid rgba(240,233,222,0.07)", borderRadius: 14, padding: 16, marginBottom: 12, opacity: locked ? 0.55 : 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <h3 style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 15, color: T.parchment, margin: 0 }}>{locked && "🔒 "}{c.name}</h3>
              <span style={{ fontSize: 10, color: T.parchDim }}>{c.members}人</span>
            </div>
            <p style={{ fontSize: 12, lineHeight: 1.8, color: "rgba(240,233,222,0.75)", margin: "8px 0 10px" }}>{c.desc}</p>
            <button onClick={() => (locked ? onToast("参加には月額プランが必要です") : onToast(`「${c.name}」に参加しました`))}
              style={{ fontSize: 11.5, padding: "6px 14px", borderRadius: 8, border: `1px solid ${locked ? "rgba(240,233,222,0.2)" : T.moss}`, background: "transparent", color: locked ? T.parchDim : "#9DB08B", cursor: "pointer" }}>
              {locked ? "プラン加入で参加" : "参加する"}
            </button>
          </article>
        );
      })}
      <div style={{ marginTop: 8, padding: 14, borderRadius: 12, border: "1px dashed rgba(201,169,106,0.35)" }}>
        <p style={{ fontSize: 11, color: T.parchDim, margin: 0, lineHeight: 1.9 }}>🍇 <span style={{ color: T.gold }}>オフ会・試飲会</span> — 提携ワインショップでの試飲会や、コミュニティ主催の持ち寄り会をここで告知します。次回: 7月19日「自然派ワインの会・夏の白」</p>
      </div>
    </div>
  );
}

function Profile({ records, isPremium }) {
  const tagCount = useMemo(() => {
    const m = {};
    records.forEach((r) => r.aroma.forEach((a) => (m[a] = (m[a] || 0) + 1)));
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [records]);
  const avgFinish = records.length ? (records.reduce((s, r) => s + r.finish, 0) / records.length).toFixed(1) : 0;

  return (
    <div>
      <SectionTitle jp="プロフィール" sub="外見やスペックではなく、「どんな味が好きか」が伝わる構造" />
      <div style={{ textAlign: "center", padding: "10px 0 22px" }}>
        <div style={{ width: 68, height: 68, margin: "0 auto 12px", borderRadius: "50%", border: `1.5px solid ${T.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Shippori Mincho', serif", fontSize: 26, color: T.gold, background: "radial-gradient(circle at 35% 30%, rgba(142,59,84,0.5), transparent)" }}>宵</div>
        <h3 style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 18, color: T.parchment, margin: 0 }}>宵子</h3>
        <p style={{ fontSize: 11, color: T.parchDim, margin: "4px 0 0" }}>神戸 ・ {isPremium ? "月額プラン加入中" : "無料プラン"}</p>
        <p style={{ fontSize: 12, color: "rgba(240,233,222,0.8)", margin: "12px auto 0", maxWidth: 260, lineHeight: 1.9, fontStyle: "italic" }}>「関係性の名前は、飲みながらゆっくり決めたい」</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
        {[["記録", records.length], ["平均余韻", `${avgFinish}秒`], ["乾杯受信", 23]].map(([k, v]) => (
          <div key={k} style={{ background: T.ink2, borderRadius: 12, padding: "12px 0", textAlign: "center", border: "1px solid rgba(240,233,222,0.07)" }}>
            <div style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 18, color: T.gold }}>{v}</div>
            <div style={{ fontSize: 9.5, color: T.parchDim, marginTop: 2, letterSpacing: "0.1em" }}>{k}</div>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 11, color: T.parchDim, letterSpacing: "0.15em", margin: "0 0 10px" }}>あなたの香りの傾向</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {tagCount.map(([tag, n]) => (
          <span key={tag} style={{ fontSize: 11 + n * 2.5, color: n > 1 ? T.gold : T.parchDim, fontFamily: "'Shippori Mincho', serif" }}>{tag}</span>
        ))}
      </div>
    </div>
  );
}

/* ── メイン ── */
export default function VineaApp() {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [tab, setTab] = useState("cellar");
  const [records, setRecords] = useState(initialRecords);
  const [isPremium, setIsPremium] = useState(false);
  const [toast, setToast] = useState(null);

  const myTags = useMemo(() => [...new Set(records.flatMap((r) => r.aroma))], [records]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600); };

  const tabs = [
    { id: "cellar", label: "セラー", icon: "🍷" },
    { id: "discover", label: "探す", icon: "🥂" },
    { id: "post", label: "投稿", icon: "✒️" },
    { id: "community", label: "集う", icon: "🍇" },
    { id: "profile", label: "私", icon: "🌙" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0B070D", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Zen Kaku Gothic New', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;600;700&family=Zen+Kaku+Gothic+New:wght@400;500&display=swap');
        *::-webkit-scrollbar { width: 0; }
        button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid ${T.gold}; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
      `}</style>

      <div style={{
        width: 380, height: 740, maxHeight: "92vh", position: "relative",
        background: `radial-gradient(120% 60% at 50% 0%, ${T.ink3} 0%, ${T.ink} 55%)`,
        borderRadius: 24, border: "1px solid rgba(240,233,222,0.1)",
        display: "flex", flexDirection: "column", overflow: "hidden",
        boxShadow: "0 40px 80px rgba(0,0,0,0.6)",
      }}>
        {showOnboarding && (
          <Onboarding onComplete={(tags) => setShowOnboarding(false)} />
        )}

        <header style={{ padding: "20px 22px 14px", borderBottom: "1px solid rgba(240,233,222,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <h1 style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 20, letterSpacing: "0.35em", color: T.parchment, margin: 0 }}>Vinèa</h1>
            <span style={{ fontSize: 9.5, color: T.goldDim, letterSpacing: "0.12em" }}>余韻でつながる。</span>
          </div>
        </header>

        <main style={{ flex: 1, overflowY: "auto", padding: "20px 22px 24px" }}>
          {tab === "cellar" && <Cellar records={records} />}
          {tab === "discover" && <Discover myTags={myTags} onToast={showToast} />}
          {tab === "post" && <Post onAdd={(r) => { setRecords((p) => [r, ...p]); setTab("cellar"); }} onToast={showToast} />}
          {tab === "community" && <Community isPremium={isPremium} onUpgrade={() => { setIsPremium(true); showToast("月額プランに加入しました ✨"); }} onToast={showToast} />}
          {tab === "profile" && <Profile records={records} isPremium={isPremium} />}
        </main>

        {toast && (
          <div style={{ position: "absolute", bottom: 84, left: "50%", transform: "translateX(-50%)", background: T.ink3, border: `1px solid ${T.goldDim}`, color: T.parchment, fontSize: 12, padding: "9px 18px", borderRadius: 999, whiteSpace: "nowrap", zIndex: 60 }}>{toast}</div>
        )}

        <nav style={{ display: "flex", borderTop: "1px solid rgba(240,233,222,0.08)", background: "rgba(11,7,13,0.6)", backdropFilter: "blur(8px)" }}>
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: "12px 0 14px", background: "transparent", border: "none", cursor: "pointer",
              color: tab === t.id ? T.gold : T.parchDim, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
            }}>
              <span style={{ fontSize: 16, filter: tab === t.id ? "none" : "grayscale(0.7) opacity(0.7)" }}>{t.icon}</span>
              <span style={{ fontSize: 9, letterSpacing: "0.15em", fontFamily: "'Shippori Mincho', serif" }}>{t.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
