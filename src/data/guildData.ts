export type GuildClass =
  | 'จอมเวทโค้ด'
  | 'นักออกแบบมายา'
  | 'ช่างกลนวัตกรรม'
  | 'นักเล่าเรื่องดิจิทัล';

export type GuildSubject =
  | 'วิทยาการคำนวณ'
  | 'ศิลปะดิจิทัล'
  | 'หุ่นยนต์และ IoT'
  | 'สื่อสร้างสรรค์';

export type AccentTone = 'gold' | 'violet' | 'blue';

export type QuestVisualType =
  | 'ui-interface'
  | 'game-engine'
  | 'iot-blueprint'
  | 'short-film'
  | 'network-shield'
  | 'motion-poster'
  | 'web-app'
  | 'sound-alchemy';

export interface QuestItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  xp: number;
  rank: 'S-Rank' | 'A-Rank' | 'B-Rank';
  mediaKind: 'ภาพผลงาน' | 'วิดีโอสาธิต' | 'ต้นแบบโต้ตอบ';
  visualType: QuestVisualType;
  visualAccent: AccentTone;
  tools: string[];
  completedDate: string;
  duration?: string;
  kudos: number;
  highlights: string[];
}

export interface StudentAdventurer {
  id: string;
  rollNo: string;
  fullName: string;
  nickname: string;
  rpgTitle: string;
  guildClass: GuildClass;
  classEn: string;
  subject: GuildSubject;
  grade: string;
  accent: AccentTone;
  avatar: string;
  bio: string;
  motto: string;
  baseKudos: number;
  stats: {
    creativity: number;
    coding: number;
    teamwork: number;
  };
  quests: QuestItem[];
}

export const GUILD_CLASSES: GuildClass[] = [
  'จอมเวทโค้ด',
  'นักออกแบบมายา',
  'ช่างกลนวัตกรรม',
  'นักเล่าเรื่องดิจิทัล',
];

export const GUILD_SUBJECTS: GuildSubject[] = [
  'วิทยาการคำนวณ',
  'ศิลปะดิจิทัล',
  'หุ่นยนต์และ IoT',
  'สื่อสร้างสรรค์',
];

/**
 * Calculates student Level directly from their completed portfolio quests.
 * Each completed quest grants +5 Levels, clearly tying progression to output.
 */
export function calculateStudentLevel(questCount: number): number {
  return questCount * 5;
}

export function getStudentTotalXp(student: StudentAdventurer): number {
  return student.quests.reduce((sum, quest) => sum + quest.xp, 0);
}

export function getStudentTotalKudos(
  student: StudentAdventurer,
  extraQuestKudos: Record<string, number>
): number {
  const questSum = student.quests.reduce(
    (sum, quest) => sum + quest.kudos + (extraQuestKudos[quest.id] ?? 0),
    0
  );
  return student.baseKudos + questSum;
}

export const INITIAL_STUDENTS: StudentAdventurer[] = [
  {
    id: 'stu-01',
    rollNo: 'เลขที่ 04',
    fullName: 'พีรพัฒน์ กิตติคุณ',
    nickname: 'ภัทร',
    rpgTitle: 'จอมเวทสถาปนิกโค้ด',
    guildClass: 'จอมเวทโค้ด',
    classEn: 'Code Mage',
    subject: 'วิทยาการคำนวณ',
    grade: 'ม.3/1',
    accent: 'violet',
    avatar: '/src/assets/images/avatar_code_architect_1796575088871.jpg',
    bio: 'ผู้หลงใหลในการออกแบบอัลกอริทึมและสร้างเว็บแอปพลิเคชันเพื่อแก้ปัญหาในโรงเรียน เปลี่ยนโจทย์ยากให้กลายเป็นโค้ดที่อ่านง่ายและทำงานไว',
    motto: 'ทุกบั๊กคือบอสที่รอให้เราปลดล็อกเลเวลถัดไป',
    baseKudos: 42,
    stats: {
      creativity: 86,
      coding: 98,
      teamwork: 89,
    },
    quests: [
      {
        id: 'q-pat-1',
        title: 'คัมภีร์จัดตารางเรียนอัตโนมัติ (ChronoSchedule)',
        subtitle: 'เว็บแอปพลิเคชันจัดตารางอ่านหนังสือสอบด้วยอัลกอริทึมจัดลำดับความสำคัญ',
        description:
          'พัฒนาเว็บแอป React และ TypeScript ที่ช่วยเพื่อนนักเรียนวางแผนทบทวนบทเรียนก่อนสอบ โดยคำนวณเวลาว่างและน้ำหนักความยากของแต่ละวิชา พร้อมส่งออกตารางเป็นไฟล์ภาพและแจ้งเตือนความคืบหน้า',
        xp: 1250,
        rank: 'S-Rank',
        mediaKind: 'ต้นแบบโต้ตอบ',
        visualType: 'web-app',
        visualAccent: 'violet',
        tools: ['React', 'TypeScript', 'Tailwind CSS'],
        completedDate: 'พฤศจิกายน 2569',
        kudos: 34,
        highlights: [
          'ลดเวลาวางแผนอ่านหนังสือของเพื่อนร่วมชั้นกว่า 60%',
          'รองรับโหมดจับเวลา Pomodoro ในตัว',
        ],
      },
      {
        id: 'q-pat-2',
        title: 'เขาวงกตเวทมนตร์ 2D (Pathfinder Arena)',
        subtitle: 'เกมจำลองการค้นหาเส้นทางสั้นที่สุดด้วย A* และ BFS',
        description:
          'สร้างเกมพัซเซิลบนเบราว์เซอร์ที่ให้ผู้เล่นวาดกำแพงเวทมนตร์แล้วเปรียบเทียบการทำงานของอัลกอริทึมค้นหาเส้นทางแบบเรียลไทม์ เพื่อใช้ประกอบการนำเสนอวิชาวิทยาการคำนวณ',
        xp: 1100,
        rank: 'S-Rank',
        mediaKind: 'วิดีโอสาธิต',
        visualType: 'game-engine',
        visualAccent: 'blue',
        tools: ['HTML5 Canvas', 'JavaScript', 'Algorithm'],
        completedDate: 'ตุลาคม 2569',
        duration: '01:48',
        kudos: 28,
        highlights: [
          'แสดงผลความเร็วในการค้นหา 60 เฟรมต่อวินาที',
          'ได้รับเลือกเป็นสื่อการสอนตัวอย่างประจำห้องเรียน',
        ],
      },
      {
        id: 'q-pat-3',
        title: 'บอทผู้ช่วยห้องสมุดโรงเรียน (LibraRune)',
        subtitle: 'ระบบสืบค้นหนังสือและตรวจสอบวันคืนหนังสือผ่านเว็บ',
        description:
          'ออกแบบระบบค้นหาหนังสือประจำห้องสมุดโรงเรียนพร้อมระบบแนะนำหนังสือตามความสนใจของนักเรียนระดับชั้น ม.ต้น ช่วยให้ค้นหาชั้นวางหนังสือได้ภายในไม่กี่วินาที',
        xp: 920,
        rank: 'A-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'web-app',
        visualAccent: 'gold',
        tools: ['Node.js', 'JSON Index', 'UI Design'],
        completedDate: 'กันยายน 2569',
        kudos: 19,
        highlights: [
          'รองรับการค้นหาทั้งชื่อเรื่อง ผู้แต่ง และหมวดหมู่ทศนิยมดิวอี้',
        ],
      },
      {
        id: 'q-pat-4',
        title: 'เครื่องคำนวณสถิติและกราฟวิทย์ (DataGrimoire)',
        subtitle: 'เครื่องมือวิเคราะห์ข้อมูลผลการทดลองวิทยาศาสตร์ ม.3',
        description:
          'เว็บช่วยคำนวณค่าเฉลี่ย ส่วนเบี่ยงเบนมาตรฐาน และพล็อตกราฟเส้นตรงพร้อมเส้นแนวโน้ม สำหรับสรุปผลแล็บวิชาวิทยาศาสตร์',
        xp: 840,
        rank: 'A-Rank',
        mediaKind: 'ต้นแบบโต้ตอบ',
        visualType: 'network-shield',
        visualAccent: 'violet',
        tools: ['TypeScript', 'SVG Charts', 'Math'],
        completedDate: 'สิงหาคม 2569',
        kudos: 14,
        highlights: ['นำเข้าข้อมูลจากไฟล์ CSV ได้ทันทีบนเบราว์เซอร์'],
      },
      {
        id: 'q-pat-5',
        title: 'พจนานุกรมคำศัพท์ไพธอนฉบับผู้เริ่มต้น',
        subtitle: 'เว็บการ์ดความรู้ภาษา Python พร้อมโจทย์ฝึกหัด 30 ข้อ',
        description:
          'รวบรวมไวยากรณ์พื้นฐานของภาษา Python ในรูปแบบแฟลชการ์ดและโจทย์สั้นๆ สำหรับรุ่นน้อง ม.1–ม.2 ที่เพิ่งเริ่มต้นเขียนโปรแกรม',
        xp: 750,
        rank: 'B-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'game-engine',
        visualAccent: 'gold',
        tools: ['Python', 'Markdown', 'CSS Grid'],
        completedDate: 'กรกฎาคม 2569',
        kudos: 11,
        highlights: ['มีตัวอย่างโค้ดและคำอธิบายทีละบรรทัดเป็นภาษาไทย'],
      },
    ],
  },
  {
    id: 'stu-02',
    rollNo: 'เลขที่ 11',
    fullName: 'ณัฐธิดา วัฒนากูล',
    nickname: 'มิ้นท์',
    rpgTitle: 'นักออกแบบสายฟ้า',
    guildClass: 'นักออกแบบมายา',
    classEn: 'Illusion Designer',
    subject: 'ศิลปะดิจิทัล',
    grade: 'ม.3/1',
    accent: 'blue',
    avatar: '/src/assets/images/avatar_lightning_designer_1796575084082.jpg',
    bio: 'นักออกแบบ UI/UX และภาพประกอบดิจิทัลที่เชื่อว่างานออกแบบที่ดีต้องทั้งสวยงามสะดุดตาและใช้งานง่ายสำหรับทุกคนในโรงเรียน',
    motto: 'หนึ่งเส้นสายที่ตั้งใจ สื่อความหมายได้มากกว่าพันคำ',
    baseKudos: 36,
    stats: {
      creativity: 97,
      coding: 79,
      teamwork: 92,
    },
    quests: [
      {
        id: 'q-mint-1',
        title: 'แอปพลิเคชันแผนที่นำทางโรงเรียน (CampusSpark UI)',
        subtitle: 'ชุดออกแบบอินเทอร์เฟซมือถือและป้ายสัญลักษณ์ภายในโรงเรียน',
        description:
          'ออกแบบต้นแบบแอปพลิเคชันนำทางอาคารเรียน ห้องปฏิบัติการ และจุดปฐมพยาบาลสำหรับนักเรียนใหม่และผู้ปกครองในวันเปิดบ้านวิชาการ โดยเน้นความคมชัดและการเข้าถึงง่าย',
        xp: 1200,
        rank: 'S-Rank',
        mediaKind: 'ต้นแบบโต้ตอบ',
        visualType: 'ui-interface',
        visualAccent: 'blue',
        tools: ['Figma', 'Design System', 'Prototyping'],
        completedDate: 'พฤศจิกายน 2569',
        kudos: 36,
        highlights: [
          'ครบชุดกว่า 24 หน้าจอพร้อมระบบไอคอนเฉพาะตัว',
          'ผ่านการทดสอบใช้งานจริงกับนักเรียนใหม่ 15 คน',
        ],
      },
      {
        id: 'q-mint-2',
        title: 'ชุดโปสเตอร์นิทรรศการวิทยาศาสตร์แห่งอนาคต',
        subtitle: 'งานออกแบบกราฟิกเคลื่อนไหวและสื่อประชาสัมพันธ์งานสัปดาห์วิทย์',
        description:
          'สร้างสรรค์โปสเตอร์หลักและโมชันกราฟิกสำหรับหน้าจอประชาสัมพันธ์งานสัปดาห์วิทยาศาสตร์ประจำปี ผสมผสานลายเส้นเรขาคณิตกับแสงนีออนสีฟ้าและทอง',
        xp: 1020,
        rank: 'S-Rank',
        mediaKind: 'วิดีโอสาธิต',
        visualType: 'motion-poster',
        visualAccent: 'gold',
        tools: ['Illustrator', 'After Effects', 'Typography'],
        completedDate: 'ตุลาคม 2569',
        duration: '00:45',
        kudos: 27,
        highlights: ['ได้รับรางวัลชนะเลิศการประกวดสื่อประชาสัมพันธ์ระดับมัธยมต้น'],
      },
      {
        id: 'q-mint-3',
        title: 'ชุดสติกเกอร์มาสคอตประจำห้อง ม.3/1',
        subtitle: 'ออกแบบคาแรกเตอร์จิบิ 16 ท่าทางสำหรับสื่อการเรียนรู้',
        description:
          'ออกแบบตัวละครมาสคอตจอมเวทประจำห้องเรียนสำหรับใช้บนสไลด์นำเสนอ บอร์ดข่าวสาร และคู่มือต้อนรับกิจกรรมชุมนุม',
        xp: 880,
        rank: 'A-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'ui-interface',
        visualAccent: 'violet',
        tools: ['Procreate', 'Character Design', 'Color Theory'],
        completedDate: 'กันยายน 2569',
        kudos: 21,
        highlights: ['ใช้งานจริงในสื่อประชาสัมพันธ์ของห้องตลอดภาคเรียน'],
      },
      {
        id: 'q-mint-4',
        title: 'อินโฟกราฟิกวัฏจักรพลังงานสะอาด',
        subtitle: 'แผนภาพความรู้แบบโต้ตอบสำหรับบอร์ดวิชาวิทยาศาสตร์',
        description:
          'ย่อยเนื้อหาพลังงานหมุนเวียนให้เข้าใจง่ายภายในแผ่นเดียว ด้วยลำดับการอ่านที่ชัดเจนและภาพประกอบไอโซเมตริกที่วาดเองทั้งหมด',
        xp: 810,
        rank: 'A-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'motion-poster',
        visualAccent: 'blue',
        tools: ['Figma', 'Vector Illustration', 'Information Design'],
        completedDate: 'สิงหาคม 2569',
        kudos: 15,
        highlights: ['จัดแสดงในนิทรรศการห้องเรียนสีเขียวประจำปี 2569'],
      },
      {
        id: 'q-mint-5',
        title: 'ชุดไอคอนอุปกรณ์ห้องแล็บ 40 ชิ้น',
        subtitle: 'คลังไอคอนเวกเตอร์ฟรีสำหรับเพื่อนร่วมชั้นนำไปทำสไลด์',
        description:
          'วาดชุดไอคอนอุปกรณ์วิทยาศาสตร์และคอมพิวเตอร์ขนาด 24px ให้มีน้ำหนักเส้นสม่ำเสมอ เพื่อแจกจ่ายเป็นทรัพยากรกลางของกิลด์',
        xp: 740,
        rank: 'B-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'ui-interface',
        visualAccent: 'gold',
        tools: ['SVG', 'Icon Grid', 'Figma'],
        completedDate: 'กรกฎาคม 2569',
        kudos: 12,
        highlights: ['เพื่อนในห้องนำไปใช้ประกอบสไลด์มากกว่า 18 ชิ้นงาน'],
      },
    ],
  },
  {
    id: 'stu-03',
    rollNo: 'เลขที่ 07',
    fullName: 'ธนกฤต ศิริโรจน์',
    nickname: 'กฤต',
    rpgTitle: 'ช่างกลผู้พิทักษ์รูน',
    guildClass: 'ช่างกลนวัตกรรม',
    classEn: 'Tech Artificer',
    subject: 'หุ่นยนต์และ IoT',
    grade: 'ม.3/1',
    accent: 'gold',
    avatar: '/src/assets/images/avatar_rune_artificer_1796575085880.jpg',
    bio: 'นักประดิษฐ์ประจำห้องแล็บหุ่นยนต์ ชอบต่อวงจรไมโครคอนโทรลเลอร์และผสานเซ็นเซอร์อัจฉริยะเข้ากับงานออกแบบโครงสร้าง 3 มิติ',
    motto: 'เครื่องจักรจะมีชีวิต เมื่อสร้างขึ้นเพื่อช่วยเหลือผู้คน',
    baseKudos: 34,
    stats: {
      creativity: 89,
      coding: 93,
      teamwork: 95,
    },
    quests: [
      {
        id: 'q-krit-1',
        title: 'โรงเรือนพฤกษาอัจฉริยะ (AetherGreen IoT)',
        subtitle: 'ระบบรดน้ำและควบคุมความชื้นแปลงผักโรงเรียนอัตโนมัติด้วย ESP32',
        description:
          'สร้างตู้ควบคุมพร้อมเซ็นเซอร์วัดความชื้นดิน อุณหภูมิ และความเข้มแสง เชื่อมต่อแดชบอร์ดแสดงผลบนเว็บและสั่งเปิดวาล์วพ่นหมอกอัตโนมัติเมื่อดินแห้งเกินเกณฑ์',
        xp: 1280,
        rank: 'S-Rank',
        mediaKind: 'วิดีโอสาธิต',
        visualType: 'iot-blueprint',
        visualAccent: 'gold',
        tools: ['ESP32', 'C++', 'MQTT Dashboard', '3D Printing'],
        completedDate: 'พฤศจิกายน 2569',
        duration: '02:15',
        kudos: 33,
        highlights: [
          'ประหยัดน้ำรดแปลงเกษตรโรงเรียนได้เฉลี่ย 38% ต่อสัปดาห์',
          'ผ่านเข้ารอบสุดท้ายการแข่งขันโครงงานสิ่งประดิษฐ์ระดับเขต',
        ],
      },
      {
        id: 'q-krit-2',
        title: 'หุ่นยนต์เดินตามเส้นกู้ภัย (RuneRover Mk.II)',
        subtitle: 'หุ่นยนต์อัตโนมัติหลบสิ่งกีดขวางและลำเลียงกล่องอุปกรณ์',
        description:
          'ออกแบบตัวถังเลเซอร์คัตและเขียนโค้ดควบคุม PID เพื่อให้หุ่นยนต์เคลื่อนที่ตามเส้นโค้งได้อย่างนุ่มนวล พร้อมแขนกลขนาดเล็กสำหรับหยิบจับวัตถุ',
        xp: 1080,
        rank: 'S-Rank',
        mediaKind: 'วิดีโอสาธิต',
        visualType: 'iot-blueprint',
        visualAccent: 'blue',
        tools: ['Arduino', 'PID Control', 'CAD 3D'],
        completedDate: 'ตุลาคม 2569',
        duration: '01:32',
        kudos: 26,
        highlights: ['ทำเวลาวิ่งครบสนามทดสอบเร็วที่สุดในระดับชั้น 24.6 วินาที'],
      },
      {
        id: 'q-krit-3',
        title: 'เครื่องตรวจวัดฝุ่น PM2.5 ประจำหน้าห้องเรียน',
        subtitle: 'สถานีวัดคุณภาพอากาศขนาดกะทัดรัดพร้อมจอแสดงผล OLED',
        description:
          'ประกอบกล่องวัดค่าฝุ่นขนาดเล็กติดตั้งหน้าห้อง ม.3/1 แสดงสถานะคุณภาพอากาศแบบเรียลไทม์พร้อมไฟสัญญาณแจ้งเตือนเมื่อค่าฝุ่นสูง',
        xp: 890,
        rank: 'A-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'iot-blueprint',
        visualAccent: 'violet',
        tools: ['PMS7003 Sensor', 'MicroPython', 'OLED Display'],
        completedDate: 'กันยายน 2569',
        kudos: 18,
        highlights: ['ใช้งานจริงหน้าห้องเรียนและบันทึกสถิติรายวันได้ต่อเนื่อง'],
      },
      {
        id: 'q-krit-4',
        title: 'ถังขยะคัดแยกอัตโนมัติ (SortGuard)',
        subtitle: 'ต้นแบบถังขยะตรวจจับขวดพลาสติกและกระป๋องโลหะ',
        description:
          'ใช้เซ็นเซอร์อินดักทีฟและอัลตราโซนิกแยกประเภทขยะรีไซเคิลอัตโนมัติ พร้อมนับจำนวนชิ้นเพื่อสะสมแต้มความดีของนักเรียน',
        xp: 790,
        rank: 'A-Rank',
        mediaKind: 'ต้นแบบโต้ตอบ',
        visualType: 'iot-blueprint',
        visualAccent: 'gold',
        tools: ['Servo Motor', 'Ultrasonic', 'Arduino Nano'],
        completedDate: 'สิงหาคม 2569',
        kudos: 15,
        highlights: ['แยกขยะโลหะและพลาสติกได้แม่นยำกว่า 90% ในการทดสอบ 100 ครั้ง'],
      },
    ],
  },
  {
    id: 'stu-04',
    rollNo: 'เลขที่ 19',
    fullName: 'ปวีณ์ธิดา เจริญสุข',
    nickname: 'แพร',
    rpgTitle: 'นักร่ายมนต์แห่งเรื่องราว',
    guildClass: 'นักเล่าเรื่องดิจิทัล',
    classEn: 'Digital Bard',
    subject: 'สื่อสร้างสรรค์',
    grade: 'ม.3/1',
    accent: 'violet',
    avatar: '/src/assets/images/avatar_chronicle_weaver_1796575087326.jpg',
    bio: 'นักตัดต่อวิดีโอ ผู้กำกับหนังสั้น และผู้จัดทำพอดแคสต์ประจำโรงเรียน ชอบถ่ายทอดเรื่องราวเล็กๆ รอบตัวให้กลายเป็นความทรงจำที่อบอุ่น',
    motto: 'เรื่องเล่าที่ดี จะจุดแสงสว่างในใจคนฟังได้เสมอ',
    baseKudos: 46,
    stats: {
      creativity: 96,
      coding: 74,
      teamwork: 98,
    },
    quests: [
      {
        id: 'q-prae-1',
        title: 'สารคดีสั้น: เสียงระฆังยามเช้าแห่งรั้วโรงเรียน',
        subtitle: 'ภาพยนตร์สารคดีความยาว 4 นาที เล่าชีวิตเบื้องหลังบุคลากรในโรงเรียน',
        description:
          'รับหน้าที่เขียนบท ถ่ายทำ และตัดต่อสารคดีสั้นถ่ายทอดมุมมองของภารโรง แม่ครัว และบรรณารักษ์ที่ดูแลนักเรียนทุกวัน พร้อมปรับสีภาพสไตล์ภาพยนตร์',
        xp: 1180,
        rank: 'S-Rank',
        mediaKind: 'วิดีโอสาธิต',
        visualType: 'short-film',
        visualAccent: 'violet',
        tools: ['DaVinci Resolve', 'Storyboarding', 'Sound Design'],
        completedDate: 'พฤศจิกายน 2569',
        duration: '04:12',
        kudos: 39,
        highlights: [
          'ฉายเปิดงานวันไหว้ครูและได้รับเสียงปรบมือทั้งหอประชุม',
          'มียอดรับชมบนช่องโรงเรียนกว่า 4,200 ครั้งภายในสัปดาห์แรก',
        ],
      },
      {
        id: 'q-prae-2',
        title: 'พอดแคสต์เยาวชน: ก้าวเล็กๆ ของคนช่างฝัน (EP.1–6)',
        subtitle: 'รายการเสียงสัมภาษณ์รุ่นพี่และครูแนะแนวเรื่องการค้นหาตัวเอง',
        description:
          'ผลิตรายการพอดแคสต์ 6 ตอนจบ ตั้งแต่การคิดหัวข้อ อัดเสียง ตัดต่อจังหวะ และออกแบบปกตอน เพื่อช่วยเพื่อน ม.3 เตรียมตัวเลือกสายการเรียนต่อ ม.ปลาย',
        xp: 980,
        rank: 'A-Rank',
        mediaKind: 'วิดีโอสาธิต',
        visualType: 'sound-alchemy',
        visualAccent: 'gold',
        tools: ['Audacity', 'Podcast Script', 'Audio Mixing'],
        completedDate: 'ตุลาคม 2569',
        duration: '12:30',
        kudos: 28,
        highlights: ['มีเพื่อนนักเรียนส่งคำถามร่วมรายการกว่า 80 คำถาม'],
      },
      {
        id: 'q-prae-3',
        title: 'แอนิเมชันสั้น: การเดินทางของหยดน้ำ',
        subtitle: 'โมชันสตอรีเทลลิงเพื่อการอนุรักษ์แหล่งน้ำชุมชน',
        description:
          'สร้างแอนิเมชัน 2 มิติความยาว 90 วินาที พร้อมพากย์เสียงและดนตรีประกอบเอง เล่าผลกระทบของขยะพลาสติกต่อคลองหน้าโรงเรียน',
        xp: 890,
        rank: 'A-Rank',
        mediaKind: 'วิดีโอสาธิต',
        visualType: 'short-film',
        visualAccent: 'blue',
        tools: ['CapCut Pro', '2D Motion', 'Voiceover'],
        completedDate: 'กันยายน 2569',
        duration: '01:30',
        kudos: 21,
        highlights: ['ได้รับรางวัลรองชนะเลิศอันดับ 1 สื่อสร้างสรรค์เพื่อสิ่งแวดล้อม'],
      },
      {
        id: 'q-prae-4',
        title: 'นิตยสารออนไลน์ประจำภาคเรียน (Guild Chronicle)',
        subtitle: 'อีบุ๊กรวมบทความ ภาพถ่ายกิจกรรม และบทสัมภาษณ์เพื่อนร่วมรุ่น',
        description:
          'เป็นบรรณาธิการหลักประสานงานทีมเขียน 6 คน จัดหน้าเลย์เอาต์และคัดเลือกภาพถ่ายบันทึกความทรงจำของห้อง ม.3/1',
        xp: 780,
        rank: 'B-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'motion-poster',
        visualAccent: 'violet',
        tools: ['Editorial Layout', 'Photography', 'Copywriting'],
        completedDate: 'สิงหาคม 2569',
        kudos: 16,
        highlights: ['รวมเรื่องราวครบทั้ง 36 หน้าในรูปแบบดิจิทัลอ่านง่าย'],
      },
    ],
  },
  {
    id: 'stu-05',
    rollNo: 'เลขที่ 14',
    fullName: 'ศุภกร มณีรัตน์',
    nickname: 'ภีม',
    rpgTitle: 'อัศวินเครือข่ายแสง',
    guildClass: 'จอมเวทโค้ด',
    classEn: 'Code Mage',
    subject: 'วิทยาการคำนวณ',
    grade: 'ม.3/1',
    accent: 'blue',
    avatar: '/src/assets/images/avatar_aether_sentinel_1796575086106.jpg',
    bio: 'ผู้เชี่ยวชาญด้านความปลอดภัยไซเบอร์ระดับเยาวชนและการจำลองระบบเครือข่าย ชอบสร้างเกมฝึกทักษะรู้เท่าทันภัยออนไลน์ให้เพื่อนและครอบครัว',
    motto: 'เกราะที่แข็งแกร่งที่สุดในโลกดิจิทัล คือความรู้เท่าทัน',
    baseKudos: 29,
    stats: {
      creativity: 83,
      coding: 94,
      teamwork: 87,
    },
    quests: [
      {
        id: 'q-peem-1',
        title: 'เกมจำลองจับโป๊ะลิงก์ปลอม (PhishShield Quest)',
        subtitle: 'เกมโต้ตอบฝึกแยกแยะอีเมลและข้อความหลอกลวงสำหรับนักเรียน',
        description:
          'พัฒนาเกมจำลองสถานการณ์ 12 ด่านที่ให้ผู้เล่นตรวจสอบข้อความ SMS และเว็บไซต์จำลอง พร้อมสรุปจุดสังเกตความเสี่ยงและคะแนนเกราะป้องกันไซเบอร์',
        xp: 1180,
        rank: 'S-Rank',
        mediaKind: 'ต้นแบบโต้ตอบ',
        visualType: 'network-shield',
        visualAccent: 'blue',
        tools: ['React', 'Cybersecurity', 'Gamification'],
        completedDate: 'พฤศจิกายน 2569',
        kudos: 31,
        highlights: [
          'ถูกนำไปใช้จัดเวิร์กชอปรู้เท่าทันสื่อให้นักเรียน ม.1 กว่า 120 คน',
        ],
      },
      {
        id: 'q-peem-2',
        title: 'เครื่องทดสอบความแข็งแกร่งรหัสผ่าน (RuneLock Lab)',
        subtitle: 'เว็บสาธิตหลักการเข้ารหัสและวิธีตั้งรหัสผ่านที่ปลอดภัย',
        description:
          'สร้างห้องทดลองบนหน้าเว็บที่คำนวณเวลาประมาณการในการเดารหัสผ่านแบบออฟไลน์ พร้อมแสดงหลักการ Hash และแนะนำวิธีตั้ง Passphrase ที่จำง่ายแต่ปลอดภัยสูง',
        xp: 1020,
        rank: 'A-Rank',
        mediaKind: 'ต้นแบบโต้ตอบ',
        visualType: 'network-shield',
        visualAccent: 'gold',
        tools: ['TypeScript', 'Web Crypto API', 'Security UX'],
        completedDate: 'ตุลาคม 2569',
        kudos: 22,
        highlights: ['ประมวลผลฝั่งเบราว์เซอร์ทั้งหมด ไม่มีการส่งข้อมูลออกภายนอก'],
      },
      {
        id: 'q-peem-3',
        title: 'แผนภาพจำลองการเดินทางของแพ็กเก็ตข้อมูล',
        subtitle: 'สื่อโต้ตอบอธิบายโปรโตคอล HTTP และ DNS สำหรับห้องเรียน',
        description:
          'สร้างแผนภาพแอนิเมชันจำลองเส้นทางของข้อมูลตั้งแต่กดเข้าเว็บไซต์จนถึงเซิร์ฟเวอร์ ช่วยให้เพื่อนเห็นภาพการทำงานของอินเทอร์เน็ตชัดเจนขึ้น',
        xp: 920,
        rank: 'A-Rank',
        mediaKind: 'วิดีโอสาธิต',
        visualType: 'web-app',
        visualAccent: 'violet',
        tools: ['SVG Animation', 'Networking', 'JavaScript'],
        completedDate: 'กันยายน 2569',
        duration: '01:20',
        kudos: 17,
        highlights: ['กดหยุดดูคำอธิบายทีละขั้นตอนของ DNS, TCP และ TLS ได้'],
      },
    ],
  },
  {
    id: 'stu-06',
    rollNo: 'เลขที่ 23',
    fullName: 'กัญญาวีร์ ลิ้มประเสริฐ',
    nickname: 'ข้าวปุ้น',
    rpgTitle: 'นักปรุงยามิติศิลป์',
    guildClass: 'นักออกแบบมายา',
    classEn: 'Illusion Designer',
    subject: 'ศิลปะดิจิทัล',
    grade: 'ม.3/1',
    accent: 'gold',
    avatar: '/src/assets/images/avatar_chroma_alchemist_1796575088503.jpg',
    bio: 'ศิลปินดิจิทัลและนักทดลองด้านสีสัน ผสมผสานลายไทยร่วมสมัยเข้ากับงานศิลปะแฟนตาซีและงานออกแบบบรรจุภัณฑ์เพื่อชุมชน',
    motto: 'สีสันที่ลงตัวคือเวทมนตร์ที่จับต้องได้ด้วยสายตา',
    baseKudos: 31,
    stats: {
      creativity: 95,
      coding: 80,
      teamwork: 91,
    },
    quests: [
      {
        id: 'q-kp-1',
        title: 'ชุดภาพประกอบนิทานพื้นบ้านมิติใหม่ (Siam Arcana)',
        subtitle: 'ซีรีส์ภาพวาดดิจิทัล 8 ภาพ ผสานลวดลายไทยกับแสงแฟนตาซี',
        description:
          'ตีความตัวละครและฉากจากวรรณคดีไทยในมุมมองร่วมสมัย ใช้โทนสีน้ำเงินเข้มตัดทองและม่วงประกายดาว เพื่อจัดแสดงในแกลเลอรีออนไลน์ของโรงเรียน',
        xp: 1140,
        rank: 'S-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'motion-poster',
        visualAccent: 'gold',
        tools: ['Digital Painting', 'Lighting Study', 'Thai Pattern'],
        completedDate: 'พฤศจิกายน 2569',
        kudos: 35,
        highlights: [
          'ได้รับคัดเลือกจัดแสดงในนิทรรศการศิลปะเยาวชนระดับจังหวัด',
        ],
      },
      {
        id: 'q-kp-2',
        title: 'บรรจุภัณฑ์ขนมพื้นบ้านชุมชน (Heritage Box)',
        subtitle: 'โครงงานออกแบบอัตลักษณ์และกล่องของฝากสำหรับวิสาหกิจชุมชนใกล้โรงเรียน',
        description:
          'ลงพื้นที่สัมภาษณ์ป้าๆ ผู้ทำขนมในชุมชนแล้วออกแบบกล่องกระดาษรักษ์โลกพร้อมลวดลายที่เล่าเรื่องวัตถุดิบท้องถิ่น ช่วยเพิ่มความน่าสนใจให้สินค้าชุมชน',
        xp: 980,
        rank: 'A-Rank',
        mediaKind: 'ภาพผลงาน',
        visualType: 'ui-interface',
        visualAccent: 'violet',
        tools: ['Packaging Design', 'Illustrator', '3D Mockup'],
        completedDate: 'ตุลาคม 2569',
        kudos: 25,
        highlights: ['ผลิตต้นแบบจริงส่งมอบให้กลุ่มแม่บ้านทดลองจำหน่ายในงานตลาดนัด'],
      },
      {
        id: 'q-kp-3',
        title: 'เครื่องปรุงชุดสีประจำอารมณ์ (Chroma Potion Palette)',
        subtitle: 'เว็บสุ่มและจับคู่โทนสีพร้อมตรวจสอบความต่างระดับสี (Contrast)',
        description:
          'ร่วมเขียนเว็บเครื่องมือขนาดเล็กช่วยเพื่อนเลือกชุดสีสำหรับงานนำเสนอ พร้อมตรวจค่าคอนทราสต์ให้ตัวหนังสืออ่านชัดบนหน้าจอโปรเจกเตอร์',
        xp: 890,
        rank: 'A-Rank',
        mediaKind: 'ต้นแบบโต้ตอบ',
        visualType: 'sound-alchemy',
        visualAccent: 'blue',
        tools: ['HTML/CSS', 'Color Contrast', 'JavaScript'],
        completedDate: 'กันยายน 2569',
        kudos: 19,
        highlights: ['คัดลอกรหัสสี HEX ไปใช้ใน Canva และ Figma ได้ในคลิกเดียว'],
      },
    ],
  },
];
