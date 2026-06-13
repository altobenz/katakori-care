// 簡易な肩・腕の線画。動作ごとに少しだけ差をつける。
function figureSvg(variant) {
  // variant により腕の角度などを少し変える簡易SVG
  const arm = {
    pendulum: "M50 45 L50 80",
    towel: "M50 45 L35 70 M50 45 L70 30",
    wall: "M50 45 L70 20",
    stick: "M30 50 L70 50",
    cross: "M50 45 L80 50",
    blade: "M50 45 L40 60 M50 45 L60 60",
  }[variant] || "M50 45 L50 75";
  return `<svg viewBox="0 0 100 100" width="120" height="120" role="img" aria-hidden="true">
    <circle cx="50" cy="30" r="10" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M50 40 L50 70" stroke="currentColor" stroke-width="3" fill="none"/>
    <path d="${arm}" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M50 70 L40 90 M50 70 L60 90" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export const exercises = [
  {
    id: "pendulum",
    name: "振り子運動（コッドマン体操）",
    purpose: "脱力して肩関節をほぐす",
    how: "前かがみになり、痛い側の腕を脱力してぶら下げ、小さく円を描くように揺らします。",
    target: "各30秒",
    seconds: 30,
    kind: "timer",
    note: "力を入れず、振り子のように自然に揺らしましょう。",
    svg: figureSvg("pendulum"),
  },
  {
    id: "towel",
    name: "タオルストレッチ（背中で上下）",
    purpose: "内旋の可動域を広げる",
    how: "タオルの両端を上下の手で持ち、背中で上下にゆっくり動かします。",
    target: "30秒",
    seconds: 30,
    kind: "timer",
    note: "痛みの出ない範囲で、反動をつけずに行いましょう。",
    svg: figureSvg("towel"),
  },
  {
    id: "wall",
    name: "壁這い運動（ウォールクライム）",
    purpose: "腕を上げる動き（挙上）を取り戻す",
    how: "壁に向かって立ち、指で壁を這うように少しずつ腕を上へ動かします。",
    target: "10回",
    seconds: 40,
    kind: "reps",
    note: "上げられる高さで無理なく。痛みが強ければそこで止めます。",
    svg: figureSvg("wall"),
  },
  {
    id: "stick",
    name: "棒体操（外旋）",
    purpose: "外旋の可動域を広げる",
    how: "傘や棒を両手で持ち、ひじを体につけたまま、痛い側を外側へ開きます。",
    target: "10回",
    seconds: 40,
    kind: "reps",
    note: "ひじが体から離れないように保ちましょう。",
    svg: figureSvg("stick"),
  },
  {
    id: "cross",
    name: "クロスボディストレッチ",
    purpose: "肩の後ろ側を伸ばす",
    how: "痛い側の腕を反対の手で支え、体の前を横切るように引き寄せてキープします。",
    target: "30秒キープ",
    seconds: 30,
    kind: "timer",
    note: "痛気持ちいい程度で。強く引っ張りすぎないこと。",
    svg: figureSvg("cross"),
  },
  {
    id: "blade",
    name: "肩甲骨まわし",
    purpose: "仕上げに肩まわりをほぐす",
    how: "両肩に手を置き、ひじで大きく円を描くように肩甲骨を回します。",
    target: "30秒",
    seconds: 30,
    kind: "timer",
    note: "前回し・後ろ回しを半分ずつ行うとより効果的です。",
    svg: figureSvg("blade"),
  },
];

export const REST_SECONDS = 5; // 種目間のひと休み
