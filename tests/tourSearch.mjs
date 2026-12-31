import assert from "node:assert/strict";
import { createTourSearch } from "../app/lib/tourSearch";

const tours = [
  { title: "Temple Tour", place_location: "Bangkok", tid: "CTG-101", itinerary: ["Wat Arun"], price: 2500 },
  { title: "Phuket Beach", price: 2600 },
  { title: "Chiang Mai Elephant Sanctuary" },
  { title: "Chiang Rai Temple" },
  { title: "ตลาดน้ำอัมพวา", place_location: "สมุทรสงคราม" },
  { title: "Krabi Adventure", itinerary: ["ดำน้ำตื้น"] },
  { title: "Private Tour", place_location: "Bangkok", description: "Grand Palace" },
];

const search = createTourSearch(tours);
const cases = [
  [0, ["Bangkok temple", "วัดกรุงเทพ", "วัดในกรุงเทพฯ", "曼谷寺庙", "曼谷的寺廟", "バンコクの寺院",
    "방콕 사원", "Храмы Бангкока", "храмы в Бангкоке", "Bangkokk วัด", "วัดอรุณ", "CTG-101", "กรุงเทพ 2,500"]],
  [1, ["ชายหาดภูเก็ต", "普吉岛海滩", "プーケットビーチ", "푸켓 해변", "пляж Пхукет", "海灘 Phuket"]],
  [2, ["เชียงใหม่", "ช้างเชียงใหม่", "จังหวัดเชียงใหม่", "清迈大象", "chiang-mai"]],
  [3, ["清莱", "วัดเชียงราย"]],
  [4, ["floating market", "水上市場", "ตลาดน้ำอัมพวา"]],
  [5, ["snorkeling", "ดำน้ำตื้น", "甲米浮潜"]],
  [6, ["曼谷大皇宫", "พระบรมมหาราชวัง", "왕궁 방콕"]],
];
for (const [i, queries] of cases) {
  for (const query of queries) assert.equal(search(query)[0], tours[i], query);
}
for (const query of ["", "   ", "CTG-102", "ภูเก็ต 2500", "เชียงใหม่ วัด", "unknownxyz"]) {
  assert.deepEqual(search(query), [], query);
}
const byProvince = createTourSearch([
  { title: "Beach trip", place_location: "Pattaya" },
  { title: "บางแสน" },
  { title: "Island tour", itinerary: ["Koh Larn"] },
  { title: "Jomtien" },
  { title: "Phuket Beach" },
  { title: "เกาะสมุย" },
  { title: "Phi Phi Islands" },
  { title: "หัวหิน" },
  { title: "ตลาดน้ำอัมพวา" },
]);
for (const term of ["จังหวัดชลบุรี", "Chon Buri", "Chonburi", "春武里", "チョンブリー", "촌부리", "Чонбури"]) {
  assert.deepEqual(byProvince(term).map(t => t.title).sort(),
    ["Beach trip", "Island tour", "Jomtien", "บางแสน"], term);
}
for (const [term, title] of [
  ["พัทยา", "Beach trip"], ["ชลบุรี beach", "Beach trip"], ["สุราษฎร์ธานี", "เกาะสมุย"],
  ["กระบี่", "Phi Phi Islands"], ["ประจวบ", "หัวหิน"], ["สมุทรสงคราม", "ตลาดน้ำอัมพวา"],
]) {
  assert.deepEqual(byProvince(term).map(t => t.title), [title], term);
}
console.log("Multilingual tour search passed");
