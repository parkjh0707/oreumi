// 오름이 시연용 앱: 홈 → 스캔 → 이용 중 → 반납 → 묶음 택배
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, ImageBackground, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import CourseMap from './src/CourseMap';
import { CART, PARCEL, PAYMENTS, PRICING, RECEIPTS, REWARD_PER_STOP, STOPS, TIMELINE, arrivalMinute, calcFare, distanceAt, duration, won } from './src/config';
import { Battery, Button, C, DemoNote, Icon, Logo, Row, Sheet, T } from './src/ui';

const END = TIMELINE[TIMELINE.length - 1][0];
const NEW_TRIP = { minutes: 0, receipts: 0, parcel: false, returnedAt: null };

export default function App() {
  return (
    <SafeAreaProvider style={{ flex: 1 }}>
      <Frame><Oreumi /></Frame>
    </SafeAreaProvider>
  );
}

// PC 브라우저에서는 휴대폰 크기로, 휴대폰에서는 화면 가득 보여 줍니다.
function Frame({ children }) {
  const { width, height } = useWindowDimensions();
  const desktop = Platform.OS === 'web' && width > 560;
  if (!desktop) return <View style={{ flex: 1, backgroundColor: C.white }}>{children}</View>;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[s.phone, { height: Math.min(844, height - 24) }]}>{children}</View>
    </View>
  );
}

function Oreumi() {
  const [screen, setScreen] = useState('home');
  const [pay, setPay] = useState(PAYMENTS[0]);
  const [trip, setTrip] = useState(NEW_TRIP);
  const [modal, setModal] = useState(null);
  const update = (v) => setTrip((t) => ({ ...t, ...(typeof v === 'function' ? v(t) : v) }));
  const go = (next) => { setModal(null); setScreen(next); };
  const home = () => { setTrip(NEW_TRIP); go('home'); };
  const shared = { trip, update, pay, go, home, modal, setModal };

  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <StatusBar style={screen === 'scan' ? 'light' : 'dark'} />
      {screen === 'home' && <Home {...shared} />}
      {screen === 'scan' && <Scan {...shared} />}
      {screen === 'ride' && <Ride {...shared} />}
      {screen === 'done' && <Done {...shared} />}
      {screen === 'parcel' && <Parcel {...shared} />}
      {modal === 'pay' && (
        <Modal title="결제수단 선택" onClose={() => setModal(null)}>
          {PAYMENTS.map((p) => (
            <Pressable key={p} accessibilityRole="radio" accessibilityState={{ checked: p === pay }} onPress={() => { setPay(p); setModal(null); }} style={s.option}>
              <T size={16} bold={p === pay}>{p}</T>
              {p === pay && <Icon name="check" color={C.orange} width={2.6} />}
            </Pressable>
          ))}
        </Modal>
      )}
      {modal === 'receipt' && <ReceiptModal {...shared} />}
      {modal === 'reserve' && (
        <Modal title="묶음 택배 예약" onClose={() => setModal(null)}>
          <T color={C.sub}>여러 점포에서 산 물건을 반납 거점에서 한 상자로 보내요.</T>
          <View style={s.box}>
            <Row label="10kg 이하 1상자" value={won(PARCEL.freight + PARCEL.fee)} />
            <Row label="택배비 지원을 받으면" value={won(PARCEL.freight + PARCEL.fee - PARCEL.support)} color={C.green} last />
          </View>
          <Button title={trip.parcel ? '예약 취소하기' : '예약하기'} onPress={() => { update({ parcel: !trip.parcel }); setModal(null); }} />
        </Modal>
      )}
    </View>
  );
}

/* ───────── 홈 ───────── */
function Home({ go }) {
  const inset = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const heroHeight = Math.max(140, Math.min(270, height - 530)); // 작은 휴대폰에서는 카트를 작게
  return (
    <View style={{ flex: 1, backgroundColor: C.cream }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: inset.top + 18 }}>
        <View style={s.brand}><Logo size={34} /><T size={20} bold>오름이</T></View>
        <View style={{ paddingHorizontal: 20, paddingTop: 18 }}>
          <T size={28} bold>무거운 짐은 오름이에게,{'\n'}시장은 가볍게 걸어요</T>
        </View>
        <Image source={require('./assets/cart.jpg')} style={[s.hero, { height: heroHeight }]} resizeMode="contain" accessibilityLabel="귤색 오름이 카트" />
        <View style={[s.homeCard, { paddingBottom: inset.bottom + 18 }]}>
          <T bold>가까운 거점</T>
          <View style={{ marginTop: 4, marginBottom: 14 }}>
            {STOPS.filter((x) => x.station).map((x, i, a) => (
              <Row key={x.name} label={x.name} value={`${x.carts}대 대여 가능`} last={i === a.length - 1} />
            ))}
          </View>
          <Button title="QR 찍고 대여하기" icon={<Icon name="scan" width={2.2} />} onPress={() => go('scan')} />
          <DemoNote style={{ marginTop: 12 }} />
        </View>
      </ScrollView>
    </View>
  );
}

/* ───────── 1. 대여·결제 ───────── */
function Scan({ go, home, pay, setModal }) {
  const inset = useSafeAreaInsets();
  const [found, setFound] = useState(false);
  const [unlock, setUnlock] = useState(null); // null → 'auth' → 'open'
  const slide = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (found) {
      Animated.timing(slide, { toValue: 0, duration: 320, useNativeDriver: Platform.OS !== 'web' }).start();
      return;
    }
    slide.setValue(1);
    const t = setTimeout(() => setFound(true), 1600);
    return () => clearTimeout(t);
  }, [found]);

  useEffect(() => {
    if (!unlock) return;
    const t = setTimeout(() => (unlock === 'auth' ? setUnlock('open') : go('ride')), 1300);
    return () => clearTimeout(t);
  }, [unlock]);

  return (
    <View style={{ flex: 1, backgroundColor: '#23262B' }}>
      <ImageBackground source={require('./assets/scan.jpg')} style={{ flex: 1 }} imageStyle={{ width: '100%', height: '100%' }} resizeMode="cover">
        <View style={[s.scanTop, { paddingTop: inset.top + 8 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="뒤로" onPress={home} style={s.iconBtn}><Icon name="back" color={C.white} width={2.2} /></Pressable>
          <T size={17} bold color={C.white}>대여하기</T>
          <View style={{ width: 44 }} />
        </View>
      </ImageBackground>
      {!found && (
        <View style={[s.scanHint, { bottom: inset.bottom + 48 }]}><T bold color={C.white}>카트의 QR을 찾고 있어요</T></View>
      )}
      {found && (
        <Animated.View style={{ marginTop: -22, transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 460] }) }] }}>
          <Sheet style={{ paddingBottom: inset.bottom + 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ gap: 2 }}>
                <View style={s.badge}><View style={s.dot} /><T size={13} bold color={C.green}>대여 가능</T></View>
                <T size={20} bold>오름이 카트</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <T size={13} color={C.sub}>{CART.id} · 배터리 {CART.battery}%</T><Battery level={CART.battery} />
                </View>
              </View>
              <Image source={require('./assets/cart.jpg')} style={s.thumb} />
            </View>
            <View style={s.box}>
              <Row label={`기본 ${duration(PRICING.baseMinutes)}`} value={won(PRICING.baseFare)} />
              <Row label={`${duration(PRICING.stepMinutes)} 추가`} value={won(PRICING.stepFare)} />
              <Row label="하루 최대" value={won(PRICING.dailyMax)} last />
            </View>
            <Pressable accessibilityRole="button" onPress={() => setModal('pay')} style={s.payRow}>
              <T bold>{pay}</T><T color={C.sub}>변경</T>
            </Pressable>
            <T size={13} color={C.sub} style={{ marginTop: 8, marginBottom: 12 }}>지금은 결제되지 않아요. 반납할 때 이용한 시간만큼 결제돼요.</T>
            <Button title="대여하기" onPress={() => setUnlock('auth')} />
            <Button kind="text" title="다시 스캔하기" onPress={() => setFound(false)} />
          </Sheet>
        </Animated.View>
      )}
      {unlock && (
        <View style={s.cover}>
          <View style={s.unlock}>
            <View style={[s.round, unlock === 'open' && { backgroundColor: C.greenBg }]}>
              <Icon name={unlock === 'open' ? 'check' : 'finger'} size={34} color={unlock === 'open' ? C.green : C.orange} width={2.2} />
            </View>
            <T size={18} bold>{unlock === 'open' ? '잠금이 풀렸어요' : `${pay} 연결 중`}</T>
            <T color={C.sub}>{unlock === 'open' ? '손잡이를 잡고 출발하세요' : '지문으로 확인하고 있어요'}</T>
          </View>
        </View>
      )}
    </View>
  );
}

/* ───────── 2. 이용 중 ───────── */
function Ride({ trip, update, go, modal, setModal }) {
  const inset = useSafeAreaInsets();
  const [plug, setPlug] = useState(false);
  const paused = !!modal || plug;

  // 시연용: 장 보는 시간은 빠르게, 걷는 시간은 조금 천천히 흐릅니다.
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => update((v) => {
      const walking = distanceAt(v.minutes + 0.1) > distanceAt(v.minutes);
      const atStop = v.minutes > 40 && !walking;
      return { minutes: Math.min(END, v.minutes + (walking ? 0.09 : atStop ? 0.045 : 0.3)) };
    }), 60);
    return () => clearInterval(t);
  }, [paused]);

  const meters = distanceAt(trip.minutes);
  const earned = STOPS.filter((x) => x.m > 0 && meters >= x.m - 0.01).length;
  const here = STOPS.find((x) => Math.abs(x.m - meters) < 0.5);
  const next = STOPS[earned + 1];
  const canReturn = here && here.station && here.m > 0;

  const finish = () => {
    setPlug(true);
    setTimeout(() => { update({ returnedAt: here.name, earned }); go('done'); }, 1700);
  };

  let title; let sub;
  if (!next) { title = '서문시장 거점에 도착했어요'; sub = '빈 거치대에 충전 케이블을 꽂으면 반납돼요'; }
  else if (here && here.m === 0) { title = '동문시장에서 장 보는 중'; sub = `다 샀으면 ${next.name}까지 걸어 볼까요?`; }
  else if (here) { title = `${here.name}에 도착했어요`; sub = `다음은 ${next.name}, ${next.m - here.m}m 남았어요`; }
  else { title = `${next.name}까지 ${Math.max(10, Math.round((next.m - meters) / 10) * 10)}m`; sub = '덜 붐비는 골목으로 안내 중'; }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, marginBottom: -20 }}>
        <CourseMap meters={meters} earned={earned} />
        <View style={[s.rideTop, { top: inset.top + 14 }]}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={s.dot} /><T size={13} color={C.sub}>오름이 이용 중</T></View>
            <T size={25} bold>{duration(trip.minutes)}</T>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <T size={20} bold>{won(calcFare(trip.minutes))}</T>
            <T size={13} bold color={C.green}>탐나는전 {won(earned * REWARD_PER_STOP)} 적립</T>
          </View>
        </View>
        <T size={12} color={C.sub} style={s.mapNote}>약도 · 시연용이라 시간이 빨리 흘러요</T>
      </View>
      <Sheet style={{ paddingBottom: inset.bottom + 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <View style={{ flex: 1 }}><T size={19} bold>{title}</T><T color={C.sub}>{sub}</T></View>
          {next && (
            <Pressable accessibilityRole="button" accessibilityLabel="다음 지점으로 건너뛰기" onPress={() => update({ minutes: arrivalMinute(next.m) })} style={s.skip}>
              <T size={13} bold color={C.sub}>건너뛰기</T><Icon name="skip" size={15} color={C.sub} width={2.2} />
            </Pressable>
          )}
        </View>
        <View style={s.reward}>
          <Icon name={next ? 'gift' : 'check'} size={20} color={C.green} width={2.1} />
          <T bold color={C.green}>{next ? `${next.name}에 도착하면 탐나는전 ${won(REWARD_PER_STOP)} 적립` : `코스 완주! 탐나는전 ${won(earned * REWARD_PER_STOP)} 적립`}</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button kind="line" style={s.half} icon={<Icon name="receipt" size={20} />} title={trip.receipts ? `영수증 ${trip.receipts}장` : '영수증 찍기'} onPress={() => setModal('receipt')} />
          <Button kind="line" style={s.half} icon={<Icon name={trip.parcel ? 'check' : 'box'} size={20} color={trip.parcel ? C.green : C.ink} />} title={trip.parcel ? '택배 예약됨' : '묶음 택배 예약'} onPress={() => setModal('reserve')} />
        </View>
        {canReturn && (
          <Button style={{ marginTop: 10 }} icon={<Icon name="plug" width={2.2} />} title={next ? `${here.name}에서 반납하기` : '충전 케이블 연결하기'} onPress={finish} disabled={plug} />
        )}
      </Sheet>
      {plug && (
        <View style={s.cover}>
          <View style={s.unlock}>
            <View style={s.round}><Icon name="plug" size={34} color={C.orange} width={2.2} /></View>
            <T size={18} bold>충전 연결을 확인하고 있어요</T>
            <T color={C.sub}>3번 칸</T>
          </View>
        </View>
      )}
    </View>
  );
}

function ReceiptModal({ trip, update, setModal }) {
  const [reading, setReading] = useState(false);
  const left = RECEIPTS.length - trip.receipts;
  useEffect(() => {
    if (!reading) return;
    const t = setTimeout(() => { update((v) => ({ receipts: v.receipts + 1 })); setReading(false); }, 1100);
    return () => clearTimeout(t);
  }, [reading]);
  return (
    <Modal title="영수증" onClose={() => setModal(null)}>
      <T color={C.sub}>영수증을 찍으면 택배비 지원 신청서를 대신 써 드려요. 카드 번호는 바로 가려요.</T>
      {trip.receipts > 0 && (
        <View style={s.box}>
          {RECEIPTS.slice(0, trip.receipts).map((r, i) => (
            <Row key={r.shop} label={`${r.shop}\n${r.item}`} value={won(r.price)} last={i === trip.receipts - 1} />
          ))}
        </View>
      )}
      <View style={{ height: trip.receipts ? 0 : 14 }} />
      {left > 0
        ? <Button title={reading ? '읽는 중이에요' : trip.receipts ? '한 장 더 찍기' : '영수증 찍기'} disabled={reading} onPress={() => setReading(true)} />
        : <Button title="확인" onPress={() => setModal(null)} />}
    </Modal>
  );
}

/* ───────── 3. 반납·정산 ───────── */
function Done({ trip, pay, go, home }) {
  const inset = useSafeAreaInsets();
  const fare = calcFare(trip.minutes);
  const reward = trip.earned * REWARD_PER_STOP;
  return (
    <Page inset={inset} right={`${trip.returnedAt} 거점`}
      footer={<><Button title={trip.parcel ? '예약한 묶음 택배 접수하기' : '묶음 택배 접수하기'} onPress={() => go('parcel')} /><Button kind="text" title="홈으로" onPress={home} /></>}>
      <Title text="반납이 완료됐어요" sub="3번 칸 충전 연결 확인됨" />
      <View style={s.box}>
        <Row label="이용 시간" value={duration(trip.minutes)} />
        <Row label="결제 금액" value={won(fare)} />
        <Row label="결제수단" value={pay} />
        <Row label="적립 탐나는전" value={won(reward)} />
        <Row label="실질 이용료" value={won(fare - reward)} color={C.green} strong last />
      </View>
      <View style={s.note}>
        <Icon name="receipt" size={20} color={C.sub} />
        <T size={14} color={C.sub} style={{ flex: 1 }}>
          {trip.receipts ? `영수증 ${trip.receipts}장 인식 완료 · 택배비 지원 신청서 자동 작성` : '찍은 영수증이 없어요. 택배비 지원은 영수증이 있어야 신청할 수 있어요.'}
        </T>
      </View>
      <DemoNote style={{ marginTop: 20 }} />
    </Page>
  );
}

/* ───────── 묶음 택배 ───────── */
function Parcel({ trip, pay, home }) {
  const inset = useSafeAreaInsets();
  const [sent, setSent] = useState(false);
  const total = PARCEL.freight + PARCEL.fee;
  const items = RECEIPTS.slice(0, trip.receipts).map((r) => r.item).join(', ');
  return (
    <Page inset={inset} right={`${trip.returnedAt} 거점`}
      footer={sent ? <Button title="홈으로" onPress={home} /> : <><Button title={`${won(total)} 결제하고 접수하기`} onPress={() => setSent(true)} /><Button kind="text" title="나중에 할게요" onPress={home} /></>}>
      {sent ? <Title text="택배를 접수했어요" sub="거점 창구에 물건을 맡겨 주세요" />
        : <View><T size={24} bold>산 물건을 한 상자로 보내요</T><T color={C.sub}>남은 여행은 빈손으로 즐기세요.</T></View>}
      <View style={s.box}>
        <Row label="보내는 물건" value={items || '창구에서 확인'} />
        <Row label="상자" value="10kg 이하 1상자" />
        <Row label="운임" value={won(PARCEL.freight)} />
        <Row label="묶음 수수료" value={won(PARCEL.fee)} />
        <Row label={sent ? `${pay} 결제` : '결제할 금액'} value={won(total)} strong last />
      </View>
      <View style={[s.reward, { marginBottom: 0 }]}>
        <T size={14} bold color={C.green} style={{ textAlign: 'center' }}>
          {trip.receipts ? `택배비 지원이 승인되면 ${won(PARCEL.support)}을 돌려받아\n실제 ${won(total - PARCEL.support)}이에요` : `영수증이 있으면 택배비 ${won(PARCEL.support)} 지원을 신청할 수 있어요`}
        </T>
      </View>
      <DemoNote style={{ marginTop: 20 }} />
    </Page>
  );
}

/* ───────── 공통 틀 ───────── */
function Page({ inset, right, children, footer }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <View style={[s.brand, { paddingTop: inset.top + 16, justifyContent: 'space-between' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Logo size={30} /><T size={18} bold>오름이</T></View>
        <View style={s.place}><T size={13} bold>{right}</T></View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 22 }}>{children}</ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: inset.bottom + 12 }}>{footer}</View>
    </View>
  );
}

function Title({ text, sub }) {
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={s.okRing}><Icon name="check" size={18} color={C.green} width={2.8} /></View>
        <T size={24} bold>{text}</T>
      </View>
      <T color={C.sub} style={{ marginTop: 2 }}>{sub}</T>
    </View>
  );
}

function Modal({ title, onClose, children }) {
  const inset = useSafeAreaInsets();
  return (
    <View style={[s.cover, { justifyContent: 'flex-end', alignItems: 'stretch' }]}>
      <Pressable accessibilityLabel="닫기" onPress={onClose} style={s.fill} />
      <Sheet style={{ paddingBottom: inset.bottom + 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <T size={20} bold>{title}</T>
          <Pressable accessibilityRole="button" onPress={onClose} style={{ minHeight: 44, justifyContent: 'center', paddingLeft: 16 }}><T color={C.sub}>닫기</T></Pressable>
        </View>
        {children}
      </Sheet>
    </View>
  );
}

const shadow = { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 5 };
const s = StyleSheet.create({
  phone: { width: 390, borderRadius: 36, overflow: 'hidden', backgroundColor: C.white, ...shadow },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20 },
  hero: { width: '100%', flexGrow: 1, marginVertical: 4 },
  homeCard: { backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 20, paddingTop: 20 },
  scanTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 8, backgroundColor: 'rgba(0,0,0,0.45)' },
  scanHint: { position: 'absolute', alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 24, paddingHorizontal: 20, paddingVertical: 12 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: C.greenBg, borderRadius: 12, paddingHorizontal: 9, paddingVertical: 2, marginBottom: 2 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#1E9E48' },
  thumb: { width: 84, height: 88, borderRadius: 12 },
  box: { backgroundColor: C.soft, borderRadius: 12, paddingHorizontal: 14, marginTop: 14, marginBottom: 14 },
  payRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 14 },
  option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 54 },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,17,20,0.5)', alignItems: 'center', justifyContent: 'center' },
  unlock: { width: 270, backgroundColor: C.white, borderRadius: 20, alignItems: 'center', paddingVertical: 28, paddingHorizontal: 16, gap: 4 },
  round: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#FFF0E0', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  rideTop: { position: 'absolute', left: 16, right: 16, backgroundColor: C.white, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', ...shadow },
  mapNote: { position: 'absolute', bottom: 28, left: 16, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 8, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 3 },
  skip: { flexDirection: 'row', alignItems: 'center', gap: 3, minHeight: 44, paddingHorizontal: 10, borderRadius: 12, backgroundColor: C.soft },
  reward: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.greenBg, borderRadius: 12, minHeight: 46, paddingVertical: 10, paddingHorizontal: 12, marginVertical: 12 },
  half: { flex: 1, minHeight: 48, paddingHorizontal: 6 },
  place: { backgroundColor: C.soft, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 5 },
  okRing: { width: 30, height: 30, borderRadius: 15, borderWidth: 2.4, borderColor: C.green, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', gap: 10, alignItems: 'center', paddingTop: 2 },
});
