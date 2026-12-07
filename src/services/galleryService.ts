import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
  storage,
} from '../firebase';
import {
  BOOTH_SLOTS,
  DEFAULT_GALLERY_SETTINGS,
  EXHIBITION_BOOTHS,
  type ArtworkKind,
  type AvatarId,
  type BoothMediaType,
  type ExhibitionBooth,
  type GallerySettings,
} from '../data/galleryData';

const VALID_AVATARS: AvatarId[] = ['boy', 'girl', 'robot', 'wizard'];
const VALID_ARTWORKS: ArtworkKind[] = [
  'solar-greenhouse',
  'thai-myth-art',
  'ai-sign-language',
  'micro-game',
  'eco-packaging',
  'space-soundscape',
];
const VALID_MEDIA_TYPES: BoothMediaType[] = [
  'artwork',
  'image',
  'infographic',
  'video',
  'website',
  'document',
];

export interface BoothDraftInput {
  id?: string;
  boothCode: string;
  slotIndex: number;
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
  mediaType: BoothMediaType;
  mediaUrl: string;
  externalLink: string;
  published: boolean;
}

function clampString(val: string, maxLen: number, fallback = ''): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function sanitizeHexColor(hex: string): string {
  const trimmed = hex.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '#EAB949';
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim().slice(0, 500);
  if (!trimmed) return '';
  return /^https:\/\/.+/.test(trimmed) ? trimmed : '';
}

function sanitizeTools(tools: string[]): string[] {
  return tools
    .map((t) => t.trim().slice(0, 40))
    .filter((t) => t.length > 0)
    .slice(0, 8);
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchGallerySettings(): Promise<GallerySettings> {
  const path = 'gallerySettings/main';
  try {
    const snap = await getDoc(doc(db, 'gallerySettings', 'main'));
    if (!snap.exists()) {
      return DEFAULT_GALLERY_SETTINGS;
    }
    const data = snap.data();
    return {
      exhibitionTitle:
        typeof data.exhibitionTitle === 'string'
          ? data.exhibitionTitle
          : DEFAULT_GALLERY_SETTINGS.exhibitionTitle,
      subjectName:
        typeof data.subjectName === 'string'
          ? data.subjectName
          : DEFAULT_GALLERY_SETTINGS.subjectName,
      classroomLabel:
        typeof data.classroomLabel === 'string'
          ? data.classroomLabel
          : DEFAULT_GALLERY_SETTINGS.classroomLabel,
      subtitle:
        typeof data.subtitle === 'string' ? data.subtitle : DEFAULT_GALLERY_SETTINGS.subtitle,
      leftSignLabel:
        typeof data.leftSignLabel === 'string'
          ? data.leftSignLabel
          : DEFAULT_GALLERY_SETTINGS.leftSignLabel,
      rightSignLabel:
        typeof data.rightSignLabel === 'string'
          ? data.rightSignLabel
          : DEFAULT_GALLERY_SETTINGS.rightSignLabel,
      bgmTitle: typeof data.bgmTitle === 'string' ? data.bgmTitle : '',
      bgmUrl: typeof data.bgmUrl === 'string' ? data.bgmUrl : '',
      published: typeof data.published === 'boolean' ? data.published : true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveGallerySettings(
  settings: GallerySettings,
  uid: string
): Promise<void> {
  const path = 'gallerySettings/main';
  const payload = {
    exhibitionTitle: clampString(
      settings.exhibitionTitle,
      80,
      DEFAULT_GALLERY_SETTINGS.exhibitionTitle
    ),
    subjectName: clampString(settings.subjectName, 80, DEFAULT_GALLERY_SETTINGS.subjectName),
    classroomLabel: clampString(
      settings.classroomLabel,
      40,
      DEFAULT_GALLERY_SETTINGS.classroomLabel
    ),
    subtitle: clampString(settings.subtitle, 200, DEFAULT_GALLERY_SETTINGS.subtitle),
    leftSignLabel: clampString(
      settings.leftSignLabel,
      40,
      DEFAULT_GALLERY_SETTINGS.leftSignLabel
    ),
    rightSignLabel: clampString(
      settings.rightSignLabel,
      40,
      DEFAULT_GALLERY_SETTINGS.rightSignLabel
    ),
    bgmTitle: clampString(settings.bgmTitle ?? '', 80, ''),
    bgmUrl: sanitizeImageUrl(settings.bgmUrl ?? ''),
    published: true,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'gallerySettings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function mapFirestoreDocToBooth(id: string, data: Record<string, unknown>): ExhibitionBooth {
  const slotIndexRaw = typeof data.slotIndex === 'number' ? data.slotIndex : 0;
  const slotIndex = Math.max(0, Math.min(BOOTH_SLOTS.length - 1, Math.floor(slotIndexRaw)));
  const slot = BOOTH_SLOTS[slotIndex];

  const studentAvatar = VALID_AVATARS.includes(data.studentAvatar as AvatarId)
    ? (data.studentAvatar as AvatarId)
    : 'boy';

  const artworkKind = VALID_ARTWORKS.includes(data.artworkKind as ArtworkKind)
    ? (data.artworkKind as ArtworkKind)
    : 'solar-greenhouse';

  const tools = Array.isArray(data.tools)
    ? data.tools.filter((t): t is string => typeof t === 'string').slice(0, 8)
    : [];

  const mediaType = VALID_MEDIA_TYPES.includes(data.mediaType as BoothMediaType)
    ? (data.mediaType as BoothMediaType)
    : typeof data.imageUrl === 'string' && data.imageUrl.trim().length > 0
    ? 'image'
    : 'artwork';

  return {
    id,
    boothCode: typeof data.boothCode === 'string' ? data.boothCode : `บูธ ${slotIndex + 1}`,
    slotIndex,
    tileX: slot.tileX,
    tileY: slot.tileY,
    widthTiles: slot.widthTiles,
    heightTiles: slot.heightTiles,
    auraColor: typeof data.auraColor === 'string' ? data.auraColor : '#EAB949',
    title: typeof data.title === 'string' ? data.title : 'ผลงานนักเรียน',
    category: typeof data.category === 'string' ? data.category : 'โครงงานสร้างสรรค์',
    studentName: typeof data.studentName === 'string' ? data.studentName : 'นักเรียน',
    studentNickname: typeof data.studentNickname === 'string' ? data.studentNickname : '-',
    studentClass: typeof data.studentClass === 'string' ? data.studentClass : 'ม.3/1',
    studentAvatar,
    concept: typeof data.concept === 'string' ? data.concept : '',
    description: typeof data.description === 'string' ? data.description : '',
    tools,
    artworkKind,
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    mediaType,
    mediaUrl: typeof data.mediaUrl === 'string' ? data.mediaUrl : '',
    externalLink: typeof data.externalLink === 'string' ? data.externalLink : '',
    published: typeof data.published === 'boolean' ? data.published : true,
    initialLikes: typeof data.likesCount === 'number' ? data.likesCount : 0,
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
    isFromCloud: true,
  };
}

export function subscribeToBooths(
  isAdmin: boolean,
  onData: (booths: ExhibitionBooth[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'booths';
  const boothsCol = collection(db, path);
  const q = isAdmin
    ? query(boothsCol, limit(12))
    : query(boothsCol, where('published', '==', true), limit(12));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapFirestoreDocToBooth(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.slotIndex - b.slotIndex);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveBooth(
  input: BoothDraftInput,
  existing: ExhibitionBooth | null,
  uid: string
): Promise<string> {
  const boothId =
    existing?.id && existing.isFromCloud
      ? existing.id
      : `booth_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const slotIndex = Math.max(0, Math.min(BOOTH_SLOTS.length - 1, Math.floor(input.slotIndex)));
  const cleanFields = {
    boothCode: clampString(input.boothCode, 20, `บูธ ${String(slotIndex + 1).padStart(2, '0')}`),
    slotIndex,
    auraColor: sanitizeHexColor(input.auraColor),
    title: clampString(input.title, 100, 'ผลงานนักเรียนใหม่'),
    category: clampString(input.category, 60, 'วิทยาการคำนวณ'),
    studentName: clampString(input.studentName, 80, 'นักเรียน'),
    studentNickname: clampString(input.studentNickname, 30, 'ผู้สร้าง'),
    studentClass: clampString(input.studentClass, 30, 'ม.3/1'),
    studentAvatar: VALID_AVATARS.includes(input.studentAvatar) ? input.studentAvatar : 'boy',
    concept: clampString(input.concept, 200, 'ผลงานการเรียนรู้สร้างสรรค์'),
    description: clampString(input.description, 1000, 'รายละเอียดผลงานนักเรียน'),
    tools: sanitizeTools(input.tools),
    artworkKind: VALID_ARTWORKS.includes(input.artworkKind)
      ? input.artworkKind
      : 'solar-greenhouse',
    imageUrl: sanitizeImageUrl(input.imageUrl),
    mediaType: VALID_MEDIA_TYPES.includes(input.mediaType) ? input.mediaType : 'artwork',
    mediaUrl: sanitizeImageUrl(input.mediaUrl),
    externalLink: sanitizeImageUrl(input.externalLink),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };

  const docPath = `booths/${boothId}`;
  try {
    if (existing?.isFromCloud) {
      await updateDoc(doc(db, 'booths', boothId), cleanFields);
    } else {
      await setDoc(doc(db, 'booths', boothId), {
        ...cleanFields,
        likesCount: existing?.initialLikes ?? 0,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    return boothId;
  } catch (error) {
    handleFirestoreError(
      error,
      existing?.isFromCloud ? OperationType.UPDATE : OperationType.CREATE,
      docPath
    );
  }
}

export async function removeBooth(boothId: string): Promise<void> {
  const docPath = `booths/${boothId}`;
  try {
    await deleteDoc(doc(db, 'booths', boothId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function seedInitialExhibitionData(uid: string): Promise<void> {
  const path = 'booths';
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'gallerySettings', 'main'), {
      ...DEFAULT_GALLERY_SETTINGS,
      published: true,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });

    for (const booth of EXHIBITION_BOOTHS) {
      batch.set(doc(db, 'booths', booth.id), {
        boothCode: booth.boothCode,
        slotIndex: booth.slotIndex,
        auraColor: booth.auraColor,
        title: booth.title,
        category: booth.category,
        studentName: booth.studentName,
        studentNickname: booth.studentNickname,
        studentClass: booth.studentClass,
        studentAvatar: booth.studentAvatar,
        concept: booth.concept,
        description: booth.description,
        tools: booth.tools.slice(0, 8),
        artworkKind: booth.artworkKind,
        imageUrl: booth.imageUrl,
        published: true,
        likesCount: booth.initialLikes,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkUserLikedBooth(boothId: string, uid: string): Promise<boolean> {
  const path = `booths/${boothId}/likes/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'booths', boothId, 'likes', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function likeBoothAtomic(boothId: string, uid: string): Promise<void> {
  const path = `booths/${boothId}/likes/${uid}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'booths', boothId, 'likes', uid), {
      userId: uid,
      boothId,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'booths', boothId), {
      likesCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function uploadBoothMediaFile(
  file: File,
  uid: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const maxBytes = 25 * 1024 * 1024; // 25 MB limit
  if (file.size > maxBytes) {
    throw new Error('ไฟล์มีขนาดเกิน 25 MB กรุณาอัปโหลดลง Google Drive หรือ YouTube แล้วนำลิงก์มาวางแทน');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storageRef = ref(storage, `booths/${uid}/${Date.now()}_${safeName}`);

  return new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || undefined,
    });

    task.on(
      'state_changed',
      (snap) => {
        if (snap.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => {
        reject(err);
      },
      () => {
        void getDownloadURL(task.snapshot.ref).then(resolve).catch(reject);
      }
    );
  });
}
