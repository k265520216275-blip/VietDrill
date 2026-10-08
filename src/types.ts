export type RegionKey = 'mnpb' | 'dbsh' | 'btb' | 'ntb' | 'tn' | 'dnb' | 'dbscl';

export type DynastyKey = 'ly_tran' | 'le_so' | 'le_trung_hung' | 'nguyen' | 'the_ky_20' | 'dan_toc' | 'duong_dai';

export interface Structure {
  body: string;
  sleeves: string;
  collar: string;
  accessories: string;
}

export interface DosAndDonts {
  dos: string[];
  donts: string[];
}

export interface ProvinceCostume {
  id: string;
  provinceName: string;
  region: RegionKey;
  mergedFrom: string[];
  costumeName: string;
  era: string;
  dynastyGroup: DynastyKey;
  description: string;
  meaning: string;
  structure: Structure;
  dosAndDonts: DosAndDonts;
  imagePlaceholder: string;
  audioSample: string;
}

export interface RegionInfo {
  name: string;
  color: string;
  description?: string;
}

export interface PlaylistItem {
  id: string;
  title: string;
  note: string;
  src: string;
  scale: number[];
  tempo: number;
}

export type Language = 'vi' | 'en' | 'fr' | 'ja';

export interface GarmentPiece {
  id: string;
  name: string;
  category: 'outer' | 'inner' | 'bottom' | 'head' | 'accessory' | 'footwear';
  dynasty: DynastyKey;
  gender: 'female' | 'male' | 'unisex';
  formType: 'giao_linh' | 'nhat_binh' | 'ngu_than' | 'tu_than' | 'ba_ba' | 'cham' | 'thai' | 'hmong' | 'muong' | 'khmer' | 'ao_dai' | 'modern';
  colorHex: string;
  colorName: string;
  fiveElement: 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho';
  description: string;
  isRoyalOnly?: boolean;
  lapSide?: 'right_over_left' | 'left_over_right'; // hữu nhậm (đúng) vs tả nhậm (sai)
}

export interface RuleWarning {
  severity: 'error' | 'warning' | 'info';
  title: string;
  message: string;
  ruleCode: string;
}

export interface ForumPost {
  id: string;
  author: string;
  avatar: string;
  title: string;
  content: string;
  tag: string;
  likes: number;
  commentsCount: number;
  timeAgo: string;
  comments?: Array<{
    author: string;
    avatar: string;
    content: string;
    timeAgo: string;
  }>;
}

export interface EventPreset {
  id: string;
  title: string;
  era: string;
  description: string;
  recommendedCostume: string;
  outfitIds: {
    outer: string;
    inner: string;
    bottom: string;
    head: string;
    accessory: string;
    footwear: string;
  };
  etiquetteTip: string;
}
