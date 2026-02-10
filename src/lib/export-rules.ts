import type { TemplateBlock } from "@/lib/templates";

export type ExportWarningGroup = "canvas" | "layout" | "text" | "asset" | "performance" | "layer";

export type ExportProfileId = "default" | "taobao-main" | "taobao-detail" | "banner";

export interface ExportProfile {
  id: ExportProfileId;
  label: string;
  description: string;
  allowedSizes?: Array<{ width: number; height: number }>;
  minWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  minTextSize?: number;
  maxBlocks?: number;
  requireTypes?: Array<TemplateBlock["type"]>;
}

export interface ExportRuleWarning {
  id: string;
  message: string;
  blockIds?: string[];
  group: ExportWarningGroup;
}

export const EXPORT_PROFILES: ExportProfile[] = [
  {
    id: "default",
    label: "通用",
    description: "适合宣传海报与通用输出。",
    minWidth: 700,
    maxHeight: 6000,
    minTextSize: 10,
    maxBlocks: 150,
  },
  {
    id: "taobao-main",
    label: "淘宝主图",
    description: "主图建议 1:1，信息简洁可读。",
    allowedSizes: [
      { width: 1000, height: 1000 },
      { width: 800, height: 800 },
    ],
    minWidth: 800,
    minHeight: 800,
    minTextSize: 12,
    maxBlocks: 80,
    requireTypes: ["title", "cta"],
  },
  {
    id: "taobao-detail",
    label: "淘宝详情页",
    description: "详情图适合长图，强调分区与可读性。",
    allowedSizes: [
      { width: 750, height: 5000 },
      { width: 750, height: 3000 },
    ],
    minWidth: 750,
    maxHeight: 8000,
    minTextSize: 12,
    maxBlocks: 220,
  },
  {
    id: "banner",
    label: "Banner",
    description: "横幅场景，强调关键信息与主视觉。",
    allowedSizes: [
      { width: 1920, height: 480 },
      { width: 1200, height: 300 },
    ],
    minWidth: 1000,
    minTextSize: 12,
    maxBlocks: 100,
    requireTypes: ["title", "cta"],
  },
];

export const getExportProfileById = (id: string | null | undefined): ExportProfile =>
  EXPORT_PROFILES.find((item) => item.id === id) ?? EXPORT_PROFILES[0];

export const buildProfileWarnings = (params: {
  profile: ExportProfile;
  canvasSize: { width: number; height: number };
  blocks: TemplateBlock[];
}): ExportRuleWarning[] => {
  const { profile, canvasSize, blocks } = params;
  const warnings: ExportRuleWarning[] = [];

  if (profile.allowedSizes && profile.allowedSizes.length > 0) {
    const matched = profile.allowedSizes.some(
      (size) => size.width === canvasSize.width && size.height === canvasSize.height
    );
    if (!matched) {
      const hint = profile.allowedSizes.map((size) => `${size.width}x${size.height}`).join(" / ");
      warnings.push({
        id: `profile-size-${profile.id}`,
        group: "canvas",
        message: `当前尺寸不在「${profile.label}」推荐范围：${hint}。`,
      });
    }
  }

  if (profile.minWidth && canvasSize.width < profile.minWidth) {
    warnings.push({
      id: `profile-min-width-${profile.id}`,
      group: "canvas",
      message: `宽度低于「${profile.label}」建议值（>= ${profile.minWidth}px）。`,
    });
  }

  if (profile.minHeight && canvasSize.height < profile.minHeight) {
    warnings.push({
      id: `profile-min-height-${profile.id}`,
      group: "canvas",
      message: `高度低于「${profile.label}」建议值（>= ${profile.minHeight}px）。`,
    });
  }

  if (profile.maxHeight && canvasSize.height > profile.maxHeight) {
    warnings.push({
      id: `profile-max-height-${profile.id}`,
      group: "canvas",
      message: `高度超过「${profile.label}」建议值（<= ${profile.maxHeight}px）。`,
    });
  }

  if (profile.minTextSize) {
    const tiny = blocks.filter((block) => {
      if (!block.layout) return false;
      if (!["title", "subtitle", "date", "cta", "badge", "text"].includes(block.type)) return false;
      return (block.layout.fontSize ?? 24) < profile.minTextSize!;
    });
    if (tiny.length > 0) {
      warnings.push({
        id: `profile-text-size-${profile.id}`,
        group: "text",
        message: `存在 ${tiny.length} 个文字低于「${profile.label}」推荐字号（< ${profile.minTextSize}px）。`,
        blockIds: tiny.map((item) => item.id),
      });
    }
  }

  if (profile.maxBlocks && blocks.length > profile.maxBlocks) {
    warnings.push({
      id: `profile-block-count-${profile.id}`,
      group: "performance",
      message: `元素数量超过「${profile.label}」建议值（> ${profile.maxBlocks}）。`,
    });
  }

  if (profile.requireTypes && profile.requireTypes.length > 0) {
    const missing = profile.requireTypes.filter((type) => !blocks.some((block) => block.type === type));
    if (missing.length > 0) {
      warnings.push({
        id: `profile-required-${profile.id}`,
        group: "layout",
        message: `缺少「${profile.label}」建议元素：${missing.join(" / ")}。`,
      });
    }
  }

  return warnings;
};
