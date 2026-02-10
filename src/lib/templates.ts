import type { ScenarioKey } from "./presets";

export type TemplateTone = "minimal" | "commerce";
export type TemplateStyle = "minimal" | "commerce" | "tech" | "brand" | "festival";

export interface TemplateBlock {
  id: string;
  type: "title" | "subtitle" | "date" | "cta" | "qr" | "badge" | "image" | "text" | "shape" | "icon";
  label?: string;
  content?: string;
  hint?: string;
  locked?: boolean;
  hidden?: boolean;
  image?: {
    fit?: "cover" | "contain";
    scale?: number;
    offsetX?: number;
    offsetY?: number;
  };
  icon?: {
    name?: string;
    svg?: string;
    color?: string;
    strokeWidth?: number;
  };
  qr?: {
    mode?: "text" | "url" | "email" | "phone" | "sms" | "wifi" | "event";
    text?: string;
    email?: string;
    subject?: string;
    body?: string;
    phone?: string;
    smsBody?: string;
    wifiSsid?: string;
    wifiPassword?: string;
    wifiEncryption?: "WPA" | "WEP" | "nopass";
    wifiHidden?: boolean;
    eventTitle?: string;
    eventLocation?: string;
    eventStart?: string;
    eventEnd?: string;
    eventDescription?: string;
    fgColor?: string;
    bgColor?: string;
    padding?: number;
    size?: number;
    ecc?: "L" | "M" | "Q" | "H";
    transparentBg?: boolean;
    centerIcon?: string;
    centerIconColor?: string;
    centerIconScale?: number;
    centerIconBackground?: string;
    centerIconBackgroundEnabled?: boolean;
  };
  layout?: {
    x: number;
    y: number;
    w: number;
    h: number;
    fontSize?: number;
    fontWeight?: number;
    lineHeight?: number;
    letterSpacing?: number;
    rotate?: number;
    zIndex?: number;
    align?: "left" | "center" | "right";
    color?: string;
    background?: string;
    bgMode?: "none" | "solid" | "gradient";
    bgColor?: string;
    bgGradientFrom?: string;
    bgGradientTo?: string;
    bgGradientAngle?: number;
    bgGradientStop?: number;
    bgImage?: string;
    bgImageFit?: "cover" | "contain";
    bgImagePosX?: number;
    bgImagePosY?: number;
    radius?: number;
    strokeColor?: string;
    strokeWidth?: number;
    shadowColor?: string;
    shadowBlur?: number;
    shadowOffsetX?: number;
    shadowOffsetY?: number;
    shadowOpacity?: number;
    opacity?: number;
    blur?: number;
    brightness?: number;
    contrast?: number;
    saturation?: number;
  };
}

export interface PosterTemplate {
  id: string;
  name: string;
  tone: TemplateTone;
  scenario: ScenarioKey;
  style: TemplateStyle;
  aspect: "portrait" | "square" | "landscape" | "long";
  size: { width: number; height: number };
  palette: string[];
  blocks: TemplateBlock[];
}

export const TEMPLATES: PosterTemplate[] = [
  {
    id: "poster-minimal-01",
    name: "极简发布",
    tone: "minimal",
    scenario: "poster",
    style: "minimal",
    aspect: "portrait",
    size: { width: 1080, height: 1920 },
    palette: ["var(--muted)", "var(--foreground)", "var(--primary)"],
    blocks: [
      { id: "title", type: "title", content: "新品发布会", layout: { x: 80, y: 120, w: 600, h: 80, fontSize: 56, fontWeight: 700, color: "var(--foreground)" } },
      { id: "subtitle", type: "subtitle", content: "更轻 · 更快 · 更强", layout: { x: 80, y: 220, w: 800, h: 80, fontSize: 40, fontWeight: 600, color: "var(--foreground)" } },
      { id: "date", type: "date", content: "03.20 19:30", layout: { x: 80, y: 330, w: 220, h: 40, fontSize: 20, color: "var(--muted-foreground)" } },
      { id: "cta", type: "cta", content: "立即预约", layout: { x: 80, y: 420, w: 180, h: 52, fontSize: 18, fontWeight: 600, color: "var(--primary-foreground)", background: "var(--primary)", radius: 24, align: "center" } },
      { id: "qr", type: "qr", hint: "扫码预约", layout: { x: 820, y: 420, w: 160, h: 160 } },
    ],
  },
  {
    id: "poster-commerce-01",
    name: "电商冲击",
    tone: "commerce",
    scenario: "poster",
    style: "commerce",
    aspect: "portrait",
    size: { width: 1080, height: 1920 },
    palette: ["var(--muted)", "var(--primary)", "var(--accent-2)"],
    blocks: [
      { id: "title", type: "title", content: "限时新品", layout: { x: 80, y: 120, w: 520, h: 80, fontSize: 56, fontWeight: 700, color: "var(--accent-2)" } },
      { id: "subtitle", type: "subtitle", content: "3 大升级 · 直降 20%", layout: { x: 80, y: 220, w: 800, h: 80, fontSize: 38, fontWeight: 600, color: "var(--foreground)" } },
      { id: "date", type: "date", content: "03.20-03.22", layout: { x: 80, y: 320, w: 260, h: 40, fontSize: 20, color: "var(--muted-foreground)" } },
      { id: "cta", type: "cta", content: "立即抢购", layout: { x: 80, y: 420, w: 200, h: 52, fontSize: 18, fontWeight: 700, color: "var(--primary-foreground)", background: "var(--accent-2)", radius: 24, align: "center" } },
      { id: "qr", type: "qr", hint: "扫码下单", layout: { x: 820, y: 420, w: 160, h: 160 } },
      { id: "badge", type: "badge", content: "新品", layout: { x: 820, y: 120, w: 120, h: 44, fontSize: 16, fontWeight: 700, color: "var(--primary-foreground)", background: "var(--primary)", radius: 14, align: "center" } },
    ],
  },
  {
    id: "launch-minimal-01",
    name: "产品发布会",
    tone: "minimal",
    scenario: "launch",
    style: "brand",
    aspect: "portrait",
    size: { width: 1200, height: 1600 },
    palette: ["var(--muted)", "var(--foreground)", "var(--primary)"],
    blocks: [
      { id: "title", type: "title", content: "PRO X", layout: { x: 90, y: 140, w: 600, h: 80, fontSize: 64, fontWeight: 700, color: "var(--foreground)" } },
      { id: "subtitle", type: "subtitle", content: "旗舰性能 · 轻量设计", layout: { x: 90, y: 240, w: 800, h: 80, fontSize: 36, fontWeight: 600, color: "var(--muted-foreground)" } },
      { id: "date", type: "date", content: "04.10 20:00", layout: { x: 90, y: 340, w: 240, h: 40, fontSize: 20, color: "var(--muted-foreground)" } },
      { id: "cta", type: "cta", content: "预约发布", layout: { x: 90, y: 430, w: 180, h: 52, fontSize: 18, fontWeight: 600, color: "var(--primary-foreground)", background: "var(--primary)", radius: 24, align: "center" } },
      { id: "qr", type: "qr", hint: "扫描预约", layout: { x: 900, y: 430, w: 170, h: 170 } },
    ],
  },
  {
    id: "main-commerce-01",
    name: "电商主图",
    tone: "commerce",
    scenario: "main",
    style: "commerce",
    aspect: "square",
    size: { width: 1000, height: 1000 },
    palette: ["var(--background)", "var(--primary)", "var(--foreground)"],
    blocks: [
      { id: "title", type: "title", content: "爆款新品", layout: { x: 80, y: 120, w: 460, h: 70, fontSize: 48, fontWeight: 700, color: "var(--foreground)" } },
      { id: "subtitle", type: "subtitle", content: "到手价 ¥199", layout: { x: 80, y: 210, w: 400, h: 60, fontSize: 32, fontWeight: 600, color: "var(--primary)" } },
      { id: "cta", type: "cta", content: "立即购买", layout: { x: 80, y: 300, w: 160, h: 48, fontSize: 16, fontWeight: 700, color: "var(--primary-foreground)", background: "var(--primary)", radius: 22, align: "center" } },
      { id: "badge", type: "badge", content: "限时", layout: { x: 820, y: 120, w: 120, h: 44, fontSize: 16, fontWeight: 700, color: "var(--accent-foreground)", background: "var(--accent)", radius: 16, align: "center" } },
    ],
  },
  {
    id: "detail-minimal-01",
    name: "详情页模块",
    tone: "minimal",
    scenario: "detail",
    style: "minimal",
    aspect: "long",
    size: { width: 750, height: 5000 },
    palette: ["var(--background)", "var(--foreground)", "var(--primary)"],
    blocks: [
      { id: "title", type: "title", content: "核心卖点", layout: { x: 60, y: 120, w: 600, h: 70, fontSize: 42, fontWeight: 700, color: "var(--foreground)" } },
      { id: "subtitle", type: "subtitle", content: "三大升级一图看懂", layout: { x: 60, y: 210, w: 600, h: 60, fontSize: 26, fontWeight: 600, color: "var(--muted-foreground)" } },
      { id: "cta", type: "cta", content: "查看参数", layout: { x: 60, y: 320, w: 160, h: 44, fontSize: 16, fontWeight: 600, color: "var(--primary-foreground)", background: "var(--primary)", radius: 18, align: "center" } },
    ],
  },
  {
    id: "banner-commerce-01",
    name: "横幅冲击",
    tone: "commerce",
    scenario: "banner",
    style: "commerce",
    aspect: "landscape",
    size: { width: 1920, height: 480 },
    palette: ["var(--background)", "var(--accent-2)", "var(--foreground)"],
    blocks: [
      { id: "title", type: "title", content: "新品限时发布", layout: { x: 140, y: 120, w: 800, h: 80, fontSize: 46, fontWeight: 700, color: "var(--foreground)" } },
      { id: "subtitle", type: "subtitle", content: "核心卖点三行文案", layout: { x: 140, y: 220, w: 900, h: 60, fontSize: 26, fontWeight: 600, color: "var(--accent-2)" } },
      { id: "cta", type: "cta", content: "立即了解", layout: { x: 140, y: 320, w: 180, h: 48, fontSize: 16, fontWeight: 700, color: "var(--primary-foreground)", background: "var(--accent-2)", radius: 22, align: "center" } },
    ],
  },
  {
    id: "main-commerce-02",
    name: "深蓝金主图",
    tone: "commerce",
    scenario: "main",
    style: "commerce",
    aspect: "square",
    size: { width: 1000, height: 1000 },
    palette: ["#0b1540", "#f6c84c", "#ffffff"],
    blocks: [
      { id: "bg1", type: "shape", layout: { x: 0, y: 0, w: 1000, h: 1000, background: "#0b1540", zIndex: 0 } },
      { id: "strip", type: "shape", layout: { x: 640, y: -60, w: 420, h: 1120, background: "#f6c84c", rotate: 12, zIndex: 1 } },
      { id: "dot-grid", type: "text", content: "••••\n••••\n••••", layout: { x: 110, y: 680, w: 160, h: 120, fontSize: 24, lineHeight: 1.1, color: "var(--primary-foreground)", zIndex: 2 } },
      { id: "title", type: "title", content: "FIND YOUR\nSTYLE", layout: { x: 90, y: 180, w: 420, h: 220, fontSize: 82, fontWeight: 800, lineHeight: 1, color: "var(--primary-foreground)", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "新品上新 限时折扣", layout: { x: 92, y: 430, w: 380, h: 52, fontSize: 32, fontWeight: 600, color: "#f6c84c", zIndex: 3 } },
      { id: "cta", type: "cta", content: "SHOP NOW", layout: { x: 90, y: 530, w: 210, h: 56, fontSize: 18, fontWeight: 700, color: "#0b1540", background: "#f6c84c", radius: 28, align: "center", zIndex: 4 } },
      { id: "badge", type: "badge", content: "50% OFF", layout: { x: 740, y: 120, w: 170, h: 52, fontSize: 18, fontWeight: 800, color: "#0b1540", background: "#ffffff", radius: 26, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "main-tech-01",
    name: "霓虹科技主图",
    tone: "commerce",
    scenario: "main",
    style: "tech",
    aspect: "square",
    size: { width: 1000, height: 1000 },
    palette: ["#0f1024", "#5f64ff", "#55d9f8"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1000, h: 1000, background: "#0f1024", zIndex: 0 } },
      { id: "panel", type: "shape", layout: { x: 70, y: 90, w: 860, h: 820, background: "#171a3b", radius: 36, zIndex: 1 } },
      { id: "line-a", type: "shape", layout: { x: 620, y: 120, w: 260, h: 12, background: "#55d9f8", radius: 999, rotate: -18, zIndex: 2 } },
      { id: "line-b", type: "shape", layout: { x: 620, y: 170, w: 260, h: 12, background: "#5f64ff", radius: 999, rotate: -18, zIndex: 2 } },
      { id: "title", type: "title", content: "NEXT\nSEASON", layout: { x: 130, y: 210, w: 420, h: 220, fontSize: 86, fontWeight: 800, lineHeight: 0.95, color: "var(--primary-foreground)", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "科技潮流 · 社媒爆款模板", layout: { x: 130, y: 470, w: 460, h: 52, fontSize: 30, fontWeight: 600, color: "#9ca7ff", zIndex: 3 } },
      { id: "cta", type: "cta", content: "立即套用", layout: { x: 130, y: 560, w: 200, h: 52, fontSize: 18, fontWeight: 700, color: "#0f1024", background: "#55d9f8", radius: 28, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "main-brand-01",
    name: "留白品牌主图",
    tone: "minimal",
    scenario: "main",
    style: "brand",
    aspect: "square",
    size: { width: 1000, height: 1000 },
    palette: ["#f8f8f6", "#222222", "#d9b45a"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1000, h: 1000, background: "#f8f8f6", zIndex: 0 } },
      { id: "circle", type: "shape", layout: { x: 620, y: 160, w: 260, h: 260, radius: 999, background: "#d9b45a", zIndex: 1 } },
      { id: "band", type: "shape", layout: { x: 70, y: 700, w: 860, h: 140, radius: 24, background: "#222222", zIndex: 1 } },
      { id: "title", type: "title", content: "MODERN\nFURNITURE", layout: { x: 100, y: 180, w: 420, h: 220, fontSize: 72, fontWeight: 800, lineHeight: 0.95, color: "#222222", zIndex: 2 } },
      { id: "subtitle", type: "subtitle", content: "简洁布局 · 高级质感", layout: { x: 100, y: 440, w: 360, h: 48, fontSize: 28, fontWeight: 500, color: "#686868", zIndex: 2 } },
      { id: "cta", type: "cta", content: "SHOP NOW", layout: { x: 110, y: 742, w: 210, h: 56, fontSize: 18, fontWeight: 700, color: "#222222", background: "#d9b45a", radius: 28, align: "center", zIndex: 3 } },
    ],
  },
  {
    id: "poster-commerce-02",
    name: "黑橙冲击海报",
    tone: "commerce",
    scenario: "poster",
    style: "commerce",
    aspect: "portrait",
    size: { width: 1080, height: 1920 },
    palette: ["#0c0c0e", "#ff7a22", "#ffffff"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1080, h: 1920, background: "#0c0c0e", zIndex: 0 } },
      { id: "left", type: "shape", layout: { x: 0, y: 0, w: 540, h: 1920, background: "#181818", zIndex: 1 } },
      { id: "orange", type: "shape", layout: { x: 520, y: 0, w: 560, h: 1920, background: "#ff7a22", zIndex: 1 } },
      { id: "cut", type: "shape", layout: { x: 420, y: 260, w: 740, h: 1380, background: "#0c0c0e", rotate: -8, radius: 18, zIndex: 2 } },
      { id: "title", type: "title", content: "YOUR\nHEADLINE\nGOES HERE", layout: { x: 120, y: 540, w: 430, h: 540, fontSize: 92, fontWeight: 800, lineHeight: 0.94, color: "#ffffff", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "商业宣传模板 · 高冲击构图", layout: { x: 120, y: 1150, w: 420, h: 70, fontSize: 30, fontWeight: 500, color: "#ffb27a", zIndex: 3 } },
      { id: "cta", type: "cta", content: "CLICK HERE", layout: { x: 120, y: 1280, w: 230, h: 58, fontSize: 18, fontWeight: 800, color: "#0c0c0e", background: "#ffffff", radius: 29, align: "center", zIndex: 4 } },
      { id: "qr", type: "qr", hint: "扫码查看", layout: { x: 780, y: 1520, w: 180, h: 180, zIndex: 5 } },
    ],
  },
  {
    id: "poster-tech-01",
    name: "青绿科技海报",
    tone: "commerce",
    scenario: "poster",
    style: "tech",
    aspect: "portrait",
    size: { width: 1080, height: 1920 },
    palette: ["#0d1f24", "#2fd6c4", "#d0f7f3"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1080, h: 1920, background: "#0d1f24", zIndex: 0 } },
      { id: "card", type: "shape", layout: { x: 70, y: 120, w: 940, h: 1680, background: "#12343a", radius: 42, zIndex: 1 } },
      { id: "glow-a", type: "shape", layout: { x: 640, y: 260, w: 320, h: 320, background: "#2fd6c4", radius: 999, zIndex: 2 } },
      { id: "glow-b", type: "shape", layout: { x: 180, y: 1240, w: 360, h: 360, background: "#2fd6c4", radius: 999, zIndex: 2 } },
      { id: "title", type: "title", content: "MAKE\nYOUR STYLE", layout: { x: 140, y: 300, w: 500, h: 320, fontSize: 92, fontWeight: 800, lineHeight: 0.95, color: "#ffffff", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "科技海报模板 · 一键替换文案", layout: { x: 140, y: 700, w: 540, h: 68, fontSize: 30, fontWeight: 600, color: "#9ce8df", zIndex: 3 } },
      { id: "cta", type: "cta", content: "NEW COLLECTION", layout: { x: 140, y: 810, w: 300, h: 58, fontSize: 18, fontWeight: 800, color: "#0d1f24", background: "#2fd6c4", radius: 30, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "launch-brand-02",
    name: "圆形聚焦发布",
    tone: "minimal",
    scenario: "launch",
    style: "brand",
    aspect: "portrait",
    size: { width: 1200, height: 1600 },
    palette: ["#f4f5f7", "#252730", "#4880ff"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1200, h: 1600, background: "#f4f5f7", zIndex: 0 } },
      { id: "circle-a", type: "shape", layout: { x: 660, y: 180, w: 420, h: 420, radius: 999, background: "#4880ff", zIndex: 1 } },
      { id: "circle-b", type: "shape", layout: { x: 740, y: 260, w: 260, h: 260, radius: 999, background: "#dce6ff", zIndex: 2 } },
      { id: "title", type: "title", content: "FIND YOUR\nDREAM HOME", layout: { x: 110, y: 300, w: 540, h: 300, fontSize: 84, fontWeight: 800, lineHeight: 0.95, color: "#252730", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "发布会主视觉 · 强记忆圆构图", layout: { x: 110, y: 660, w: 500, h: 62, fontSize: 30, color: "#4b5563", zIndex: 3 } },
      { id: "date", type: "date", content: "07.15 20:00", layout: { x: 110, y: 760, w: 240, h: 44, fontSize: 24, color: "#6b7280", zIndex: 3 } },
      { id: "cta", type: "cta", content: "BOOK NOW", layout: { x: 110, y: 830, w: 190, h: 54, fontSize: 18, fontWeight: 700, color: "#ffffff", background: "#252730", radius: 27, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "launch-festival-01",
    name: "节日促销发布",
    tone: "commerce",
    scenario: "launch",
    style: "festival",
    aspect: "portrait",
    size: { width: 1200, height: 1600 },
    palette: ["#2f1b77", "#f4b72e", "#ff5ec4"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1200, h: 1600, background: "#2f1b77", zIndex: 0 } },
      { id: "blob1", type: "shape", layout: { x: -40, y: 1080, w: 720, h: 420, radius: 260, background: "#f4b72e", zIndex: 1 } },
      { id: "blob2", type: "shape", layout: { x: 520, y: 1180, w: 760, h: 420, radius: 260, background: "#ff5ec4", zIndex: 1 } },
      { id: "title", type: "title", content: "DIGITAL\nMARKETING\nAGENCY", layout: { x: 120, y: 250, w: 560, h: 380, fontSize: 86, fontWeight: 800, lineHeight: 0.95, color: "#ffffff", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "节日活动营销海报", layout: { x: 120, y: 700, w: 360, h: 56, fontSize: 32, fontWeight: 600, color: "#f4b72e", zIndex: 3 } },
      { id: "cta", type: "cta", content: "LEARN MORE", layout: { x: 120, y: 800, w: 220, h: 54, fontSize: 18, fontWeight: 700, color: "#2f1b77", background: "#ffffff", radius: 27, align: "center", zIndex: 4 } },
      { id: "badge", type: "badge", content: "HOT", layout: { x: 930, y: 150, w: 120, h: 46, fontSize: 16, fontWeight: 800, color: "#2f1b77", background: "#f4b72e", radius: 23, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "banner-tech-02",
    name: "光带横幅",
    tone: "commerce",
    scenario: "banner",
    style: "tech",
    aspect: "landscape",
    size: { width: 1920, height: 480 },
    palette: ["#0b1028", "#7b3cff", "#3ad7ff"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1920, h: 480, background: "#0b1028", zIndex: 0 } },
      { id: "beam1", type: "shape", layout: { x: 1260, y: -120, w: 800, h: 220, background: "#7b3cff", rotate: 12, radius: 999, zIndex: 1 } },
      { id: "beam2", type: "shape", layout: { x: 1120, y: 260, w: 900, h: 180, background: "#3ad7ff", rotate: -10, radius: 999, zIndex: 1 } },
      { id: "title", type: "title", content: "FIND YOUR STYLE", layout: { x: 130, y: 110, w: 700, h: 100, fontSize: 78, fontWeight: 800, color: "#ffffff", zIndex: 2 } },
      { id: "subtitle", type: "subtitle", content: "横幅活动模板 · 一键导出", layout: { x: 130, y: 220, w: 680, h: 56, fontSize: 32, fontWeight: 600, color: "#9db8ff", zIndex: 2 } },
      { id: "cta", type: "cta", content: "SHOP NOW", layout: { x: 130, y: 300, w: 190, h: 52, fontSize: 17, fontWeight: 700, color: "#0b1028", background: "#ffffff", radius: 26, align: "center", zIndex: 3 } },
    ],
  },
  {
    id: "banner-brand-02",
    name: "拼贴品牌横幅",
    tone: "minimal",
    scenario: "banner",
    style: "brand",
    aspect: "landscape",
    size: { width: 1920, height: 480 },
    palette: ["#f8f7f4", "#1f2937", "#f59e0b"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1920, h: 480, background: "#f8f7f4", zIndex: 0 } },
      { id: "card", type: "shape", layout: { x: 70, y: 50, w: 1780, h: 380, background: "#ffffff", radius: 28, zIndex: 1 } },
      { id: "slice-1", type: "shape", layout: { x: 980, y: 30, w: 260, h: 420, background: "#f59e0b", rotate: 10, zIndex: 2 } },
      { id: "slice-2", type: "shape", layout: { x: 1160, y: -10, w: 220, h: 460, background: "#1f2937", rotate: 10, zIndex: 2 } },
      { id: "title", type: "title", content: "MODERN FURNITURE SALE", layout: { x: 170, y: 130, w: 760, h: 90, fontSize: 64, fontWeight: 800, color: "#1f2937", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "品牌横幅模板 · 轻改即发", layout: { x: 170, y: 235, w: 560, h: 54, fontSize: 30, color: "#6b7280", zIndex: 3 } },
      { id: "cta", type: "cta", content: "立即查看", layout: { x: 170, y: 300, w: 170, h: 50, fontSize: 17, fontWeight: 700, color: "#ffffff", background: "#1f2937", radius: 25, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "detail-commerce-02",
    name: "详情页促销长图",
    tone: "commerce",
    scenario: "detail",
    style: "commerce",
    aspect: "long",
    size: { width: 750, height: 5000 },
    palette: ["#0f172a", "#f5b73a", "#ffffff"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 750, h: 5000, background: "#0f172a", zIndex: 0 } },
      { id: "hero", type: "shape", layout: { x: 36, y: 60, w: 678, h: 920, background: "#131f3e", radius: 30, zIndex: 1 } },
      { id: "title", type: "title", content: "SUPER SALE", layout: { x: 82, y: 160, w: 420, h: 96, fontSize: 68, fontWeight: 800, color: "#ffffff", zIndex: 2 } },
      { id: "subtitle", type: "subtitle", content: "高转化详情页模块模板", layout: { x: 82, y: 280, w: 420, h: 52, fontSize: 28, color: "#9fb2dd", zIndex: 2 } },
      { id: "cta", type: "cta", content: "立即抢购", layout: { x: 82, y: 360, w: 190, h: 48, fontSize: 18, fontWeight: 700, color: "#0f172a", background: "#f5b73a", radius: 24, align: "center", zIndex: 3 } },
      { id: "sec-1", type: "shape", layout: { x: 36, y: 1120, w: 678, h: 820, background: "#ffffff", radius: 28, zIndex: 1 } },
      { id: "sec-title-1", type: "text", content: "卖点 01", layout: { x: 82, y: 1180, w: 180, h: 56, fontSize: 40, fontWeight: 800, color: "#0f172a", zIndex: 2 } },
      { id: "sec-2", type: "shape", layout: { x: 36, y: 2060, w: 678, h: 820, background: "#131f3e", radius: 28, zIndex: 1 } },
      { id: "sec-title-2", type: "text", content: "卖点 02", layout: { x: 82, y: 2120, w: 180, h: 56, fontSize: 40, fontWeight: 800, color: "#ffffff", zIndex: 2 } },
      { id: "sec-3", type: "shape", layout: { x: 36, y: 3000, w: 678, h: 820, background: "#ffffff", radius: 28, zIndex: 1 } },
      { id: "sec-title-3", type: "text", content: "卖点 03", layout: { x: 82, y: 3060, w: 180, h: 56, fontSize: 40, fontWeight: 800, color: "#0f172a", zIndex: 2 } },
      { id: "footer", type: "shape", layout: { x: 0, y: 4500, w: 750, h: 500, background: "#f5b73a", zIndex: 1 } },
      { id: "qr", type: "qr", hint: "扫码下单", layout: { x: 500, y: 4600, w: 180, h: 180, zIndex: 3 } },
    ],
  },
  {
    id: "main-commerce-03",
    name: "斜切焦点主图",
    tone: "commerce",
    scenario: "main",
    style: "commerce",
    aspect: "square",
    size: { width: 1000, height: 1000 },
    palette: ["#101321", "#f5b63a", "#ffffff"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1000, h: 1000, background: "#101321", zIndex: 0 } },
      { id: "band1", type: "shape", layout: { x: -80, y: 520, w: 820, h: 160, background: "#f5b63a", rotate: -18, radius: 80, zIndex: 1 } },
      { id: "band2", type: "shape", layout: { x: 420, y: 120, w: 640, h: 140, background: "#ffffff", rotate: -20, radius: 80, zIndex: 1 } },
      { id: "title", type: "title", content: "FIND YOUR\nNEW STYLE", layout: { x: 90, y: 170, w: 460, h: 260, fontSize: 78, fontWeight: 800, lineHeight: 0.95, color: "#ffffff", zIndex: 2 } },
      { id: "subtitle", type: "subtitle", content: "高转化电商主图模板", layout: { x: 90, y: 470, w: 380, h: 52, fontSize: 30, color: "#f5b63a", zIndex: 2 } },
      { id: "cta", type: "cta", content: "立即抢购", layout: { x: 90, y: 560, w: 190, h: 54, fontSize: 18, fontWeight: 700, color: "#101321", background: "#ffffff", radius: 28, align: "center", zIndex: 3 } },
    ],
  },
  {
    id: "main-brand-02",
    name: "浅灰简约主图",
    tone: "minimal",
    scenario: "main",
    style: "minimal",
    aspect: "square",
    size: { width: 1000, height: 1000 },
    palette: ["#f2f2f0", "#222222", "#c9a56b"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1000, h: 1000, background: "#f2f2f0", zIndex: 0 } },
      { id: "panel", type: "shape", layout: { x: 80, y: 90, w: 840, h: 820, background: "#ffffff", radius: 28, zIndex: 1 } },
      { id: "dot", type: "shape", layout: { x: 650, y: 160, w: 210, h: 210, background: "#c9a56b", radius: 999, zIndex: 2 } },
      { id: "title", type: "title", content: "CLEAR\nSTYLE", layout: { x: 140, y: 220, w: 360, h: 220, fontSize: 84, fontWeight: 800, lineHeight: 0.95, color: "#222222", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "简约品牌主图", layout: { x: 140, y: 470, w: 260, h: 50, fontSize: 28, color: "#666666", zIndex: 3 } },
      { id: "cta", type: "cta", content: "查看详情", layout: { x: 140, y: 560, w: 170, h: 50, fontSize: 17, fontWeight: 700, color: "#ffffff", background: "#222222", radius: 25, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "poster-brand-03",
    name: "黑白红时尚海报",
    tone: "commerce",
    scenario: "poster",
    style: "brand",
    aspect: "portrait",
    size: { width: 1080, height: 1920 },
    palette: ["#111111", "#f9f9f9", "#e33b2e"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1080, h: 1920, background: "#111111", zIndex: 0 } },
      { id: "card", type: "shape", layout: { x: 90, y: 100, w: 900, h: 1720, background: "#f9f9f9", radius: 30, zIndex: 1 } },
      { id: "strip", type: "shape", layout: { x: 640, y: 300, w: 360, h: 1180, background: "#e33b2e", zIndex: 2 } },
      { id: "title", type: "title", content: "NEW\nARRIVAL", layout: { x: 160, y: 420, w: 350, h: 260, fontSize: 90, fontWeight: 800, lineHeight: 0.94, color: "#111111", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "秋季新品 · 时尚风格", layout: { x: 160, y: 740, w: 360, h: 60, fontSize: 32, color: "#5f5f5f", zIndex: 3 } },
      { id: "cta", type: "cta", content: "立即入手", layout: { x: 160, y: 850, w: 190, h: 54, fontSize: 18, fontWeight: 700, color: "#ffffff", background: "#111111", radius: 27, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "poster-festival-02",
    name: "暖橙促销海报",
    tone: "commerce",
    scenario: "poster",
    style: "festival",
    aspect: "portrait",
    size: { width: 1080, height: 1920 },
    palette: ["#1f2937", "#f59e0b", "#fef3c7"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1080, h: 1920, background: "#1f2937", zIndex: 0 } },
      { id: "orange", type: "shape", layout: { x: 40, y: 120, w: 1000, h: 1680, background: "#f59e0b", radius: 42, zIndex: 1 } },
      { id: "frame", type: "shape", layout: { x: 120, y: 260, w: 840, h: 1260, background: "#1f2937", radius: 24, zIndex: 2 } },
      { id: "title", type: "title", content: "YOUR\nHEADLINE\nHERE", layout: { x: 170, y: 430, w: 430, h: 420, fontSize: 96, fontWeight: 800, lineHeight: 0.94, color: "#ffffff", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "节日促销模板", layout: { x: 170, y: 900, w: 280, h: 56, fontSize: 32, color: "#fef3c7", zIndex: 3 } },
      { id: "cta", type: "cta", content: "CLICK HERE", layout: { x: 170, y: 1000, w: 220, h: 54, fontSize: 18, fontWeight: 700, color: "#1f2937", background: "#fef3c7", radius: 27, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "launch-tech-03",
    name: "深蓝发布会视觉",
    tone: "commerce",
    scenario: "launch",
    style: "tech",
    aspect: "portrait",
    size: { width: 1200, height: 1600 },
    palette: ["#111827", "#3b82f6", "#facc15"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1200, h: 1600, background: "#111827", zIndex: 0 } },
      { id: "accent-1", type: "shape", layout: { x: 780, y: 0, w: 500, h: 1600, background: "#3b82f6", rotate: 8, zIndex: 1 } },
      { id: "accent-2", type: "shape", layout: { x: 700, y: 1060, w: 560, h: 420, background: "#facc15", rotate: -14, radius: 40, zIndex: 2 } },
      { id: "title", type: "title", content: "NEW\nSEASON\nCOMES", layout: { x: 110, y: 220, w: 440, h: 360, fontSize: 94, fontWeight: 800, lineHeight: 0.94, color: "#ffffff", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "发布会主视觉模板", layout: { x: 110, y: 640, w: 340, h: 56, fontSize: 30, color: "#9ec2ff", zIndex: 3 } },
      { id: "date", type: "date", content: "09.20 19:30", layout: { x: 110, y: 730, w: 240, h: 44, fontSize: 24, color: "#facc15", zIndex: 3 } },
      { id: "cta", type: "cta", content: "预约观看", layout: { x: 110, y: 810, w: 190, h: 52, fontSize: 18, fontWeight: 700, color: "#111827", background: "#ffffff", radius: 26, align: "center", zIndex: 4 } },
    ],
  },
  {
    id: "launch-commerce-04",
    name: "电商活动发布",
    tone: "commerce",
    scenario: "launch",
    style: "commerce",
    aspect: "portrait",
    size: { width: 1200, height: 1600 },
    palette: ["#0b1020", "#22c55e", "#f1f5f9"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1200, h: 1600, background: "#0b1020", zIndex: 0 } },
      { id: "panel", type: "shape", layout: { x: 90, y: 120, w: 1020, h: 1360, background: "#14213d", radius: 34, zIndex: 1 } },
      { id: "line", type: "shape", layout: { x: 90, y: 520, w: 1020, h: 8, background: "#22c55e", zIndex: 2 } },
      { id: "title", type: "title", content: "MAKE\nYOUR NEW\nSTYLE", layout: { x: 150, y: 220, w: 500, h: 340, fontSize: 90, fontWeight: 800, lineHeight: 0.95, color: "#f1f5f9", zIndex: 3 } },
      { id: "subtitle", type: "subtitle", content: "电商活动发布模板", layout: { x: 150, y: 620, w: 320, h: 56, fontSize: 30, color: "#9db2d1", zIndex: 3 } },
      { id: "cta", type: "cta", content: "NEW COLLECTION", layout: { x: 150, y: 720, w: 300, h: 56, fontSize: 18, fontWeight: 700, color: "#0b1020", background: "#22c55e", radius: 28, align: "center", zIndex: 4 } },
      { id: "qr", type: "qr", hint: "扫码报名", layout: { x: 860, y: 1230, w: 180, h: 180, zIndex: 4 } },
    ],
  },
  {
    id: "banner-commerce-03",
    name: "黑黄促销横幅",
    tone: "commerce",
    scenario: "banner",
    style: "commerce",
    aspect: "landscape",
    size: { width: 1920, height: 480 },
    palette: ["#0f1117", "#f8bb2a", "#ffffff"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1920, h: 480, background: "#0f1117", zIndex: 0 } },
      { id: "accent", type: "shape", layout: { x: 1360, y: -80, w: 700, h: 620, background: "#f8bb2a", rotate: 10, zIndex: 1 } },
      { id: "title", type: "title", content: "BIG SALE", layout: { x: 140, y: 110, w: 460, h: 100, fontSize: 78, fontWeight: 800, color: "#ffffff", zIndex: 2 } },
      { id: "subtitle", type: "subtitle", content: "限时折扣 · 仅限今天", layout: { x: 140, y: 220, w: 540, h: 54, fontSize: 32, color: "#f8bb2a", zIndex: 2 } },
      { id: "cta", type: "cta", content: "SHOP NOW", layout: { x: 140, y: 300, w: 180, h: 50, fontSize: 17, fontWeight: 700, color: "#0f1117", background: "#ffffff", radius: 25, align: "center", zIndex: 3 } },
    ],
  },
  {
    id: "banner-minimal-03",
    name: "工作坊横幅",
    tone: "minimal",
    scenario: "banner",
    style: "minimal",
    aspect: "landscape",
    size: { width: 1920, height: 480 },
    palette: ["#eef6ff", "#1f2937", "#5bc0be"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 1920, h: 480, background: "#eef6ff", zIndex: 0 } },
      { id: "left", type: "shape", layout: { x: 0, y: 0, w: 600, h: 480, background: "#5bc0be", zIndex: 1 } },
      { id: "circle", type: "shape", layout: { x: 1380, y: 100, w: 280, h: 280, radius: 999, background: "#5bc0be", zIndex: 1 } },
      { id: "title", type: "title", content: "Bike\nMaintenance", layout: { x: 120, y: 120, w: 420, h: 180, fontSize: 72, fontWeight: 800, lineHeight: 0.95, color: "#ffffff", zIndex: 2 } },
      { id: "subtitle", type: "subtitle", content: "9am - 2pm / 本周六", layout: { x: 120, y: 320, w: 320, h: 48, fontSize: 28, color: "#dff8f7", zIndex: 2 } },
      { id: "cta", type: "cta", content: "立即报名", layout: { x: 700, y: 320, w: 170, h: 48, fontSize: 17, fontWeight: 700, color: "#ffffff", background: "#1f2937", radius: 24, align: "center", zIndex: 3 } },
    ],
  },
  {
    id: "detail-tech-03",
    name: "科技详情长图",
    tone: "commerce",
    scenario: "detail",
    style: "tech",
    aspect: "long",
    size: { width: 750, height: 5000 },
    palette: ["#0b1220", "#2563eb", "#e2e8f0"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 750, h: 5000, background: "#0b1220", zIndex: 0 } },
      { id: "hero", type: "shape", layout: { x: 36, y: 60, w: 678, h: 960, background: "#0f1b34", radius: 28, zIndex: 1 } },
      { id: "title", type: "title", content: "TECH\nUPGRADE", layout: { x: 80, y: 170, w: 360, h: 180, fontSize: 74, fontWeight: 800, lineHeight: 0.95, color: "#ffffff", zIndex: 2 } },
      { id: "subtitle", type: "subtitle", content: "参数亮点与性能对比", layout: { x: 80, y: 380, w: 300, h: 50, fontSize: 26, color: "#90b7ff", zIndex: 2 } },
      { id: "sec-a", type: "shape", layout: { x: 36, y: 1140, w: 678, h: 780, background: "#ffffff", radius: 24, zIndex: 1 } },
      { id: "sec-a-title", type: "text", content: "模块 A", layout: { x: 82, y: 1210, w: 180, h: 54, fontSize: 40, fontWeight: 800, color: "#0b1220", zIndex: 2 } },
      { id: "sec-b", type: "shape", layout: { x: 36, y: 2040, w: 678, h: 780, background: "#0f1b34", radius: 24, zIndex: 1 } },
      { id: "sec-b-title", type: "text", content: "模块 B", layout: { x: 82, y: 2110, w: 180, h: 54, fontSize: 40, fontWeight: 800, color: "#ffffff", zIndex: 2 } },
      { id: "sec-c", type: "shape", layout: { x: 36, y: 2940, w: 678, h: 780, background: "#ffffff", radius: 24, zIndex: 1 } },
      { id: "sec-c-title", type: "text", content: "模块 C", layout: { x: 82, y: 3010, w: 180, h: 54, fontSize: 40, fontWeight: 800, color: "#0b1220", zIndex: 2 } },
      { id: "footer", type: "shape", layout: { x: 0, y: 4540, w: 750, h: 460, background: "#2563eb", zIndex: 1 } },
      { id: "cta", type: "cta", content: "立即咨询", layout: { x: 82, y: 4680, w: 180, h: 48, fontSize: 17, fontWeight: 700, color: "#0b1220", background: "#ffffff", radius: 24, align: "center", zIndex: 3 } },
    ],
  },
  {
    id: "detail-brand-03",
    name: "品牌详情长图",
    tone: "minimal",
    scenario: "detail",
    style: "brand",
    aspect: "long",
    size: { width: 750, height: 5000 },
    palette: ["#faf7f2", "#222222", "#d5b06b"],
    blocks: [
      { id: "bg", type: "shape", layout: { x: 0, y: 0, w: 750, h: 5000, background: "#faf7f2", zIndex: 0 } },
      { id: "hero", type: "shape", layout: { x: 34, y: 72, w: 682, h: 900, background: "#ffffff", radius: 26, zIndex: 1 } },
      { id: "title", type: "title", content: "BRAND\nSTORY", layout: { x: 84, y: 190, w: 320, h: 170, fontSize: 70, fontWeight: 800, lineHeight: 0.95, color: "#222222", zIndex: 2 } },
      { id: "subtitle", type: "subtitle", content: "品牌视觉与细节展示", layout: { x: 84, y: 390, w: 320, h: 48, fontSize: 25, color: "#6a6a6a", zIndex: 2 } },
      { id: "bar", type: "shape", layout: { x: 84, y: 460, w: 220, h: 8, background: "#d5b06b", radius: 999, zIndex: 2 } },
      { id: "sec1", type: "shape", layout: { x: 34, y: 1120, w: 682, h: 760, background: "#ffffff", radius: 22, zIndex: 1 } },
      { id: "sec2", type: "shape", layout: { x: 34, y: 1980, w: 682, h: 760, background: "#f4ede0", radius: 22, zIndex: 1 } },
      { id: "sec3", type: "shape", layout: { x: 34, y: 2840, w: 682, h: 760, background: "#ffffff", radius: 22, zIndex: 1 } },
      { id: "sec4", type: "shape", layout: { x: 34, y: 3700, w: 682, h: 760, background: "#f4ede0", radius: 22, zIndex: 1 } },
      { id: "footer-cta", type: "cta", content: "了解更多", layout: { x: 84, y: 4670, w: 170, h: 48, fontSize: 17, fontWeight: 700, color: "#ffffff", background: "#222222", radius: 24, align: "center", zIndex: 3 } },
      { id: "qr", type: "qr", hint: "扫码关注", layout: { x: 500, y: 4580, w: 170, h: 170, zIndex: 3 } },
    ],
  },
];

export const getTemplateById = (id: string | null) => {
  if (!id) return TEMPLATES[0];
  return TEMPLATES.find((item) => item.id === id) ?? TEMPLATES[0];
};

export const TEMPLATE_STYLES: { id: TemplateStyle; label: string }[] = [
  { id: "minimal", label: "极简" },
  { id: "commerce", label: "电商冲击" },
  { id: "tech", label: "科技" },
  { id: "brand", label: "品牌" },
  { id: "festival", label: "节日" },
];
