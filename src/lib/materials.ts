export type MaterialType = "image" | "icon" | "background";

export interface MaterialItem {
  id: string;
  name: string;
  type: MaterialType;
  src: string;
  category: string;
}

export const MATERIAL_CATEGORIES = ["推荐", "品牌", "电商", "科技", "抽象", "光效", "纹理", "装饰", "背景"];

const svgDataUrl = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg)
    .replace(/%0A/g, "")
    .replace(/%20%20+/g, "%20")}`;

const gradientArt = (colors: string[], detail = "dots") =>
  svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${colors[0]}"/>
      <stop offset="55%" stop-color="${colors[1]}"/>
      <stop offset="100%" stop-color="${colors[2]}"/>
    </linearGradient>
    <radialGradient id="r" cx="75%" cy="25%" r="55%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.65)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="1200" fill="url(#g)"/>
  <rect width="1200" height="1200" fill="url(#r)"/>
  <rect x="-120" y="780" width="980" height="260" rx="130" fill="rgba(255,255,255,0.16)" transform="rotate(-14 0 0)"/>
  <rect x="640" y="-120" width="760" height="220" rx="110" fill="rgba(255,255,255,0.14)" transform="rotate(10 0 0)"/>
  ${
    detail === "dots"
      ? `<g fill="rgba(255,255,255,0.55)">
      <circle cx="170" cy="180" r="5"/><circle cx="200" cy="180" r="5"/><circle cx="230" cy="180" r="5"/>
      <circle cx="170" cy="210" r="5"/><circle cx="200" cy="210" r="5"/><circle cx="230" cy="210" r="5"/>
      <circle cx="170" cy="240" r="5"/><circle cx="200" cy="240" r="5"/><circle cx="230" cy="240" r="5"/>
      <circle cx="980" cy="840" r="5"/><circle cx="1010" cy="840" r="5"/><circle cx="1040" cy="840" r="5"/>
      <circle cx="980" cy="870" r="5"/><circle cx="1010" cy="870" r="5"/><circle cx="1040" cy="870" r="5"/>
      <circle cx="980" cy="900" r="5"/><circle cx="1010" cy="900" r="5"/><circle cx="1040" cy="900" r="5"/>
    </g>`
      : `<g stroke="rgba(255,255,255,0.35)" stroke-width="4" fill="none">
      <rect x="80" y="80" width="280" height="280" rx="26"/>
      <rect x="850" y="760" width="260" height="260" rx="24"/>
      <path d="M760 140 L1120 280"/>
      <path d="M70 950 L410 820"/>
    </g>`
  }
</svg>`);

const overlayArt = (kind: "grid" | "frame" | "slant" | "dots" | "halftone" | "glow") =>
  svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  ${
    kind === "grid"
      ? `<g stroke="rgba(255,255,255,0.35)" stroke-width="2">
      ${Array.from({ length: 16 })
        .map((_, i) => `<line x1="${60 + i * 70}" y1="60" x2="${60 + i * 70}" y2="1140"/>`)
        .join("")}
      ${Array.from({ length: 16 })
        .map((_, i) => `<line x1="60" y1="${60 + i * 70}" x2="1140" y2="${60 + i * 70}"/>`)
        .join("")}
    </g>`
      : ""
  }
  ${
    kind === "frame"
      ? `<g fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="8">
      <rect x="80" y="80" width="1040" height="1040" rx="30"/>
      <rect x="180" y="180" width="840" height="840" rx="18" stroke-dasharray="18 14"/>
    </g>`
      : ""
  }
  ${
    kind === "slant"
      ? `<g fill="rgba(255,255,255,0.35)">
      <rect x="-80" y="140" width="680" height="120" rx="60" transform="rotate(-18 0 0)"/>
      <rect x="640" y="80" width="760" height="140" rx="70" transform="rotate(15 0 0)"/>
      <rect x="280" y="940" width="980" height="140" rx="70" transform="rotate(-13 0 0)"/>
    </g>`
      : ""
  }
  ${
    kind === "dots"
      ? `<g fill="rgba(255,255,255,0.8)">
      ${Array.from({ length: 64 })
        .map((_, i) => {
          const x = 120 + (i % 8) * 38;
          const y = 120 + Math.floor(i / 8) * 38;
          return `<circle cx="${x}" cy="${y}" r="6"/>`;
        })
        .join("")}
      ${Array.from({ length: 64 })
        .map((_, i) => {
          const x = 820 + (i % 8) * 34;
          const y = 740 + Math.floor(i / 8) * 34;
          return `<circle cx="${x}" cy="${y}" r="5"/>`;
        })
        .join("")}
    </g>`
      : ""
  }
  ${
    kind === "halftone"
      ? `<defs>
      <radialGradient id="fade" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.9)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
    </defs>
    <g fill="url(#fade)">
      ${Array.from({ length: 200 })
        .map((_, i) => {
          const x = 600 + (i % 20) * 26 - 240;
          const y = 620 + Math.floor(i / 20) * 26 - 140;
          const r = Math.max(1, 9 - Math.floor(Math.abs(10 - (i % 20)) / 2));
          return `<circle cx="${x}" cy="${y}" r="${r}"/>`;
        })
        .join("")}
    </g>`
      : ""
  }
  ${
    kind === "glow"
      ? `<defs>
      <radialGradient id="g1" cx="20%" cy="20%" r="45%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.85)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
      <radialGradient id="g2" cx="80%" cy="75%" r="42%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.78)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="1200" fill="url(#g1)"/>
    <rect width="1200" height="1200" fill="url(#g2)"/>`
      : ""
  }
</svg>`);

const textureArt = (kind: "noise" | "mesh" | "paper" | "grain") =>
  svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  ${
    kind === "noise"
      ? `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/></filter>
      <rect width="1200" height="1200" filter="url(#n)" opacity="0.35"/>`
      : ""
  }
  ${
    kind === "mesh"
      ? `<defs><pattern id="m" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0 L0 0 0 40" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
      </pattern></defs>
      <rect width="1200" height="1200" fill="url(#m)"/>`
      : ""
  }
  ${
    kind === "paper"
      ? `<rect width="1200" height="1200" fill="#f2ede3"/>
      <filter id="p"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/></filter>
      <rect width="1200" height="1200" filter="url(#p)" opacity="0.16"/>`
      : ""
  }
  ${
    kind === "grain"
      ? `<rect width="1200" height="1200" fill="rgba(255,255,255,0.03)"/>
      <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" stitchTiles="stitch"/></filter>
      <rect width="1200" height="1200" filter="url(#g)" opacity="0.22"/>`
      : ""
  }
</svg>`);

export const MATERIALS: MaterialItem[] = [
  {
    id: "img-hero-1",
    name: "产品主图",
    type: "image",
    category: "电商",
    src: "/materials/images/product-hero.png",
  },
  {
    id: "img-hero-2",
    name: "轻奢质感",
    type: "image",
    category: "品牌",
    src: "/materials/images/luxury-texture.png",
  },
  {
    id: "img-hero-3",
    name: "科技芯片",
    type: "image",
    category: "科技",
    src: "/materials/images/tech-chip.png",
  },
  {
    id: "bg-grid",
    name: "渐变背景",
    type: "background",
    category: "背景",
    src: "/materials/backgrounds/gradient-background.png",
  },
  {
    id: "img-ecom-1",
    name: "电商单品",
    type: "image",
    category: "电商",
    src: "/materials/images/ecommerce-sneaker.png",
  },
  {
    id: "img-ecom-2",
    name: "潮流穿搭",
    type: "image",
    category: "电商",
    src: "/materials/images/fashion-outfit.png",
  },
  {
    id: "img-brand-1",
    name: "品牌陈列",
    type: "image",
    category: "品牌",
    src: "/materials/images/brand-display.png",
  },
  {
    id: "img-brand-2",
    name: "质感空间",
    type: "image",
    category: "品牌",
    src: "/materials/images/quality-space.png",
  },
  {
    id: "img-tech-1",
    name: "未来设备",
    type: "image",
    category: "科技",
    src: "/materials/images/future-device.png",
  },
  {
    id: "img-tech-2",
    name: "数据流",
    type: "image",
    category: "科技",
    src: gradientArt(["#09122f", "#2f68ff", "#6ad4ff"], "lines"),
  },
  {
    id: "img-abs-1",
    name: "抽象光影",
    type: "image",
    category: "抽象",
    src: "/materials/images/abstract-light.png",
  },
  {
    id: "img-abs-2",
    name: "几何色块",
    type: "image",
    category: "抽象",
    src: "/materials/images/geometric-blocks.png",
  },
  {
    id: "bg-soft-1",
    name: "柔和渐变",
    type: "background",
    category: "背景",
    src: "/materials/backgrounds/soft-gradient.png",
  },
  {
    id: "bg-dark-1",
    name: "暗色纹理",
    type: "background",
    category: "背景",
    src: gradientArt(["#0f111b", "#1d2641", "#3a4b7a"], "dots"),
  },
  {
    id: "img-commerce-3",
    name: "黑金促销",
    type: "image",
    category: "电商",
    src: gradientArt(["#11131e", "#f4ba3a", "#fef4d2"], "lines"),
  },
  {
    id: "img-commerce-4",
    name: "折扣冲击",
    type: "image",
    category: "电商",
    src: gradientArt(["#1a0f2e", "#7d3cff", "#f5a623"], "dots"),
  },
  {
    id: "img-brand-3",
    name: "米白品牌",
    type: "image",
    category: "品牌",
    src: gradientArt(["#f4efe6", "#d8c6a6", "#7e6f57"], "lines"),
  },
  {
    id: "img-brand-4",
    name: "柔和留白",
    type: "image",
    category: "品牌",
    src: gradientArt(["#fafafa", "#e8eef8", "#b8c8de"], "dots"),
  },
  {
    id: "img-tech-3",
    name: "科技蓝调",
    type: "image",
    category: "科技",
    src: gradientArt(["#0a1235", "#1f53ff", "#66d6ff"], "dots"),
  },
  {
    id: "img-tech-4",
    name: "赛博紫",
    type: "image",
    category: "科技",
    src: gradientArt(["#160a2f", "#6c2bff", "#31c2ff"], "lines"),
  },
  {
    id: "img-abs-3",
    name: "抽象雾面",
    type: "image",
    category: "抽象",
    src: gradientArt(["#132238", "#284f6f", "#f0af5f"], "lines"),
  },
  {
    id: "img-abs-4",
    name: "几何撞色",
    type: "image",
    category: "抽象",
    src: gradientArt(["#1a1a1a", "#e43f5a", "#ffc857"], "dots"),
  },
  {
    id: "bg-tech-1",
    name: "科技网格底",
    type: "background",
    category: "背景",
    src: gradientArt(["#0a1230", "#173f8c", "#1e87d6"], "lines"),
  },
  {
    id: "bg-warm-1",
    name: "暖色奶油",
    type: "background",
    category: "背景",
    src: gradientArt(["#f8f2e9", "#f0c78e", "#de8f58"], "dots"),
  },
  {
    id: "bg-purple-1",
    name: "紫色营销",
    type: "background",
    category: "背景",
    src: gradientArt(["#2f1972", "#6f3dff", "#ff6fd8"], "dots"),
  },
  {
    id: "overlay-grid-1",
    name: "网格叠层",
    type: "image",
    category: "抽象",
    src: overlayArt("grid"),
  },
  {
    id: "overlay-frame-1",
    name: "线框构图",
    type: "image",
    category: "抽象",
    src: overlayArt("frame"),
  },
  {
    id: "overlay-slant-1",
    name: "斜切遮罩",
    type: "image",
    category: "抽象",
    src: overlayArt("slant"),
  },
  {
    id: "overlay-dots-1",
    name: "点阵元素",
    type: "image",
    category: "抽象",
    src: overlayArt("dots"),
  },
  {
    id: "overlay-half-1",
    name: "半调纹理",
    type: "image",
    category: "抽象",
    src: overlayArt("halftone"),
  },
  {
    id: "overlay-glow-1",
    name: "光斑氛围",
    type: "image",
    category: "抽象",
    src: overlayArt("glow"),
  },
  {
    id: "fx-light-1",
    name: "高光扫光",
    type: "image",
    category: "光效",
    src: overlayArt("glow"),
  },
  {
    id: "fx-light-2",
    name: "点阵高光",
    type: "image",
    category: "光效",
    src: overlayArt("dots"),
  },
  {
    id: "tx-noise-1",
    name: "噪点纹理",
    type: "image",
    category: "纹理",
    src: textureArt("noise"),
  },
  {
    id: "tx-mesh-1",
    name: "网格纹理",
    type: "image",
    category: "纹理",
    src: textureArt("mesh"),
  },
  {
    id: "tx-paper-1",
    name: "纸张肌理",
    type: "image",
    category: "纹理",
    src: textureArt("paper"),
  },
  {
    id: "tx-grain-1",
    name: "胶片颗粒",
    type: "image",
    category: "纹理",
    src: textureArt("grain"),
  },
  {
    id: "deco-frame-1",
    name: "边框装饰",
    type: "image",
    category: "装饰",
    src: overlayArt("frame"),
  },
  {
    id: "deco-slant-1",
    name: "斜切块面",
    type: "image",
    category: "装饰",
    src: overlayArt("slant"),
  },
  {
    id: "deco-grid-1",
    name: "构图网格",
    type: "image",
    category: "装饰",
    src: overlayArt("grid"),
  },
];
