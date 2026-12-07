export type AvatarId = 'boy' | 'girl' | 'robot' | 'wizard';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type ZoneId = 'atrium' | 'cyber' | 'botanical' | 'art' | 'cosmic';

export type ArtworkKind =
  | 'solar-greenhouse'
  | 'thai-myth-art'
  | 'ai-sign-language'
  | 'micro-game'
  | 'eco-packaging'
  | 'space-soundscape';

export type BoothMediaType =
  | 'artwork'
  | 'image'
  | 'infographic'
  | 'video'
  | 'website'
  | 'document';

export interface ZoneDefinition {
  id: ZoneId;
  nameTh: string;
  nameEn: string;
  shortLabel: string;
  accent: string;
  bgTint: string;
  bounds: { x1: number; y1: number; x2: number; y2: number }; // in tiles
  warpPoint: { x: number; y: number }; // in pixels
}

export interface GallerySettings {
  exhibitionTitle: string;
  subjectName: string;
  classroomLabel: string;
  subtitle: string;
  leftSignLabel: string;
  rightSignLabel: string;
  bgmTitle?: string;
  bgmUrl?: string;
  published: boolean;
}

export interface BoothSlot {
  slotIndex: number;
  zoneId: ZoneId;
  label: string;
  tileX: number;
  tileY: number;
  widthTiles: number;
  heightTiles: number;
}

export interface AvatarPreset {
  id: AvatarId;
  label: string;
  role: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  hairOrHead: string;
  skinColor: string;
}

export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PropItem {
  id: string;
  kind:
    | 'plant'
    | 'bookshelf'
    | 'bench'
    | 'signpost'
    | 'pillar'
    | 'fountain'
    | 'server'
    | 'easel'
    | 'pond'
    | 'speaker'
    | 'wall_segment';
  tileX: number;
  tileY: number;
  widthTiles: number;
  heightTiles: number;
  label?: string;
  accent?: string;
}

export interface ExhibitionBooth {
  id: string;
  boothCode: string;
  slotIndex: number;
  tileX: number;
  tileY: number;
  widthTiles: number;
  heightTiles: number;
  auraColor: string;
  title: string;
  category: string;
  studentName: string;
  studentNickname: string;
  studentClass: string;
  studentAvatar: AvatarId;
  concept: string;
  description: string;
  tools: string[];
  artworkKind: ArtworkKind;
  imageUrl: string;
  mediaType?: BoothMediaType;
  mediaUrl?: string;
  externalLink?: string;
  published: boolean;
  initialLikes: number;
  createdBy?: string;
  isFromCloud?: boolean;
}

export const TILE_SIZE = 48;
export const MAP_COLS = 42;
export const MAP_ROWS = 28;
export const WORLD_WIDTH = MAP_COLS * TILE_SIZE; // 2016
export const WORLD_HEIGHT = MAP_ROWS * TILE_SIZE; // 1344

// Spawn right in front of the Central Starlight Atrium fountain
export const PLAYER_SPAWN = {
  x: 21 * TILE_SIZE,
  y: 16.5 * TILE_SIZE,
};

export const GALLERY_ZONES: ZoneDefinition[] = [
  {
    id: 'atrium',
    nameTh: 'โถงกลางแห่งดวงดาว',
    nameEn: 'Starlight Grand Atrium',
    shortLabel: 'โถงกลาง',
    accent: '#EAB949',
    bgTint: '#161724',
    bounds: { x1: 16, y1: 10, x2: 26, y2: 19 },
    warpPoint: { x: 21 * TILE_SIZE, y: 16.5 * TILE_SIZE },
  },
  {
    id: 'cyber',
    nameTh: 'โซนวิศวกรรมและโลกโค้ด',
    nameEn: 'Cyber & Code Observatory',
    shortLabel: 'โซนโค้ด & AI',
    accent: '#38BDF8',
    bgTint: '#0C1629',
    bounds: { x1: 1, y1: 2, x2: 19, y2: 13 },
    warpPoint: { x: 14.2 * TILE_SIZE, y: 10.6 * TILE_SIZE },
  },
  {
    id: 'botanical',
    nameTh: 'โซนเรือนกระจกและธรรมชาติ',
    nameEn: 'Botanical Eco Conservatory',
    shortLabel: 'โซนเรือนกระจก',
    accent: '#34D399',
    bgTint: '#0F221C',
    bounds: { x1: 23, y1: 2, x2: 41, y2: 13 },
    warpPoint: { x: 27.8 * TILE_SIZE, y: 10.6 * TILE_SIZE },
  },
  {
    id: 'art',
    nameTh: 'โซนหอศิลป์และวรรณศิลป์',
    nameEn: 'Royal Art & Heritage Salon',
    shortLabel: 'โซนหอศิลป์',
    accent: '#F59E0B',
    bgTint: '#251814',
    bounds: { x1: 1, y1: 15, x2: 19, y2: 27 },
    warpPoint: { x: 14.2 * TILE_SIZE, y: 18.4 * TILE_SIZE },
  },
  {
    id: 'cosmic',
    nameTh: 'โซนดนตรีและจักรวาล',
    nameEn: 'Cosmic Sound & Media Lounge',
    shortLabel: 'โซนดนตรี & สื่อ',
    accent: '#A78BFA',
    bgTint: '#16102A',
    bounds: { x1: 23, y1: 15, x2: 41, y2: 27 },
    warpPoint: { x: 27.8 * TILE_SIZE, y: 18.4 * TILE_SIZE },
  },
];

export function detectZoneAt(px: number, py: number): ZoneDefinition {
  const tx = px / TILE_SIZE;
  const ty = py / TILE_SIZE;

  // Check Central Starlight Atrium first so the central hub takes precedence
  const atrium = GALLERY_ZONES[0];
  if (
    tx >= atrium.bounds.x1 &&
    tx <= atrium.bounds.x2 &&
    ty >= atrium.bounds.y1 &&
    ty <= atrium.bounds.y2
  ) {
    return atrium;
  }

  for (let i = 1; i < GALLERY_ZONES.length; i++) {
    const z = GALLERY_ZONES[i];
    if (tx >= z.bounds.x1 && tx <= z.bounds.x2 && ty >= z.bounds.y1 && ty <= z.bounds.y2) {
      return z;
    }
  }
  return atrium;
}

export const DEFAULT_GALLERY_SETTINGS: GallerySettings = {
  exhibitionTitle: 'หอศิลป์นิทรรศการนักเรียน ม.3/1',
  subjectName: 'วิทยาการคำนวณและนวัตกรรม',
  classroomLabel: 'ม.3/1',
  subtitle:
    'เดินสำรวจหอศิลป์แฟนตาซีทั้ง 4 โซน ตั้งแต่ห้องแล็บโค้ด สวนเรือนกระจก แกลเลอรีศิลปะ จนถึงเลานจ์เสียงแห่งจักรวาล',
  leftSignLabel: 'โซนซ้าย · โค้ด & หอศิลป์',
  rightSignLabel: 'โซนขวา · เรือนกระจก & ดนตรี',
  bgmTitle: '',
  bgmUrl: '',
  published: true,
};

// 12 spacious exhibition slots distributed evenly across all 4 themed zones (3 per zone!)
export const BOOTH_SLOTS: BoothSlot[] = [
  // Cyber & Code Observatory (North-West)
  { slotIndex: 0, zoneId: 'cyber', label: 'โซนโค้ด & AI · บูธซ้ายบน', tileX: 3.2, tileY: 4.2, widthTiles: 3.0, heightTiles: 1.9 },
  { slotIndex: 1, zoneId: 'cyber', label: 'โซนโค้ด & AI · บูธกลางบน', tileX: 8.6, tileY: 4.2, widthTiles: 3.0, heightTiles: 1.9 },
  { slotIndex: 2, zoneId: 'cyber', label: 'โซนโค้ด & AI · บูธล่าง', tileX: 4.5, tileY: 9.2, widthTiles: 3.0, heightTiles: 1.9 },

  // Botanical Eco Conservatory (North-East)
  { slotIndex: 3, zoneId: 'botanical', label: 'โซนเรือนกระจก · บูธกลางบน', tileX: 29.8, tileY: 4.2, widthTiles: 3.0, heightTiles: 1.9 },
  { slotIndex: 4, zoneId: 'botanical', label: 'โซนเรือนกระจก · บูธขวาบน', tileX: 35.6, tileY: 4.2, widthTiles: 3.0, heightTiles: 1.9 },
  { slotIndex: 5, zoneId: 'botanical', label: 'โซนเรือนกระจก · บูธริมสระ', tileX: 34.4, tileY: 9.2, widthTiles: 3.0, heightTiles: 1.9 },

  // Royal Art & Heritage Salon (South-West)
  { slotIndex: 6, zoneId: 'art', label: 'โซนหอศิลป์ · บูธกลาง', tileX: 4.2, tileY: 18.2, widthTiles: 3.0, heightTiles: 1.9 },
  { slotIndex: 7, zoneId: 'art', label: 'โซนหอศิลป์ · บูธโถงใน', tileX: 9.8, tileY: 18.2, widthTiles: 3.0, heightTiles: 1.9 },
  { slotIndex: 8, zoneId: 'art', label: 'โซนหอศิลป์ · บูธระเบียงล่าง', tileX: 6.5, tileY: 23.0, widthTiles: 3.0, heightTiles: 1.9 },

  // Cosmic Sound & Media Lounge (South-East)
  { slotIndex: 9, zoneId: 'cosmic', label: 'โซนดนตรี & สื่อ · บูธเวที', tileX: 30.2, tileY: 18.2, widthTiles: 3.0, heightTiles: 1.9 },
  { slotIndex: 10, zoneId: 'cosmic', label: 'โซนดนตรี & สื่อ · บูธขวา', tileX: 35.8, tileY: 18.2, widthTiles: 3.0, heightTiles: 1.9 },
  { slotIndex: 11, zoneId: 'cosmic', label: 'โซนดนตรี & สื่อ · บูธเลานจ์ล่าง', tileX: 32.5, tileY: 23.0, widthTiles: 3.0, heightTiles: 1.9 },
];

export const ARTWORK_KIND_LABELS: Record<ArtworkKind, string> = {
  'solar-greenhouse': 'โรงเรือนอัจฉริยะ / IoT',
  'thai-myth-art': 'จิตรกรรมดิจิทัล / ลายไทยแฟนตาซี',
  'ai-sign-language': 'ปัญญาประดิษฐ์ / เว็บแอปพลิเคชัน',
  'micro-game': 'เกม 2 มิติ / สิ่งแวดล้อม',
  'eco-packaging': 'นวัตกรรม / ออกแบบบรรจุภัณฑ์',
  'space-soundscape': 'สื่อสร้างสรรค์ / ดนตรีและอวกาศ',
};

export const MEDIA_TYPE_OPTIONS: {
  value: BoothMediaType;
  label: string;
  shortLabel: string;
  placeholder: string;
}[] = [
  {
    value: 'image',
    label: 'ภาพถ่าย / ภาพผลงาน (PNG, JPG, Google Drive)',
    shortLabel: 'ภาพผลงาน',
    placeholder: 'วางลิงก์รูปภาพ หรือลิงก์ Google Drive (แชร์สาธารณะ)',
  },
  {
    value: 'infographic',
    label: 'อินโฟกราฟิก / โปสเตอร์ / Canva',
    shortLabel: 'อินโฟกราฟิก',
    placeholder: 'วางลิงก์ภาพอินโฟกราฟิก, Google Drive หรือลิงก์ Canva',
  },
  {
    value: 'video',
    label: 'วิดีโอผลงาน (YouTube, Google Drive, MP4)',
    shortLabel: 'วิดีโอ',
    placeholder: 'วางลิงก์ YouTube, Google Drive Video หรือไฟล์ .mp4',
  },
  {
    value: 'website',
    label: 'เว็บไซต์ / เว็บแอป / เกม Scratch',
    shortLabel: 'เว็บไซต์',
    placeholder: 'วางลิงก์เว็บไซต์ เช่น https://...vercel.app หรือ Scratch',
  },
  {
    value: 'document',
    label: 'สไลด์นำเสนอ / PDF / เอกสาร',
    shortLabel: 'เอกสาร / สไลด์',
    placeholder: 'วางลิงก์ Google Slides, Google Drive PDF หรือไฟล์ .pdf',
  },
  {
    value: 'artwork',
    label: 'ใช้ภาพเวกเตอร์ในตัว (ไม่ต้องวางลิงก์)',
    shortLabel: 'ภาพเวกเตอร์',
    placeholder: 'เว้นว่างไว้เพื่อแสดงภาพเวกเตอร์ในตัวของระบบ',
  },
];

export const AURA_COLOR_OPTIONS = [
  { hex: '#38BDF8', label: 'ฟ้าเรืองแสง' },
  { hex: '#EAB949', label: 'ทองอร่าม' },
  { hex: '#A78BFA', label: 'ม่วงเวทมนตร์' },
  { hex: '#34D399', label: 'เขียวมรกต' },
  { hex: '#F472B6', label: 'ชมพูคริสตัล' },
  { hex: '#60A5FA', label: 'น้ำเงินอวกาศ' },
];

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'boy',
    label: 'นักเรียนชาย',
    role: 'นักสำรวจสายโค้ด',
    primaryColor: '#2563EB',
    secondaryColor: '#1E293B',
    accentColor: '#38BDF8',
    hairOrHead: '#1E1B2E',
    skinColor: '#F3C7A0',
  },
  {
    id: 'girl',
    label: 'นักเรียนหญิง',
    role: 'นักออกแบบสร้างสรรค์',
    primaryColor: '#DB2777',
    secondaryColor: '#312E81',
    accentColor: '#F9A8D4',
    hairOrHead: '#2B1B2E',
    skinColor: '#F6CFB0',
  },
  {
    id: 'robot',
    label: 'หุ่นยนต์',
    role: 'ผู้ช่วยอัจฉริยะ',
    primaryColor: '#0EA5E9',
    secondaryColor: '#334155',
    accentColor: '#FACC15',
    hairOrHead: '#94A3B8',
    skinColor: '#CBD5E1',
  },
  {
    id: 'wizard',
    label: 'พ่อมด',
    role: 'จอมเวทแห่งนิทรรศการ',
    primaryColor: '#7C3AED',
    secondaryColor: '#1E1B4B',
    accentColor: '#EAB949',
    hairOrHead: '#4C1D95',
    skinColor: '#F2C6A0',
  },
];

function createDefaultBooth(
  slotIndex: number,
  rest: Omit<ExhibitionBooth, 'slotIndex' | 'tileX' | 'tileY' | 'widthTiles' | 'heightTiles'>
): ExhibitionBooth {
  const slot = BOOTH_SLOTS[slotIndex];
  return {
    ...rest,
    slotIndex,
    tileX: slot.tileX,
    tileY: slot.tileY,
    widthTiles: slot.widthTiles,
    heightTiles: slot.heightTiles,
  };
}

// Distributed across all 4 themed zones so every wing rewards exploration!
export const EXHIBITION_BOOTHS: ExhibitionBooth[] = [
  createDefaultBooth(0, {
    id: 'booth-3',
    boothCode: 'บูธ 01',
    auraColor: '#A78BFA',
    title: 'เว็บแปลภาษามือเบื้องต้นผ่านกล้อง',
    category: 'ปัญญาประดิษฐ์และเว็บ',
    studentName: 'พีรพัฒน์ กิตติคุณ',
    studentNickname: 'ภัทร',
    studentClass: 'ม.3/1',
    studentAvatar: 'wizard',
    concept: 'ลดช่องว่างการสื่อสารในโรงเรียนด้วยเทคโนโลยีตรวจจับท่ามือบนเบราว์เซอร์',
    description:
      'เว็บแอปพลิเคชันที่ตรวจจับตำแหน่งนิ้วมือแบบเรียลไทม์เพื่อแปลคำทักทายและคำศัพท์ที่ใช้บ่อยในห้องเรียนกว่า 25 คำเป็นข้อความภาษาไทยและเสียงพูด ช่วยให้เพื่อนนักเรียนทุกคนเริ่มต้นเรียนรู้ภาษามือไทยได้สนุกขึ้น',
    tools: ['TypeScript', 'Computer Vision', 'Web Speech API'],
    artworkKind: 'ai-sign-language',
    imageUrl: '',
    published: true,
    initialLikes: 42,
  }),
  createDefaultBooth(1, {
    id: 'booth-4',
    boothCode: 'บูธ 02',
    auraColor: '#38BDF8',
    title: 'เกมพัซเซิลพิทักษ์คลองชุมชน (EcoQuest 2D)',
    category: 'พัฒนาเกมและแอนิเมชัน',
    studentName: 'ศุภกร มณีรัตน์',
    studentNickname: 'ภีม',
    studentClass: 'ม.3/1',
    studentAvatar: 'boy',
    concept: 'เรียนรู้การคัดแยกขยะและการบำบัดน้ำเสียผ่านเกมผจญภัยพิกเซลอาร์ต',
    description:
      'เกม 2 มิติที่ผู้เล่นรับบทอาสาสมัครฟื้นฟูคลองหน้าโรงเรียน ต้องวางแผนเก็บขยะรีไซเคิลและสร้างบ่อบำบัดชีวภาพให้ทันก่อนน้ำขึ้น พร้อมสอดแทรกเกร็ดความรู้สิ่งแวดล้อมหลังจบแต่ละด่าน',
    tools: ['HTML5 Canvas', 'Pixel Art', 'Game Logic'],
    artworkKind: 'micro-game',
    imageUrl: '',
    published: true,
    initialLikes: 31,
  }),
  createDefaultBooth(3, {
    id: 'booth-1',
    boothCode: 'บูธ 03',
    auraColor: '#34D399',
    title: 'โรงเรือนอัจฉริยะพลังงานแสงอาทิตย์',
    category: 'หุ่นยนต์และ IoT',
    studentName: 'ธนกฤต ศิริโรจน์',
    studentNickname: 'กฤต',
    studentClass: 'ม.3/1',
    studentAvatar: 'robot',
    concept: 'เกษตรแม่นยำขนาดย่อมสำหรับแปลงผักโรงเรียนที่ทำงานได้เองตลอด 24 ชั่วโมง',
    description:
      'ระบบควบคุมความชื้นดิน อุณหภูมิ และแสงสว่างด้วยบอร์ด ESP32 ร่วมกับแผงโซลาร์เซลล์ขนาดเล็ก เมื่อดินแห้งเกินค่าที่กำหนด ระบบจะเปิดวาล์วพ่นหมอกอัตโนมัติและส่งข้อมูลขึ้นแดชบอร์ดให้ดูแลได้จากระยะไกล ช่วยประหยัดน้ำได้กว่า 38% ต่อสัปดาห์',
    tools: ['ESP32', 'Soil Sensor', 'Solar Panel', 'MicroPython'],
    artworkKind: 'solar-greenhouse',
    imageUrl: '',
    published: true,
    initialLikes: 28,
  }),
  createDefaultBooth(4, {
    id: 'booth-5',
    boothCode: 'บูธ 04',
    auraColor: '#F472B6',
    title: 'บรรจุภัณฑ์ขนมพื้นบ้านจากเยื่อกาบกล้วย',
    category: 'นวัตกรรมและงานออกแบบ',
    studentName: 'ณัฐธิดา วัฒนากูล',
    studentNickname: 'มิ้นท์',
    studentClass: 'ม.3/1',
    studentAvatar: 'girl',
    concept: 'ออกแบบกล่องของฝากย่อยสลายได้ 100% เพิ่มมูลค่าให้วิสาหกิจชุมชน',
    description:
      'ร่วมลงพื้นที่กับกลุ่มแม่บ้านพัฒนาบรรจุภัณฑ์พับไร้กาวจากกระดาษเยื่อธรรมชาติ พร้อมออกแบบลวดลายกราฟิกและคิวอาร์โค้ดเล่าเรื่องราวสูตรขนมโบราณ ช่วยลดการใช้กล่องพลาสติกในงานตลาดนัดโรงเรียน',
    tools: ['Packaging Design', 'Eco Materials', 'Vector Graphic'],
    artworkKind: 'eco-packaging',
    imageUrl: '',
    published: true,
    initialLikes: 29,
  }),
  createDefaultBooth(6, {
    id: 'booth-2',
    boothCode: 'บูธ 05',
    auraColor: '#EAB949',
    title: 'จิตรกรรมดิจิทัล: นิทานแสงดาวแห่งสยาม',
    category: 'ศิลปะดิจิทัล',
    studentName: 'กัญญาวีร์ ลิ้มประเสริฐ',
    studentNickname: 'ข้าวปุ้น',
    studentClass: 'ม.3/1',
    studentAvatar: 'girl',
    concept: 'ตีความวรรณคดีและลายไทยดั้งเดิมผ่านแสงสีแฟนตาซีร่วมสมัย',
    description:
      'ชุดภาพวาดดิจิทัล 8 ภาพที่ผสานลวดลายกนกและสถาปัตยกรรมไทยเข้ากับโทนสีค่ำคืนและกลุ่มดาว เพื่อชวนเพื่อนวัยรุ่นกลับมาสนุกกับเรื่องเล่าพื้นบ้านในมุมมองใหม่ที่เข้าถึงง่ายและเต็มไปด้วยจินตนาการ',
    tools: ['Procreate', 'Digital Painting', 'Color Theory'],
    artworkKind: 'thai-myth-art',
    imageUrl: '',
    published: true,
    initialLikes: 35,
  }),
  createDefaultBooth(9, {
    id: 'booth-6',
    boothCode: 'บูธ 06',
    auraColor: '#A78BFA',
    title: 'นิทรรศการเสียงแห่งระบบสุริยะ (Cosmic Audio)',
    category: 'สื่อสร้างสรรค์และดนตรี',
    studentName: 'ปวีณ์ธิดา เจริญสุข',
    studentNickname: 'แพร',
    studentClass: 'ม.3/1',
    studentAvatar: 'wizard',
    concept: 'แปลงข้อมูลความถี่วงโคจรดาวเคราะห์ให้กลายเป็นบทเพลงและภาพคลื่นเสียง',
    description:
      'โปรเจกต์สื่อผสมที่นำอัตราส่วนคาบการโคจรของดาวเคราะห์มาแต่งเป็นทำนองดนตรีแอมเบียนต์ประกอบคำบรรยายพอดแคสต์สั้น เพื่อให้ผู้ฟังสัมผัสความกว้างใหญ่ของอวกาศผ่านทั้งสายตาและการได้ยิน',
    tools: ['Sound Design', 'Web Audio', 'Storytelling'],
    artworkKind: 'space-soundscape',
    imageUrl: '',
    published: true,
    initialLikes: 33,
  }),
];

export function buildGalleryProps(settings: GallerySettings): PropItem[] {
  return [
    // --- Architectural Divider Walls separating the 4 themed wings with wide grand archways ---
    // Vertical north divider between Cyber (left) & Botanical (right) with central pass-through
    { id: 'wall-n1', kind: 'wall_segment', tileX: 20.5, tileY: 2.0, widthTiles: 1.0, heightTiles: 7.2 },
    // Vertical south divider between Art (left) & Cosmic (right)
    { id: 'wall-s1', kind: 'wall_segment', tileX: 20.5, tileY: 20.2, widthTiles: 1.0, heightTiles: 6.5 },
    // Horizontal west divider between Cyber (top) & Art (bottom) with wide archway at x: 10..15
    { id: 'wall-w1', kind: 'wall_segment', tileX: 1.0, tileY: 13.6, widthTiles: 8.4, heightTiles: 1.0 },
    // Horizontal east divider between Botanical (top) & Cosmic (bottom) with wide archway at x: 27..32
    { id: 'wall-e1', kind: 'wall_segment', tileX: 32.6, tileY: 13.6, widthTiles: 8.4, heightTiles: 1.0 },

    // --- Center Starlight Atrium Centerpiece Fountain ---
    { id: 'atrium-fountain', kind: 'fountain', tileX: 19.6, tileY: 12.6, widthTiles: 2.8, heightTiles: 2.6 },

    // Atrium Pillars framing the 4 zone entrances
    { id: 'pillar-nw', kind: 'pillar', tileX: 16.2, tileY: 10.6, widthTiles: 0.9, heightTiles: 0.9 },
    { id: 'pillar-ne', kind: 'pillar', tileX: 24.9, tileY: 10.6, widthTiles: 0.9, heightTiles: 0.9 },
    { id: 'pillar-sw', kind: 'pillar', tileX: 16.2, tileY: 17.6, widthTiles: 0.9, heightTiles: 0.9 },
    { id: 'pillar-se', kind: 'pillar', tileX: 24.9, tileY: 17.6, widthTiles: 0.9, heightTiles: 0.9 },

    // Directional Signposts in Central Atrium
    {
      id: 'sign-left',
      kind: 'signpost',
      tileX: 17.8,
      tileY: 16.5,
      widthTiles: 1,
      heightTiles: 1,
      label: settings.leftSignLabel,
    },
    {
      id: 'sign-right',
      kind: 'signpost',
      tileX: 23.2,
      tileY: 16.5,
      widthTiles: 1,
      heightTiles: 1,
      label: settings.rightSignLabel,
    },

    // --- Zone 1: Cyber & Code Observatory Decor (NW) ---
    { id: 'cyber-server-1', kind: 'server', tileX: 1.4, tileY: 2.2, widthTiles: 1.2, heightTiles: 1.3, accent: '#38BDF8' },
    { id: 'cyber-server-2', kind: 'server', tileX: 14.5, tileY: 2.2, widthTiles: 1.2, heightTiles: 1.3, accent: '#A78BFA' },
    { id: 'cyber-shelf', kind: 'bookshelf', tileX: 16.6, tileY: 2.0, widthTiles: 2.6, heightTiles: 1.1 },
    { id: 'cyber-bench', kind: 'bench', tileX: 9.8, tileY: 9.8, widthTiles: 2.2, heightTiles: 1 },

    // --- Zone 2: Botanical Eco Conservatory Decor (NE) ---
    { id: 'bot-pond', kind: 'pond', tileX: 24.5, tileY: 4.5, widthTiles: 3.6, heightTiles: 3.2 },
    { id: 'bot-plant-1', kind: 'plant', tileX: 23.2, tileY: 2.2, widthTiles: 1, heightTiles: 1 },
    { id: 'bot-plant-2', kind: 'plant', tileX: 39.6, tileY: 2.2, widthTiles: 1, heightTiles: 1 },
    { id: 'bot-plant-3', kind: 'plant', tileX: 39.6, tileY: 11.4, widthTiles: 1, heightTiles: 1 },
    { id: 'bot-plant-4', kind: 'plant', tileX: 29.2, tileY: 10.6, widthTiles: 1, heightTiles: 1 },

    // --- Zone 3: Royal Art & Heritage Salon Decor (SW) ---
    { id: 'art-easel-1', kind: 'easel', tileX: 1.8, tileY: 16.2, widthTiles: 1.1, heightTiles: 1.2 },
    { id: 'art-easel-2', kind: 'easel', tileX: 1.8, tileY: 23.6, widthTiles: 1.1, heightTiles: 1.2 },
    { id: 'art-shelf', kind: 'bookshelf', tileX: 14.2, tileY: 25.0, widthTiles: 2.6, heightTiles: 1.1 },
    { id: 'art-bench', kind: 'bench', tileX: 11.8, tileY: 23.2, widthTiles: 2.2, heightTiles: 1 },
    { id: 'art-plant', kind: 'plant', tileX: 18.6, tileY: 25.0, widthTiles: 1, heightTiles: 1 },

    // --- Zone 4: Cosmic Sound & Media Lounge Decor (SE) ---
    { id: 'cosmic-speaker-1', kind: 'speaker', tileX: 25.0, tileY: 16.0, widthTiles: 1.2, heightTiles: 1.2 },
    { id: 'cosmic-speaker-2', kind: 'speaker', tileX: 39.4, tileY: 16.0, widthTiles: 1.2, heightTiles: 1.2 },
    { id: 'cosmic-bench', kind: 'bench', tileX: 26.2, tileY: 23.2, widthTiles: 2.4, heightTiles: 1 },
    { id: 'cosmic-plant', kind: 'plant', tileX: 39.4, tileY: 24.8, widthTiles: 1, heightTiles: 1 },
    { id: 'cosmic-server', kind: 'server', tileX: 23.2, tileY: 24.8, widthTiles: 1.2, heightTiles: 1.3, accent: '#A78BFA' },
  ];
}

export function buildCollisionBoxes(
  booths: ExhibitionBooth[],
  props: PropItem[]
): RectBox[] {
  const boxes: RectBox[] = [
    // Perimeter walls
    { x: 0, y: 0, w: WORLD_WIDTH, h: TILE_SIZE * 1.9 },
    { x: 0, y: WORLD_HEIGHT - TILE_SIZE * 0.9, w: WORLD_WIDTH, h: TILE_SIZE },
    { x: 0, y: 0, w: TILE_SIZE * 0.9, h: WORLD_HEIGHT },
    { x: WORLD_WIDTH - TILE_SIZE * 0.9, y: 0, w: TILE_SIZE, h: WORLD_HEIGHT },
  ];

  for (const booth of booths) {
    boxes.push({
      x: booth.tileX * TILE_SIZE + 6,
      y: booth.tileY * TILE_SIZE + 8,
      w: booth.widthTiles * TILE_SIZE - 12,
      h: booth.heightTiles * TILE_SIZE - 14,
    });
  }

  for (const prop of props) {
    const padX = prop.kind === 'wall_segment' ? 2 : 6;
    const padY = prop.kind === 'wall_segment' ? 2 : 10;
    boxes.push({
      x: prop.tileX * TILE_SIZE + padX,
      y: prop.tileY * TILE_SIZE + padY,
      w: prop.widthTiles * TILE_SIZE - padX * 2,
      h: prop.heightTiles * TILE_SIZE - padY - 4,
    });
  }

  return boxes;
}

export function getBoothCenter(booth: ExhibitionBooth): { x: number; y: number } {
  return {
    x: (booth.tileX + booth.widthTiles / 2) * TILE_SIZE,
    y: (booth.tileY + booth.heightTiles / 2) * TILE_SIZE,
  };
}
