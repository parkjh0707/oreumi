// ───────── 여기 숫자만 바꾸면 앱 전체 요금이 바뀝니다 ─────────
export const PRICING = {
  baseMinutes: 30, // 기본 시간(분)
  baseFare: 1500, // 기본 요금
  stepMinutes: 10, // 추가 시간 단위(분)
  stepFare: 500, // 추가 시간당 요금
  dailyMax: 9900, // 하루 최대 요금
};
// 사업계획서 3-2 요금으로 바꾸려면:
// baseMinutes: 120, baseFare: 3500, stepMinutes: 30, stepFare: 500, dailyMax: 6000

export const REWARD_PER_STOP = 500; // 코스 지점마다 쌓이는 탐나는전

export const PARCEL = { freight: 6000, fee: 2400, support: 2500 }; // 묶음 택배 (사업계획서 2-1 ④)

export const CART = { id: 'ORM-0127', battery: 94 };

// m: 동문시장에서부터의 거리(시연용). station: 카트를 반납할 수 있는 거점
export const STOPS = [
  { name: '동문시장', m: 0, station: true, carts: 8 },
  { name: '칠성로', m: 300, station: true, carts: 3 },
  { name: '중앙로', m: 650, station: false },
  { name: '서문시장', m: 1200, station: true, carts: 5 },
];

// [이용 시간(분), 이동 거리(m)] 시연용 이동 기록. 거리가 그대로인 구간은 장 보는 시간
export const TIMELINE = [[0, 0], [34, 0], [45, 300], [48, 300], [57, 650], [59, 650], [72, 1200]];

// 시연용으로 꾸민 영수증
export const RECEIPTS = [
  { shop: '동문시장 감귤 점포', item: '감귤 5kg', price: 25000 },
  { shop: '동문시장 수산 점포', item: '옥돔 2kg', price: 45000 },
  { shop: '칠성로 기념품 점포', item: '기념품', price: 12000 },
];

export const PAYMENTS = ['카카오페이', '네이버페이', '토스페이'];

export function calcFare(minutes) {
  const p = PRICING;
  const extra = Math.max(0, Math.ceil((Math.floor(minutes) - p.baseMinutes) / p.stepMinutes));
  return Math.min(p.dailyMax, p.baseFare + extra * p.stepFare);
}

export function distanceAt(minutes) {
  for (let i = 1; i < TIMELINE.length; i++) {
    const [t0, d0] = TIMELINE[i - 1];
    const [t1, d1] = TIMELINE[i];
    if (minutes <= t1) return d0 + ((d1 - d0) * (minutes - t0)) / (t1 - t0);
  }
  return TIMELINE[TIMELINE.length - 1][1];
}

export function arrivalMinute(meters) {
  return TIMELINE.find(([, d]) => d >= meters)[0];
}

export const won = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ',')}원`;

export function duration(minutes) {
  const t = Math.floor(minutes);
  const h = Math.floor(t / 60);
  const m = t % 60;
  if (!h) return `${m}분`;
  return m ? `${h}시간 ${m}분` : `${h}시간`;
}
