// English search terms mapped to common Thai, Chinese, Japanese, Korean and Russian names.
// Keep multi-word names together so specific landmarks win over words like "temple".
const keywords: Record<string, string[]> = {
  bangkok: ["กรุงเทพมหานคร", "กรุงเทพฯ", "กรุงเทพ", "กทม", "曼谷", "バンコク", "방콕", "бангкок", "бангкоке", "бангкока", "bkk"],
  "chiang mai": ["เชียงใหม่", "清迈", "清邁", "チェンマイ", "치앙마이", "чиангмай", "чианг май", "чиангмае", "chiangmai"],
  "chiang rai": ["เชียงราย", "清莱", "清萊", "チェンライ", "치앙라이", "чианграй", "чианг рай", "chiangrai"],
  phuket: ["ภูเก็ต", "普吉岛", "普吉島", "普吉", "布吉", "プーケット島", "プーケット", "푸켓", "пхукет", "пхукете", "пхукета"],
  ayutthaya: ["พระนครศรีอยุธยา", "อยุธยา", "大城府", "大城", "アユタヤ", "아유타야", "аюттхая", "аюттайя", "аюттхае"],
  kanchanaburi: ["กาญจนบุรี", "เมืองกาญจน์", "北碧府", "北碧", "カンチャナブリ", "깐짜나부리", "칸차나부리", "канчанабури"],
  pattaya: ["พัทยา", "芭提雅", "芭堤雅", "パタヤ", "파타야", "паттайя", "паттайе", "паттайи"],
  chonburi: ["ชลบุรี", "春武里府", "春武里", "チョンブリー県", "チョンブリー", "촌부리", "чонбури", "chon buri", "chon-buri"],
  "bang saen": ["บางแสน", "邦盛", "バンセーン", "방센", "бангсэн", "bangsaen"],
  "koh larn": ["เกาะล้าน", "格兰岛", "格蘭島", "ラン島", "꼬란", "ко лан", "ko lan", "koh lan", "ko larn"],
  "jomtien": ["จอมเทียน", "中天海滩", "ジョムティエン", "좀티엔", "джомтьен"],
  "surat thani": ["สุราษฎร์ธานี", "สุราษฎร์", "素叻他尼", "スラートターニー", "수랏타니", "сураттхани", "suratthani"],
  "prachuap khiri khan": ["ประจวบคีรีขันธ์", "ประจวบ", "巴蜀府", "プラチュワップキーリーカン", "쁘라쭈압키리칸", "прачуапкхирикхан"],
  amphawa: ["อัมพวา", "安帕瓦", "アンパワー", "암파와", "ампхава"],
  "nakhon pathom": ["นครปฐม", "佛统", "佛統", "ナコーンパトム", "나콘빠톰", "накхон патхом"],
  "samut songkhram": ["สมุทรสงคราม", "夜功府", "サムットソンクラーム", "사뭇송크람", "самут сонгкхрам"],
  "nakhon ratchasima": ["นครราชสีมา", "โคราช", "呵叻", "ナコーンラーチャシーマー", "나콘랏차시마", "корат", "накхонратчасима", "khorat", "korat"],
  "nakhon si thammarat": ["นครศรีธรรมราช", "洛坤", "ナコーンシータンマラート", "나콘시탐마랏", "накхон си тхаммарат"],
  sukhothai: ["สุโขทัย", "素可泰", "スコータイ", "수코타이", "сукхотай"],
  krabi: ["กระบี่", "甲米", "クラビ", "끄라비", "краби"],
  samui: ["เกาะสมุย", "สมุย", "苏梅岛", "蘇梅島", "サムイ島", "코사무이", "самуи"],
  "phi phi": ["เกาะพีพี", "พีพี", "皮皮岛", "皮皮島", "ピピ島", "피피섬", "пхи пхи", "пхи-пхи"],
  "hua hin": ["หัวหิน", "华欣", "華欣", "ホアヒン", "후아힌", "хуахин"],
  thailand: ["ประเทศไทย", "ไทย", "泰国", "泰國", "タイ王国", "タイ", "태국", "таиланд", "таиланде"],

  "grand palace": ["พระบรมมหาราชวัง", "大皇宫", "大皇宮", "王宮", "왕궁", "большой дворец"],
  "wat arun": ["วัดอรุณราชวราราม", "วัดอรุณ", "วัดแจ้ง", "郑王庙", "鄭王廟", "黎明寺", "ワットアルン", "ワット・アルン", "왓 아룬", "ват арун", "temple of dawn"],
  "wat pho": ["วัดโพธิ์", "卧佛寺", "臥佛寺", "ワットポー", "ワット・ポー", "왓 포", "ват пхо"],
  "doi suthep": ["ดอยสุเทพ", "素贴山", "ドイステープ", "도이수텝", "дой сутхеп"],
  "chao phraya": ["เจ้าพระยา", "湄南河", "昭披耶河", "チャオプラヤー川", "짜오프라야강", "чаупхрая"],
  "floating market": ["ตลาดน้ำ", "水上市场", "水上市場", "수상시장", "수상 시장", "плавучий рынок"],
  "railway market": ["ตลาดร่มหุบ", "铁道市场", "鐵道市場", "線路市場", "기찻길 시장", "железнодорожный рынок"],
  temple: ["วัด", "寺庙", "寺廟", "寺院", "お寺", "寺", "사원", "절", "храм", "храмы", "храмов"],
  beach: ["ชายหาด", "หาด", "ทะเล", "海滩", "海灘", "沙滩", "ビーチ", "海辺", "해변", "바다", "пляж", "пляжи"],
  island: ["เกาะ", "岛屿", "島嶼", "岛", "島", "섬", "остров", "острова"],
  elephant: ["ช้าง", "大象", "象", "ゾウ", "코끼리", "слон", "слоны", "слонов"],
  market: ["ตลาด", "市场", "市場", "マーケット", "시장", "рынок"],
  "dinner cruise": ["ล่องเรือดินเนอร์", "晚餐游船", "ディナークルーズ", "디너 크루즈", "круиз с ужином"],
  cruise: ["ล่องเรือ", "游船", "遊船", "クルーズ", "크루즈", "круиз"],
  boat: ["เรือ", "船", "ボート", "보트", "лодка"],
  snorkeling: ["ดำน้ำตื้น", "ดูปะการัง", "浮潜", "浮潛", "シュノーケリング", "스노클링", "снорклинг", "snorkelling"],
  diving: ["ดำน้ำลึก", "ดำน้ำ", "潜水", "ダイビング", "다이빙", "дайвинг"],
  trekking: ["เดินป่า", "徒步", "トレッキング", "트레킹", "треккинг"],
  walking: ["เดินเที่ยว", "เดินชม", "步行", "街歩き", "도보", "пешая"],
  food: ["อาหาร", "ของกิน", "美食", "グルメ", "음식", "еда"],
  night: ["กลางคืน", "ยามค่ำคืน", "夜间", "夜", "ナイト", "야간", "ночной"],
  private: ["ส่วนตัว", "私人", "プライベート", "프라이빗", "индивидуальный"],
  "half day": ["ครึ่งวัน", "半日游", "半日遊", "半日", "반일", "полдня"],
  "full day": ["เต็มวัน", "หนึ่งวัน", "一日游", "一日遊", "日帰り", "종일", "на весь день", "one day"],
  tour: ["ทัวร์", "旅行团", "ツアー", "투어", "тур", "туры", "экскурсия", "экскурсии"],
};

const aliases = new Map(Object.entries(keywords).flatMap(([term, names]) =>
  names.map(name => [name, term] as const)
));

// Thai, Chinese and Japanese queries often have no spaces between keywords.
const patterns = [...aliases.keys()].sort((a, b) => b.length - a.length).map(name => {
  const literal = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (name === "วัด") return `(?<!จังห)${literal}`;
  return /^[a-zа-яё]/u.test(name) ? `(?<![a-zа-яё])${literal}(?![a-zа-яё])` : literal;
});
const pattern = new RegExp(patterns.join("|"), "gu");

// Expand indexed destinations only. A province search includes its towns,
// but a town search should not match every other town in the province.
const provinceRules: [string, RegExp][] = [
  ["chonburi", /\b(?:pattaya|bang saen|koh larn|jomtien)\b/],
  ["surat thani", /\bsamui\b/],
  ["krabi", /\bphi phi\b/],
  ["prachuap khiri khan", /\bhua hin\b/],
  ["samut songkhram", /\bamphawa\b/],
  ["chiang mai", /\bdoi suthep\b/],
  ["bangkok", /\bwat (?:arun|pho)\b/],
];

export function findTourProvinces(fields: string[]) {
  return provinceRules
    .filter(([, destination]) => fields.some(field => destination.test(field)))
    .map(([province]) => province);
}

// A connector between translated keywords shouldn't become a required Fuse token.
const connectors = new Set(["ใน", "ที่", "จังหวัด", "的", "の", "で", "に", "의", "에서", "в", "на", "из"]);

export function normalizeTourTerms(text: string) {
  const terms = text.toLowerCase().replace(pattern, match => ` ${aliases.get(match)} `)
    .trim().split(/\s+/);
  return terms.filter(term => !connectors.has(term)).join(" ");
}
