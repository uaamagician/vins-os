import type { AppId } from "./types";

export type Category = "工具" | "安全" | "娛樂";

export interface CatalogItem {
  id: AppId | `soon-${string}`;
  name: string;
  tagline: string;
  desc: string;
  category: Category;
  price: number;
  size: string;
  rating: number;
  tile: string;
  soon?: boolean;
}

export const CATALOG: CatalogItem[] = [
  {
    id: "viewer",
    name: "喵看圖",
    tagline: "可愛又好用的圖片檢視器",
    desc: "支援 PNG、JPG,可以逐張瀏覽、放大縮小,還能查看照片的詳細資料(拍攝時間、裝置、備註)。有時候,線索就藏在照片的資訊裡。",
    category: "工具",
    price: 0,
    size: "3.2 MB",
    rating: 4.8,
    tile: "from-[#b8e8ff] to-[#52b4ee]",
  },
  {
    id: "archive",
    name: "拉鍊精靈",
    tagline: "壓縮檔解壓縮小幫手",
    desc: "開啟 ZIP 壓縮檔、查看內容、輸入密碼解壓縮。收到來路不明的壓縮檔時,先看清楚裡面有什麼再解開。",
    category: "工具",
    price: 0,
    size: "1.8 MB",
    rating: 4.6,
    tile: "from-[#ffe6a0] to-[#e8a526]",
  },
  {
    id: "antivirus",
    name: "小盾防護",
    tagline: "即時防護 + 全機掃描",
    desc: "即時攔截惡意附件與木馬,也可以手動掃描整台電腦,把可疑檔案隔離起來。你做的事越踩線,越需要它。",
    category: "安全",
    price: 300,
    size: "24 MB",
    rating: 4.4,
    tile: "from-[#b9f0c8] to-[#2fb468]",
  },
  {
    id: "music",
    name: "Lofi 小站",
    tagline: "讀書、寫報告、發呆都適合",
    desc: "一整天的 Lofi 電台。聽完一首歌,心情大概會放鬆一點點。朋友推薦的歌單也會出現在這裡。",
    category: "娛樂",
    price: 0,
    size: "12 MB",
    rating: 4.9,
    tile: "from-[#ffc2e6] to-[#e260b4]",
  },
  {
    id: "monitor",
    name: "系統監視器",
    tagline: "看看電腦在偷偷做什麼",
    desc: "列出正在執行的程式、CPU 與網路用量。如果出現一個你不認得、又一直在往外傳資料的程式,就該找防毒軟體談談了。",
    category: "安全",
    price: 0,
    size: "2.1 MB",
    rating: 4.5,
    tile: "from-[#8b98bd] to-[#253049]",
  },
  {
    id: "pomodoro",
    name: "番茄鐘",
    tagline: "專心二十五分鐘",
    desc: "二十五分鐘專心、五分鐘休息,四輪之後休息久一點。報告寫不下去的時候,先只做一顆番茄就好。",
    category: "工具",
    price: 0,
    size: "0.6 MB",
    rating: 4.7,
    tile: "from-[#ff8a6b] to-[#e2402a]",
  },
  {
    id: "mines",
    name: "踩地雷",
    tagline: "九乘九,十顆雷",
    desc: "左鍵翻開、右鍵插旗,數字代表周圍有幾顆雷。第一下永遠不會踩到。",
    category: "娛樂",
    price: 0,
    size: "0.4 MB",
    rating: 4.8,
    tile: "from-[#d6dbe4] to-[#8a93a6]",
  },
  {
    id: "snake",
    name: "封包貪食蛇",
    tagline: "吃封包,別撞防火牆",
    desc: "方向鍵或 WASD 控制。吃到封包身體會變長、速度會變快;撞到牆或自己就結束。最高分會記下來。",
    category: "娛樂",
    price: 0,
    size: "0.8 MB",
    rating: 4.6,
    tile: "from-[#7ee07a] to-[#22943a]",
  },
  {
    id: "paint",
    name: "小畫家",
    tagline: "隨手畫一張",
    desc: "幾支粗細不同的筆、一組顏色和橡皮擦。畫好可以直接設成桌布,或存進資料夾。",
    category: "娛樂",
    price: 0,
    size: "1.2 MB",
    rating: 4.4,
    tile: "from-[#ff9ad0] to-[#d9409a]",
  },
];
