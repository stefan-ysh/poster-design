export type ScenarioKey =
  | "poster"
  | "launch"
  | "main"
  | "detail"
  | "banner";

export interface SizePreset {
  id: string;
  label: string;
  width: number;
  height: number;
  scenario: ScenarioKey;
  recommended?: boolean;
}

export interface ScenarioPreset {
  key: ScenarioKey;
  title: string;
  description: string;
  defaultSize: string;
}

export const SCENARIOS: ScenarioPreset[] = [
  {
    key: "poster",
    title: "宣传海报",
    description: "新品发布、活动预告、门店促销",
    defaultSize: "1080 x 1920",
  },
  {
    key: "launch",
    title: "产品发布",
    description: "产品核心卖点、配置与价格",
    defaultSize: "1200 x 1600",
  },
  {
    key: "main",
    title: "电商主图",
    description: "强对比主图、价格标签、卖点",
    defaultSize: "1000 x 1000",
  },
  {
    key: "detail",
    title: "详情页",
    description: "模块化布局，卖点分区展示",
    defaultSize: "750 x 5000",
  },
  {
    key: "banner",
    title: "Banners",
    description: "站内横幅、落地页首屏",
    defaultSize: "1920 x 480",
  },
];

export const SIZE_PRESETS: SizePreset[] = [
  { id: "poster-1080x1920", label: "宣传海报", width: 1080, height: 1920, scenario: "poster", recommended: true },
  { id: "launch-1200x1600", label: "产品发布", width: 1200, height: 1600, scenario: "launch", recommended: true },
  { id: "main-1000x1000", label: "淘宝主图", width: 1000, height: 1000, scenario: "main", recommended: true },
  { id: "detail-750x5000", label: "详情页", width: 750, height: 5000, scenario: "detail", recommended: true },
  { id: "banner-1920x480", label: "Banner", width: 1920, height: 480, scenario: "banner", recommended: true },
  { id: "banner-1200x300", label: "Banner", width: 1200, height: 300, scenario: "banner" },
  { id: "main-800x800", label: "淘宝主图", width: 800, height: 800, scenario: "main" },
  { id: "detail-750x3000", label: "移动端详情", width: 750, height: 3000, scenario: "detail" },
  { id: "poster-a4", label: "海报 A4", width: 2480, height: 3508, scenario: "poster" },
];
