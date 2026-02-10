"use client";

import React, { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useSearchParams } from "next/navigation";
import { SIZE_PRESETS } from "@/lib/presets";
import { TEMPLATES, TEMPLATE_STYLES, getTemplateById, type PosterTemplate, type TemplateBlock } from "@/lib/templates";
import { MATERIALS, MATERIAL_CATEGORIES } from "@/lib/materials";
import { loadUserTemplates, removeUserTemplate, upsertUserTemplate } from "@/lib/template-storage";
import {
  addUploadedMaterial,
  loadFavoriteMaterialIds,
  loadRecentMaterialIds,
  loadUploadedMaterials,
  pushRecentMaterialId,
  toggleFavoriteMaterialId,
} from "@/lib/material-storage";
import {
  EXPORT_PROFILES,
  buildProfileWarnings,
  getExportProfileById,
  type ExportProfileId,
  type ExportWarningGroup,
} from "@/lib/export-rules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Download,
  FileJson,
  FileImage,
  FileText,
  FileType,
  Redo2,
  Undo2,
  LayoutTemplate,
  Grid,
  Image as ImageIcon,
  Layers,
  Type,
  Shapes,
  Palette,
  Upload,
  Search,
  Zap,
  Star,
  Sparkles,
  Crown,
  Flame,
  Heart,
  Shield,
  Diamond,
  Rocket,
  Gift,
  Leaf,
  BadgeCheck,
  ShoppingBag,
  Cpu,
  Camera,
  Megaphone,
  Ticket,
  Tag,
  ShoppingCart,
  Package,
  Truck,
  Globe,
  Wifi,
  Wand2,
  Medal,
  AlignLeft,
  AlignCenterHorizontal,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  Scaling,
  PaintBucket,
  TypeOutline,
  Moon,
  Sun,
  Minus,
  Plus,
  PanelRightClose,
  PanelRightOpen,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  BringToFront,
  SendToBack,
  Check,
  type LucideIcon,
  icons as lucideIcons,
} from "lucide-react";

const DRAFT_STORAGE_KEY = "posterlab-editor-draft-v1";
const LAYER_PANEL_COLLAPSE_KEY = "posterlab-layer-panel-collapsed";
const ONBOARDING_DISMISSED_KEY = "posterlab-editor-onboarding-dismissed-v1";
const MOTION_MODE_STORAGE_KEY = "posterlab-motion-mode";
type ExportRecord = {
  id: string;
  type: "png" | "svg" | "pdf" | "json";
  at: number;
  status: "success" | "failed";
};
type ExportWarning = {
  id: string;
  message: string;
  blockIds?: string[];
  group: ExportWarningGroup;
};
type MotionMode = "off" | "normal" | "enhanced";

const EXPORT_WARNING_GROUP_LABEL: Record<ExportWarning["group"], string> = {
  canvas: "画布",
  layout: "布局",
  text: "文本",
  asset: "资源",
  performance: "性能",
  layer: "图层",
};

function EditorPageInner() {
  type DraftPayload = {
    templateId?: string;
    templateName?: string;
    updatedAt?: number;
    blocks?: TemplateBlock[];
    canvasSize?: { width: number; height: number };
    canvasBackground?: string | null;
    canvasColor?: string;
    canvasBgMode?: "solid" | "gradient";
    canvasGradientFrom?: string;
    canvasGradientTo?: string;
    canvasGradientAngle?: number;
    canvasGradientStop?: number;
    exportProfileId?: string;
    exportScale?: number;
    exportTransparent?: boolean;
    exportWatermark?: boolean;
    watermarkText?: string;
    showGrid?: boolean;
    snapEnabled?: boolean;
    guideSnapEnabled?: boolean;
    gridSize?: number;
  };
  const params = useSearchParams();
  const initialTemplate = useMemo(() => getTemplateById(params.get("template")), [params]);
  const [selectedTemplate, setSelectedTemplate] = useState<PosterTemplate>(initialTemplate);
  const [userTemplates, setUserTemplates] = useState<PosterTemplate[]>([]);
  const [blocks, setBlocks] = useState<TemplateBlock[]>(initialTemplate.blocks);
  const [canvasSize, setCanvasSize] = useState(initialTemplate.size);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeMaterialCategory, setActiveMaterialCategory] = useState("推荐");
  const [materialSourceFilter, setMaterialSourceFilter] = useState<"all" | "favorite" | "recent" | "upload">("all");
  const [materialQuery, setMaterialQuery] = useState("");
  const [favoriteMaterialIds, setFavoriteMaterialIds] = useState<string[]>([]);
  const [recentMaterialIds, setRecentMaterialIds] = useState<string[]>([]);
  const [uploadedMaterials, setUploadedMaterials] = useState<(typeof MATERIALS)[number][]>([]);
  const [activeScenarioFilter, setActiveScenarioFilter] = useState<"all" | PosterTemplate["scenario"]>("all");
  const [activeStyleFilter, setActiveStyleFilter] = useState<"all" | PosterTemplate["style"]>("all");
  const [iconQuery, setIconQuery] = useState("");
  const [iconStatus, setIconStatus] = useState("");
  const [templateNameInput, setTemplateNameInput] = useState(initialTemplate.name);
  const [exportProfileId, setExportProfileId] = useState<ExportProfileId>("default");
  const [exportScale, setExportScale] = useState(1);
  const [exportTransparent, setExportTransparent] = useState(false);
  const [exportWatermark, setExportWatermark] = useState(false);
  const [watermarkText, setWatermarkText] = useState("PosterLab");
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [guideSnapEnabled, setGuideSnapEnabled] = useState(true);
  const [gridSize, setGridSize] = useState(10);
  const [showGrid, setShowGrid] = useState(true);
  const [guideLines, setGuideLines] = useState<{ x?: number; y?: number }>({});
  const [isPanning, setIsPanning] = useState(false);
  const [handMode, setHandMode] = useState(false);
  const [manualGuides, setManualGuides] = useState<{ id: string; axis: "x" | "y"; value: number }[]>([]);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [canvasBackground, setCanvasBackground] = useState<string | null>(null);
  const [canvasColor, setCanvasColor] = useState(initialTemplate.palette[0]);
  const [canvasBgMode, setCanvasBgMode] = useState<"solid" | "gradient">("solid");
  const [canvasGradientFrom, setCanvasGradientFrom] = useState("#7c6cff");
  const [canvasGradientTo, setCanvasGradientTo] = useState("#98b8ff");
  const [canvasGradientAngle, setCanvasGradientAngle] = useState(135);
  const [canvasGradientStop, setCanvasGradientStop] = useState(100);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [motionMode, setMotionMode] = useState<MotionMode>("normal");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "restored">("idle");
  const [draftNotice, setDraftNotice] = useState<{ templateName: string; updatedAt?: number } | null>(null);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [pendingExportType, setPendingExportType] = useState<"png" | "svg" | "pdf" | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [viewportSize, setViewportSize] = useState({ width: 1200, height: 800 });
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportProgressLabel, setExportProgressLabel] = useState("");
  const [exportRecords, setExportRecords] = useState<ExportRecord[]>([]);
  const [isLayerPanelCollapsed, setIsLayerPanelCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [draggingLayerId, setDraggingLayerId] = useState<string | null>(null);
  const [dragOverLayerId, setDragOverLayerId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    open: boolean;
    x: number;
    y: number;
    targetId: string | null;
  }>({ open: false, x: 0, y: 0, targetId: null });
  const [selectionBox, setSelectionBox] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const [historyState, setHistoryState] = useState({ index: -1, length: 0 });
  const iconLibrary = useMemo(
    () =>
      ([
      {
        id: "icon-zap",
        name: "闪电",
        lucideName: "Zap",
        Icon: Zap,
      },
      {
        id: "icon-star",
        name: "星标",
        lucideName: "Star",
        Icon: Star,
      },
      {
        id: "icon-sparkles",
        name: "闪光",
        lucideName: "Sparkles",
        Icon: Sparkles,
      },
      {
        id: "icon-crown",
        name: "皇冠",
        lucideName: "Crown",
        Icon: Crown,
      },
      {
        id: "icon-flame",
        name: "火焰",
        lucideName: "Flame",
        Icon: Flame,
      },
      {
        id: "icon-heart",
        name: "爱心",
        lucideName: "Heart",
        Icon: Heart,
      },
      {
        id: "icon-shield",
        name: "护盾",
        lucideName: "Shield",
        Icon: Shield,
      },
      {
        id: "icon-diamond",
        name: "钻石",
        lucideName: "Diamond",
        Icon: Diamond,
      },
      {
        id: "icon-rocket",
        name: "火箭",
        lucideName: "Rocket",
        Icon: Rocket,
      },
      {
        id: "icon-gift",
        name: "礼物",
        lucideName: "Gift",
        Icon: Gift,
      },
      {
        id: "icon-leaf",
        name: "叶子",
        lucideName: "Leaf",
        Icon: Leaf,
      },
      {
        id: "icon-badge",
        name: "认证",
        lucideName: "BadgeCheck",
        Icon: BadgeCheck,
      },
      {
        id: "icon-bag",
        name: "购物袋",
        lucideName: "ShoppingBag",
        Icon: ShoppingBag,
      },
      {
        id: "icon-cpu",
        name: "芯片",
        lucideName: "Cpu",
        Icon: Cpu,
      },
      {
        id: "icon-camera",
        name: "相机",
        lucideName: "Camera",
        Icon: Camera,
      },
      {
        id: "icon-megaphone",
        name: "喇叭",
        lucideName: "Megaphone",
        Icon: Megaphone,
      },
      {
        id: "icon-ticket",
        name: "门票",
        lucideName: "Ticket",
        Icon: Ticket,
      },
      {
        id: "icon-tag",
        name: "标签",
        lucideName: "Tag",
        Icon: Tag,
      },
      {
        id: "icon-cart",
        name: "购物车",
        lucideName: "ShoppingCart",
        Icon: ShoppingCart,
      },
      {
        id: "icon-package",
        name: "包裹",
        lucideName: "Package",
        Icon: Package,
      },
      {
        id: "icon-truck",
        name: "物流",
        lucideName: "Truck",
        Icon: Truck,
      },
      {
        id: "icon-globe",
        name: "地球",
        lucideName: "Globe",
        Icon: Globe,
      },
      {
        id: "icon-wifi",
        name: "无线",
        lucideName: "Wifi",
        Icon: Wifi,
      },
      {
        id: "icon-wand",
        name: "魔法",
        lucideName: "Wand2",
        Icon: Wand2,
      },
      {
        id: "icon-medal",
        name: "奖牌",
        lucideName: "Medal",
        Icon: Medal,
      },
    ] satisfies { id: string; name: string; lucideName: string; Icon: LucideIcon }[]),
    []
  );
  const exportProfile = useMemo(() => getExportProfileById(exportProfileId), [exportProfileId]);
  const copiedBlockRef = useRef<TemplateBlock | null>(null);
  const historyRef = useRef<{
    blocks: TemplateBlock[];
    canvasSize: { width: number; height: number };
    canvasBackground: string | null;
    canvasColor: string;
    canvasBgMode: "solid" | "gradient";
    canvasGradientFrom: string;
    canvasGradientTo: string;
    canvasGradientAngle: number;
    canvasGradientStop: number;
  }[]>([]);
  const historyIndexRef = useRef(-1);
  const pendingHistoryRef = useRef<{
    blocks: TemplateBlock[];
    canvasSize: { width: number; height: number };
    canvasBackground: string | null;
    canvasColor: string;
    canvasBgMode: "solid" | "gradient";
    canvasGradientFrom: string;
    canvasGradientTo: string;
    canvasGradientAngle: number;
    canvasGradientStop: number;
  } | null>(null);
  const dragRef = useRef<{ id: string; startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(null);
  const dragBatchRef = useRef<Record<string, { x: number; y: number }>>({});
  const dragOffsetRef = useRef<Record<string, { dx: number; dy: number }>>({});
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasBgInputRef = useRef<HTMLInputElement | null>(null);
  const blockBgInputRef = useRef<HTMLInputElement | null>(null);
  const blockRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const textBlockRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const blocksForExportRef = useRef<TemplateBlock[]>(initialTemplate.blocks);
  const exportAssetCacheRef = useRef<Map<string, string>>(new Map());
  const panRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);
  const guideDragRef = useRef<{ id: string; axis: "x" | "y"; created: boolean } | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLElement | null>(null);
  const draftHydratedRef = useRef(false);
  const resizeRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    originW: number;
    originH: number;
    handle: "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
    historyPushed: boolean;
  } | null>(null);
  const rotateRef = useRef<{
    id: string;
    originAngle: number;
    centerX: number;
    centerY: number;
    startAngle: number;
    historyPushed: boolean;
  } | null>(null);
  const selectionRef = useRef<{ startX: number; startY: number; pointerId: number } | null>(null);
  const canvasScale = useMemo(() => {
    const safeWidth = Math.max(360, viewportSize.width - 120);
    const safeHeight = Math.max(240, viewportSize.height - 120);
    const fitScale = Math.min(1, safeWidth / canvasSize.width, safeHeight / canvasSize.height);
    const userScale = zoomPercent / 100;
    return Math.max(0.05, Math.min(6, fitScale * userScale));
  }, [canvasSize, viewportSize, zoomPercent]);
  const canvasDisplayWidth = canvasSize.width * canvasScale;
  const canvasDisplayHeight = canvasSize.height * canvasScale;
  const canvasGradientCss = `linear-gradient(${canvasGradientAngle}deg, ${canvasGradientFrom} 0%, ${canvasGradientTo} ${canvasGradientStop}%)`;
  const canvasBaseCssColor = canvasColor ?? selectedTemplate.palette?.[0] ?? "var(--background)";

  const resolveCssVar = (value?: string, fallback = "var(--foreground)") => {
    const raw = value ?? fallback;
    if (raw.startsWith("var(") && typeof window !== "undefined") {
      const varName = raw.slice(4, -1).trim();
      const resolved = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      return resolved || raw;
    }
    return raw;
  };

  const normalizeCanvasColor = (value?: string) => {
    const resolved = resolveCssVar(value, "var(--background)");
    if (resolved.startsWith("var(")) return "var(--background)";
    return resolved;
  };

  const resolveColorToHex = (value?: string, fallback = "var(--foreground)") => {
    const resolved = resolveCssVar(value, fallback);
    if (resolved.startsWith("#")) return resolved;
    const match = resolved.match(/rgba?\(([^)]+)\)/);
    if (!match) return "#000000";
    const parts = match[1].split(",").map((item) => Number(item.trim()));
    const [r, g, b] = parts;
    if ([r, g, b].some((v) => Number.isNaN(v))) return "#000000";
    const toHex = (v: number) => v.toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  const updateBlock = (id: string, value: string) => {
    setBlocks((prev) => {
      const next = prev.map((block) => (block.id === id ? { ...block, content: value } : block));
      blocksForExportRef.current = next;
      return next;
    });
  };

  const normalizeEditableText = (value: string) =>
    value
      .replace(/\r\n/g, "\n")
      .replace(/\u00A0/g, " ")
      .replace(/\n$/, "");

  const commitBlockTextChange = (id: string, value: string) => {
    const current = blocks.find((block) => block.id === id)?.content ?? "";
    if (current === value) return;
    updateBlock(id, value);
  };

  const updateBlockLabel = (id: string, value: string) => {
    setBlocks((prev) =>
      prev.map((block) => (block.id === id ? { ...block, label: value } : block))
    );
  };

  const updateBlockPosition = (id: string, x: number, y: number) => {
    setBlocks((prev) =>
      prev.map((block) => {
        if (block.id !== id || !block.layout) return block;
        const { w, h } = block.layout;
        const maxX = Math.max(0, canvasSize.width - w);
        const maxY = Math.max(0, canvasSize.height - h);
        const nextX = Math.min(maxX, Math.max(0, x));
        const nextY = Math.min(maxY, Math.max(0, y));
        return { ...block, layout: { ...block.layout, x: nextX, y: nextY } };
      })
    );
  };

  const clampBlockPosition = (pos: { x: number; y: number }, layout: NonNullable<TemplateBlock["layout"]>) => {
    const maxX = Math.max(0, canvasSize.width - layout.w);
    const maxY = Math.max(0, canvasSize.height - layout.h);
    return {
      x: Math.min(maxX, Math.max(0, pos.x)),
      y: Math.min(maxY, Math.max(0, pos.y)),
    };
  };

  const clampBlockSize = (pos: { w: number; h: number }, layout: NonNullable<TemplateBlock["layout"]>) => {
    const min = 40;
    const maxW = Math.max(min, canvasSize.width - layout.x);
    const maxH = Math.max(min, canvasSize.height - layout.y);
    return {
      w: Math.min(maxW, Math.max(min, pos.w)),
      h: Math.min(maxH, Math.max(min, pos.h)),
    };
  };

  const clampBlockRect = (rect: { x: number; y: number; w: number; h: number }) => {
    let left = rect.x;
    let top = rect.y;
    let right = rect.x + rect.w;
    let bottom = rect.y + rect.h;
    if (left < 0) left = 0;
    if (top < 0) top = 0;
    if (right > canvasSize.width) right = canvasSize.width;
    if (bottom > canvasSize.height) bottom = canvasSize.height;
    return {
      x: left,
      y: top,
      w: Math.max(40, right - left),
      h: Math.max(40, bottom - top),
    };
  };


  const getCanvasPoint = (event: PointerEvent<HTMLElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const x = (event.clientX - rect.left) / canvasScale;
    const y = (event.clientY - rect.top) / canvasScale;
    return { x, y };
  };

  const viewportToCanvasPoint = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return undefined;
    return {
      x: (clientX - rect.left) / canvasScale,
      y: (clientY - rect.top) / canvasScale,
    };
  };

  const clampGuideValue = (axis: "x" | "y", value: number) => {
    const max = axis === "x" ? canvasSize.width : canvasSize.height;
    return Math.max(0, Math.min(max, value));
  };

  const updateManualGuide = (id: string, axis: "x" | "y", raw: number) => {
    setManualGuides((prev) => prev.map((guide) => (guide.id === id ? { ...guide, axis, value: raw } : guide)));
  };

  const startGuideDrag = (event: PointerEvent<HTMLElement>, axis: "x" | "y", existingId?: string) => {
    event.preventDefault();
    event.stopPropagation();
    const id = existingId ?? `guide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    if (!existingId) {
      setManualGuides((prev) => [...prev, { id, axis, value: axis === "x" ? 0 : 0 }]);
    }
    guideDragRef.current = { id, axis, created: !existingId };
    const point = viewportToCanvasPoint(event.clientX, event.clientY);
    if (!point) return;
    const value = axis === "x" ? point.x : point.y;
    updateManualGuide(id, axis, value);
  };

  const handleGuideDragMove = (event: PointerEvent<HTMLElement>) => {
    const drag = guideDragRef.current;
    if (!drag) return false;
    event.preventDefault();
    const point = viewportToCanvasPoint(event.clientX, event.clientY);
    if (!point) return true;
    const value = drag.axis === "x" ? point.x : point.y;
    updateManualGuide(drag.id, drag.axis, value);
    return true;
  };

  const handleGuideDragEnd = () => {
    const drag = guideDragRef.current;
    if (!drag) return false;
    const max = drag.axis === "x" ? canvasSize.width : canvasSize.height;
    setManualGuides((prev) => {
      const kept = prev.filter((guide) => !(guide.id === drag.id && (guide.value < 0 || guide.value > max)));
      return kept.map((guide) => ({ ...guide, value: clampGuideValue(guide.axis, guide.value) }));
    });
    guideDragRef.current = null;
    return true;
  };

  const normalizeRect = (startX: number, startY: number, currentX: number, currentY: number) => {
    const x = Math.min(startX, currentX);
    const y = Math.min(startY, currentY);
    const w = Math.abs(currentX - startX);
    const h = Math.abs(currentY - startY);
    return { x, y, w, h };
  };

  const rectIntersects = (
    a: { x: number; y: number; w: number; h: number },
    b: { x: number; y: number; w: number; h: number }
  ) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  const updateBlockPositions = (next: Record<string, { x: number; y: number }>) => {
    setBlocks((prev) =>
      prev.map((block) => {
        if (!block.layout) return block;
        const pos = next[block.id];
        if (!pos) return block;
        const clamped = clampBlockPosition(pos, block.layout);
        return { ...block, layout: { ...block.layout, x: clamped.x, y: clamped.y } };
      })
    );
  };

  const updateBlockLayout = (id: string, next: Partial<NonNullable<TemplateBlock["layout"]>>) => {
    setBlocks((prev) =>
      prev.map((block) => {
        if (block.id !== id || !block.layout) return block;
        const merged = { ...block.layout, ...next };
        if (block.type === "qr") {
          const wanted = Math.max(merged.w, merged.h, 40);
          const maxSquare = Math.max(40, Math.min(canvasSize.width - merged.x, canvasSize.height - merged.y));
          const side = Math.min(maxSquare, wanted);
          return { ...block, layout: { ...merged, w: side, h: side } };
        }
        return { ...block, layout: merged };
      })
    );
  };

  const updateBlockQr = (id: string, next: Partial<NonNullable<TemplateBlock["qr"]>>) => {
    setBlocks((prev) =>
      prev.map((block) =>
        block.id === id ? { ...block, qr: { ...(block.qr ?? {}), ...next } } : block
      )
    );
  };

  const isTextualBlock = (block: TemplateBlock) => !["image", "qr", "shape", "icon"].includes(block.type);

  const getLayerLabel = (block: TemplateBlock) => {
    if (block.label?.trim()) return block.label.trim();
    if (isTextualBlock(block)) {
      const content = (block.content ?? "").trim();
      if (content) return content.slice(0, 14);
    }
    if (block.type === "image") return "图片";
    if (block.type === "icon") return block.icon?.name ? `图标 ${block.icon.name}` : "图标";
    if (block.type === "shape") return "图形";
    if (block.type === "qr") return "二维码";
    return block.type;
  };

  const enterTextEdit = (blockId: string) => {
    setActiveBlockId(blockId);
    setSelectedIds([blockId]);
    setIsEditing(true);
    requestAnimationFrame(() => {
      const node = textBlockRefs.current[blockId];
      if (!node) return;
      const text = blocks.find((item) => item.id === blockId)?.content ?? "";
      node.innerText = text;
      node.focus();
      const range = document.createRange();
      range.selectNodeContents(node);
      range.collapse(false);
      const selection = window.getSelection();
      if (!selection) return;
      selection.removeAllRanges();
      selection.addRange(range);
    });
  };

  const getEditableBlockOrder = () =>
    blocks
      .filter((block) => isTextualBlock(block))
      .sort((a, b) => (a.layout?.zIndex ?? 0) - (b.layout?.zIndex ?? 0));

  const getNextEditableBlockId = (currentId: string, backward = false) => {
    const editable = getEditableBlockOrder();
    const index = editable.findIndex((item) => item.id === currentId);
    if (index < 0) return null;
    const nextIndex = backward
      ? (index - 1 + editable.length) % editable.length
      : (index + 1) % editable.length;
    return editable[nextIndex]?.id ?? null;
  };

  const toHexColor = (value?: string, fallback = "#111111") => {
    if (!value) return fallback;
    if (value.startsWith("#")) return value;
    return fallback;
  };

  const hexToRgbTriplet = (value: string) => {
    const normalized = value.replace("#", "").trim();
    const full = normalized.length === 3 ? normalized.split("").map((c) => c + c).join("") : normalized;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return "17-17-17";
    const num = Number.parseInt(full, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `${r}-${g}-${b}`;
  };

  const toIcsDate = (value?: string) => {
    if (!value) return "";
    const raw = value.trim();
    if (!raw) return "";
    const normalized = raw.length === 16 ? `${raw}:00` : raw;
    const compact = normalized.replace(/[-:]/g, "");
    return compact.replace("T", "T");
  };

  const escapeIcsText = (value?: string) =>
    (value ?? "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");

  const ensureUrl = (value?: string) => {
    const raw = (value ?? "").trim();
    if (!raw) return "";
    if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(raw)) return raw;
    return `https://${raw}`;
  };

  const buildQrPayload = (block: TemplateBlock) => {
    const mode = block.qr?.mode ?? "text";
    const fallback = block.qr?.text?.trim() || block.content?.trim() || block.hint?.trim() || block.id;
    if (mode === "url") return ensureUrl(block.qr?.text ?? fallback);
    if (mode === "email") {
      const email = (block.qr?.email ?? block.qr?.text ?? "").trim();
      if (!email) return fallback;
      const query = new URLSearchParams();
      if (block.qr?.subject?.trim()) query.set("subject", block.qr.subject.trim());
      if (block.qr?.body?.trim()) query.set("body", block.qr.body.trim());
      const suffix = query.toString() ? `?${query.toString()}` : "";
      return `mailto:${email}${suffix}`;
    }
    if (mode === "phone") {
      const phone = (block.qr?.phone ?? block.qr?.text ?? "").trim();
      return phone ? `TEL:${phone}` : fallback;
    }
    if (mode === "sms") {
      const phone = (block.qr?.phone ?? "").trim();
      const body = (block.qr?.smsBody ?? "").trim();
      if (!phone) return fallback;
      return `SMSTO:${phone}:${body}`;
    }
    if (mode === "wifi") {
      const ssid = (block.qr?.wifiSsid ?? "").trim();
      if (!ssid) return fallback;
      const enc = block.qr?.wifiEncryption ?? "WPA";
      const pwd = (block.qr?.wifiPassword ?? "").trim();
      const hidden = block.qr?.wifiHidden ? "true" : "false";
      const pwdPart = enc === "nopass" ? "" : `P:${pwd};`;
      return `WIFI:T:${enc};S:${ssid};${pwdPart}H:${hidden};;`;
    }
    if (mode === "event") {
      const summary = escapeIcsText(block.qr?.eventTitle ?? block.qr?.text ?? "");
      const location = escapeIcsText(block.qr?.eventLocation ?? "");
      const start = toIcsDate(block.qr?.eventStart);
      const end = toIcsDate(block.qr?.eventEnd);
      const description = escapeIcsText(block.qr?.eventDescription ?? "");
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        summary ? `SUMMARY:${summary}` : "",
        location ? `LOCATION:${location}` : "",
        start ? `DTSTART:${start}` : "",
        end ? `DTEND:${end}` : "",
        description ? `DESCRIPTION:${description}` : "",
        "END:VEVENT",
        "END:VCALENDAR",
      ].filter(Boolean);
      return lines.join("\n");
    }
    return fallback;
  };

  const buildQrImageUrl = (block: TemplateBlock) => {
    const text = buildQrPayload(block);
    const padding = Math.min(20, Math.max(0, block.qr?.padding ?? 4));
    const size = Math.min(2000, Math.max(128, block.qr?.size ?? 640));
    const ecc = block.qr?.ecc ?? "Q";
    const fg = hexToRgbTriplet(toHexColor(block.qr?.fgColor, "#000000"));
    const bg = block.qr?.transparentBg ? "transparent" : hexToRgbTriplet(toHexColor(block.qr?.bgColor, "#ffffff"));
    const params = new URLSearchParams({
      data: text,
      size: `${size}x${size}`,
      margin: String(padding),
      ecc,
      color: fg,
      bgcolor: bg,
      format: "svg",
    });
    return `https://api.qrserver.com/v1/create-qr-code/?${params.toString()}`;
  };

  const clampVisualNumber = (value: unknown, fallback: number, min: number, max: number) => {
    const next = Number(value);
    if (Number.isNaN(next)) return fallback;
    return Math.min(max, Math.max(min, next));
  };

  const getVisualCssFilter = (layout?: TemplateBlock["layout"]) => {
    if (!layout) return undefined;
    const blur = clampVisualNumber(layout.blur, 0, 0, 40);
    const brightness = clampVisualNumber(layout.brightness, 100, 20, 240);
    const contrast = clampVisualNumber(layout.contrast, 100, 20, 240);
    const saturation = clampVisualNumber(layout.saturation, 100, 0, 240);
    const parts = [
      blur > 0 ? `blur(${blur}px)` : "",
      brightness !== 100 ? `brightness(${brightness}%)` : "",
      contrast !== 100 ? `contrast(${contrast}%)` : "",
      saturation !== 100 ? `saturate(${saturation}%)` : "",
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(" ") : undefined;
  };

  const getLayoutBackgroundMode = (layout?: TemplateBlock["layout"]) => {
    if (!layout) return "none" as const;
    if (layout.bgMode) return layout.bgMode;
    if (layout.background) {
      if (
        layout.background.includes("linear-gradient(") ||
        layout.background.includes("radial-gradient(") ||
        layout.background.includes("conic-gradient(")
      ) {
        return "gradient" as const;
      }
      return "solid" as const;
    }
    return "none" as const;
  };

  const buildLayoutGradientCss = (layout?: TemplateBlock["layout"]) => {
    if (!layout) return "";
    const from = layout.bgGradientFrom ?? layout.bgColor ?? layout.background ?? "var(--primary)";
    const to = layout.bgGradientTo ?? layout.bgColor ?? layout.background ?? "var(--accent)";
    const angle = Math.max(0, Math.min(360, Number(layout.bgGradientAngle ?? 135)));
    const stop = Math.max(0, Math.min(100, Number(layout.bgGradientStop ?? 100)));
    return `linear-gradient(${angle}deg, ${from} 0%, ${to} ${stop}%)`;
  };

  const buildLayoutBackgroundStyle = (layout?: TemplateBlock["layout"]) => {
    const mode = getLayoutBackgroundMode(layout);
    const image = layout?.bgImage;
    const color = layout?.bgColor ?? layout?.background;
    const gradient = buildLayoutGradientCss(layout);
    const fit = layout?.bgImageFit ?? "cover";
    const posX = Math.max(0, Math.min(100, Number(layout?.bgImagePosX ?? 50)));
    const posY = Math.max(0, Math.min(100, Number(layout?.bgImagePosY ?? 50)));
    const hasImage = Boolean(image);
    const backgroundColor = mode === "solid" ? color : undefined;
    const backgroundImage = hasImage
      ? mode === "gradient"
        ? `url(${image}), ${gradient}`
        : `url(${image})`
      : mode === "gradient"
        ? gradient
        : undefined;
    const backgroundSize = hasImage ? (mode === "gradient" ? `${fit}, cover` : fit) : mode === "gradient" ? "cover" : undefined;
    const backgroundPosition = hasImage
      ? mode === "gradient"
        ? `${posX}% ${posY}%, center`
        : `${posX}% ${posY}%`
      : mode === "gradient"
        ? "center"
        : undefined;
    const backgroundRepeat = hasImage
      ? mode === "gradient"
        ? "no-repeat, no-repeat"
        : "no-repeat"
      : mode === "gradient"
        ? "no-repeat"
        : undefined;
    return {
      mode,
      backgroundColor,
      backgroundImage,
      backgroundSize,
      backgroundPosition,
      backgroundRepeat,
    };
  };

  const getQrVisualPadding = (block: TemplateBlock) => {
    if (!block.layout) return 0;
    const source = Math.max(0, block.qr?.padding ?? 4);
    const maxPad = Math.max(0, Math.floor(Math.min(block.layout.w, block.layout.h) / 4));
    return Math.min(source, maxPad);
  };

  const captureSnapshot = (
    sourceBlocks: TemplateBlock[] = blocks,
    sourceCanvasSize = canvasSize,
    sourceCanvasBackground = canvasBackground,
    sourceCanvasColor = canvasColor,
    sourceCanvasBgMode = canvasBgMode,
    sourceCanvasGradientFrom = canvasGradientFrom,
    sourceCanvasGradientTo = canvasGradientTo,
    sourceCanvasGradientAngle = canvasGradientAngle,
    sourceCanvasGradientStop = canvasGradientStop
  ) => ({
    blocks: JSON.parse(JSON.stringify(sourceBlocks)),
    canvasSize: { ...sourceCanvasSize },
    canvasBackground: sourceCanvasBackground,
    canvasColor: sourceCanvasColor,
    canvasBgMode: sourceCanvasBgMode,
    canvasGradientFrom: sourceCanvasGradientFrom,
    canvasGradientTo: sourceCanvasGradientTo,
    canvasGradientAngle: sourceCanvasGradientAngle,
    canvasGradientStop: sourceCanvasGradientStop,
  });

  const buildSnapshotFromDraft = (draft: DraftPayload) => {
    const template = getTemplateById(draft.templateId ?? null);
    return {
      blocks: JSON.parse(JSON.stringify(draft.blocks ?? template.blocks)),
      canvasSize: { ...(draft.canvasSize ?? template.size) },
      canvasBackground: draft.canvasBackground ?? null,
      canvasColor: draft.canvasColor ?? normalizeCanvasColor(template.palette[0]),
      canvasBgMode: draft.canvasBgMode ?? "solid",
      canvasGradientFrom: draft.canvasGradientFrom ?? "#7c6cff",
      canvasGradientTo: draft.canvasGradientTo ?? "#98b8ff",
      canvasGradientAngle: Math.max(0, Math.min(360, Number(draft.canvasGradientAngle ?? 135))),
      canvasGradientStop: Math.max(0, Math.min(100, Number(draft.canvasGradientStop ?? 100))),
    };
  };

  const isSameSnapshot = (
    a?: {
      blocks: TemplateBlock[];
      canvasSize: { width: number; height: number };
      canvasBackground: string | null;
      canvasColor: string;
      canvasBgMode: "solid" | "gradient";
      canvasGradientFrom: string;
      canvasGradientTo: string;
      canvasGradientAngle: number;
      canvasGradientStop: number;
    },
    b?: {
      blocks: TemplateBlock[];
      canvasSize: { width: number; height: number };
      canvasBackground: string | null;
      canvasColor: string;
      canvasBgMode: "solid" | "gradient";
      canvasGradientFrom: string;
      canvasGradientTo: string;
      canvasGradientAngle: number;
      canvasGradientStop: number;
    }
  ) => {
    if (!a || !b) return false;
    return JSON.stringify(a) === JSON.stringify(b);
  };

  const resetHistoryWithSnapshot = (
    snapshot = captureSnapshot()
  ) => {
    historyRef.current = [snapshot];
    historyIndexRef.current = 0;
    pendingHistoryRef.current = null;
    setHistoryState({ index: 0, length: 1 });
  };

  const pushHistory = () => {
    if (!pendingHistoryRef.current) {
      pendingHistoryRef.current = captureSnapshot();
    }
  };

  const restoreHistory = (index: number) => {
    const snapshot = historyRef.current[index];
    if (!snapshot) return;
    setBlocks(snapshot.blocks);
    setCanvasSize(snapshot.canvasSize);
    setCanvasBackground(snapshot.canvasBackground);
    setCanvasColor(snapshot.canvasColor);
    setCanvasBgMode(snapshot.canvasBgMode);
    setCanvasGradientFrom(snapshot.canvasGradientFrom);
    setCanvasGradientTo(snapshot.canvasGradientTo);
    setCanvasGradientAngle(snapshot.canvasGradientAngle);
    setCanvasGradientStop(snapshot.canvasGradientStop);
    historyIndexRef.current = index;
    setHistoryState({ index: historyIndexRef.current, length: historyRef.current.length });
  };

  const applyDraftPayload = (draft: DraftPayload) => {
    const template = getTemplateById(draft.templateId ?? null);
    setSelectedTemplate(template);
    if (draft.blocks) setBlocks(draft.blocks);
    if (draft.canvasSize) setCanvasSize(draft.canvasSize);
    setCanvasBackground(draft.canvasBackground ?? null);
    setCanvasColor(draft.canvasColor ?? template.palette[0]);
    setCanvasBgMode(draft.canvasBgMode ?? "solid");
    setCanvasGradientFrom(draft.canvasGradientFrom ?? "#7c6cff");
    setCanvasGradientTo(draft.canvasGradientTo ?? "#98b8ff");
    setCanvasGradientAngle(Math.max(0, Math.min(360, Number(draft.canvasGradientAngle ?? 135))));
    setCanvasGradientStop(Math.max(0, Math.min(100, Number(draft.canvasGradientStop ?? 100))));
    setExportProfileId(getExportProfileById(draft.exportProfileId).id);
    setExportScale(Math.max(1, Number(draft.exportScale ?? 1)));
    setExportTransparent(Boolean(draft.exportTransparent));
    setExportWatermark(Boolean(draft.exportWatermark));
    setWatermarkText(draft.watermarkText ?? "PosterLab");
    setShowGrid(draft.showGrid ?? true);
    setSnapEnabled(draft.snapEnabled ?? true);
    setGuideSnapEnabled(draft.guideSnapEnabled ?? true);
    setGridSize(Math.max(4, Number(draft.gridSize ?? 10)));
    setActiveBlockId(null);
    setSelectedIds([]);
    setSaveStatus("restored");
    pendingHistoryRef.current = null;
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>, block: TemplateBlock) => {
    if (!block.layout) return;
    if (block.locked) return;
    if (isPanning || handMode || panRef.current) return;
    if (isTextualBlock(block) && activeBlockId === block.id && isEditing) return;
    if (isTextualBlock(block) && event.detail >= 2) {
      enterTextEdit(block.id);
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOffsetRef.current = {};
    let nextSelected = selectedIds;
    if (event.shiftKey) {
      nextSelected = selectedIds.includes(block.id)
        ? selectedIds.filter((id) => id !== block.id)
        : [...selectedIds, block.id];
    } else {
      nextSelected = selectedIds.includes(block.id) ? selectedIds : [block.id];
    }
    setSelectedIds(nextSelected);
    setActiveBlockId(block.id);
    setIsEditing(false);
    const targets = nextSelected.length ? nextSelected : [block.id];
    const originMap: Record<string, { x: number; y: number }> = {};
    const getDisplayedPosition = (id: string, fallback: { x: number; y: number }) => {
      const node = blockRefs.current[id];
      if (!node) return fallback;
      const left = Number.parseFloat(node.style.left);
      const top = Number.parseFloat(node.style.top);
      if (!Number.isNaN(left) && !Number.isNaN(top)) {
        return { x: left, y: top };
      }
      return fallback;
    };
    blocks.forEach((item) => {
      if (!item.layout) return;
      if (targets.includes(item.id)) {
        originMap[item.id] = getDisplayedPosition(item.id, { x: item.layout.x, y: item.layout.y });
      }
    });
    const mainOrigin = originMap[block.id] ?? { x: block.layout.x, y: block.layout.y };
    dragRef.current = {
      id: block.id,
      startX: event.clientX,
      startY: event.clientY,
      originX: mainOrigin.x,
      originY: mainOrigin.y,
      moved: false,
    };
    dragBatchRef.current = originMap;
  };

  const finalizeDrag = (commit: boolean) => {
    const moved = Boolean(dragRef.current?.moved);
    const origins = { ...dragBatchRef.current };
    const offsets = { ...dragOffsetRef.current };
    if (commit && moved) {
      const finalPositions: Record<string, { x: number; y: number }> = {};
      Object.entries(origins).forEach(([id, origin]) => {
        const offset = offsets[id];
        if (!offset) return;
        finalPositions[id] = { x: origin.x + offset.dx, y: origin.y + offset.dy };
      });
      if (Object.keys(finalPositions).length > 0) {
        pushHistory();
        updateBlockPositions(finalPositions);
      }
    }
    Object.keys(origins).forEach((id) => {
      const node = blockRefs.current[id];
      if (!node) return;
      const angle = blocks.find((b) => b.id === id)?.layout?.rotate ?? 0;
      node.style.transform = `rotate(${angle}deg)`;
    });
    dragRef.current = null;
    dragOffsetRef.current = {};
    dragBatchRef.current = {};
    setGuideLines({});
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (event.buttons === 0) {
      finalizeDrag(true);
      return;
    }
    const { startX, startY } = dragRef.current;
    const rawDx = event.clientX - startX;
    const rawDy = event.clientY - startY;
    const distance = Math.hypot(rawDx, rawDy);
    if (!dragRef.current.moved && distance < 6) return;
    const dx = rawDx / canvasScale;
    const dy = rawDy / canvasScale;
    dragRef.current.moved = true;
    let snapDx = dx;
    let snapDy = dy;
    let snapGuideX: number | undefined;
    let snapGuideY: number | undefined;
    if (guideSnapEnabled && !event.altKey) {
      const mainId = dragRef.current.id;
      const mainOrigin = dragBatchRef.current[mainId];
      const mainBlock = blocks.find((b) => b.id === mainId);
      if (mainOrigin && mainBlock?.layout) {
        const threshold = 6;
        const { w, h } = mainBlock.layout;
        const baseX = mainOrigin.x + dx;
        const baseY = mainOrigin.y + dy;
        const candidatesX: number[] = [0, canvasSize.width / 2, canvasSize.width];
        const candidatesY: number[] = [0, canvasSize.height / 2, canvasSize.height];
        manualGuides.forEach((guide) => {
          if (guide.axis === "x") candidatesX.push(guide.value);
          if (guide.axis === "y") candidatesY.push(guide.value);
        });
        blocks.forEach((item) => {
          if (!item.layout || item.hidden || dragBatchRef.current[item.id]) return;
          const l = item.layout;
          candidatesX.push(l.x, l.x + l.w / 2, l.x + l.w);
          candidatesY.push(l.y, l.y + l.h / 2, l.y + l.h);
        });
        const fromX = [baseX, baseX + w / 2, baseX + w];
        const fromY = [baseY, baseY + h / 2, baseY + h];
        type SnapMatch = { delta: number; guide: number };
        let bestX: SnapMatch | undefined;
        let bestY: SnapMatch | undefined;
        for (const source of fromX) {
          for (const target of candidatesX) {
            const delta = target - source;
            if (Math.abs(delta) > threshold) continue;
            if (!bestX || Math.abs(delta) < Math.abs(bestX.delta)) bestX = { delta, guide: target };
          }
        }
        for (const source of fromY) {
          for (const target of candidatesY) {
            const delta = target - source;
            if (Math.abs(delta) > threshold) continue;
            if (!bestY || Math.abs(delta) < Math.abs(bestY.delta)) bestY = { delta, guide: target };
          }
        }
        if (bestX !== undefined) {
          snapDx += bestX.delta;
          snapGuideX = bestX.guide;
        }
        if (bestY !== undefined) {
          snapDy += bestY.delta;
          snapGuideY = bestY.guide;
        }
      }
    }
    setGuideLines({ x: snapGuideX, y: snapGuideY });
    const offsets: Record<string, { dx: number; dy: number }> = {};
    Object.entries(dragBatchRef.current).forEach(([id, origin]) => {
      let nextX = origin.x + snapDx;
      let nextY = origin.y + snapDy;
      if (snapEnabled && gridSize > 0) {
        nextX = Math.round(nextX / gridSize) * gridSize;
        nextY = Math.round(nextY / gridSize) * gridSize;
      }
      const block = blocks.find((b) => b.id === id);
      if (block?.layout) {
        const clamped = clampBlockPosition({ x: nextX, y: nextY }, block.layout);
        offsets[id] = { dx: clamped.x - origin.x, dy: clamped.y - origin.y };
      }
    });
    dragOffsetRef.current = offsets;
    Object.entries(offsets).forEach(([id, offset]) => {
      const node = blockRefs.current[id];
      if (node) {
        node.style.transform = `translate(${offset.dx}px, ${offset.dy}px)`;
      }
    });
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      event.currentTarget.releasePointerCapture(event.pointerId);
      finalizeDrag(true);
    }
  };

  const handlePanPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (guideDragRef.current) return;
    const canPan = isPanning || handMode || event.button === 1;
    if (!canPan) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    panRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: panOffset.x,
      originY: panOffset.y,
    };
  };

  const handlePanPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!panRef.current) return;
    const dx = event.clientX - panRef.current.startX;
    const dy = event.clientY - panRef.current.startY;
    setPanOffset({ x: panRef.current.originX + dx, y: panRef.current.originY + dy });
  };

  const handlePanPointerUp = (event?: PointerEvent<HTMLElement>) => {
    if (event && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    panRef.current = null;
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingTarget =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (event.code === "Space") {
        if (isTypingTarget) return;
        event.preventDefault();
        setIsPanning(true);
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingTarget =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (event.code === "Space") {
        if (isTypingTarget) return;
        event.preventDefault();
        setIsPanning(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const updateViewport = () => {
      setViewportSize({ width: node.clientWidth, height: node.clientHeight });
    };
    updateViewport();
    const observer = new ResizeObserver(updateViewport);
    observer.observe(node);
    window.addEventListener("resize", updateViewport);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateViewport);
    };
  }, []);

  const applyTemplate = (template: PosterTemplate) => {
    setSelectedTemplate(template);
    setBlocks(template.blocks);
    setCanvasSize(template.size);
    setCanvasColor(normalizeCanvasColor(template.palette[0]));
    setCanvasBgMode("solid");
    setCanvasBackground(null);
    setActiveBlockId(null);
    setSelectedIds([]);
    setIsEditing(false);
    setTemplateNameInput(template.name);
    blocksForExportRef.current = template.blocks;
    pendingHistoryRef.current = null;
    const snapshot = captureSnapshot(
      template.blocks,
      template.size,
      null,
      normalizeCanvasColor(template.palette[0]),
      "solid",
      "#7c6cff",
      "#98b8ff",
      135,
      100
    );
    resetHistoryWithSnapshot(snapshot);
  };

  const applySize = (width: number, height: number) => {
    setCanvasSize({ width, height });
  };

  useEffect(() => {
    blocksForExportRef.current = blocks;
  }, [blocks]);

  const exportJSON = () => {
    const payload = {
      templateId: selectedTemplate.id,
      name: selectedTemplate.name,
      tone: selectedTemplate.tone,
      scenario: selectedTemplate.scenario,
      exportProfileId,
      exportProfileLabel: exportProfile.label,
      size: canvasSize,
      canvasColor,
      canvasBackground,
      canvasBgMode,
      canvasGradientFrom,
      canvasGradientTo,
      canvasGradientAngle,
      canvasGradientStop,
      blocks,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `poster-${selectedTemplate.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    appendExportRecord("json", "success");
  };

  const appendExportRecord = (type: ExportRecord["type"], status: ExportRecord["status"]) => {
    const record: ExportRecord = {
      id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      at: Date.now(),
      status,
    };
    setExportRecords((prev) => [record, ...prev].slice(0, 12));
  };

  const updateExportProgress = (value: number, label?: string) => {
    setExportProgress(Math.max(0, Math.min(100, Math.round(value))));
    if (label !== undefined) setExportProgressLabel(label);
  };

  const textMeasureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const exportFontFamily = "'Montserrat','Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif";

  const measureTextWidthApprox = (
    text: string,
    fontSize: number,
    letterSpacing: number,
    fontWeight = 600
  ) => {
    if (!text) return 0;
    if (typeof document === "undefined") return Math.max(0, text.length * (fontSize * 0.56 + letterSpacing));
    if (!textMeasureCanvasRef.current) {
      textMeasureCanvasRef.current = document.createElement("canvas");
    }
    const ctx = textMeasureCanvasRef.current.getContext("2d");
    if (!ctx) return Math.max(0, text.length * (fontSize * 0.56 + letterSpacing));
    ctx.font = `${fontWeight} ${fontSize}px ${exportFontFamily}`;
    const base = ctx.measureText(text).width;
    const extra = Math.max(0, text.length - 1) * letterSpacing;
    return Math.max(0, base + extra);
  };

  const wrapTextApprox = (
    text: string,
    maxWidth: number,
    fontSize: number,
    letterSpacing: number,
    fontWeight = 600
  ) => {
    const sourceLines = text.replace(/\r\n/g, "\n").split("\n");
    const result: string[] = [];
    sourceLines.forEach((line) => {
      if (!line) {
        result.push("");
        return;
      }
      let current = "";
      for (const ch of Array.from(line)) {
        const candidate = current + ch;
        if (measureTextWidthApprox(candidate, fontSize, letterSpacing, fontWeight) <= maxWidth || current.length === 0) {
          current = candidate;
        } else {
          result.push(current);
          current = ch;
        }
      }
      result.push(current);
    });
    return result;
  };

  const getTextRenderMetrics = (layout: NonNullable<TemplateBlock["layout"]>, rawText: string) => {
    const fontSize = layout.fontSize ?? 24;
    const fontWeight = layout.fontWeight ?? 600;
    const lineHeight = layout.lineHeight ?? 1.2;
    const letterSpacing = layout.letterSpacing ?? 0;
    const align = layout.align ?? "left";
    const paddingLeft = align !== "center" ? 12 : 0;
    const paddingRight = align === "right" ? 12 : 0;
    const maxTextWidth = Math.max(0, layout.w - paddingLeft - paddingRight);
    const lines = wrapTextApprox(rawText, maxTextWidth, fontSize, letterSpacing, fontWeight);
    const lineHeightPx = Math.max(1, fontSize * lineHeight);
    const contentHeight = lines.length * lineHeightPx;
    const textOffsetY = Math.max(0, (layout.h - contentHeight) / 2);
    const justifyContent = align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";
    const textAnchor = align === "center" ? "middle" : align === "right" ? "end" : "start";
    const canvasTextAlign: CanvasTextAlign = justifyContent === "center" ? "center" : justifyContent === "flex-end" ? "right" : "left";
    const baseX = align === "center" ? layout.x + layout.w / 2 : align === "right" ? layout.x + layout.w - paddingRight : layout.x + paddingLeft;
    return {
      fontSize,
      fontWeight,
      lineHeight,
      letterSpacing,
      align,
      paddingLeft,
      paddingRight,
      lines,
      lineHeightPx,
      contentHeight,
      textOffsetY,
      justifyContent,
      textAnchor,
      canvasTextAlign,
      baseX,
    };
  };

  const buildSvg = (options?: {
    backgroundImageHref?: string;
    imageHrefByBlockId?: Record<string, string>;
    useForeignObjectText?: boolean;
  }) => {
    const escape = (value: string) =>
      value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const background = resolveCssVar(canvasColor ?? selectedTemplate.palette[0] ?? "var(--background)");
    const canvasGradientEnabled = canvasBgMode === "gradient";
    const canvasGradientFromColor = resolveCssVar(canvasGradientFrom || "var(--primary)");
    const canvasGradientToColor = resolveCssVar(canvasGradientTo || "var(--accent)");
    const gradientRad = (canvasGradientAngle * Math.PI) / 180;
    const gradDx = Math.cos(gradientRad);
    const gradDy = Math.sin(gradientRad);
    const gradX1 = 0.5 - gradDx * 0.5;
    const gradY1 = 0.5 - gradDy * 0.5;
    const gradX2 = 0.5 + gradDx * 0.5;
    const gradY2 = 0.5 + gradDy * 0.5;
    const gradStop = Math.max(0, Math.min(100, Number(canvasGradientStop ?? 100)));
    const backgroundImageHref = options?.backgroundImageHref ?? canvasBackground ?? "";
    const imageHrefByBlockId = options?.imageHrefByBlockId ?? {};
    const useForeignObjectText = options?.useForeignObjectText ?? true;
    const backgroundImage = backgroundImageHref
      ? `<image href="${backgroundImageHref}" x="0" y="0" width="${canvasSize.width}" height="${canvasSize.height}" preserveAspectRatio="xMidYMid slice" />`
      : "";
    const shapeFilters = new Map<string, string>();
    const getShadowFilter = (block: TemplateBlock) => {
      if (!block.layout) return "";
      const {
        shadowColor = "var(--foreground)",
        shadowBlur = 12,
        shadowOffsetX = 0,
        shadowOffsetY = 6,
        shadowOpacity = 0.35,
      } = block.layout;
      if (!block.layout.shadowColor && !block.layout.shadowBlur && !block.layout.shadowOffsetX && !block.layout.shadowOffsetY) {
        return "";
      }
      const resolvedShadow = resolveCssVar(shadowColor);
      const key = `${resolvedShadow}-${shadowBlur}-${shadowOffsetX}-${shadowOffsetY}-${shadowOpacity}`;
      if (!shapeFilters.has(key)) {
        const id = `shadow-${shapeFilters.size + 1}`;
        shapeFilters.set(key, id);
      }
      return shapeFilters.get(key) ?? "";
    };
    const textElements = [...blocksForExportRef.current]
      .sort((a, b) => (a.layout?.zIndex ?? 0) - (b.layout?.zIndex ?? 0))
      .map((block) => {
        if (!block.layout) return "";
        const {
          x,
          y,
          w,
          h,
          fontSize = 24,
          fontWeight = 600,
          lineHeight = 1.2,
          letterSpacing = 0,
          align = "left",
          color = "var(--foreground)",
          background: bg,
          radius = 0,
        } = block.layout;
        const textX = align === "center" ? x + w / 2 : align === "right" ? x + w : x;
        const anchor = align === "center" ? "middle" : align === "right" ? "end" : "start";
        const rectFill = bg ? resolveCssVar(bg) : "";
        const rect = bg
          ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" ry="${radius}" fill="${rectFill}" />`
          : "";
        const textY = y + h / 2;
        const rotate = block.layout.rotate ?? 0;
        const transform = rotate ? `transform="rotate(${rotate} ${x + w / 2} ${y + h / 2})"` : "";
        const visualOpacity = clampVisualNumber(block.layout.opacity, 1, 0, 1);
        const visualFilter = getVisualCssFilter(block.layout);
        const visualStyle = visualFilter ? `style="filter:${visualFilter};"` : "";
        const opacityAttr = visualOpacity < 1 ? `opacity="${visualOpacity}"` : "";
        if (block.type === "image" && block.content) {
          const exportHref = imageHrefByBlockId[block.id] ?? block.content;
          return `
        <g ${transform} ${opacityAttr} ${visualStyle}>
          <image href="${exportHref}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" />
        </g>`;
        }
        if (block.type === "icon" && (block.icon?.svg || block.icon?.name)) {
          const dataUrl = buildIconDataUrl(block);
          if (!dataUrl) return "";
          return `
        <g ${transform} ${opacityAttr} ${visualStyle}>
          <image href="${dataUrl}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" />
        </g>`;
        }
        if (block.type === "qr") {
          const dataUrl = imageHrefByBlockId[block.id] ?? buildQrImageUrl(block);
          const visualPadding = getQrVisualPadding(block);
          const innerW = Math.max(8, w - visualPadding * 2);
          const innerH = Math.max(8, h - visualPadding * 2);
          const qrSide = Math.max(8, Math.min(innerW, innerH));
          const qrX = x + (w - qrSide) / 2;
          const qrY = y + (h - qrSide) / 2;
          const qrW = qrSide;
          const qrH = qrSide;
          const centerIconUrl = buildQrCenterIconDataUrl(block);
          const iconScale = Math.min(0.35, Math.max(0.12, block.qr?.centerIconScale ?? 0.22));
          const iconSize = qrSide * iconScale;
          const iconX = x + (w - iconSize) / 2;
          const iconY = y + (h - iconSize) / 2;
          const iconBgEnabled = block.qr?.centerIconBackgroundEnabled ?? true;
          const iconBg = resolveCssVar(block.qr?.centerIconBackground ?? "var(--background)");
          const iconBgSize = iconSize * 1.25;
          const iconBgRadius = iconBgSize * 0.25;
          const iconBgX = x + (w - iconBgSize) / 2;
          const iconBgY = y + (h - iconBgSize) / 2;
          return `
        <g ${transform} ${opacityAttr} ${visualStyle}>
          <image href="${dataUrl}" x="${qrX}" y="${qrY}" width="${qrW}" height="${qrH}" preserveAspectRatio="xMidYMid meet" />
          ${
            centerIconUrl
              ? `${iconBgEnabled ? `<rect x="${iconBgX}" y="${iconBgY}" width="${iconBgSize}" height="${iconBgSize}" rx="${iconBgRadius}" ry="${iconBgRadius}" fill="${iconBg}" />` : ""}
          <image href="${centerIconUrl}" x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" preserveAspectRatio="xMidYMid meet" />`
              : ""
          }
        </g>`;
        }
        if (block.type === "shape") {
          const fill = resolveCssVar(bg ?? color ?? "var(--foreground)");
          const strokeColor = block.layout.strokeColor ? resolveCssVar(block.layout.strokeColor) : "";
          const stroke = strokeColor ? `stroke="${strokeColor}" stroke-width="${block.layout.strokeWidth ?? 1}"` : "";
          const filterId = getShadowFilter(block);
          const filterAttr = filterId ? `filter="url(#${filterId})"` : "";
          const shapeRect = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" ry="${radius}" fill="${fill}" ${stroke} ${filterAttr} />`;
          return `
        <g ${transform} ${opacityAttr} ${visualStyle}>
          ${shapeRect}
        </g>`;
        }
        const rawText = block.content ?? block.hint ?? "";
        const textMetrics = getTextRenderMetrics(block.layout, rawText);
        const text = escape(rawText).replace(/\n/g, "<br/>");
        const textContainer = `
          <foreignObject x="${x}" y="${y}" width="${w}" height="${Math.max(h, canvasSize.height - y)}">
            <div xmlns="http://www.w3.org/1999/xhtml" style="
              width:${w}px;
              height:${h}px;
              display:flex;
              align-items:center;
              justify-content:${textMetrics.justifyContent};
              padding-left:${textMetrics.paddingLeft}px;
              padding-right:${textMetrics.paddingRight}px;
              box-sizing:border-box;
              overflow:visible;
            ">
              <div style="
                width:100%;
                color:${resolveCssVar(color)};
                font-size:${fontSize}px;
                font-weight:${fontWeight};
                line-height:${lineHeight};
                letter-spacing:${letterSpacing}px;
                text-align:${align};
                font-family:${"'Montserrat','Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif"};
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                word-break:break-word;
              ">${text}</div>
            </div>
          </foreignObject>
        `;
        if (useForeignObjectText) {
          return `
          <g ${transform} ${opacityAttr} ${visualStyle}>
            ${rect}
            ${textContainer}
          </g>`;
        }
        const tspans = textMetrics.lines
          .map((line, idx) => {
            const lineY = y + textMetrics.textOffsetY + idx * textMetrics.lineHeightPx + textMetrics.lineHeightPx / 2;
            return `<tspan x="${textMetrics.baseX}" y="${lineY}">${escape(line)}</tspan>`;
          })
          .join("");
        return `
        <g ${transform} ${opacityAttr} ${visualStyle}>
          ${rect}
          <text font-size="${fontSize}" font-weight="${fontWeight}" text-anchor="${textMetrics.textAnchor}" dominant-baseline="middle" fill="${resolveCssVar(
            color
          )}" font-family="${exportFontFamily}" letter-spacing="${letterSpacing}">${tspans}</text>
        </g>`;
      })
      .join("");
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize.width}" height="${canvasSize.height}" viewBox="0 0 ${canvasSize.width} ${canvasSize.height}">
        ${
          canvasGradientEnabled || shapeFilters.size > 0
            ? `<defs>
                ${
                  canvasGradientEnabled
                    ? `<linearGradient id="canvas-bg-gradient" x1="${gradX1}" y1="${gradY1}" x2="${gradX2}" y2="${gradY2}">
                        <stop offset="0%" stop-color="${canvasGradientFromColor}" />
                        <stop offset="${gradStop}%" stop-color="${canvasGradientToColor}" />
                      </linearGradient>`
                    : ""
                }
                ${[...shapeFilters.entries()]
                  .map(([key, id]) => {
                    const [color, blur, offsetX, offsetY, opacity] = key.split("-");
                    return `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%">
                      <feDropShadow dx="${offsetX}" dy="${offsetY}" stdDeviation="${Number(blur) / 2}" flood-color="${color}" flood-opacity="${opacity}" />
                    </filter>`;
                  })
                  .join("")}
              </defs>`
            : ""
        }
        ${exportTransparent ? "" : `<rect width="100%" height="100%" fill="${canvasGradientEnabled ? "url(#canvas-bg-gradient)" : background}" />`}
        ${backgroundImage}
        ${textElements}
        ${
          exportWatermark
            ? `<text x="${canvasSize.width - 24}" y="${canvasSize.height - 24}" text-anchor="end" font-size="18" fill="${resolveCssVar(
                "var(--muted-foreground)"
              )}" fill-opacity="0.6" font-family="sans-serif">${watermarkText}</text>`
            : ""
        }
      </svg>
    `;
  };

  const resolveExportAsset = async (src: string) => {
    if (!src) return "";
    if (src.startsWith("data:")) return src;
    const isSameOriginPath = src.startsWith("/");
    const isBlobUrl = src.startsWith("blob:");
    const isSafeLocal =
      isBlobUrl ||
      isSameOriginPath ||
      (typeof window !== "undefined" && src.startsWith(window.location.origin));
    if (isSafeLocal) return src;
    const cached = exportAssetCacheRef.current.get(src);
    if (cached) return cached;
    try {
      const response = await fetch(src, { mode: "cors" });
      if (!response.ok) return "";
      const blob = await response.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error("asset-read-failed"));
        reader.readAsDataURL(blob);
      });
      if (!dataUrl) return "";
      exportAssetCacheRef.current.set(src, dataUrl);
      return dataUrl;
    } catch {
      return "";
    }
  };

  const dataUrlToBytes = (dataUrl: string) => {
    const base64 = dataUrl.split(",")[1] ?? "";
    if (!base64) return new Uint8Array();
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };

  const buildPdfFromJpeg = (jpegBytes: Uint8Array, width: number, height: number) => {
    const encoder = new TextEncoder();
    const chunks: Uint8Array[] = [];
    const offsets: number[] = [0];
    let size = 0;

    const pushBytes = (bytes: Uint8Array) => {
      chunks.push(bytes);
      size += bytes.length;
    };
    const pushText = (text: string) => pushBytes(encoder.encode(text));

    pushText("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

    const addObject = (id: number, body: string) => {
      offsets[id] = size;
      pushText(`${id} 0 obj\n${body}\nendobj\n`);
    };

    addObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
    addObject(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    addObject(
      3,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`
    );

    offsets[4] = size;
    pushText(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushText("\nendstream\nendobj\n");

    const content = `q\n${width} 0 0 ${height} 0 0 cm\n/Im0 Do\nQ`;
    const contentBytes = encoder.encode(content);
    offsets[5] = size;
    pushText(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
    pushBytes(contentBytes);
    pushText("\nendstream\nendobj\n");

    const xrefStart = size;
    pushText("xref\n0 6\n");
    pushText("0000000000 65535 f \n");
    for (let i = 1; i <= 5; i += 1) {
      const off = String(offsets[i] ?? 0).padStart(10, "0");
      pushText(`${off} 00000 n \n`);
    }
    pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    const output = new Uint8Array(size);
    let cursor = 0;
    chunks.forEach((chunk) => {
      output.set(chunk, cursor);
      cursor += chunk.length;
    });
    return output;
  };

  const drawRoundedRectPath = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radius = 0
  ) => {
    const r = Math.max(0, Math.min(radius, Math.min(w, h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  const fillCanvasBackground = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (canvasBgMode === "gradient") {
      const rad = (canvasGradientAngle * Math.PI) / 180;
      const cx = width / 2;
      const cy = height / 2;
      const half = Math.sqrt(width * width + height * height) / 2;
      const dx = Math.cos(rad) * half;
      const dy = Math.sin(rad) * half;
      const gradient = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
      gradient.addColorStop(0, resolveCssVar(canvasGradientFrom || "var(--primary)"));
      gradient.addColorStop(
        Math.max(0, Math.min(1, (canvasGradientStop || 100) / 100)),
        resolveCssVar(canvasGradientTo || "var(--accent)")
      );
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = resolveCssVar(canvasColor ?? selectedTemplate.palette[0] ?? "var(--background)");
    }
    ctx.fillRect(0, 0, width, height);
  };

  const buildCanvasLinearGradient = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    angle: number,
    from: string,
    to: string
  ) => {
    const rad = (angle * Math.PI) / 180;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const half = Math.sqrt(w * w + h * h) / 2;
    const dx = Math.cos(rad) * half;
    const dy = Math.sin(rad) * half;
    const gradient = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
    gradient.addColorStop(0, resolveCssVar(from));
    gradient.addColorStop(1, resolveCssVar(to));
    return gradient;
  };

  const loadImageElement = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      if (!src) {
        reject(new Error("empty-src"));
        return;
      }
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("image-load-failed"));
      image.src = src;
    });

  const renderExportCanvasFallback = async (
    assetPayload: {
      backgroundImageHref?: string;
      imageHrefByBlockId: Record<string, string>;
    },
    scale = exportScale
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvasSize.width * scale;
    canvas.height = canvasSize.height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas-context-failed");
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = true;
    if (!exportTransparent) {
      fillCanvasBackground(ctx, canvasSize.width, canvasSize.height);
    }
    if (assetPayload.backgroundImageHref) {
      try {
        const bg = await loadImageElement(assetPayload.backgroundImageHref);
        ctx.drawImage(bg, 0, 0, canvasSize.width, canvasSize.height);
      } catch {
        // Ignore background image load failure in fallback renderer.
      }
    }

    const sorted = [...blocksForExportRef.current]
      .filter((block) => block.layout && !block.hidden)
      .sort((a, b) => (a.layout?.zIndex ?? 0) - (b.layout?.zIndex ?? 0));

    for (const block of sorted) {
      const layout = block.layout!;
      const {
        x,
        y,
        w,
        h,
        rotate = 0,
        opacity = 1,
        align = "left",
        fontSize = 24,
        fontWeight = 600,
        lineHeight = 1.2,
        letterSpacing = 0,
        color = "var(--foreground)",
        background,
        radius = 0,
      } = layout;
      ctx.save();
      ctx.globalAlpha = clampVisualNumber(opacity, 1, 0, 1);
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.translate(-(x + w / 2), -(y + h / 2));
      const filter = getVisualCssFilter(layout);
      if (filter) ctx.filter = filter;

      const bgMode = getLayoutBackgroundMode(layout);
      const bgColor = layout.bgColor ?? background;
      const bgFrom = layout.bgGradientFrom ?? bgColor ?? "var(--primary)";
      const bgTo = layout.bgGradientTo ?? bgColor ?? "var(--accent)";
      if (bgMode !== "none" || layout.bgImage) {
        drawRoundedRectPath(ctx, x, y, w, h, radius);
        ctx.save();
        ctx.clip();
        if (bgMode === "solid" && bgColor) {
          ctx.fillStyle = resolveCssVar(bgColor);
          ctx.fillRect(x, y, w, h);
        }
        if (bgMode === "gradient") {
          const grad = buildCanvasLinearGradient(
            ctx,
            x,
            y,
            w,
            h,
            Math.max(0, Math.min(360, Number(layout.bgGradientAngle ?? 135))),
            bgFrom,
            bgTo
          );
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, w, h);
        }
        const bgImageSrc = assetPayload.imageHrefByBlockId[block.id];
        if (bgImageSrc) {
          try {
            const bgImg = await loadImageElement(bgImageSrc);
            const fit = layout.bgImageFit ?? "cover";
            if (fit === "contain") {
              const ratio = Math.min(w / bgImg.width, h / bgImg.height);
              const drawW = bgImg.width * ratio;
              const drawH = bgImg.height * ratio;
              const px = x + (w - drawW) * ((layout.bgImagePosX ?? 50) / 100);
              const py = y + (h - drawH) * ((layout.bgImagePosY ?? 50) / 100);
              ctx.drawImage(bgImg, px, py, drawW, drawH);
            } else {
              const ratio = Math.max(w / bgImg.width, h / bgImg.height);
              const drawW = bgImg.width * ratio;
              const drawH = bgImg.height * ratio;
              const px = x + (w - drawW) * ((layout.bgImagePosX ?? 50) / 100);
              const py = y + (h - drawH) * ((layout.bgImagePosY ?? 50) / 100);
              ctx.drawImage(bgImg, px, py, drawW, drawH);
            }
          } catch {
            // Ignore block bg image failures.
          }
        }
        ctx.restore();
      }

      if (block.type === "shape") {
        drawRoundedRectPath(ctx, x, y, w, h, radius);
        ctx.fillStyle = resolveCssVar(layout.background ?? layout.bgColor ?? color);
        ctx.fill();
        if (layout.strokeColor) {
          ctx.strokeStyle = resolveCssVar(layout.strokeColor);
          ctx.lineWidth = layout.strokeWidth ?? 1;
          ctx.stroke();
        }
        ctx.restore();
        continue;
      }

      if (block.type === "image" || block.type === "icon" || block.type === "qr") {
        const src =
          block.type === "qr"
            ? assetPayload.imageHrefByBlockId[block.id] ?? buildQrImageUrl(block)
            : assetPayload.imageHrefByBlockId[block.id] ?? block.content ?? "";
        try {
          const image = await loadImageElement(src);
          if (block.type === "qr") {
            const pad = getQrVisualPadding(block);
            const innerW = Math.max(8, w - pad * 2);
            const innerH = Math.max(8, h - pad * 2);
            const side = Math.max(8, Math.min(innerW, innerH));
            const drawX = x + (w - side) / 2;
            const drawY = y + (h - side) / 2;
            ctx.drawImage(image, drawX, drawY, side, side);
          } else {
            ctx.drawImage(image, x, y, w, h);
          }
        } catch {
          // Ignore single asset failures to keep export available.
        }
        ctx.restore();
        continue;
      }

      const rawText = block.content ?? block.hint ?? "";
      const textMetrics = getTextRenderMetrics(layout, rawText);
      ctx.fillStyle = resolveCssVar(color);
      ctx.font = `${fontWeight} ${fontSize}px ${exportFontFamily}`;
      ctx.textAlign = textMetrics.canvasTextAlign;
      ctx.textBaseline = "middle";
      for (let idx = 0; idx < textMetrics.lines.length; idx += 1) {
        const line = textMetrics.lines[idx] || " ";
        const lineY = y + textMetrics.textOffsetY + idx * textMetrics.lineHeightPx + textMetrics.lineHeightPx / 2;
        ctx.fillText(line, textMetrics.baseX, lineY);
      }
      ctx.restore();
    }

    if (exportWatermark) {
      ctx.save();
      ctx.fillStyle = resolveCssVar("var(--muted-foreground)");
      ctx.globalAlpha = 0.6;
      ctx.font = "18px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(watermarkText, canvasSize.width - 24, canvasSize.height - 24);
      ctx.restore();
    }
    return canvas;
  };

  const renderExportCanvas = async (
    assetPayload: { backgroundImageHref?: string; imageHrefByBlockId: Record<string, string> },
    scale = exportScale
  ) => renderExportCanvasFallback(assetPayload, scale);

  const canvasToBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
    new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("canvas-to-blob-failed"));
            return;
          }
          resolve(blob);
        },
        type,
        quality
      );
    });

  const renderExportCanvasMinimal = async (
    assetPayload: { backgroundImageHref?: string; imageHrefByBlockId: Record<string, string> },
    scale = 1
  ) => {
    const safeScale = Math.max(0.25, Math.min(1, scale));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(canvasSize.width * safeScale));
    canvas.height = Math.max(1, Math.round(canvasSize.height * safeScale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("minimal-canvas-context-failed");
    ctx.scale(safeScale, safeScale);
    ctx.imageSmoothingEnabled = true;

    if (!exportTransparent) {
      fillCanvasBackground(ctx, canvasSize.width, canvasSize.height);
    }

    if (assetPayload.backgroundImageHref) {
      try {
        const bg = await loadImageElement(assetPayload.backgroundImageHref);
        ctx.drawImage(bg, 0, 0, canvasSize.width, canvasSize.height);
      } catch {
        // Ignore asset failure in minimal renderer.
      }
    }

    const sorted = [...blocksForExportRef.current]
      .filter((block) => block.layout && !block.hidden)
      .sort((a, b) => (a.layout?.zIndex ?? 0) - (b.layout?.zIndex ?? 0));

    for (const block of sorted) {
      const layout = block.layout!;
      const { x, y, w, h, align = "left", fontSize = 24, fontWeight = 600, lineHeight = 1.2, letterSpacing = 0, color = "var(--foreground)", background, radius = 0 } = layout;

      const bgMode = getLayoutBackgroundMode(layout);
      const bgColor = layout.bgColor ?? background;
      const bgFrom = layout.bgGradientFrom ?? bgColor ?? "var(--primary)";
      const bgTo = layout.bgGradientTo ?? bgColor ?? "var(--accent)";
      if (bgMode !== "none" || layout.bgImage) {
        drawRoundedRectPath(ctx, x, y, w, h, radius);
        ctx.save();
        ctx.clip();
        if (bgMode === "solid" && bgColor) {
          ctx.fillStyle = resolveCssVar(bgColor);
          ctx.fillRect(x, y, w, h);
        }
        if (bgMode === "gradient") {
          const grad = buildCanvasLinearGradient(
            ctx,
            x,
            y,
            w,
            h,
            Math.max(0, Math.min(360, Number(layout.bgGradientAngle ?? 135))),
            bgFrom,
            bgTo
          );
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, w, h);
        }
        const bgImageSrc = assetPayload.imageHrefByBlockId[block.id];
        if (bgImageSrc) {
          try {
            const bgImg = await loadImageElement(bgImageSrc);
            const fit = layout.bgImageFit ?? "cover";
            if (fit === "contain") {
              const ratio = Math.min(w / bgImg.width, h / bgImg.height);
              const drawW = bgImg.width * ratio;
              const drawH = bgImg.height * ratio;
              const px = x + (w - drawW) * ((layout.bgImagePosX ?? 50) / 100);
              const py = y + (h - drawH) * ((layout.bgImagePosY ?? 50) / 100);
              ctx.drawImage(bgImg, px, py, drawW, drawH);
            } else {
              const ratio = Math.max(w / bgImg.width, h / bgImg.height);
              const drawW = bgImg.width * ratio;
              const drawH = bgImg.height * ratio;
              const px = x + (w - drawW) * ((layout.bgImagePosX ?? 50) / 100);
              const py = y + (h - drawH) * ((layout.bgImagePosY ?? 50) / 100);
              ctx.drawImage(bgImg, px, py, drawW, drawH);
            }
          } catch {
            // Ignore block bg image failures.
          }
        }
        ctx.restore();
      }

      if (block.type === "shape") {
        drawRoundedRectPath(ctx, x, y, w, h, radius);
        ctx.fillStyle = resolveCssVar(layout.background ?? layout.bgColor ?? color);
        ctx.fill();
        if (layout.strokeColor) {
          ctx.strokeStyle = resolveCssVar(layout.strokeColor);
          ctx.lineWidth = layout.strokeWidth ?? 1;
          ctx.stroke();
        }
        continue;
      }

      if (block.type === "image" || block.type === "icon" || block.type === "qr") {
        const src =
          block.type === "qr"
            ? assetPayload.imageHrefByBlockId[block.id] ?? ""
            : assetPayload.imageHrefByBlockId[block.id] ?? block.content ?? "";
        try {
          if (!src) continue;
          const image = await loadImageElement(src);
          if (block.type === "qr") {
            const side = Math.max(8, Math.min(w, h));
            const drawX = x + (w - side) / 2;
            const drawY = y + (h - side) / 2;
            ctx.drawImage(image, drawX, drawY, side, side);
          } else {
            ctx.drawImage(image, x, y, w, h);
          }
        } catch {
          // Ignore asset failure in minimal renderer.
        }
        continue;
      }

      const rawText = block.content ?? block.hint ?? "";
      const textMetrics = getTextRenderMetrics(layout, rawText);
      ctx.fillStyle = resolveCssVar(color);
      ctx.font = `${fontWeight} ${fontSize}px ${exportFontFamily}`;
      ctx.textAlign = textMetrics.canvasTextAlign;
      ctx.textBaseline = "middle";
      for (let idx = 0; idx < textMetrics.lines.length; idx += 1) {
        const line = textMetrics.lines[idx] || " ";
        const lineY = y + textMetrics.textOffsetY + idx * textMetrics.lineHeightPx + textMetrics.lineHeightPx / 2;
        ctx.fillText(line, textMetrics.baseX, lineY);
      }
    }

    if (exportWatermark) {
      ctx.save();
      ctx.fillStyle = resolveCssVar("var(--muted-foreground)");
      ctx.globalAlpha = 0.6;
      ctx.font = "18px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(watermarkText, canvasSize.width - 24, canvasSize.height - 24);
      ctx.restore();
    }

    return canvas;
  };

  const prepareExportAssetPayload = async () => {
    const backgroundImageHref = canvasBackground ? await resolveExportAsset(canvasBackground) : undefined;
    const exportBlocks = blocksForExportRef.current;
    const imageBlocks = exportBlocks.filter((block) => block.type === "image" && Boolean(block.content));
    const qrBlocks = exportBlocks.filter((block) => block.type === "qr");
    const bgImageBlocks = exportBlocks.filter((block) => Boolean(block.layout?.bgImage));
    const entries = await Promise.all(
      [
        ...imageBlocks.map(async (block) => [block.id, await resolveExportAsset(block.content ?? "")] as const),
        ...qrBlocks.map(async (block) => [block.id, await resolveExportAsset(buildQrImageUrl(block))] as const),
        ...bgImageBlocks.map(async (block) => [block.id, await resolveExportAsset(block.layout?.bgImage ?? "")] as const),
      ]
    );
    return {
      backgroundImageHref,
      imageHrefByBlockId: Object.fromEntries(entries),
    };
  };

  const runExportPNG = async () => {
    updateExportProgress(10, "准备导出资源");
    const assetPayload = await prepareExportAssetPayload();
    const scaleCandidates = Array.from(new Set([exportScale, 1, 0.75, 0.5].filter((v) => Number.isFinite(v) && v > 0)));
    let success = false;
    let lastErrorMessage = "";
    for (let i = 0; i < scaleCandidates.length; i += 1) {
      const scale = scaleCandidates[i] ?? 1;
      updateExportProgress(40 + i * 12, `渲染 PNG (${scale}x)`);
      try {
        const canvas = await renderExportCanvas(assetPayload, scale);
        updateExportProgress(85, "写入文件");
        const blob = await canvasToBlob(canvas, "image/png");
        const pngUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = pngUrl;
        link.download = `poster-${selectedTemplate.id}.png`;
        link.click();
        URL.revokeObjectURL(pngUrl);
        appendExportRecord("png", "success");
        updateExportProgress(100, "导出完成");
        success = true;
        break;
      } catch (error) {
        lastErrorMessage = error instanceof Error ? error.message : "unknown-export-error";
        // Try next lower scale.
      }
    }
    if (!success) {
      try {
        updateExportProgress(88, "启用安全模式导出");
        const minimalCanvas = await renderExportCanvasMinimal(assetPayload, 1);
        const blob = await canvasToBlob(minimalCanvas, "image/png");
        const pngUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = pngUrl;
        link.download = `poster-${selectedTemplate.id}.png`;
        link.click();
        URL.revokeObjectURL(pngUrl);
        appendExportRecord("png", "success");
        updateExportProgress(100, "导出完成（安全模式）");
        success = true;
      } catch (error) {
        lastErrorMessage = error instanceof Error ? error.message : lastErrorMessage;
      }
    }
    if (!success) {
      appendExportRecord("png", "failed");
      console.error("PNG export failed", { reason: lastErrorMessage || "unknown" });
      updateExportProgress(100, "导出失败，请检查图片资源跨域配置");
    }
  };

  const runExportSVG = async () => {
    updateExportProgress(15, "准备导出资源");
    const assetPayload = await prepareExportAssetPayload();
    updateExportProgress(50, "生成 SVG");
    const svg = buildSvg(assetPayload);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    updateExportProgress(80, "写入文件");
    const link = document.createElement("a");
    link.href = url;
    link.download = `poster-${selectedTemplate.id}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    appendExportRecord("svg", "success");
    updateExportProgress(100, "导出完成");
  };

  const runExportPDF = async () => {
    updateExportProgress(15, "准备导出资源");
    const assetPayload = await prepareExportAssetPayload();
    updateExportProgress(55, "渲染 PDF 页面");
    try {
      const canvas = await renderExportCanvas(assetPayload);
      updateExportProgress(80, "封装 PDF");
      const jpegBlob = await canvasToBlob(canvas, "image/jpeg", 0.92);
      const jpegUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error("pdf-jpeg-read-failed"));
        reader.readAsDataURL(jpegBlob);
      });
      const jpegBytes = dataUrlToBytes(jpegUrl);
      const pdfBytes = buildPdfFromJpeg(jpegBytes, canvas.width, canvas.height);
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `poster-${selectedTemplate.id}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      appendExportRecord("pdf", "success");
      updateExportProgress(100, "导出完成");
    } catch {
      appendExportRecord("pdf", "failed");
      updateExportProgress(100, "导出失败，请检查图片资源跨域配置");
    }
  };

  const runExportByType = async (type: "png" | "svg" | "pdf") => {
    if (isExporting) return;
    setIsExporting(true);
    updateExportProgress(2, "开始导出");
    try {
      if (type === "png") await runExportPNG();
      if (type === "svg") await runExportSVG();
      if (type === "pdf") await runExportPDF();
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
        setExportProgressLabel("");
      }, 500);
    }
  };

  const flushEditingTextForExport = async () => {
    if (!activeBlockId || !isEditing) return;
    const activeBlock = blocksForExportRef.current.find((block) => block.id === activeBlockId);
    if (!activeBlock || !isTextualBlock(activeBlock)) return;
    const node = textBlockRefs.current[activeBlockId];
    if (!node) return;
    const nextValue = normalizeEditableText(node.innerText ?? "");
    setBlocks((prev) => {
      const next = prev.map((block) => (block.id === activeBlockId ? { ...block, content: nextValue } : block));
      blocksForExportRef.current = next;
      return next;
    });
    setIsEditing(false);
    node.blur();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  };

  const ensureFontsReadyForExport = async () => {
    if (typeof document === "undefined") return;
    try {
      if ("fonts" in document) {
        await (document as Document & { fonts: FontFaceSet }).fonts.ready;
      }
    } catch {
      // Ignore font readiness errors and continue export.
    }
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  };

  const triggerExport = async (type: "png" | "svg" | "pdf") => {
    await flushEditingTextForExport();
    await ensureFontsReadyForExport();
    if (exportWarnings.length === 0) {
      await runExportByType(type);
      return;
    }
    setPendingExportType(type);
    setShowExportDialog(true);
  };

  const addImageBlock = (dataUrl: string) => {
    const id = `image-${Date.now()}`;
    const next: TemplateBlock = {
      id,
      type: "image",
      content: dataUrl,
      image: { fit: "cover", scale: 1, offsetX: 0, offsetY: 0 },
      layout: { x: 120, y: 520, w: 360, h: 360, radius: 16, zIndex: 1 },
    };
    pushHistory();
    setBlocks((prev) => [...prev, next]);
    setActiveBlockId(id);
  };

  const markMaterialUsed = (materialId: string) => {
    setRecentMaterialIds((prev) => pushRecentMaterialId(materialId, prev));
  };

  const toggleFavoriteMaterial = (materialId: string) => {
    setFavoriteMaterialIds((prev) => toggleFavoriteMaterialId(materialId, prev));
  };

  const addMaterialBlock = (material: (typeof MATERIALS)[number]) => {
    markMaterialUsed(material.id);
    if (material.type === "background") {
      setCanvasBackground(material.src);
      return;
    }
    const id = `${material.type}-${Date.now()}`;
    const isIcon = material.type === "icon";
    const next: TemplateBlock = {
      id,
      type: "image",
      content: material.src,
      image: { fit: "cover", scale: 1, offsetX: 0, offsetY: 0 },
      layout: {
        x: 140,
        y: 420,
        w: isIcon ? 120 : 360,
        h: isIcon ? 120 : 360,
        radius: isIcon ? 0 : 16,
      },
    };
    pushHistory();
    setBlocks((prev) => [...prev, next]);
    setActiveBlockId(id);
  };

  const addTextBlock = (variant: "title" | "subtitle" | "body" | "caption") => {
    const id = `text-${Date.now()}`;
    const presets = {
      title: { fontSize: 56, fontWeight: 700, w: 560, h: 80 },
      subtitle: { fontSize: 36, fontWeight: 600, w: 520, h: 60 },
      body: { fontSize: 24, fontWeight: 500, w: 420, h: 48 },
      caption: { fontSize: 18, fontWeight: 500, w: 320, h: 40 },
    };
    const preset = presets[variant];
    const next: TemplateBlock = {
      id,
      type: "text",
      content: variant === "title" ? "标题文本" : variant === "subtitle" ? "副标题文本" : variant === "body" ? "正文文本" : "说明文字",
      layout: {
        x: 120,
        y: 240,
        w: preset.w,
        h: preset.h,
        fontSize: preset.fontSize,
        fontWeight: preset.fontWeight,
        color: "var(--foreground)",
      },
    };
    pushHistory();
    setBlocks((prev) => [...prev, next]);
    setActiveBlockId(id);
    setSelectedIds([id]);
  };

  const addShapeBlock = (variant: "rect" | "circle" | "line") => {
    const id = `shape-${Date.now()}`;
    const base = {
      rect: { w: 240, h: 140, radius: 16 },
      circle: { w: 160, h: 160, radius: 999 },
      line: { w: 260, h: 8, radius: 999 },
    };
    const preset = base[variant];
    const next: TemplateBlock = {
      id,
      type: "shape",
      layout: {
        x: 120,
        y: 320,
        w: preset.w,
        h: preset.h,
        radius: preset.radius,
        background: "var(--primary)",
      },
    };
    pushHistory();
    setBlocks((prev) => [...prev, next]);
    setActiveBlockId(id);
    setSelectedIds([id]);
  };

  const addIconBlock = (icon: { id: string; lucideName: string }) => {
    const id = `${icon.id}-${Date.now()}`;
    const next: TemplateBlock = {
      id,
      type: "icon",
      icon: {
        name: icon.lucideName,
        color: "#ffffff",
        strokeWidth: 2,
      },
      layout: { x: 120, y: 420, w: 140, h: 140, radius: 0, zIndex: 2 },
    };
    pushHistory();
    setBlocks((prev) => [...prev, next]);
    setActiveBlockId(id);
    setSelectedIds([id]);
  };

  const buildIconSvg = (block: TemplateBlock) => {
    const color = block.icon?.color ?? "var(--foreground)";
    const strokeWidth = block.icon?.strokeWidth ?? 2;
    let svg = block.icon?.svg ?? "";
    if (!svg && block.icon?.name) {
      const Icon = lucideIcons[block.icon.name as keyof typeof lucideIcons] as LucideIcon | undefined;
      if (!Icon) return "";
      svg = renderToStaticMarkup(React.createElement(Icon, { color, strokeWidth, size: 256 }));
      return svg;
    }
    if (!svg) return "";
    svg = svg.replace(/stroke=\"currentColor\"/g, `stroke="${color}"`);
    svg = svg.replace(/fill=\"currentColor\"/g, `fill="${color}"`);
    svg = svg.replace(/stroke-width=\"[^\"]*\"/g, `stroke-width="${strokeWidth}"`);
    return svg;
  };

  const buildIconDataUrl = (block: TemplateBlock) => {
    const svg = buildIconSvg(block);
    if (!svg) return "";
    const encoded = encodeURIComponent(svg).replace(/'/g, "%27").replace(/"/g, "%22");
    return `data:image/svg+xml,${encoded}`;
  };

  const buildQrCenterIconDataUrl = (block: TemplateBlock) => {
    const name = block.qr?.centerIcon;
    if (!name || name === "none") return "";
    const Icon = lucideIcons[name as keyof typeof lucideIcons] as LucideIcon | undefined;
    if (!Icon) return "";
    const color = block.qr?.centerIconColor ?? "#000000";
    const svg = renderToStaticMarkup(React.createElement(Icon, { color, strokeWidth: 2.5, size: 256 }));
    const encoded = encodeURIComponent(svg).replace(/'/g, "%27").replace(/"/g, "%22");
    return `data:image/svg+xml,${encoded}`;
  };

  const allMaterials = useMemo(
    () => [...uploadedMaterials, ...MATERIALS].filter((item) => item.type !== "icon"),
    [uploadedMaterials]
  );

  const filteredMaterials = useMemo(() => {
    let source = allMaterials;
    if (materialSourceFilter === "favorite") {
      const set = new Set(favoriteMaterialIds);
      source = source.filter((item) => set.has(item.id));
    } else if (materialSourceFilter === "recent") {
      const order = new Map(recentMaterialIds.map((id, index) => [id, index]));
      source = source
        .filter((item) => order.has(item.id))
        .sort((a, b) => (order.get(a.id) ?? 9999) - (order.get(b.id) ?? 9999));
    } else if (materialSourceFilter === "upload") {
      const uploaded = new Set(uploadedMaterials.map((item) => item.id));
      source = source.filter((item) => uploaded.has(item.id));
    }
    return source.filter((item) => {
      const matchCategory =
        materialSourceFilter === "upload" ||
        activeMaterialCategory === "推荐" ||
        item.category === activeMaterialCategory;
      const matchQuery = !materialQuery || item.name.toLowerCase().includes(materialQuery.toLowerCase());
      return matchCategory && matchQuery;
    });
  }, [
    allMaterials,
    materialSourceFilter,
    favoriteMaterialIds,
    recentMaterialIds,
    uploadedMaterials,
    activeMaterialCategory,
    materialQuery,
  ]);

  const iconKeyMap = useMemo(() => {
    const map = new Map<string, string>();
    const normalize = (value: string) => value.replace(/[^a-z0-9]/gi, "").toLowerCase();
    Object.keys(lucideIcons).forEach((key) => {
      map.set(normalize(key), key);
    });
    return { map, normalize };
  }, []);

  const allTemplates = useMemo(() => [...userTemplates, ...TEMPLATES], [userTemplates]);
  const userTemplateIds = useMemo(() => new Set(userTemplates.map((item) => item.id)), [userTemplates]);
  const selectedTemplateIsUser = userTemplateIds.has(selectedTemplate.id);
  const visibleTemplates = useMemo(
    () =>
      allTemplates.filter((item) => {
        const matchScenario = activeScenarioFilter === "all" || item.scenario === activeScenarioFilter;
        const matchStyle = activeStyleFilter === "all" || item.style === activeStyleFilter;
        return matchScenario && matchStyle;
      }),
    [allTemplates, activeScenarioFilter, activeStyleFilter]
  );
  const styleLabelMap: Record<PosterTemplate["style"], string> = {
    minimal: "极简",
    commerce: "电商",
    brand: "品牌",
    tech: "科技",
    festival: "节日",
  };
  const effectPresets: Array<{
    id: string;
    label: string;
    layout: Partial<NonNullable<TemplateBlock["layout"]>>;
  }> = [
    {
      id: "clean",
      label: "清晰",
      layout: {
        blur: 0,
        brightness: 100,
        contrast: 100,
        saturation: 100,
        opacity: 1,
        shadowBlur: 0,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        shadowOpacity: 0,
      },
    },
    {
      id: "commerce",
      label: "电商冲击",
      layout: {
        blur: 0,
        brightness: 112,
        contrast: 132,
        saturation: 138,
        opacity: 1,
        shadowColor: "#000000",
        shadowBlur: 18,
        shadowOffsetX: 0,
        shadowOffsetY: 8,
        shadowOpacity: 0.28,
      },
    },
    {
      id: "neon",
      label: "霓虹",
      layout: {
        blur: 0,
        brightness: 118,
        contrast: 145,
        saturation: 170,
        opacity: 1,
        shadowColor: "var(--primary)",
        shadowBlur: 26,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        shadowOpacity: 0.45,
      },
    },
    {
      id: "film",
      label: "电影感",
      layout: {
        blur: 0,
        brightness: 88,
        contrast: 122,
        saturation: 76,
        opacity: 0.95,
        shadowColor: "#000000",
        shadowBlur: 24,
        shadowOffsetX: 0,
        shadowOffsetY: 10,
        shadowOpacity: 0.3,
      },
    },
    {
      id: "frost",
      label: "磨砂",
      layout: {
        blur: 6,
        brightness: 106,
        contrast: 94,
        saturation: 88,
        opacity: 0.92,
        shadowColor: "#ffffff",
        shadowBlur: 16,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        shadowOpacity: 0.22,
      },
    },
  ];

  const persistTemplate = (template: PosterTemplate) => {
    setUserTemplates((prev) => upsertUserTemplate(template, prev));
    setSelectedTemplate(template);
  };

  const saveAsNewTemplate = () => {
    const nextName = templateNameInput.trim() || `我的模板 ${new Date().toLocaleDateString()}`;
    const template: PosterTemplate = {
      id: `user-${Date.now()}`,
      name: nextName,
      tone: selectedTemplate.tone,
      scenario: selectedTemplate.scenario,
      style: selectedTemplate.style,
      aspect: selectedTemplate.aspect,
      size: { ...canvasSize },
      palette: [canvasColor, ...(selectedTemplate.palette ?? [])].filter((value, index, array) => array.indexOf(value) === index).slice(0, 6),
      blocks: JSON.parse(JSON.stringify(blocks)),
    };
    persistTemplate(template);
    setTemplateNameInput(nextName);
  };

  const updateCurrentUserTemplate = () => {
    if (!selectedTemplateIsUser) return;
    const nextName = templateNameInput.trim() || selectedTemplate.name;
    const template: PosterTemplate = {
      ...selectedTemplate,
      name: nextName,
      size: { ...canvasSize },
      palette: [canvasColor, ...(selectedTemplate.palette ?? [])].filter((value, index, array) => array.indexOf(value) === index).slice(0, 6),
      blocks: JSON.parse(JSON.stringify(blocks)),
    };
    persistTemplate(template);
    setTemplateNameInput(nextName);
  };

  const deleteCurrentUserTemplate = () => {
    if (!selectedTemplateIsUser) return;
    const next = removeUserTemplate(selectedTemplate.id, userTemplates);
    setUserTemplates(next);
    const fallback = TEMPLATES[0];
    applyTemplate(fallback);
  };

  const applyEffectPreset = (blockId: string, presetId: string) => {
    const preset = effectPresets.find((item) => item.id === presetId);
    if (!preset) return;
    pushHistory();
    const targetIds = selectedIds.length > 1 && selectedIds.includes(blockId) ? selectedIds : [blockId];
    setBlocks((prev) =>
      prev.map((block) => {
        if (!targetIds.includes(block.id) || !block.layout) return block;
        return { ...block, layout: { ...block.layout, ...preset.layout } };
      })
    );
  };

  const handleAddIconByName = () => {
    const value = iconQuery.trim();
    if (!value) return;
    const key = iconKeyMap.map.get(iconKeyMap.normalize(value));
    if (!key) {
      setIconStatus("未找到对应图标，请检查名称");
      return;
    }
    addIconBlock({ id: `icon-${key.toLowerCase()}`, lucideName: key });
    setIconStatus(`已插入 ${key}`);
  };

  const focusProblemBlock = (ids: string[]) => {
    const target = ids.find((id) => {
      const block = blocks.find((item) => item.id === id);
      return Boolean(block?.layout && !block.hidden);
    });
    if (!target) return;
    setActiveBlockId(target);
    setSelectedIds([target]);
    setIsEditing(false);
  };

  const exportWarnings = useMemo(() => {
    const warnings: ExportWarning[] = [];
    const isPreset = SIZE_PRESETS.some(
      (preset) => preset.width === canvasSize.width && preset.height === canvasSize.height
    );
    if (!isPreset) {
      warnings.push({ id: "non-preset-size", group: "canvas", message: "当前尺寸不是常用预设，可能影响平台审核。" });
    }
    const hasRemoteImages = blocks.some(
      (block) => block.type === "image" && block.content && block.content.startsWith("http")
    );
    const hasRemoteBackground = canvasBackground ? canvasBackground.startsWith("http") : false;
    if (hasRemoteImages || hasRemoteBackground) {
      warnings.push({ id: "remote-assets", group: "asset", message: "存在外链图片，导出 PNG 可能受到跨域限制，建议上传本地图片。" });
    }
    const hiddenBlocks = blocks.filter((block) => block.hidden && block.layout);
    if (hiddenBlocks.length > 0) {
      warnings.push({
        id: "hidden-blocks",
        group: "layer",
        message: `存在 ${hiddenBlocks.length} 个隐藏元素，导出不会包含这些元素。`,
        blockIds: hiddenBlocks.map((item) => item.id),
      });
    }
    const lockedBlocks = blocks.filter((block) => block.locked && block.layout);
    if (lockedBlocks.length > 0) {
      warnings.push({
        id: "locked-blocks",
        group: "layer",
        message: `存在 ${lockedBlocks.length} 个锁定元素，导出会保留锁定状态下的最终位置。`,
        blockIds: lockedBlocks.map((item) => item.id),
      });
    }
    const invalidLayouts = blocks.filter((block) => {
      const layout = block.layout;
      if (!layout) return false;
      return (
        Number.isNaN(layout.x) ||
        Number.isNaN(layout.y) ||
        Number.isNaN(layout.w) ||
        Number.isNaN(layout.h) ||
        layout.w <= 0 ||
        layout.h <= 0
      );
    });
    if (invalidLayouts.length > 0) {
      warnings.push({
        id: "invalid-layout",
        group: "layout",
        message: `存在 ${invalidLayouts.length} 个元素尺寸异常（<=0 或非法值），建议修复后导出。`,
        blockIds: invalidLayouts.map((item) => item.id),
      });
    }
    const overflowLayouts = blocks.filter((block) => {
      const layout = block.layout;
      if (!layout) return false;
      return (
        layout.x < 0 ||
        layout.y < 0 ||
        layout.x + layout.w > canvasSize.width ||
        layout.y + layout.h > canvasSize.height
      );
    });
    if (overflowLayouts.length > 0) {
      warnings.push({
        id: "overflow-layout",
        group: "layout",
        message: `存在 ${overflowLayouts.length} 个元素超出画布边界，导出会被裁切。`,
        blockIds: overflowLayouts.map((item) => item.id),
      });
    }
    const emptyTextBlocks = blocks.filter((block) => {
      if (!["title", "subtitle", "date", "cta", "badge", "text"].includes(block.type)) return false;
      return !(block.content ?? "").trim();
    });
    if (emptyTextBlocks.length > 0) {
      warnings.push({
        id: "empty-text",
        group: "text",
        message: `存在 ${emptyTextBlocks.length} 个空文本元素，导出可能出现空白块。`,
        blockIds: emptyTextBlocks.map((item) => item.id),
      });
    }
    const tinyTextBlocks = blocks.filter((block) => {
      if (!block.layout) return false;
      if (!["title", "subtitle", "date", "cta", "badge", "text"].includes(block.type)) return false;
      return (block.layout.fontSize ?? 24) < 10;
    });
    if (tinyTextBlocks.length > 0) {
      warnings.push({
        id: "tiny-text",
        group: "text",
        message: `存在 ${tinyTextBlocks.length} 个过小文字（<10px），建议调大字号。`,
        blockIds: tinyTextBlocks.map((item) => item.id),
      });
    }
    if (blocks.length > 150) {
      warnings.push({ id: "too-many-blocks", group: "performance", message: "元素数量较多，导出可能变慢。" });
    }
    warnings.push(
      ...buildProfileWarnings({
        profile: exportProfile,
        canvasSize,
        blocks,
      })
    );
    return warnings;
  }, [blocks, canvasSize, canvasBackground, exportProfile]);

  const exportWarningsGrouped = useMemo(() => {
    const groupOrder: ExportWarning["group"][] = ["layer", "layout", "text", "asset", "canvas", "performance"];
    return groupOrder
      .map((group) => ({
        group,
        label: EXPORT_WARNING_GROUP_LABEL[group],
        items: exportWarnings.filter((item) => item.group === group),
      }))
      .filter((item) => item.items.length > 0);
  }, [exportWarnings]);

  const handleResizePointerDown = (
    event: PointerEvent<HTMLDivElement>,
    block: TemplateBlock,
    handle: "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"
  ) => {
    event.preventDefault();
    event.stopPropagation();
    if (!block.layout) return;
    resizeRef.current = {
      id: block.id,
      startX: event.clientX,
      startY: event.clientY,
      originX: block.layout.x,
      originY: block.layout.y,
      originW: block.layout.w,
      originH: block.layout.h,
      handle,
      historyPushed: false,
    };
  };

  const handleRotatePointerDown = (event: PointerEvent<HTMLDivElement>, block: TemplateBlock) => {
    event.preventDefault();
    event.stopPropagation();
    if (!block.layout) return;
    const { x, y, w, h } = block.layout;
    const centerX = x + w / 2;
    const centerY = y + h / 2;
    const point = getCanvasPoint(event);
    const startAngle = Math.atan2(point.y - centerY, point.x - centerX);
    rotateRef.current = {
      id: block.id,
      originAngle: block.layout.rotate ?? 0,
      centerX,
      centerY,
      startAngle,
      historyPushed: false,
    };
  };

  const handleCanvasPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (resizeRef.current) {
      const { id, startX, startY, originW, originH, originX, originY, handle } = resizeRef.current;
      const dx = (event.clientX - startX) / canvasScale;
      const dy = (event.clientY - startY) / canvasScale;
      if (!resizeRef.current.historyPushed && (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)) {
        pushHistory();
        resizeRef.current.historyPushed = true;
      }
      setBlocks((prev) =>
        prev.map((block) => {
          if (block.id !== id || !block.layout) return block;
          let nextX = originX;
          let nextY = originY;
          let nextW = originW;
          let nextH = originH;
          if (handle.includes("e")) nextW = originW + dx;
          if (handle.includes("s")) nextH = originH + dy;
          if (handle.includes("w")) {
            nextW = originW - dx;
            nextX = originX + dx;
          }
          if (handle.includes("n")) {
            nextH = originH - dy;
            nextY = originY + dy;
          }
          const rect = clampBlockRect({ x: nextX, y: nextY, w: nextW, h: nextH });
          return { ...block, layout: { ...block.layout, x: rect.x, y: rect.y, w: rect.w, h: rect.h } };
        })
      );
      return;
    }
    if (rotateRef.current) {
      const { id, originAngle, centerX, centerY, startAngle } = rotateRef.current;
      const point = getCanvasPoint(event);
      const current = Math.atan2(point.y - centerY, point.x - centerX);
      const delta = current - startAngle;
      const angle = Math.round((originAngle + (delta * 180) / Math.PI) * 10) / 10;
      if (!rotateRef.current.historyPushed && Math.abs(angle - originAngle) > 0.2) {
        pushHistory();
        rotateRef.current.historyPushed = true;
      }
      setBlocks((prev) =>
        prev.map((block) =>
          block.id === id && block.layout ? { ...block, layout: { ...block.layout, rotate: angle } } : block
        )
      );
    }
  };

  const handleCanvasPointerUp = () => {
    resizeRef.current = null;
    rotateRef.current = null;
  };

  const handleCanvasSelectionPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isPanning || handMode || panRef.current) return;
    if (event.button !== 0) return;
    if (event.target !== event.currentTarget) return;
    const point = getCanvasPoint(event);
    selectionRef.current = { startX: point.x, startY: point.y, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelectionBox({ x: point.x, y: point.y, w: 0, h: 0 });
    setIsEditing(false);
    setActiveBlockId(null);
    if (!event.shiftKey) setSelectedIds([]);
  };

  const handleCanvasSelectionPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const selection = selectionRef.current;
    if (!selection) return;
    const point = getCanvasPoint(event);
    setSelectionBox(normalizeRect(selection.startX, selection.startY, point.x, point.y));
  };

  const handleCanvasSelectionPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const selection = selectionRef.current;
    if (!selection) return;
    if (event.currentTarget.hasPointerCapture(selection.pointerId)) {
      event.currentTarget.releasePointerCapture(selection.pointerId);
    }
    const point = getCanvasPoint(event);
    const rect = normalizeRect(selection.startX, selection.startY, point.x, point.y);
    selectionRef.current = null;
    setSelectionBox(null);
    if (rect.w < 4 && rect.h < 4) return;
    const hitIds = blocks
      .filter((block) => block.layout && !block.hidden)
      .filter((block) => rectIntersects(rect, block.layout!))
      .map((block) => block.id);
    if (event.shiftKey) {
      setSelectedIds((prev) => [...new Set([...prev, ...hitIds])]);
      return;
    }
    setSelectedIds(hitIds);
    setActiveBlockId(hitIds[0] ?? null);
  };

  const handleMaterialDragStart = (event: React.DragEvent<HTMLElement>, materialId: string) => {
    event.dataTransfer.setData("material-id", materialId);
  };

  const handleCanvasDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const materialId = event.dataTransfer.getData("material-id");
    const material = allMaterials.find((item) => item.id === materialId);
    if (!material) return;
    markMaterialUsed(material.id);
    if (material.type === "background") {
      setCanvasBackground(material.src);
      return;
    }
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dropX = (event.clientX - rect.left) / canvasScale;
    const dropY = (event.clientY - rect.top) / canvasScale;
    const isIcon = material.type === "icon";
    const next: TemplateBlock = {
      id: `${material.type}-${Date.now()}`,
      type: "image",
      content: material.src,
      image: { fit: "cover", scale: 1, offsetX: 0, offsetY: 0 },
      layout: {
        x: dropX - (isIcon ? 60 : 180),
        y: dropY - (isIcon ? 60 : 180),
        w: isIcon ? 120 : 360,
        h: isIcon ? 120 : 360,
        radius: isIcon ? 0 : 16,
        zIndex: 1,
      },
    };
    const layout = next.layout;
    if (!layout) return;
    const clamped = clampBlockPosition({ x: layout.x, y: layout.y }, layout);
    layout.x = clamped.x;
    layout.y = clamped.y;
    pushHistory();
    setBlocks((prev) => [...prev, next]);
    setActiveBlockId(next.id);
  };

  useEffect(() => {
    pushHistory();
  }, []);

  useEffect(() => {
    setUserTemplates(loadUserTemplates());
    setFavoriteMaterialIds(loadFavoriteMaterialIds());
    setRecentMaterialIds(loadRecentMaterialIds());
    setUploadedMaterials(loadUploadedMaterials());
  }, []);

  useEffect(() => {
    setTemplateNameInput(selectedTemplate.name);
  }, [selectedTemplate.id, selectedTemplate.name]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const saved = localStorage.getItem("posterlab-theme");
    if (saved) {
      root.classList.toggle("dark", saved === "dark");
      setIsDarkMode(saved === "dark");
      return;
    }
    setIsDarkMode(root.classList.contains("dark"));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(MOTION_MODE_STORAGE_KEY);
    if (raw === "off" || raw === "normal" || raw === "enhanced") {
      setMotionMode(raw);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = window.localStorage.getItem(ONBOARDING_DISMISSED_KEY) === "1";
    if (!dismissed) setShowOnboarding(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(LAYER_PANEL_COLLAPSE_KEY);
    if (!raw) return;
    setIsLayerPanelCollapsed(raw === "1");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LAYER_PANEL_COLLAPSE_KEY, isLayerPanelCollapsed ? "1" : "0");
  }, [isLayerPanelCollapsed]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) {
        draftHydratedRef.current = true;
        return;
      }
      const draft = JSON.parse(raw) as DraftPayload;
      if (!draft.blocks || !draft.canvasSize) {
        draftHydratedRef.current = true;
        return;
      }
      applyDraftPayload(draft);
      resetHistoryWithSnapshot(buildSnapshotFromDraft(draft));
      setDraftNotice({
        templateName: draft.templateName ?? draft.templateId ?? "未命名",
        updatedAt: draft.updatedAt,
      });
      draftHydratedRef.current = true;
    } catch {
      // Ignore malformed drafts and continue with template defaults.
      draftHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !draftHydratedRef.current) return;
    const timer = window.setTimeout(() => {
      const payload = {
        templateId: selectedTemplate.id,
        templateName: selectedTemplate.name,
        blocks,
        canvasSize,
        canvasBackground,
        canvasColor,
        canvasBgMode,
        canvasGradientFrom,
        canvasGradientTo,
        canvasGradientAngle,
        canvasGradientStop,
        exportProfileId,
        exportScale,
        exportTransparent,
        exportWatermark,
        watermarkText,
        showGrid,
        snapEnabled,
        guideSnapEnabled,
        gridSize,
        updatedAt: Date.now(),
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      setSaveStatus("saved");
    }, 500);
    return () => window.clearTimeout(timer);
  }, [
    selectedTemplate.id,
    blocks,
    canvasSize,
    canvasBackground,
    canvasColor,
    canvasBgMode,
    canvasGradientFrom,
    canvasGradientTo,
    canvasGradientAngle,
    canvasGradientStop,
    exportProfileId,
    exportScale,
    exportTransparent,
    exportWatermark,
    watermarkText,
    showGrid,
    snapEnabled,
    guideSnapEnabled,
    gridSize,
  ]);

  useEffect(() => {
    if (!draftHydratedRef.current) return;
    if (historyRef.current.length === 0) {
      resetHistoryWithSnapshot(captureSnapshot());
      return;
    }
    const pending = pendingHistoryRef.current;
    if (!pending) return;
    const after = captureSnapshot();
    if (isSameSnapshot(pending, after)) {
      pendingHistoryRef.current = null;
      return;
    }
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    const tail = historyRef.current[historyRef.current.length - 1];
    if (!isSameSnapshot(tail, pending)) {
      historyRef.current.push(pending);
    }
    historyRef.current.push(after);
    historyIndexRef.current = historyRef.current.length - 1;
    pendingHistoryRef.current = null;
    setHistoryState({ index: historyIndexRef.current, length: historyRef.current.length });
  }, [blocks, canvasSize, canvasBackground, canvasColor, canvasBgMode, canvasGradientFrom, canvasGradientTo, canvasGradientAngle, canvasGradientStop, selectedTemplate.id]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!activeBlockId && selectedIds.length === 0) return;
      const isInput = (event.target as HTMLElement)?.tagName === "INPUT";
      const isEditable = (event.target as HTMLElement)?.isContentEditable;
      if (isInput || isEditable) return;
      if (event.key === "Delete" || event.key === "Backspace") {
        const targetIds = selectedIds.length > 0 ? selectedIds : activeBlockId ? [activeBlockId] : [];
        deleteBlocksByIds(targetIds);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "c") {
        const targetId = activeBlockId ?? selectedIds[0];
        if (targetId) copyBlocks([targetId]);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "v") {
        pasteBlock();
      }
      const step = event.shiftKey ? 10 : 1;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        pushHistory();
        const deltas = {
          ArrowUp: { x: 0, y: -step },
          ArrowDown: { x: 0, y: step },
          ArrowLeft: { x: -step, y: 0 },
          ArrowRight: { x: step, y: 0 },
        } as const;
        const delta = deltas[event.key as keyof typeof deltas];
        setBlocks((prev) =>
          prev.map((block) => {
            if (!selectedIds.includes(block.id) || !block.layout) return block;
            const next = clampBlockPosition(
              { x: block.layout.x + delta.x, y: block.layout.y + delta.y },
              block.layout
            );
            return { ...block, layout: { ...block.layout, x: next.x, y: next.y } };
          })
        );
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          const next = Math.min(historyRef.current.length - 1, historyIndexRef.current + 1);
          restoreHistory(next);
        } else {
          const next = Math.max(0, historyIndexRef.current - 1);
          restoreHistory(next);
        }
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        const next = Math.min(historyRef.current.length - 1, historyIndexRef.current + 1);
        restoreHistory(next);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a") {
        event.preventDefault();
        const ids = blocks.filter((b) => b.layout && !b.hidden).map((b) => b.id);
        setSelectedIds(ids);
        setActiveBlockId(ids[0] ?? null);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "d") {
        event.preventDefault();
        duplicateSelectedBlocks();
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "]") {
        event.preventDefault();
        moveSelectedZ("front");
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "[") {
        event.preventDefault();
        moveSelectedZ("back");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeBlockId, blocks, selectedIds, canvasSize]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const materialId = `upload-${Date.now()}`;
        const uploaded = {
          id: materialId,
          name: file.name.replace(/\.[^/.]+$/, "") || "上传素材",
          type: "image" as const,
          category: "上传",
          src: reader.result,
        };
        setUploadedMaterials((prev) => addUploadedMaterial(uploaded, prev));
        markMaterialUsed(materialId);
        addImageBlock(reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleCanvasBackgroundUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) return;
      pushHistory();
      setCanvasBackground(result);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleBlockBackgroundUpload = (blockId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) return;
      pushHistory();
      setBlocks((prev) =>
        prev.map((block) =>
          block.id === blockId && block.layout
            ? { ...block, layout: { ...block.layout, bgImage: result } }
            : block
        )
      );
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const activeBlock = blocks.find((block) => block.id === activeBlockId);
  const layerBlocks = useMemo(
    () =>
      blocks
        .filter((block) => block.layout)
        .sort((a, b) => (b.layout?.zIndex ?? 0) - (a.layout?.zIndex ?? 0)),
    [blocks]
  );

  const selectLayer = (id: string, event?: React.MouseEvent<HTMLButtonElement>) => {
    if (event?.shiftKey || event?.metaKey || event?.ctrlKey) {
      setSelectedIds((prev) => {
        const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
        setActiveBlockId(next[next.length - 1] ?? null);
        return next;
      });
      return;
    }
    setActiveBlockId(id);
    setSelectedIds([id]);
    setIsEditing(false);
  };

  const toggleLayerLock = (id: string) => {
    pushHistory();
    setBlocks((prev) =>
      prev.map((block) => (block.id === id ? { ...block, locked: !block.locked } : block))
    );
  };

  const toggleLayerVisibility = (id: string) => {
    pushHistory();
    setBlocks((prev) =>
      prev.map((block) => (block.id === id ? { ...block, hidden: !block.hidden } : block))
    );
  };

  const moveLayer = (id: string, direction: "up" | "down") => {
    const ordered = blocks
      .filter((block): block is TemplateBlock & { layout: NonNullable<TemplateBlock["layout"]> } => Boolean(block.layout))
      .sort((a, b) => (a.layout.zIndex ?? 0) - (b.layout.zIndex ?? 0));
    const index = ordered.findIndex((item) => item.id === id);
    if (index < 0) return;
    const targetIndex = direction === "up" ? index + 1 : index - 1;
    if (targetIndex < 0 || targetIndex >= ordered.length) return;
    const current = ordered[index];
    const target = ordered[targetIndex];
    const currentZ = current.layout.zIndex ?? 0;
    const targetZ = target.layout.zIndex ?? 0;
    pushHistory();
    setBlocks((prev) =>
      prev.map((block) => {
        if (!block.layout) return block;
        if (block.id === current.id) return { ...block, layout: { ...block.layout, zIndex: targetZ } };
        if (block.id === target.id) return { ...block, layout: { ...block.layout, zIndex: currentZ } };
        return block;
      })
    );
  };

  const getTargetLayerIds = () => {
    if (selectedIds.length > 0) return selectedIds;
    if (activeBlockId) return [activeBlockId];
    return [];
  };

  const getContextTargetIds = () => {
    if (contextMenu.targetId) {
      if (selectedIds.includes(contextMenu.targetId) && selectedIds.length > 0) return selectedIds;
      return [contextMenu.targetId];
    }
    return getTargetLayerIds();
  };

  const batchSetLayerLock = (locked: boolean, targetIds?: string[]) => {
    const nextTargetIds = targetIds ?? getTargetLayerIds();
    if (nextTargetIds.length === 0) return;
    pushHistory();
    setBlocks((prev) =>
      prev.map((block) => (nextTargetIds.includes(block.id) ? { ...block, locked } : block))
    );
  };

  const batchSetLayerVisibility = (visible: boolean, targetIds?: string[]) => {
    const nextTargetIds = targetIds ?? getTargetLayerIds();
    if (nextTargetIds.length === 0) return;
    pushHistory();
    setBlocks((prev) =>
      prev.map((block) => (nextTargetIds.includes(block.id) ? { ...block, hidden: !visible } : block))
    );
  };

  const deleteBlocksByIds = (targetIds: string[]) => {
    if (targetIds.length === 0) return;
    pushHistory();
    setBlocks((prev) => prev.filter((block) => !targetIds.includes(block.id)));
    setSelectedIds((prev) => prev.filter((id) => !targetIds.includes(id)));
    setActiveBlockId((prev) => (prev && targetIds.includes(prev) ? null : prev));
  };

  const copyBlocks = (targetIds: string[]) => {
    if (targetIds.length === 0) return;
    const target = blocks.find((block) => block.id === targetIds[0]);
    if (target) copiedBlockRef.current = JSON.parse(JSON.stringify(target));
  };

  const pasteBlock = (drop?: { x: number; y: number }) => {
    if (!copiedBlockRef.current) return;
    pushHistory();
    const copy = JSON.parse(JSON.stringify(copiedBlockRef.current)) as TemplateBlock;
    copy.id = `${copy.type}-${Date.now()}`;
    if (copy.layout) {
      if (drop) {
        const clamped = clampBlockPosition({ x: drop.x - copy.layout.w / 2, y: drop.y - copy.layout.h / 2 }, copy.layout);
        copy.layout.x = clamped.x;
        copy.layout.y = clamped.y;
      } else {
        copy.layout.x += 20;
        copy.layout.y += 20;
      }
    }
    setBlocks((prev) => [...prev, copy]);
    setActiveBlockId(copy.id);
    setSelectedIds([copy.id]);
  };

  const moveSelectedLayers = (direction: "up" | "down") => {
    const targetIds = new Set(getTargetLayerIds());
    if (targetIds.size === 0) return;
    const ordered = blocks
      .filter((block): block is TemplateBlock & { layout: NonNullable<TemplateBlock["layout"]> } => Boolean(block.layout))
      .sort((a, b) => (a.layout.zIndex ?? 0) - (b.layout.zIndex ?? 0));
    if (ordered.length < 2) return;
    const indexMap = new Map(ordered.map((item, index) => [item.id, index]));
    let moved = false;
    if (direction === "up") {
      for (let i = ordered.length - 2; i >= 0; i -= 1) {
        const current = ordered[i];
        const next = ordered[i + 1];
        if (targetIds.has(current.id) && !targetIds.has(next.id)) {
          ordered[i] = next;
          ordered[i + 1] = current;
          moved = true;
          i -= 1;
        }
      }
    } else {
      for (let i = 1; i < ordered.length; i += 1) {
        const current = ordered[i];
        const prev = ordered[i - 1];
        if (targetIds.has(current.id) && !targetIds.has(prev.id)) {
          ordered[i] = prev;
          ordered[i - 1] = current;
          moved = true;
          i += 1;
        }
      }
    }
    if (!moved) return;
    pushHistory();
    const total = ordered.length;
    const newZ = new Map(ordered.map((item, index) => [item.id, total - index]));
    setBlocks((prev) =>
      prev.map((block) => {
        if (!block.layout) return block;
        const nextZ = newZ.get(block.id);
        if (nextZ === undefined) return block;
        if ((block.layout.zIndex ?? 0) === nextZ) return block;
        return { ...block, layout: { ...block.layout, zIndex: nextZ } };
      })
    );
    setSelectedIds((prev) => prev.filter((id) => indexMap.has(id)));
  };

  const reorderLayers = (dragId: string, targetId: string) => {
    if (dragId === targetId) return;
    const current = [...layerBlocks];
    const from = current.findIndex((item) => item.id === dragId);
    const to = current.findIndex((item) => item.id === targetId);
    if (from < 0 || to < 0) return;
    const [moved] = current.splice(from, 1);
    current.splice(to, 0, moved);
    const total = current.length;
    pushHistory();
    setBlocks((prev) =>
      prev.map((block) => {
        if (!block.layout) return block;
        const nextIndex = current.findIndex((item) => item.id === block.id);
        if (nextIndex < 0) return block;
        return { ...block, layout: { ...block.layout, zIndex: total - nextIndex } };
      })
    );
  };

  const handleLayerDragStart = (event: React.DragEvent<HTMLDivElement>, id: string) => {
    event.dataTransfer.setData("layer-id", id);
    event.dataTransfer.effectAllowed = "move";
    setDraggingLayerId(id);
    setDragOverLayerId(id);
  };

  const handleLayerDragOver = (event: React.DragEvent<HTMLDivElement>, id: string) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dragOverLayerId !== id) setDragOverLayerId(id);
  };

  const handleLayerDrop = (event: React.DragEvent<HTMLDivElement>, id: string) => {
    event.preventDefault();
    const dragId = event.dataTransfer.getData("layer-id") || draggingLayerId;
    if (!dragId) return;
    reorderLayers(dragId, id);
    setDraggingLayerId(null);
    setDragOverLayerId(null);
  };

  const handleLayerDragEnd = () => {
    setDraggingLayerId(null);
    setDragOverLayerId(null);
  };

  const alignSelected = (mode: "left" | "center" | "right" | "top" | "middle" | "bottom") => {
    const selected = blocks.filter((block) => selectedIds.includes(block.id) && block.layout);
    if (selected.length < 2) return;
    pushHistory();
    const layouts = selected.map((block) => block.layout!);
    const minX = Math.min(...layouts.map((l) => l.x));
    const maxX = Math.max(...layouts.map((l) => l.x + l.w));
    const minY = Math.min(...layouts.map((l) => l.y));
    const maxY = Math.max(...layouts.map((l) => l.y + l.h));
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    setBlocks((prev) =>
      prev.map((block) => {
        if (!selectedIds.includes(block.id) || !block.layout) return block;
        if (mode === "left") return { ...block, layout: { ...block.layout, x: minX } };
        if (mode === "right") return { ...block, layout: { ...block.layout, x: maxX - block.layout.w } };
        if (mode === "center") return { ...block, layout: { ...block.layout, x: centerX - block.layout.w / 2 } };
        if (mode === "top") return { ...block, layout: { ...block.layout, y: minY } };
        if (mode === "bottom") return { ...block, layout: { ...block.layout, y: maxY - block.layout.h } };
        return { ...block, layout: { ...block.layout, y: centerY - block.layout.h / 2 } };
      })
    );
  };

  const distributeSelected = (mode: "horizontal" | "vertical") => {
    const selected = blocks
      .filter((block): block is TemplateBlock & { layout: NonNullable<TemplateBlock["layout"]> } => {
        return selectedIds.includes(block.id) && Boolean(block.layout);
      })
      .sort((a, b) => (mode === "horizontal" ? a.layout.x - b.layout.x : a.layout.y - b.layout.y));
    if (selected.length < 3) return;
    pushHistory();
    const first = selected[0].layout;
    const last = selected[selected.length - 1].layout;
    if (mode === "horizontal") {
      const totalWidth = selected.reduce((sum, block) => sum + block.layout.w, 0);
      const gap = (last.x + last.w - first.x - totalWidth) / (selected.length - 1);
      let cursor = first.x;
      const map = new Map<string, number>();
      selected.forEach((block) => {
        map.set(block.id, cursor);
        cursor += block.layout.w + gap;
      });
      setBlocks((prev) =>
        prev.map((block) =>
          map.has(block.id) && block.layout
            ? { ...block, layout: { ...block.layout, x: map.get(block.id) ?? block.layout.x } }
            : block
        )
      );
      return;
    }
    const totalHeight = selected.reduce((sum, block) => sum + block.layout.h, 0);
    const gap = (last.y + last.h - first.y - totalHeight) / (selected.length - 1);
    let cursor = first.y;
    const map = new Map<string, number>();
    selected.forEach((block) => {
      map.set(block.id, cursor);
      cursor += block.layout.h + gap;
    });
    setBlocks((prev) =>
      prev.map((block) =>
        map.has(block.id) && block.layout
          ? { ...block, layout: { ...block.layout, y: map.get(block.id) ?? block.layout.y } }
          : block
      )
    );
  };

  const uniformSelectedStyle = (mode: "size" | "font" | "color") => {
    const anchorId = activeBlockId ?? selectedIds[0];
    const anchor = blocks.find((block) => block.id === anchorId);
    const anchorLayout = anchor?.layout;
    if (!anchor || !anchorLayout) return;
    pushHistory();
    setBlocks((prev) =>
      prev.map((block) => {
        if (!selectedIds.includes(block.id) || !block.layout || block.id === anchor.id) return block;
        if (mode === "size") {
          return { ...block, layout: { ...block.layout, w: anchorLayout.w, h: anchorLayout.h } };
        }
        if (mode === "font") {
          if (!isTextualBlock(block) || !isTextualBlock(anchor)) return block;
          return {
            ...block,
            layout: {
              ...block.layout,
              fontSize: anchorLayout.fontSize ?? block.layout.fontSize,
              fontWeight: anchorLayout.fontWeight ?? block.layout.fontWeight,
              lineHeight: anchorLayout.lineHeight ?? block.layout.lineHeight,
              letterSpacing: anchorLayout.letterSpacing ?? block.layout.letterSpacing,
            },
          };
        }
        return { ...block, layout: { ...block.layout, color: anchorLayout.color ?? block.layout.color } };
      })
    );
  };

  const duplicateSelectedBlocks = (targetIds?: string[]) => {
    const ids = targetIds ?? (selectedIds.length > 0 ? selectedIds : activeBlockId ? [activeBlockId] : []);
    if (ids.length === 0) return;
    const selected = blocks.filter((block) => ids.includes(block.id));
    if (selected.length === 0) return;
    pushHistory();
    const copies = selected.map((block) => {
      const copy = JSON.parse(JSON.stringify(block)) as TemplateBlock;
      copy.id = `${block.type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      if (copy.layout) {
        copy.layout.x += 20;
        copy.layout.y += 20;
      }
      return copy;
    });
    setBlocks((prev) => [...prev, ...copies]);
    setSelectedIds(copies.map((item) => item.id));
    setActiveBlockId(copies[0]?.id ?? null);
  };

  const moveSelectedZ = (mode: "front" | "back", targetIds?: string[]) => {
    const ids = new Set(targetIds ?? (selectedIds.length > 0 ? selectedIds : activeBlockId ? [activeBlockId] : []));
    if (ids.size === 0) return;
    const withLayout = blocks.filter(
      (b): b is TemplateBlock & { layout: NonNullable<TemplateBlock["layout"]> } => Boolean(b.layout)
    );
    if (withLayout.length === 0) return;
    const sorted = [...withLayout].sort((a, b) => (a.layout.zIndex ?? 0) - (b.layout.zIndex ?? 0));
    const selected = sorted.filter((b) => ids.has(b.id));
    const others = sorted.filter((b) => !ids.has(b.id));
    const merged = mode === "front" ? [...others, ...selected] : [...selected, ...others];
    const total = merged.length;
    const zMap = new Map(merged.map((b, index) => [b.id, index - total]));
    pushHistory();
    setBlocks((prev) =>
      prev.map((block) => {
        if (!block.layout) return block;
        const zIndex = zMap.get(block.id);
        return zIndex === undefined ? block : { ...block, layout: { ...block.layout, zIndex } };
      })
    );
  };

  const openContextMenu = (event: React.MouseEvent, targetId: string | null) => {
    event.preventDefault();
    event.stopPropagation();
    const width = 190;
    const height = 320;
    const maxX = typeof window === "undefined" ? event.clientX : window.innerWidth - width - 8;
    const maxY = typeof window === "undefined" ? event.clientY : window.innerHeight - height - 8;
    const x = Math.max(8, Math.min(event.clientX, maxX));
    const y = Math.max(8, Math.min(event.clientY, maxY));
    if (targetId) {
      if (!selectedIds.includes(targetId)) {
        setSelectedIds([targetId]);
      }
      setActiveBlockId(targetId);
    } else {
      setSelectedIds([]);
      setActiveBlockId(null);
      setIsEditing(false);
    }
    setContextMenu({ open: true, x, y, targetId });
  };

  const closeContextMenu = () => {
    setContextMenu((prev) => ({ ...prev, open: false, targetId: null }));
  };

  const handleContextAction = (action: () => void) => {
    action();
    closeContextMenu();
  };

  const contextTargetIds = getContextTargetIds();
  const contextTargetBlocks = blocks.filter((block) => contextTargetIds.includes(block.id));
  const contextAllLocked = contextTargetBlocks.length > 0 && contextTargetBlocks.every((block) => block.locked);
  const contextAllVisible = contextTargetBlocks.length > 0 && contextTargetBlocks.every((block) => !block.hidden);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!contextMenu.open) return;
    const handlePointerDown = () => closeContextMenu();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeContextMenu();
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("scroll", handlePointerDown, true);
    window.addEventListener("resize", handlePointerDown);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("scroll", handlePointerDown, true);
      window.removeEventListener("resize", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [contextMenu.open]);

  const headerSecondaryButtonClass =
    "motion-press rounded-full border border-card-border bg-card/65 !text-foreground hover:bg-card/85 hover:!text-foreground";
  const headerIconButtonClass =
    "motion-press h-7 w-7 rounded-full border border-card-border bg-card/65 !text-foreground hover:bg-card/85 hover:!text-foreground";
  const hasSelectedBlocks = selectedIds.length > 0;
  const hasMultiSelectedBlocks = selectedIds.length > 1;
  const canUndo = historyState.index > 0;
  const canRedo = historyState.index >= 0 && historyState.index < historyState.length - 1;

  const renderLayerPanel = (className = "mt-6") => (
    <div className={`${className} rounded-2xl border border-card-border bg-background/90 p-3 backdrop-blur`}>
      <div className="mb-2 flex items-center justify-between">
        {!isLayerPanelCollapsed && <div className="text-sm font-semibold">图层面板</div>}
        <Button
          variant="secondary"
          size="icon-xs"
          className="h-7 w-7 border border-transparent bg-card/60"
          onClick={() => setIsLayerPanelCollapsed((prev) => !prev)}
        >
          {isLayerPanelCollapsed ? <PanelRightOpen className="h-3.5 w-3.5" /> : <PanelRightClose className="h-3.5 w-3.5" />}
        </Button>
      </div>
      {isLayerPanelCollapsed ? null : (
        <>
      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
        <Button variant="secondary" size="sm" className="h-7 border border-transparent bg-card/60" onClick={() => moveSelectedLayers("up")}>
          上移
        </Button>
        <Button variant="secondary" size="sm" className="h-7 border border-transparent bg-card/60" onClick={() => moveSelectedLayers("down")}>
          下移
        </Button>
        <Button variant="secondary" size="sm" className="h-7 border border-transparent bg-card/60" onClick={() => batchSetLayerLock(true)}>
          锁定
        </Button>
        <Button variant="secondary" size="sm" className="h-7 border border-transparent bg-card/60" onClick={() => batchSetLayerLock(false)}>
          解锁
        </Button>
        <Button variant="secondary" size="sm" className="h-7 border border-transparent bg-card/60" onClick={() => batchSetLayerVisibility(true)}>
          显示
        </Button>
        <Button variant="secondary" size="sm" className="h-7 border border-transparent bg-card/60" onClick={() => batchSetLayerVisibility(false)}>
          隐藏
        </Button>
      </div>
      <div className="mt-3 space-y-2">
        {layerBlocks.map((block) => (
          <div
            key={block.id}
            draggable
            onDragStart={(event) => handleLayerDragStart(event, block.id)}
            onDragOver={(event) => handleLayerDragOver(event, block.id)}
            onDrop={(event) => handleLayerDrop(event, block.id)}
            onDragEnd={handleLayerDragEnd}
            className={`rounded-lg border px-2 py-2 text-xs ${
              selectedIds.includes(block.id) ? "border-primary/50 bg-primary/15" : "border-card-border bg-card/40"
            } ${dragOverLayerId === block.id ? "border-primary/70" : ""} ${draggingLayerId === block.id ? "opacity-70" : ""}`}
          >
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 text-left"
              onClick={(event) => selectLayer(block.id, event)}
            >
              <span className="truncate font-medium">{getLayerLabel(block)}</span>
              <span className="text-[10px] text-muted">z {block.layout?.zIndex ?? 0}</span>
            </button>
            <div className="mt-2 flex items-center gap-1">
              <Button variant="secondary" size="icon-xs" className="h-6 w-6 border border-transparent bg-card/60" onClick={() => moveLayer(block.id, "up")}>
                <ChevronUp className="h-3 w-3" />
              </Button>
              <Button variant="secondary" size="icon-xs" className="h-6 w-6 border border-transparent bg-card/60" onClick={() => moveLayer(block.id, "down")}>
                <ChevronDown className="h-3 w-3" />
              </Button>
              <Button variant="secondary" size="icon-xs" className="h-6 w-6 border border-transparent bg-card/60" onClick={() => toggleLayerLock(block.id)}>
                {block.locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
              </Button>
              <Button variant="secondary" size="icon-xs" className="h-6 w-6 border border-transparent bg-card/60" onClick={() => toggleLayerVisibility(block.id)}>
                {block.hidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </Button>
            </div>
          </div>
        ))}
      </div>
        </>
      )}
    </div>
  );

  if (!isMounted) {
    return <div className="min-h-screen bg-background text-foreground" />;
  }

  return (
    <div className={`min-h-screen bg-background text-foreground motion-mode-${motionMode}`}>
      {showExportDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4">
          <Card className="w-full max-w-lg border border-card-border bg-card text-card-foreground shadow-xl">
            <CardHeader>
              <CardTitle className="text-base">导出前提示</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div className="max-h-56 space-y-2 overflow-auto rounded-lg border border-card-border p-3">
                {exportWarnings.map((warning) => (
                  <div key={warning.id}>• {warning.message}</div>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  disabled={isExporting}
                  onClick={() => {
                    setShowExportDialog(false);
                    setPendingExportType(null);
                  }}
                >
                  取消
                </Button>
                <Button
                  disabled={isExporting}
                  onClick={async () => {
                    if (pendingExportType) await runExportByType(pendingExportType);
                    setShowExportDialog(false);
                    setPendingExportType(null);
                  }}
                >
                  继续导出
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      {showOnboarding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4">
          <Card className="w-full max-w-2xl border border-card-border bg-card text-card-foreground shadow-xl">
            <CardHeader>
              <CardTitle className="text-base">欢迎使用 PosterLab 编辑器</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div className="grid gap-2 md:grid-cols-2">
                <div className="rounded-lg border border-card-border bg-card/50 p-3">
                  <div className="text-sm font-semibold text-foreground">基础操作</div>
                  <div className="mt-2">拖拽元素、双击文本编辑、右键打开快捷菜单。</div>
                </div>
                <div className="rounded-lg border border-card-border bg-card/50 p-3">
                  <div className="text-sm font-semibold text-foreground">快捷键</div>
                  <div className="mt-2">`Space` 平移画布，`Cmd/Ctrl + D` 克隆，`Cmd/Ctrl + [ / ]` 调整层级。</div>
                </div>
                <div className="rounded-lg border border-card-border bg-card/50 p-3">
                  <div className="text-sm font-semibold text-foreground">多选能力</div>
                  <div className="mt-2">空白处拖框可框选，右侧支持对齐、分布、统一样式。</div>
                </div>
                <div className="rounded-lg border border-card-border bg-card/50 p-3">
                  <div className="text-sm font-semibold text-foreground">导出</div>
                  <div className="mt-2">支持 PNG / SVG / PDF / JSON，导出前会进行规则校验。</div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowOnboarding(false);
                  }}
                >
                  稍后再看
                </Button>
                <Button
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.localStorage.setItem(ONBOARDING_DISMISSED_KEY, "1");
                    }
                    setShowOnboarding(false);
                  }}
                >
                  开始使用
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      <header className="editor-header motion-enter-up flex h-16 items-center justify-between border-b border-card-border px-6">
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <a href="/" className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background text-sm font-semibold">
                PL
              </a>
              <div>
                <div className="text-sm font-semibold">{selectedTemplate.name}</div>
                <div className="text-xs text-foreground/80">
                  {canvasSize.width} x {canvasSize.height} · {saveStatus === "restored" ? "已恢复草稿" : saveStatus === "saved" ? "已自动保存" : "自动保存"}
                </div>
                {draftNotice && (
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-foreground/75">
                    <span>
                      已自动恢复草稿：{draftNotice.templateName}
                      {draftNotice.updatedAt ? ` · ${new Date(draftNotice.updatedAt).toLocaleString()}` : ""}
                    </span>
                    <button
                      type="button"
                      className="rounded border border-card-border px-1.5 py-0.5 text-[10px] hover:bg-card/70"
                      onClick={() => setDraftNotice(null)}
                    >
                      收起
                    </button>
                  </div>
                )}
              </div>
            </div>
          <div className="flex items-center gap-2 text-xs">
            <Button
              variant="ghost"
              size="sm"
              className={headerSecondaryButtonClass}
              onClick={() => restoreHistory(Math.max(0, historyIndexRef.current - 1))}
              disabled={isExporting || !canUndo}
            >
              <Undo2 className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={headerSecondaryButtonClass}
              onClick={() => restoreHistory(Math.min(historyRef.current.length - 1, historyIndexRef.current + 1))}
              disabled={isExporting || !canRedo}
            >
              <Redo2 className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={headerSecondaryButtonClass}
              onClick={() => duplicateSelectedBlocks()}
              disabled={!hasSelectedBlocks || isExporting}
            >
              <Copy className="h-3 w-3" />
              复制
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={headerSecondaryButtonClass}
              onClick={() => moveSelectedZ("front")}
              disabled={!hasSelectedBlocks || isExporting}
            >
              <BringToFront className="h-3 w-3" />
              置顶
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={headerSecondaryButtonClass}
              onClick={() => moveSelectedZ("back")}
              disabled={!hasSelectedBlocks || isExporting}
            >
              <SendToBack className="h-3 w-3" />
              置底
            </Button>
            {hasMultiSelectedBlocks && (
              <div className="flex items-center gap-1 rounded-full border border-card-border bg-card/55 px-1 py-1">
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => alignSelected("left")} disabled={isExporting} title="左对齐">
                  <AlignLeft className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => alignSelected("center")} disabled={isExporting} title="水平居中">
                  <AlignCenterHorizontal className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => alignSelected("right")} disabled={isExporting} title="右对齐">
                  <AlignRight className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => alignSelected("top")} disabled={isExporting} title="上对齐">
                  <AlignStartVertical className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => alignSelected("middle")} disabled={isExporting} title="垂直居中">
                  <AlignCenterVertical className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => alignSelected("bottom")} disabled={isExporting} title="下对齐">
                  <AlignEndVertical className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => distributeSelected("horizontal")} disabled={isExporting} title="水平分布">
                  <AlignHorizontalDistributeCenter className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => distributeSelected("vertical")} disabled={isExporting} title="垂直分布">
                  <AlignVerticalDistributeCenter className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => uniformSelectedStyle("size")} disabled={isExporting} title="同步尺寸">
                  <Scaling className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => uniformSelectedStyle("color")} disabled={isExporting} title="同步颜色">
                  <PaintBucket className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon-xs" className={headerIconButtonClass} onClick={() => uniformSelectedStyle("font")} disabled={isExporting} title="同步文字样式">
                  <TypeOutline className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className={headerSecondaryButtonClass} title="动效强度">
                <Sparkles className="h-3 w-3" />
                动效
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem
                onClick={() => {
                  setMotionMode("off");
                  if (typeof window !== "undefined") window.localStorage.setItem(MOTION_MODE_STORAGE_KEY, "off");
                }}
              >
                {motionMode === "off" ? <Check className="h-3.5 w-3.5" /> : <span className="h-3.5 w-3.5" />}
                关闭
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setMotionMode("normal");
                  if (typeof window !== "undefined") window.localStorage.setItem(MOTION_MODE_STORAGE_KEY, "normal");
                }}
              >
                {motionMode === "normal" ? <Check className="h-3.5 w-3.5" /> : <span className="h-3.5 w-3.5" />}
                标准
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setMotionMode("enhanced");
                  if (typeof window !== "undefined") window.localStorage.setItem(MOTION_MODE_STORAGE_KEY, "enhanced");
                }}
              >
                {motionMode === "enhanced" ? <Check className="h-3.5 w-3.5" /> : <span className="h-3.5 w-3.5" />}
                增强
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="ghost"
            size="sm"
            className={headerSecondaryButtonClass}
            onClick={() => {
              const next = !isDarkMode;
              setIsDarkMode(next);
              if (typeof document !== "undefined") {
                document.documentElement.classList.toggle("dark", next);
                localStorage.setItem("posterlab-theme", next ? "dark" : "light");
              }
            }}
          >
            {isDarkMode ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={headerSecondaryButtonClass}
            onClick={() => {
              if (typeof window === "undefined") return;
              localStorage.removeItem(DRAFT_STORAGE_KEY);
              setSaveStatus("idle");
              setDraftNotice(null);
            }}
          >
            清空草稿
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" className="motion-press rounded-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={isExporting}>
                <Download className="h-3 w-3" />
                导出
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => triggerExport("png")}>
                <FileImage className="h-3.5 w-3.5" />
                导出 PNG
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => triggerExport("svg")}>
                <FileType className="h-3.5 w-3.5" />
                导出 SVG
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => triggerExport("pdf")}>
                <FileText className="h-3.5 w-3.5" />
                导出 PDF
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={exportJSON}>
                <FileJson className="h-3.5 w-3.5" />
                导出 JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {isExporting && (
            <div className="ml-2 w-44">
              <div className="mb-1 flex items-center justify-between text-[10px] text-muted-foreground">
                <span>{exportProgressLabel || "导出中"}</span>
                <span>{exportProgress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted/60">
                <div className="motion-progress h-full bg-primary transition-[width] duration-200 ease-linear" style={{ width: `${exportProgress}%` }} />
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="editor-shell grid h-[calc(100vh-64px)] grid-cols-[340px_1fr_280px] overflow-hidden">
        <aside className="panel-left motion-enter-left border-r border-card-border p-4">
          <ScrollArea className="h-[calc(100vh-96px)]">
            <div className="box-border pr-4">
            <Tabs defaultValue="templates" className="mt-2 w-full">
              <TabsList className="sticky top-0 z-20 grid w-full grid-cols-2 border border-card-border bg-card/80 backdrop-blur">
                <TabsTrigger value="templates" className="w-full text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <LayoutTemplate className="mr-2 h-3.5 w-3.5" />
                  模板
                </TabsTrigger>
                <TabsTrigger value="assets" className="w-full text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <ImageIcon className="mr-2 h-3.5 w-3.5" />
                  素材
                </TabsTrigger>
              </TabsList>
              <TabsContent value="templates" className="mt-4 space-y-6">
                <div className="rounded-2xl border border-card-border p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <LayoutTemplate className="h-4 w-4 text-muted" />
                    模板筛选
                  </div>
                  <div className="mt-3 space-y-3">
                    <label className="block">
                      <span className="text-[11px] uppercase text-muted">场景</span>
                      <Select
                        value={activeScenarioFilter}
                        onValueChange={(value) => setActiveScenarioFilter(value as "all" | PosterTemplate["scenario"])}
                      >
                        <SelectTrigger className="mt-1 h-9 w-full text-xs">
                          <SelectValue placeholder="全部场景" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">全部场景</SelectItem>
                          <SelectItem value="poster">宣传</SelectItem>
                          <SelectItem value="launch">发布</SelectItem>
                          <SelectItem value="main">主图</SelectItem>
                          <SelectItem value="detail">详情</SelectItem>
                          <SelectItem value="banner">横幅</SelectItem>
                        </SelectContent>
                      </Select>
                    </label>
                    <label className="block">
                      <span className="text-[11px] uppercase text-muted">风格</span>
                      <Select
                        value={activeStyleFilter}
                        onValueChange={(value) => setActiveStyleFilter(value as "all" | PosterTemplate["style"])}
                      >
                        <SelectTrigger className="mt-1 h-9 w-full text-xs">
                          <SelectValue placeholder="全部风格" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">全部风格</SelectItem>
                          {TEMPLATE_STYLES.map((style) => (
                            <SelectItem key={style.id} value={style.id}>
                              {style.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                  </div>
                  <div className="mt-4 rounded-xl border border-card-border bg-card/30 p-3">
                    <div className="text-[11px] uppercase text-muted">模板管理</div>
                    <Input
                      value={templateNameInput}
                      onChange={(event) => setTemplateNameInput(event.target.value)}
                      placeholder="模板名称"
                      className="mt-2 h-9 text-xs"
                    />
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="border border-transparent bg-card/60 hover:bg-card/80"
                        onClick={saveAsNewTemplate}
                      >
                        保存为新模板
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="border border-transparent bg-card/60 hover:bg-card/80"
                        onClick={updateCurrentUserTemplate}
                        disabled={!selectedTemplateIsUser}
                      >
                        更新当前模板
                      </Button>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-2 w-full border border-transparent bg-card/60 hover:bg-card/80"
                      onClick={deleteCurrentUserTemplate}
                      disabled={!selectedTemplateIsUser}
                    >
                      删除当前用户模板
                    </Button>
                  </div>
                  <div className="mt-4 space-y-3 text-xs text-muted">
                    {visibleTemplates.map((item) => (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => applyTemplate(item)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            applyTemplate(item);
                          }
                        }}
                        className={`motion-card w-full cursor-pointer rounded-2xl border p-3 transition-[transform,background-color,border-color,box-shadow] ${
                          selectedTemplate.id === item.id
                            ? "border-primary/70 bg-primary/10 shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_45%,transparent)]"
                            : "border-card-border bg-card/55 hover:bg-card/80"
                        }`}
                      >
                        <div className="relative h-28 overflow-hidden rounded-xl border border-card-border bg-card/70">
                          <div
                            className="absolute inset-0"
                            style={{
                              backgroundImage: `linear-gradient(135deg, ${item.palette?.[0] ?? "var(--background)"} 0%, ${
                                item.palette?.[1] ?? item.palette?.[0] ?? "var(--card)"
                              } 100%)`,
                            }}
                          />
                          <div className="absolute -left-12 -top-10 h-24 w-32 rounded-full bg-background/25 blur-2xl" />
                          <div className="absolute -bottom-8 right-2 h-20 w-28 rounded-full bg-foreground/15 blur-xl" />
                          {item.blocks
                            .filter((block) => block.layout && !block.hidden)
                            .sort((a, b) => (a.layout?.zIndex ?? 1) - (b.layout?.zIndex ?? 1))
                            .slice(0, 14)
                            .map((block) => {
                              const l = block.layout!;
                              const left = (l.x / item.size.width) * 100;
                              const top = (l.y / item.size.height) * 100;
                              const width = (l.w / item.size.width) * 100;
                              const height = (l.h / item.size.height) * 100;
                              const isText = !["image", "shape", "icon", "qr"].includes(block.type);
                              const minW = isText ? 8 : 4;
                              const minH = isText ? 2.2 : 3;
                              const blockBg =
                                block.type === "shape"
                                  ? l.background ?? "var(--primary)"
                                  : block.type === "image"
                                    ? "color-mix(in srgb, var(--card) 35%, var(--primary) 65%)"
                                    : block.type === "qr"
                                      ? "var(--background)"
                                      : l.background ?? "transparent";
                              const previewBgIsGradient = blockBg.includes("gradient(");
                              return (
                                <div
                                  key={`thumb-${item.id}-${block.id}`}
                                  className="absolute overflow-hidden"
                                  style={{
                                    left: `${left}%`,
                                    top: `${top}%`,
                                    width: `${Math.max(minW, width)}%`,
                                    height: `${Math.max(minH, height)}%`,
                                    backgroundColor: previewBgIsGradient ? undefined : blockBg,
                                    backgroundImage: previewBgIsGradient ? blockBg : undefined,
                                    color: l.color ?? "var(--foreground)",
                                    borderRadius: `${Math.min(12, l.radius ?? 0)}px`,
                                    border: block.type === "qr" ? "1px solid var(--foreground)" : undefined,
                                    opacity: block.type === "image" ? 0.82 : 1,
                                  }}
                                >
                                  {isText ? (
                                    <div className="flex h-full flex-col justify-center gap-[2px] px-1 py-0.5">
                                      <div className="h-[2px] w-[92%] rounded-full bg-current/90" />
                                      {block.type !== "date" && <div className="h-[2px] w-[62%] rounded-full bg-current/55" />}
                                    </div>
                                  ) : block.type === "qr" ? (
                                    <div className="h-full w-full bg-[repeating-linear-gradient(0deg,var(--foreground)_0_2px,transparent_2px_4px),repeating-linear-gradient(90deg,var(--foreground)_0_2px,transparent_2px_4px)] opacity-65" />
                                  ) : block.type === "icon" ? (
                                    <div className="mx-auto my-auto h-2/3 w-2/3 rounded-sm border border-current/70" />
                                  ) : null}
                                  {block.type === "image" && (
                                    <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.25),transparent_55%)]" />
                                  )}
                                </div>
                              );
                            })}
                        </div>
                        <div className="mt-2.5 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="min-w-0 truncate text-lg font-semibold leading-none text-foreground">{item.name}</span>
                            <span className="rounded-md bg-card/80 px-1.5 py-1 text-[10px] text-foreground/70">
                              {item.size.width}x{item.size.height}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] uppercase tracking-wide text-foreground/55">
                              {item.scenario} / {item.aspect}
                            </span>
                            <div className="flex items-center gap-1.5">
                            {userTemplateIds.has(item.id) && (
                                <span className="rounded-md bg-primary/20 px-1.5 py-0.5 text-[10px] font-medium text-foreground">用户</span>
                            )}
                              <span className="rounded-md bg-card/80 px-1.5 py-0.5 text-[10px] text-foreground/80">{styleLabelMap[item.style]}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {visibleTemplates.length === 0 && (
                      <div className="rounded-lg border border-dashed border-card-border px-3 py-2 text-[11px] text-muted">
                        没有匹配的模板
                      </div>
                    )}
                  </div>
                </div>
                <div className="rounded-2xl border border-card-border p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Grid className="h-4 w-4 text-muted" />
                    尺寸预设
                  </div>
                  <div className="mt-3 space-y-2 text-xs text-muted">
                    {SIZE_PRESETS.filter((item) => item.recommended).map((item) => (
                    <Button
                      key={item.id}
                      variant="secondary"
                      size="sm"
                      onClick={() => applySize(item.width, item.height)}
                      className={`w-full justify-between rounded-lg text-xs border ${canvasSize.width === item.width && canvasSize.height === item.height ? "border-primary/40 bg-primary/15" : "border-transparent bg-card/50 hover:bg-card/70"}`}
                    >
                        <span>{item.label}</span>
                        <span className="text-[10px] text-foreground/80">{item.width}x{item.height}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="assets" className="mt-4 space-y-6">
                <div className="rounded-2xl border border-card-border p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Type className="h-4 w-4 text-muted" />
                    文字
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted">
                    <Button variant="secondary" size="sm" onClick={() => addTextBlock("title")} className="border border-transparent bg-card/60 hover:bg-card/80">标题</Button>
                    <Button variant="secondary" size="sm" onClick={() => addTextBlock("subtitle")} className="border border-transparent bg-card/60 hover:bg-card/80">副标题</Button>
                    <Button variant="secondary" size="sm" onClick={() => addTextBlock("body")} className="border border-transparent bg-card/60 hover:bg-card/80">正文</Button>
                    <Button variant="secondary" size="sm" onClick={() => addTextBlock("caption")} className="border border-transparent bg-card/60 hover:bg-card/80">说明</Button>
                  </div>
                </div>
                <div className="rounded-2xl border border-card-border p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Shapes className="h-4 w-4 text-muted" />
                    图形
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-muted">
                    <Button variant="secondary" size="sm" onClick={() => addShapeBlock("rect")} className="border border-transparent bg-card/60 hover:bg-card/80">矩形</Button>
                    <Button variant="secondary" size="sm" onClick={() => addShapeBlock("circle")} className="border border-transparent bg-card/60 hover:bg-card/80">圆形</Button>
                    <Button variant="secondary" size="sm" onClick={() => addShapeBlock("line")} className="border border-transparent bg-card/60 hover:bg-card/80">分割线</Button>
                  </div>
                </div>
                <div className="rounded-2xl border border-card-border p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Layers className="h-4 w-4 text-muted" />
                    图标
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Input
                      value={iconQuery}
                      onChange={(event) => {
                        setIconQuery(event.target.value);
                        setIconStatus("");
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          handleAddIconByName();
                        }
                      }}
                      placeholder="输入图标英文名，如 camera"
                      className="h-9 text-xs border-card-border/40 bg-card/40 focus-visible:border-primary/60 focus-visible:ring-primary/30"
                    />
                    <Button variant="secondary" size="sm" onClick={handleAddIconByName} className="border border-transparent bg-card/60 hover:bg-card/80">
                      插入
                    </Button>
                  </div>
                  {iconStatus && <div className="mt-2 text-[11px] text-muted">{iconStatus}</div>}
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {iconLibrary.map((icon) => (
                      <Button
                        key={icon.id}
                        variant="secondary"
                        size="icon"
                        onClick={() => addIconBlock(icon)}
                        className="h-10 w-10 border border-transparent bg-card/60 hover:bg-card/80"
                      >
                        <icon.Icon className="h-4 w-4" />
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl border border-card-border p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Palette className="h-4 w-4 text-muted" />
                    背景
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedTemplate.palette.map((color) => (
                      <Button
                        key={color}
                        variant="secondary"
                        size="icon"
                        onClick={() => setCanvasColor(color)}
                        className={`h-9 w-9 rounded-full p-0 border ${canvasColor === color ? "border-primary/60" : "border-card-border/40"}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                    <Input
                      type="color"
                      value={resolveColorToHex(canvasColor, "var(--background)")}
                      onChange={(event) => setCanvasColor(event.target.value)}
                      className="h-9 w-9 rounded-full border border-card-border p-0"
                    />
                  </div>
                </div>
                <div className="rounded-2xl border border-card-border p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <ImageIcon className="h-4 w-4 text-muted" />
                    素材库
                  </div>
                  <div className="mt-3">
                    <div className="mb-3 grid grid-cols-4 gap-2 text-[11px]">
                      <Button
                        variant="secondary"
                        size="sm"
                        className={`h-7 border ${materialSourceFilter === "all" ? "border-primary/50 bg-primary/15" : "border-transparent bg-card/60"}`}
                        onClick={() => setMaterialSourceFilter("all")}
                      >
                        全部
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className={`h-7 border ${materialSourceFilter === "favorite" ? "border-primary/50 bg-primary/15" : "border-transparent bg-card/60"}`}
                        onClick={() => setMaterialSourceFilter("favorite")}
                      >
                        收藏
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className={`h-7 border ${materialSourceFilter === "recent" ? "border-primary/50 bg-primary/15" : "border-transparent bg-card/60"}`}
                        onClick={() => setMaterialSourceFilter("recent")}
                      >
                        最近
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className={`h-7 border ${materialSourceFilter === "upload" ? "border-primary/50 bg-primary/15" : "border-transparent bg-card/60"}`}
                        onClick={() => setMaterialSourceFilter("upload")}
                      >
                        上传
                      </Button>
                    </div>
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    <Input
                      value={materialQuery}
                      onChange={(event) => setMaterialQuery(event.target.value)}
                      placeholder="搜索素材"
                      className="h-9 pl-8 text-xs border-card-border/40 bg-card/40 focus-visible:border-primary/60 focus-visible:ring-primary/30"
                    />
                    </div>
                    <div className="mt-3">
                      <Select
                        value={activeMaterialCategory}
                        onValueChange={(value) => setActiveMaterialCategory(value)}
                        disabled={materialSourceFilter === "upload"}
                      >
                        <SelectTrigger className="h-9 w-full text-xs border-card-border/40 bg-card/40 focus-visible:border-primary/60 focus-visible:ring-primary/30">
                          <SelectValue placeholder="推荐" />
                        </SelectTrigger>
                        <SelectContent>
                          {MATERIAL_CATEGORIES.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {filteredMaterials.map((material) => (
                      <div
                        key={material.id}
                        draggable
                        onDragStart={(event) => handleMaterialDragStart(event, material.id)}
                        onClick={() => addMaterialBlock(material)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            addMaterialBlock(material);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        className="motion-card h-auto cursor-pointer overflow-hidden rounded-xl border border-transparent bg-card/50 p-0 text-left hover:bg-card/70"
                      >
                        <div className="relative h-24 w-full">
                          <button
                            type="button"
                            className="absolute right-1.5 top-1.5 z-10 rounded-full border border-card-border bg-background/80 p-1"
                            onClick={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                              toggleFavoriteMaterial(material.id);
                            }}
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${favoriteMaterialIds.includes(material.id) ? "fill-primary text-primary" : "text-muted-foreground"}`}
                            />
                          </button>
                          {material.type === "icon" ? (
                            <div className="flex h-full items-center justify-center">
                              <img src={material.src} alt={material.name} className="h-10 w-10" />
                            </div>
                          ) : (
                            <img src={material.src} alt={material.name} className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div className="px-2 py-2 text-[11px] text-muted">{material.name}</div>
                      </div>
                    ))}
                  </div>
                  {filteredMaterials.length === 0 && (
                    <div className="mt-3 rounded-lg border border-dashed border-card-border px-3 py-3 text-xs text-muted">
                      当前筛选下暂无素材
                    </div>
                  )}
                </div>
                <div className="rounded-2xl border border-card-border p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Upload className="h-4 w-4 text-muted" />
                    上传
                  </div>
                  <div className="mt-3 rounded-xl border border-dashed border-card-border p-3 text-xs text-muted">
                    上传图片生成块
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="mt-2 h-8 text-xs"
                      onChange={handleImageUpload}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            </div>
          </ScrollArea>
        </aside>

        <main
          ref={viewportRef}
          className={`poster-grid relative flex h-full items-center justify-center overflow-hidden p-10 ${
            panRef.current ? "cursor-grabbing" : isPanning || handMode ? "cursor-grab" : "cursor-default"
          }`}
          onContextMenu={(event) => openContextMenu(event, null)}
          onPointerDown={handlePanPointerDown}
          onPointerMove={(event) => {
            if (handleGuideDragMove(event)) return;
            handlePanPointerMove(event);
            handleCanvasPointerMove(event);
          }}
          onPointerUp={(event) => {
            if (handleGuideDragEnd()) return;
            handlePanPointerUp(event);
            handleCanvasPointerUp();
          }}
          onPointerLeave={(event) => {
            handleGuideDragEnd();
            handlePanPointerUp(event);
            handleCanvasPointerUp();
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleCanvasDrop}
        >
          <div className="absolute left-6 top-6 z-20 flex items-center gap-1 rounded-full border border-card-border bg-card/85 p-1 text-xs text-muted backdrop-blur">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-full"
              onClick={() => setZoomPercent((value) => Math.max(25, value - 10))}
              title="缩小"
            >
              <Minus className="h-3.5 w-3.5" />
            </Button>
            <div className="min-w-16 px-1 text-center tabular-nums">{Math.round(canvasScale * 100)}%</div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-full"
              onClick={() => setZoomPercent((value) => Math.min(600, value + 10))}
              title="放大"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-7 rounded-full px-2 text-[11px]"
              onClick={() => {
                setZoomPercent(100);
                setPanOffset({ x: 0, y: 0 });
              }}
            >
              适配
            </Button>
            <Button
              type="button"
              variant={handMode ? "default" : "secondary"}
              size="sm"
              className="h-7 rounded-full px-2 text-[11px]"
              onClick={() => setHandMode((value) => !value)}
            >
              移动
            </Button>
          </div>
          {renderLayerPanel(
            `absolute right-6 top-16 z-20 max-h-[70vh] overflow-auto ${isLayerPanelCollapsed ? "w-12" : "w-72"}`
          )}
          <div
            className="glass relative rounded-3xl"
            style={{
              width: canvasDisplayWidth,
              height: canvasDisplayHeight,
              backgroundColor: canvasBgMode === "gradient" ? undefined : normalizeCanvasColor(canvasColor),
              backgroundImage: canvasBgMode === "gradient" ? canvasGradientCss : undefined,
              transform: `translate(${panOffset.x}px, ${panOffset.y}px)`,
            }}
            onClick={() => {
              setActiveBlockId(null);
              setSelectedIds([]);
            }}
          >
            <div
              className="absolute -top-6 left-0 h-6 rounded-t-md border border-card-border bg-card/95"
              style={{
                width: canvasDisplayWidth,
                backgroundImage: `repeating-linear-gradient(to right, transparent 0, transparent ${Math.max(
                  1,
                  10 * canvasScale - 1
                )}px, var(--card-border) ${Math.max(1, 10 * canvasScale - 1)}px, var(--card-border) ${Math.max(
                  2,
                  10 * canvasScale
                )}px)`,
              }}
              onPointerDown={(event) => startGuideDrag(event, "x")}
              title="拖出竖向参考线"
            />
            <div
              className="absolute -left-6 top-0 w-6 rounded-l-md border border-card-border bg-card/95"
              style={{
                height: canvasDisplayHeight,
                backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${Math.max(
                  1,
                  10 * canvasScale - 1
                )}px, var(--card-border) ${Math.max(1, 10 * canvasScale - 1)}px, var(--card-border) ${Math.max(
                  2,
                  10 * canvasScale
                )}px)`,
              }}
              onPointerDown={(event) => startGuideDrag(event, "y")}
              title="拖出横向参考线"
            />
            <div className="absolute -left-6 -top-6 h-6 w-6 rounded-tl-md border border-card-border bg-card/95" />
            <div
              className="absolute left-0 top-0 overflow-hidden"
              style={{
                width: canvasSize.width,
                height: canvasSize.height,
                transform: `scale(${canvasScale})`,
                transformOrigin: "top left",
                backgroundColor: canvasBgMode === "solid" ? canvasBaseCssColor : undefined,
                backgroundImage: canvasBackground
                  ? canvasBgMode === "gradient"
                    ? `url(${canvasBackground}), ${canvasGradientCss}`
                    : `url(${canvasBackground})`
                  : canvasBgMode === "gradient"
                    ? canvasGradientCss
                    : undefined,
                backgroundSize: canvasBackground ? (canvasBgMode === "gradient" ? "cover, cover" : "cover") : "cover",
                backgroundPosition: canvasBackground ? (canvasBgMode === "gradient" ? "center, center" : "center") : "center",
                backgroundRepeat: canvasBackground ? (canvasBgMode === "gradient" ? "no-repeat, no-repeat" : "no-repeat") : "no-repeat",
              }}
              onPointerDown={handleCanvasSelectionPointerDown}
              onPointerMove={handlePointerMove}
              onPointerMoveCapture={handleCanvasSelectionPointerMove}
              onPointerUp={handlePointerUp}
              onPointerUpCapture={handleCanvasSelectionPointerUp}
              ref={canvasRef}
            >
              {showGrid && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, var(--grid) 1px, transparent 1px), linear-gradient(to bottom, var(--grid) 1px, transparent 1px)",
                    backgroundSize: `${gridSize}px ${gridSize}px`,
                  }}
                />
              )}
              {guideLines.x !== undefined && (
                <div
                  className="pointer-events-none absolute top-0 h-full w-px bg-primary/80"
                  style={{ left: guideLines.x }}
                />
              )}
              {guideLines.y !== undefined && (
                <div
                  className="pointer-events-none absolute left-0 h-px w-full bg-primary/80"
                  style={{ top: guideLines.y }}
                />
              )}
              {manualGuides.map((guide) =>
                guide.axis === "x" ? (
                  <div
                    key={guide.id}
                    className="absolute top-0 z-20 h-full w-1 -translate-x-1/2 cursor-col-resize bg-primary/70"
                    style={{ left: clampGuideValue("x", guide.value) }}
                    onPointerDown={(event) => startGuideDrag(event, "x", guide.id)}
                    title="拖动竖向参考线"
                  />
                ) : (
                  <div
                    key={guide.id}
                    className="absolute left-0 z-20 h-1 w-full -translate-y-1/2 cursor-row-resize bg-primary/70"
                    style={{ top: clampGuideValue("y", guide.value) }}
                    onPointerDown={(event) => startGuideDrag(event, "y", guide.id)}
                    title="拖动横向参考线"
                  />
                )
              )}
              {selectionBox && (
                <div
                  className="pointer-events-none absolute border border-primary/70 bg-primary/15"
                  style={{
                    left: selectionBox.x,
                    top: selectionBox.y,
                    width: selectionBox.w,
                    height: selectionBox.h,
                  }}
                />
              )}
              {blocks.map((block) => {
                if (!block.layout || block.hidden) return null;
                const {
                  x,
                  y,
                  w,
                  h,
                  fontSize = 24,
                  fontWeight = 600,
                  lineHeight = 1.2,
                  letterSpacing = 0,
                  rotate = 0,
                  zIndex = 1,
                  align = "left",
                  color = "var(--foreground)",
                  background,
                  radius = 0,
                  strokeColor,
                  strokeWidth,
                  shadowColor,
                  shadowBlur,
                  shadowOffsetX,
                  shadowOffsetY,
                  shadowOpacity,
                } = block.layout;
                const shadowCss = (() => {
                  if (!shadowColor && !shadowBlur && !shadowOffsetX && !shadowOffsetY) return undefined;
                  const alpha = shadowOpacity ?? 0.35;
                  const resolvedShadow = resolveCssVar(shadowColor ?? "var(--foreground)");
                  if (resolvedShadow.startsWith("#")) {
                    const hex = resolvedShadow.replace("#", "");
                    const bigint = parseInt(hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex, 16);
                    const r = (bigint >> 16) & 255;
                    const g = (bigint >> 8) & 255;
                    const b = bigint & 255;
                    return `${shadowOffsetX ?? 0}px ${shadowOffsetY ?? 6}px ${shadowBlur ?? 12}px rgba(${r}, ${g}, ${b}, ${alpha})`;
                  }
                  return `${shadowOffsetX ?? 0}px ${shadowOffsetY ?? 6}px ${shadowBlur ?? 12}px ${resolvedShadow}`;
                })();
                const visualFilter = getVisualCssFilter(block.layout);
                const visualOpacity = clampVisualNumber(block.layout.opacity, 1, 0, 1);
                const isTextBlock = !["image", "qr", "shape", "icon"].includes(block.type);
                const textRaw = block.content ?? block.hint ?? "";
                const textMetrics = isTextBlock ? getTextRenderMetrics(block.layout, textRaw) : null;
                const blockBgStyle = buildLayoutBackgroundStyle(block.layout);
                return (
                  <div
                    key={block.id}
                    onPointerDown={(event) => handlePointerDown(event, block)}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onPointerMove={handlePointerMove}
                    onClick={(event) => {
                      event.stopPropagation();
                      setActiveBlockId(block.id);
                      if (!event.shiftKey) setSelectedIds([block.id]);
                    }}
                    onContextMenu={(event) => openContextMenu(event, block.id)}
                    onDoubleClick={(event) => {
                      if (!isTextBlock) return;
                      event.stopPropagation();
                      enterTextEdit(block.id);
                    }}
                    className={`absolute rounded-md px-2 py-1 text-sm outline outline-1 ${
                      activeBlockId === block.id || selectedIds.includes(block.id) ? "outline-accent" : "outline-transparent"
                    }`}
                    style={{
                      left: x,
                      top: y,
                      width: w,
                      height: h,
                      zIndex,
                      color,
                      backgroundColor: blockBgStyle.backgroundColor,
                      backgroundImage: blockBgStyle.backgroundImage,
                      backgroundSize: blockBgStyle.backgroundSize,
                      backgroundPosition: blockBgStyle.backgroundPosition,
                      backgroundRepeat: blockBgStyle.backgroundRepeat,
                      borderRadius: radius,
                      border: strokeColor ? `${strokeWidth ?? 1}px solid ${strokeColor}` : undefined,
                      fontSize,
                      fontWeight,
                      fontFamily: exportFontFamily,
                      lineHeight,
                      letterSpacing,
                      textAlign: align,
                      display: isTextBlock ? "block" : "flex",
                      alignItems: isTextBlock ? undefined : "center",
                      justifyContent: isTextBlock ? undefined : "center",
                      paddingLeft: 0,
                      paddingRight: 0,
                      overflow: "visible",
                      willChange: "transform",
                      transform: `rotate(${rotate}deg)`,
                      filter: visualFilter,
                      opacity: visualOpacity,
                      boxShadow: shadowCss,
                      cursor: block.locked ? "not-allowed" : "move",
                    }}
                    ref={(node) => {
                      blockRefs.current[block.id] = node;
                    }}
                  >
                    {block.type === "qr" ? (
                      <div className="relative h-full w-full" style={{ padding: getQrVisualPadding(block) }}>
                        <img
                          src={buildQrImageUrl(block)}
                          alt="qr"
                          className="h-full w-full"
                          draggable={false}
                          onDragStart={(event) => event.preventDefault()}
                          style={{ objectFit: "contain", imageRendering: "pixelated", pointerEvents: "none" }}
                        />
                        {buildQrCenterIconDataUrl(block) ? (
                          <div
                            className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                            style={{
                              width: `${Math.min(block.layout.w, block.layout.h) * Math.min(0.35, Math.max(0.12, block.qr?.centerIconScale ?? 0.22)) * 1.25}px`,
                              height: `${Math.min(block.layout.w, block.layout.h) * Math.min(0.35, Math.max(0.12, block.qr?.centerIconScale ?? 0.22)) * 1.25}px`,
                              borderRadius: `${Math.min(block.layout.w, block.layout.h) * Math.min(0.35, Math.max(0.12, block.qr?.centerIconScale ?? 0.22)) * 0.3}px`,
                              backgroundColor:
                                block.qr?.centerIconBackgroundEnabled ?? true
                                  ? resolveCssVar(block.qr?.centerIconBackground ?? "var(--background)")
                                  : "transparent",
                            }}
                          >
                            <img
                              src={buildQrCenterIconDataUrl(block)}
                              alt="qr-center-icon"
                              className="h-[80%] w-[80%]"
                              draggable={false}
                              onDragStart={(event) => event.preventDefault()}
                              style={{ objectFit: "contain", pointerEvents: "none" }}
                            />
                          </div>
                        ) : null}
                      </div>
                    ) : block.type === "image" ? (
                      <img
                        src={block.content ?? ""}
                        alt="uploaded"
                        className="h-full w-full"
                        draggable={false}
                        onDragStart={(event) => event.preventDefault()}
                        style={{
                          objectFit: block.image?.fit ?? "cover",
                          transform: `translate(${block.image?.offsetX ?? 0}px, ${block.image?.offsetY ?? 0}px) scale(${block.image?.scale ?? 1})`,
                          pointerEvents: "none",
                        }}
                      />
                    ) : block.type === "icon" ? (
                      <img
                        src={buildIconDataUrl(block)}
                        alt="icon"
                        className="h-full w-full"
                        draggable={false}
                        onDragStart={(event) => event.preventDefault()}
                        style={{
                          objectFit: "contain",
                          pointerEvents: "none",
                        }}
                      />
                    ) : block.type === "shape" ? (
                      <div className="h-full w-full" />
                    ) : (
                      <div
                        onDoubleClick={(event) => {
                          event.stopPropagation();
                          enterTextEdit(block.id);
                        }}
                        onMouseDown={(event) => {
                          if (isEditing) event.stopPropagation();
                        }}
                        className="relative h-full w-full outline-none"
                        style={{
                          whiteSpace: "normal",
                          overflow: "visible",
                        }}
                        data-role="block-text"
                      >
                        <div
                          className="pointer-events-none absolute inset-x-0"
                          style={{
                            top: textMetrics?.textOffsetY ?? 0,
                            lineHeight: `${textMetrics?.lineHeight ?? lineHeight}`,
                            letterSpacing: `${textMetrics?.letterSpacing ?? letterSpacing}px`,
                            textAlign: align,
                            paddingLeft: textMetrics?.paddingLeft ?? 0,
                            paddingRight: textMetrics?.paddingRight ?? 0,
                          }}
                        >
                          {(textMetrics?.lines.length ?? 0) === 0 ? (
                            <div
                              style={{
                                height: textMetrics?.lineHeightPx ?? 1,
                                lineHeight: `${textMetrics?.lineHeightPx ?? 1}px`,
                              }}
                            >
                              &nbsp;
                            </div>
                          ) : (
                            (textMetrics?.lines ?? []).map((line, index) => (
                              <div
                                key={`${block.id}-line-${index}`}
                                style={{
                                  height: textMetrics?.lineHeightPx ?? 1,
                                  lineHeight: `${textMetrics?.lineHeightPx ?? 1}px`,
                                }}
                              >
                                {line || "\u00A0"}
                              </div>
                            ))
                          )}
                        </div>
                        {activeBlockId === block.id && isEditing ? (
                          <div
                            contentEditable
                            suppressContentEditableWarning
                            onFocus={() => pushHistory()}
                            onInput={(event) => {
                              updateBlock(block.id, normalizeEditableText(event.currentTarget.innerText ?? ""));
                            }}
                            onBlur={(event) => {
                              commitBlockTextChange(block.id, normalizeEditableText(event.currentTarget.innerText ?? ""));
                              setIsEditing(false);
                            }}
                            onKeyDown={(event) => {
                              if (event.key === "Escape") {
                                event.preventDefault();
                                setIsEditing(false);
                                (event.currentTarget as HTMLElement).blur();
                                return;
                              }
                              if (event.key === "Enter" && !event.shiftKey) {
                                event.preventDefault();
                                commitBlockTextChange(block.id, normalizeEditableText(event.currentTarget.innerText ?? ""));
                                setIsEditing(false);
                                (event.currentTarget as HTMLElement).blur();
                                return;
                              }
                              if (event.key === "Tab") {
                                event.preventDefault();
                                commitBlockTextChange(block.id, normalizeEditableText(event.currentTarget.innerText ?? ""));
                                const nextId = getNextEditableBlockId(block.id, event.shiftKey);
                                setIsEditing(false);
                                if (nextId) enterTextEdit(nextId);
                              }
                            }}
                            className="absolute inset-0 z-10 outline-none"
                            style={{
                              whiteSpace: "pre-wrap",
                              overflowWrap: "anywhere",
                              wordBreak: "break-word",
                              color: "transparent",
                              caretColor: resolveCssVar(color),
                              lineHeight: `${textMetrics?.lineHeight ?? lineHeight}`,
                              letterSpacing: `${textMetrics?.letterSpacing ?? letterSpacing}px`,
                              textAlign: align,
                              paddingLeft: textMetrics?.paddingLeft ?? 0,
                              paddingRight: textMetrics?.paddingRight ?? 0,
                              backgroundColor: "transparent",
                              fontFamily: exportFontFamily,
                            }}
                            data-role="block-text-input"
                            ref={(node) => {
                              textBlockRefs.current[block.id] = node;
                            }}
                          >
                            {block.content ?? ""}
                          </div>
                        ) : null}
                      </div>
                    )}
                    {activeBlockId === block.id && !block.locked && (
                      <>
                        <div className="pointer-events-none absolute -inset-1 rounded-md border border-accent shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_40%,transparent)]" />
                        <div
                          className="absolute -top-20 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-accent bg-background shadow-[0_0_0_2px_color-mix(in_oklab,var(--foreground)_40%,transparent)]"
                          onPointerDown={(event) => handleRotatePointerDown(event, block)}
                        />
                        {[
                          { key: "nw", className: "-left-3 -top-3 cursor-nwse-resize" },
                          { key: "n", className: "left-1/2 -top-3 -translate-x-1/2 cursor-ns-resize" },
                          { key: "ne", className: "-right-3 -top-3 cursor-nesw-resize" },
                          { key: "e", className: "-right-3 top-1/2 -translate-y-1/2 cursor-ew-resize" },
                          { key: "se", className: "-right-3 -bottom-3 cursor-nwse-resize" },
                          { key: "s", className: "left-1/2 -bottom-3 -translate-x-1/2 cursor-ns-resize" },
                          { key: "sw", className: "-left-3 -bottom-3 cursor-nesw-resize" },
                          { key: "w", className: "-left-3 top-1/2 -translate-y-1/2 cursor-ew-resize" },
                        ].map((handle) => (
                          <div
                            key={handle.key}
                            className={`absolute h-4 w-4 rounded-full border-2 border-accent bg-background shadow-[0_0_0_2px_color-mix(in_oklab,var(--foreground)_40%,transparent)] ${handle.className}`}
                            onPointerDown={(event) =>
                              handleResizePointerDown(event, block, handle.key as "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw")
                            }
                          />
                        ))}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        <aside className="panel-right motion-enter-right border-l border-card-border p-4">
          <ScrollArea className="h-[calc(100vh-96px)] pr-2">
          {activeBlock && activeBlock.layout ? (
            <>
              <div className="mt-6 rounded-2xl border border-card-border p-4">
                <div className="text-sm font-semibold">块编辑</div>
                <div className="mt-3 space-y-3 text-xs text-muted">
                  <label className="block">
                    <span className="text-[11px] uppercase">layer name</span>
                    <Input
                      value={activeBlock.label ?? ""}
                      onChange={(event) => updateBlockLabel(activeBlock.id, event.target.value)}
                      placeholder={getLayerLabel(activeBlock)}
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                  {["title", "subtitle", "date", "cta", "badge", "text"].includes(activeBlock.type) && (
                    <label className="block">
                      <span className="text-[11px] uppercase">{activeBlock.type}</span>
                    <Input
                      value={activeBlock.content ?? ""}
                      onFocus={() => pushHistory()}
                      onChange={(event) => updateBlock(activeBlock.id, event.target.value)}
                      className="mt-1 h-9 text-sm"
                    />
                    </label>
                  )}
                  {activeBlock.type === "image" && (
                    <p className="text-xs text-muted">图片块无文本内容可编辑。</p>
                  )}
                  {activeBlock.type === "qr" && (
                    <div className="space-y-3">
                      <label className="block">
                        <span className="text-[11px] uppercase">mode</span>
                        <Select
                          value={activeBlock.qr?.mode ?? "text"}
                          onValueChange={(value) =>
                            updateBlockQr(activeBlock.id, {
                              mode: value as NonNullable<NonNullable<TemplateBlock["qr"]>["mode"]>,
                            })
                          }
                        >
                          <SelectTrigger className="mt-1 h-9 w-full text-sm">
                            <SelectValue placeholder="二维码类型" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">文本</SelectItem>
                            <SelectItem value="url">链接</SelectItem>
                            <SelectItem value="email">邮箱</SelectItem>
                            <SelectItem value="phone">电话</SelectItem>
                            <SelectItem value="sms">短信</SelectItem>
                            <SelectItem value="wifi">Wi-Fi</SelectItem>
                            <SelectItem value="event">活动</SelectItem>
                          </SelectContent>
                        </Select>
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase">qr text</span>
                        <Input
                          value={activeBlock.qr?.text ?? activeBlock.content ?? activeBlock.hint ?? ""}
                          onChange={(event) => updateBlockQr(activeBlock.id, { text: event.target.value })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[11px] uppercase">center icon</span>
                          <Select
                            value={activeBlock.qr?.centerIcon ?? "none"}
                            onValueChange={(value) => updateBlockQr(activeBlock.id, { centerIcon: value })}
                          >
                            <SelectTrigger className="mt-1 h-9 w-full text-sm">
                              <SelectValue placeholder="无" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">无</SelectItem>
                              {iconLibrary.slice(0, 24).map((item) => (
                                <SelectItem key={`qr-center-${item.lucideName}`} value={item.lucideName}>
                                  {item.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </label>
                        <label className="block">
                          <span className="text-[11px] uppercase">icon scale</span>
                          <Input
                            type="number"
                            step="0.01"
                            min={0.12}
                            max={0.35}
                            value={activeBlock.qr?.centerIconScale ?? 0.22}
                            onChange={(event) =>
                              updateBlockQr(activeBlock.id, {
                                centerIconScale: Math.min(0.35, Math.max(0.12, Number(event.target.value))),
                              })
                            }
                            className="mt-1 h-9 text-sm"
                          />
                        </label>
                      </div>
                      {activeBlock.qr?.mode === "email" && (
                        <>
                          <label className="block">
                            <span className="text-[11px] uppercase">email</span>
                            <Input
                              value={activeBlock.qr?.email ?? ""}
                              onChange={(event) => updateBlockQr(activeBlock.id, { email: event.target.value })}
                              className="mt-1 h-9 text-sm"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] uppercase">subject</span>
                            <Input
                              value={activeBlock.qr?.subject ?? ""}
                              onChange={(event) => updateBlockQr(activeBlock.id, { subject: event.target.value })}
                              className="mt-1 h-9 text-sm"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] uppercase">body</span>
                            <Input
                              value={activeBlock.qr?.body ?? ""}
                              onChange={(event) => updateBlockQr(activeBlock.id, { body: event.target.value })}
                              className="mt-1 h-9 text-sm"
                            />
                          </label>
                        </>
                      )}
                      {(activeBlock.qr?.mode === "phone" || activeBlock.qr?.mode === "sms") && (
                        <label className="block">
                          <span className="text-[11px] uppercase">phone</span>
                          <Input
                            value={activeBlock.qr?.phone ?? ""}
                            onChange={(event) => updateBlockQr(activeBlock.id, { phone: event.target.value })}
                            className="mt-1 h-9 text-sm"
                          />
                        </label>
                      )}
                      {activeBlock.qr?.mode === "sms" && (
                        <label className="block">
                          <span className="text-[11px] uppercase">sms body</span>
                          <Input
                            value={activeBlock.qr?.smsBody ?? ""}
                            onChange={(event) => updateBlockQr(activeBlock.id, { smsBody: event.target.value })}
                            className="mt-1 h-9 text-sm"
                          />
                        </label>
                      )}
                      {activeBlock.qr?.mode === "wifi" && (
                        <>
                          <label className="block">
                            <span className="text-[11px] uppercase">ssid</span>
                            <Input
                              value={activeBlock.qr?.wifiSsid ?? ""}
                              onChange={(event) => updateBlockQr(activeBlock.id, { wifiSsid: event.target.value })}
                              className="mt-1 h-9 text-sm"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] uppercase">password</span>
                            <Input
                              value={activeBlock.qr?.wifiPassword ?? ""}
                              onChange={(event) => updateBlockQr(activeBlock.id, { wifiPassword: event.target.value })}
                              className="mt-1 h-9 text-sm"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] uppercase">encryption</span>
                            <Select
                              value={activeBlock.qr?.wifiEncryption ?? "WPA"}
                              onValueChange={(value) =>
                                updateBlockQr(activeBlock.id, {
                                  wifiEncryption: value as NonNullable<NonNullable<TemplateBlock["qr"]>["wifiEncryption"]>,
                                })
                              }
                            >
                              <SelectTrigger className="mt-1 h-9 w-full text-sm">
                                <SelectValue placeholder="加密" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="WPA">WPA/WPA2</SelectItem>
                                <SelectItem value="WEP">WEP</SelectItem>
                                <SelectItem value="nopass">无密码</SelectItem>
                              </SelectContent>
                            </Select>
                          </label>
                          <label className="flex items-center gap-2 pt-1">
                            <Checkbox
                              checked={Boolean(activeBlock.qr?.wifiHidden)}
                              onCheckedChange={(value) => updateBlockQr(activeBlock.id, { wifiHidden: Boolean(value) })}
                            />
                            <span className="text-[11px] uppercase">hidden ssid</span>
                          </label>
                        </>
                      )}
                      {activeBlock.qr?.mode === "event" && (
                        <>
                          <label className="block">
                            <span className="text-[11px] uppercase">event title</span>
                            <Input
                              value={activeBlock.qr?.eventTitle ?? ""}
                              onChange={(event) => updateBlockQr(activeBlock.id, { eventTitle: event.target.value })}
                              className="mt-1 h-9 text-sm"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] uppercase">location</span>
                            <Input
                              value={activeBlock.qr?.eventLocation ?? ""}
                              onChange={(event) => updateBlockQr(activeBlock.id, { eventLocation: event.target.value })}
                              className="mt-1 h-9 text-sm"
                            />
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <label className="block">
                              <span className="text-[11px] uppercase">start</span>
                              <Input
                                type="datetime-local"
                                value={activeBlock.qr?.eventStart ?? ""}
                                onChange={(event) => updateBlockQr(activeBlock.id, { eventStart: event.target.value })}
                                className="mt-1 h-9 text-sm"
                              />
                            </label>
                            <label className="block">
                              <span className="text-[11px] uppercase">end</span>
                              <Input
                                type="datetime-local"
                                value={activeBlock.qr?.eventEnd ?? ""}
                                onChange={(event) => updateBlockQr(activeBlock.id, { eventEnd: event.target.value })}
                                className="mt-1 h-9 text-sm"
                              />
                            </label>
                          </div>
                          <label className="block">
                            <span className="text-[11px] uppercase">description</span>
                            <Input
                              value={activeBlock.qr?.eventDescription ?? ""}
                              onChange={(event) => updateBlockQr(activeBlock.id, { eventDescription: event.target.value })}
                              className="mt-1 h-9 text-sm"
                            />
                          </label>
                        </>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[11px] uppercase">fg</span>
                          <Input
                            type="color"
                            value={resolveColorToHex(activeBlock.qr?.fgColor, "var(--foreground)")}
                            onChange={(event) => updateBlockQr(activeBlock.id, { fgColor: event.target.value })}
                            className="mt-1 h-9 p-1"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[11px] uppercase">bg</span>
                          <Input
                            type="color"
                            value={resolveColorToHex(activeBlock.qr?.bgColor, "var(--background)")}
                            onChange={(event) => updateBlockQr(activeBlock.id, { bgColor: event.target.value })}
                            className="mt-1 h-9 p-1"
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[11px] uppercase">ecc</span>
                          <Select
                            value={activeBlock.qr?.ecc ?? "Q"}
                            onValueChange={(value) =>
                              updateBlockQr(activeBlock.id, { ecc: value as NonNullable<NonNullable<TemplateBlock["qr"]>["ecc"]> })
                            }
                          >
                            <SelectTrigger className="mt-1 h-9 w-full text-sm">
                              <SelectValue placeholder="纠错等级" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="L">L (低)</SelectItem>
                              <SelectItem value="M">M (中)</SelectItem>
                              <SelectItem value="Q">Q (较高)</SelectItem>
                              <SelectItem value="H">H (高)</SelectItem>
                            </SelectContent>
                          </Select>
                        </label>
                        <label className="block">
                          <span className="text-[11px] uppercase">size(px)</span>
                          <Input
                            type="number"
                            min={128}
                            max={2000}
                            value={activeBlock.qr?.size ?? 640}
                            onChange={(event) => {
                              const next = Math.min(2000, Math.max(128, Number(event.target.value) || 640));
                              updateBlockQr(activeBlock.id, { size: next });
                              updateBlockLayout(activeBlock.id, { w: next, h: next });
                            }}
                            className="mt-1 h-9 text-sm"
                          />
                        </label>
                      </div>
                      <label className="block">
                        <span className="text-[11px] uppercase">padding</span>
                        <Input
                          type="number"
                          min={2}
                          max={40}
                          value={activeBlock.qr?.padding ?? 4}
                          onChange={(event) => updateBlockQr(activeBlock.id, { padding: Number(event.target.value) })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[11px] uppercase">icon bg</span>
                          <Input
                            type="color"
                            value={resolveColorToHex(activeBlock.qr?.centerIconBackground, "var(--background)")}
                            onChange={(event) => updateBlockQr(activeBlock.id, { centerIconBackground: event.target.value })}
                            className="mt-1 h-9 p-1"
                            disabled={!(activeBlock.qr?.centerIconBackgroundEnabled ?? true)}
                          />
                        </label>
                        <label className="flex items-center gap-2 pt-6">
                          <Checkbox
                            checked={activeBlock.qr?.centerIconBackgroundEnabled ?? true}
                            onCheckedChange={(value) =>
                              updateBlockQr(activeBlock.id, { centerIconBackgroundEnabled: Boolean(value) })
                            }
                          />
                          <span className="text-[11px] uppercase">icon bg on</span>
                        </label>
                      </div>
                      <label className="flex items-center gap-2 pt-1">
                        <Checkbox
                          checked={Boolean(activeBlock.qr?.transparentBg)}
                          onCheckedChange={(value) => updateBlockQr(activeBlock.id, { transparentBg: Boolean(value) })}
                        />
                        <span className="text-[11px] uppercase">transparent bg</span>
                      </label>
                    </div>
                  )}
                  {activeBlock.type === "shape" && (
                    <p className="text-xs text-muted">图形块无需文本内容。</p>
                  )}
                  {activeBlock.type === "icon" && (
                    <p className="text-xs text-muted">图标块使用颜色与描边控制。</p>
                  )}
                </div>
              </div>
              <div className="mt-6 rounded-2xl border border-card-border p-4">
                <div className="text-sm font-semibold">样式调节</div>
                <div className="mt-3">
                  <div className="mb-2 text-[11px] uppercase text-muted">效果预设</div>
                  <div className="grid grid-cols-3 gap-2">
                    {effectPresets.map((preset) => (
                      <Button
                        key={preset.id}
                        variant="secondary"
                        size="sm"
                        className="h-8 border border-transparent bg-card/60 px-2 text-[11px] hover:bg-card/80"
                        onClick={() => applyEffectPreset(activeBlock.id, preset.id)}
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 space-y-3 text-xs text-muted">
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[11px] uppercase">x</span>
                    <Input
                      type="number"
                      value={Math.round(activeBlock.layout.x)}
                      onChange={(event) => updateBlockLayout(activeBlock.id, { x: Number(event.target.value) })}
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase">y</span>
                    <Input
                      type="number"
                      value={Math.round(activeBlock.layout.y)}
                      onChange={(event) => updateBlockLayout(activeBlock.id, { y: Number(event.target.value) })}
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase">w</span>
                    <Input
                      type="number"
                      value={Math.round(activeBlock.layout.w)}
                      onChange={(event) => updateBlockLayout(activeBlock.id, { w: Number(event.target.value) })}
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase">h</span>
                    <Input
                      type="number"
                      value={Math.round(activeBlock.layout.h)}
                      onChange={(event) => updateBlockLayout(activeBlock.id, { h: Number(event.target.value) })}
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[11px] uppercase">opacity</span>
                    <Input
                      type="number"
                      min={0}
                      max={1}
                      step={0.05}
                      value={activeBlock.layout.opacity ?? 1}
                      onChange={(event) =>
                        updateBlockLayout(activeBlock.id, {
                          opacity: Math.min(1, Math.max(0, Number(event.target.value) || 0)),
                        })
                      }
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase">blur(px)</span>
                    <Input
                      type="number"
                      min={0}
                      max={40}
                      value={activeBlock.layout.blur ?? 0}
                      onChange={(event) =>
                        updateBlockLayout(activeBlock.id, {
                          blur: Math.min(40, Math.max(0, Number(event.target.value) || 0)),
                        })
                      }
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="text-[11px] uppercase">bright%</span>
                    <Input
                      type="number"
                      min={20}
                      max={240}
                      value={activeBlock.layout.brightness ?? 100}
                      onChange={(event) =>
                        updateBlockLayout(activeBlock.id, {
                          brightness: Math.min(240, Math.max(20, Number(event.target.value) || 100)),
                        })
                      }
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase">contrast%</span>
                    <Input
                      type="number"
                      min={20}
                      max={240}
                      value={activeBlock.layout.contrast ?? 100}
                      onChange={(event) =>
                        updateBlockLayout(activeBlock.id, {
                          contrast: Math.min(240, Math.max(20, Number(event.target.value) || 100)),
                        })
                      }
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase">saturate%</span>
                    <Input
                      type="number"
                      min={0}
                      max={240}
                      value={activeBlock.layout.saturation ?? 100}
                      onChange={(event) =>
                        updateBlockLayout(activeBlock.id, {
                          saturation: Math.min(240, Math.max(0, Number(event.target.value) || 100)),
                        })
                      }
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                </div>
                {activeBlock.type !== "image" && activeBlock.type !== "qr" && activeBlock.type !== "shape" && (
                  <>
                    <div className="mt-2 space-y-3 rounded-xl border border-card-border p-3">
                      <div className="text-sm font-medium text-foreground">背景填充</div>
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          type="button"
                          variant={getLayoutBackgroundMode(activeBlock.layout) === "none" ? "default" : "secondary"}
                          size="sm"
                          className="h-9 text-xs"
                          onClick={() =>
                            updateBlockLayout(activeBlock.id, {
                              bgMode: "none",
                              background: undefined,
                              bgColor: undefined,
                            })
                          }
                        >
                          无
                        </Button>
                        <Button
                          type="button"
                          variant={getLayoutBackgroundMode(activeBlock.layout) === "solid" ? "default" : "secondary"}
                          size="sm"
                          className="h-9 text-xs"
                          onClick={() =>
                            updateBlockLayout(activeBlock.id, {
                              bgMode: "solid",
                              bgColor: activeBlock.layout?.bgColor ?? activeBlock.layout?.background ?? "var(--accent)",
                              background: activeBlock.layout?.bgColor ?? activeBlock.layout?.background ?? "var(--accent)",
                            })
                          }
                        >
                          纯色
                        </Button>
                        <Button
                          type="button"
                          variant={getLayoutBackgroundMode(activeBlock.layout) === "gradient" ? "default" : "secondary"}
                          size="sm"
                          className="h-9 text-xs"
                          onClick={() =>
                            updateBlockLayout(activeBlock.id, {
                              bgMode: "gradient",
                              bgGradientFrom: activeBlock.layout?.bgGradientFrom ?? activeBlock.layout?.bgColor ?? "var(--primary)",
                              bgGradientTo: activeBlock.layout?.bgGradientTo ?? "var(--accent)",
                              bgGradientAngle: activeBlock.layout?.bgGradientAngle ?? 135,
                              bgGradientStop: activeBlock.layout?.bgGradientStop ?? 100,
                            })
                          }
                        >
                          渐变
                        </Button>
                      </div>
                      {getLayoutBackgroundMode(activeBlock.layout) === "solid" && (
                        <label className="block">
                          <span className="text-[11px] text-muted">背景颜色</span>
                          <Input
                            type="color"
                            value={resolveColorToHex(activeBlock.layout?.bgColor ?? activeBlock.layout?.background, "var(--accent)")}
                            onChange={(event) =>
                              updateBlockLayout(activeBlock.id, {
                                bgColor: event.target.value,
                                background: event.target.value,
                                bgMode: "solid",
                              })
                            }
                            className="mt-1 h-10 p-1"
                          />
                        </label>
                      )}
                      {getLayoutBackgroundMode(activeBlock.layout) === "gradient" && (
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[11px] text-muted">起始色</span>
                            <Input
                              type="color"
                              value={resolveColorToHex(activeBlock.layout?.bgGradientFrom, "var(--primary)")}
                              onChange={(event) =>
                                updateBlockLayout(activeBlock.id, {
                                  bgGradientFrom: event.target.value,
                                  bgMode: "gradient",
                                })
                              }
                              className="mt-1 h-10 p-1"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-muted">结束色</span>
                            <Input
                              type="color"
                              value={resolveColorToHex(activeBlock.layout?.bgGradientTo, "var(--accent)")}
                              onChange={(event) =>
                                updateBlockLayout(activeBlock.id, {
                                  bgGradientTo: event.target.value,
                                  bgMode: "gradient",
                                })
                              }
                              className="mt-1 h-10 p-1"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-muted">角度</span>
                            <Input
                              type="number"
                              min={0}
                              max={360}
                              value={activeBlock.layout?.bgGradientAngle ?? 135}
                              onChange={(event) =>
                                updateBlockLayout(activeBlock.id, {
                                  bgGradientAngle: Math.max(0, Math.min(360, Number(event.target.value) || 0)),
                                  bgMode: "gradient",
                                })
                              }
                              className="mt-1 h-9 text-xs"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-muted">渐变分布%</span>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={activeBlock.layout?.bgGradientStop ?? 100}
                              onChange={(event) =>
                                updateBlockLayout(activeBlock.id, {
                                  bgGradientStop: Math.max(0, Math.min(100, Number(event.target.value) || 0)),
                                  bgMode: "gradient",
                                })
                              }
                              className="mt-1 h-9 text-xs"
                            />
                          </label>
                        </div>
                      )}
                      <div className="space-y-2">
                        <div>
                          <span className="text-[11px] text-muted">背景图片</span>
                          <Input
                            ref={blockBgInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(event) => handleBlockBackgroundUpload(activeBlock.id, event)}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            className="mt-1 h-9 w-full justify-start border border-transparent bg-card/60 text-xs hover:bg-card/80"
                            onClick={() => blockBgInputRef.current?.click()}
                          >
                            选择背景图片
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <label className="block">
                            <span className="text-[11px] text-muted">铺满方式</span>
                            <Select
                              value={activeBlock.layout?.bgImageFit ?? "cover"}
                              onValueChange={(value) =>
                                updateBlockLayout(activeBlock.id, {
                                  bgImageFit: value as "cover" | "contain",
                                })
                              }
                            >
                              <SelectTrigger className="mt-1 h-9 w-full text-xs">
                                <SelectValue placeholder="cover" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="cover">cover</SelectItem>
                                <SelectItem value="contain">contain</SelectItem>
                              </SelectContent>
                            </Select>
                          </label>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            className="mt-0 h-9 border border-transparent bg-card/60 text-xs hover:bg-card/80 sm:mt-6"
                            disabled={!activeBlock.layout?.bgImage}
                            onClick={() =>
                              updateBlockLayout(activeBlock.id, {
                                bgImage: undefined,
                              })
                            }
                          >
                            清除图
                          </Button>
                        </div>
                      </div>
                      {activeBlock.layout?.bgImage && (
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[11px] text-muted">水平偏移%</span>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={activeBlock.layout?.bgImagePosX ?? 50}
                              onChange={(event) =>
                                updateBlockLayout(activeBlock.id, {
                                  bgImagePosX: Math.max(0, Math.min(100, Number(event.target.value) || 0)),
                                })
                              }
                              className="mt-1 h-9 text-xs"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-muted">垂直偏移%</span>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={activeBlock.layout?.bgImagePosY ?? 50}
                              onChange={(event) =>
                                updateBlockLayout(activeBlock.id, {
                                  bgImagePosY: Math.max(0, Math.min(100, Number(event.target.value) || 0)),
                                })
                              }
                              className="mt-1 h-9 text-xs"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  </>
                )}
                {activeBlock.type !== "image" && activeBlock.type !== "qr" && activeBlock.type !== "shape" && activeBlock.type !== "icon" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] uppercase">font</span>
                      <Input
                        type="number"
                        value={activeBlock.layout.fontSize ?? 24}
                        onChange={(event) => updateBlockLayout(activeBlock.id, { fontSize: Number(event.target.value) })}
                        className="mt-1 h-9 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] uppercase">weight</span>
                      <Input
                        type="number"
                        value={activeBlock.layout.fontWeight ?? 600}
                        onChange={(event) => updateBlockLayout(activeBlock.id, { fontWeight: Number(event.target.value) })}
                        className="mt-1 h-9 text-sm"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-[11px] uppercase">line</span>
                        <Input
                          type="number"
                          step="0.1"
                          value={activeBlock.layout.lineHeight ?? 1.2}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { lineHeight: Number(event.target.value) })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase">track</span>
                        <Input
                          type="number"
                          step="0.5"
                          value={activeBlock.layout.letterSpacing ?? 0}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { letterSpacing: Number(event.target.value) })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      <label className="block">
                        <span className="text-[11px] uppercase">color</span>
                        <Input
                          type="color"
                        value={resolveColorToHex(activeBlock.layout.color, "var(--foreground)")}
                        onChange={(event) => updateBlockLayout(activeBlock.id, { color: event.target.value })}
                        className="mt-1 h-9 p-1"
                        />
                      </label>
                    </div>
                    <label className="block">
                      <span className="text-[11px] uppercase">align</span>
                      <Select
                        value={activeBlock.layout.align ?? "left"}
                        onValueChange={(value) => updateBlockLayout(activeBlock.id, { align: value as "left" | "center" | "right" })}
                      >
                        <SelectTrigger className="mt-1 h-9 w-full text-sm">
                          <SelectValue placeholder="选择对齐" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="left">左对齐</SelectItem>
                          <SelectItem value="center">居中</SelectItem>
                          <SelectItem value="right">右对齐</SelectItem>
                        </SelectContent>
                      </Select>
                    </label>
                  </>
                )}
                {activeBlock.type === "icon" && (
                  <div className="space-y-3">
                    <label className="block">
                      <span className="text-[11px] uppercase">color</span>
                      <Input
                        type="color"
                        value={resolveColorToHex(activeBlock.icon?.color, "var(--foreground)")}
                        onChange={(event) =>
                          setBlocks((prev) =>
                            prev.map((block) =>
                              block.id === activeBlock.id
                                ? { ...block, icon: { ...block.icon, color: event.target.value } }
                                : block
                            )
                          )
                        }
                        className="mt-1 h-9 p-1"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] uppercase">stroke</span>
                      <Input
                        type="number"
                        min={1}
                        max={8}
                        step={1}
                        value={activeBlock.icon?.strokeWidth ?? 2}
                        onChange={(event) =>
                          setBlocks((prev) =>
                            prev.map((block) =>
                              block.id === activeBlock.id
                                ? { ...block, icon: { ...block.icon, strokeWidth: Number(event.target.value) } }
                                : block
                            )
                          )
                        }
                        className="mt-1 h-9 text-sm"
                      />
                    </label>
                  </div>
                )}
                {activeBlock.type === "shape" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] uppercase">fill</span>
                      <Input
                        type="color"
                        value={resolveColorToHex(activeBlock.layout.background, "var(--primary)")}
                        onChange={(event) => updateBlockLayout(activeBlock.id, { background: event.target.value })}
                        className="mt-1 h-9 p-1"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-[11px] uppercase">stroke</span>
                        <Input
                          type="color"
                          value={resolveColorToHex(activeBlock.layout.strokeColor, "var(--foreground)")}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { strokeColor: event.target.value })}
                          className="mt-1 h-9 p-1"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase">width</span>
                        <Input
                          type="number"
                          min={0}
                          value={activeBlock.layout.strokeWidth ?? 0}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { strokeWidth: Number(event.target.value) })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-[11px] uppercase">shadow</span>
                        <Input
                          type="color"
                          value={resolveColorToHex(activeBlock.layout.shadowColor, "var(--foreground)")}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { shadowColor: event.target.value })}
                          className="mt-1 h-9 p-1"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase">opacity</span>
                        <Input
                          type="number"
                          min={0}
                          max={1}
                          step={0.05}
                          value={activeBlock.layout.shadowOpacity ?? 0.35}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { shadowOpacity: Number(event.target.value) })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="block">
                        <span className="text-[11px] uppercase">blur</span>
                        <Input
                          type="number"
                          min={0}
                          value={activeBlock.layout.shadowBlur ?? 12}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { shadowBlur: Number(event.target.value) })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase">offsetX</span>
                        <Input
                          type="number"
                          value={activeBlock.layout.shadowOffsetX ?? 0}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { shadowOffsetX: Number(event.target.value) })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase">offsetY</span>
                        <Input
                          type="number"
                          value={activeBlock.layout.shadowOffsetY ?? 6}
                          onChange={(event) => updateBlockLayout(activeBlock.id, { shadowOffsetY: Number(event.target.value) })}
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                    </div>
                  </>
                )}
                {activeBlock.type === "image" && (
                  <div className="space-y-2">
                    <label className="block">
                      <span className="text-[11px] uppercase">fit</span>
                      <Select
                        value={activeBlock.image?.fit ?? "cover"}
                        onValueChange={(value) =>
                          setBlocks((prev) =>
                            prev.map((block) =>
                              block.id === activeBlock.id
                                ? { ...block, image: { ...block.image, fit: value as "cover" | "contain" } }
                                : block
                            )
                          )
                        }
                      >
                        <SelectTrigger className="mt-1 h-9 w-full text-sm">
                          <SelectValue placeholder="选择适配" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cover">cover</SelectItem>
                          <SelectItem value="contain">contain</SelectItem>
                        </SelectContent>
                      </Select>
                    </label>
                    <label className="block">
                      <span className="text-[11px] uppercase">scale</span>
                      <Input
                        type="number"
                        step="0.1"
                        value={activeBlock.image?.scale ?? 1}
                        onChange={(event) =>
                          setBlocks((prev) =>
                            prev.map((block) =>
                              block.id === activeBlock.id
                                ? { ...block, image: { ...block.image, scale: Number(event.target.value) } }
                                : block
                            )
                          )
                        }
                        className="mt-1 h-9 text-sm"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-[11px] uppercase">offsetX</span>
                        <Input
                          type="number"
                          value={activeBlock.image?.offsetX ?? 0}
                          onChange={(event) =>
                            setBlocks((prev) =>
                              prev.map((block) =>
                                block.id === activeBlock.id
                                  ? { ...block, image: { ...block.image, offsetX: Number(event.target.value) } }
                                  : block
                              )
                            )
                          }
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase">offsetY</span>
                        <Input
                          type="number"
                          value={activeBlock.image?.offsetY ?? 0}
                          onChange={(event) =>
                            setBlocks((prev) =>
                              prev.map((block) =>
                                block.id === activeBlock.id
                                  ? { ...block, image: { ...block.image, offsetY: Number(event.target.value) } }
                                  : block
                              )
                            )
                          }
                          className="mt-1 h-9 text-sm"
                        />
                      </label>
                    </div>
                    <label className="block">
                      <span className="text-[11px] uppercase">replace</span>
                      <Input
                        type="file"
                        accept="image/*"
                        className="mt-1 h-9 text-xs"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === "string") {
                              setBlocks((prev) =>
                                prev.map((block) =>
                                  block.id === activeBlock.id
                                    ? { ...block, content: reader.result as string }
                                    : block
                                )
                              );
                            }
                          };
                          reader.readAsDataURL(file);
                          event.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                )}
                    <label className="block">
                      <span className="text-[11px] uppercase">radius</span>
                      <Input
                        type="number"
                        value={activeBlock.layout.radius ?? 0}
                        onChange={(event) => updateBlockLayout(activeBlock.id, { radius: Number(event.target.value) })}
                        className="mt-1 h-9 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] uppercase">z-index</span>
                      <Input
                        type="number"
                        value={activeBlock.layout.zIndex ?? 1}
                        onChange={(event) => updateBlockLayout(activeBlock.id, { zIndex: Number(event.target.value) })}
                        className="mt-1 h-9 text-sm"
                      />
                    </label>
                </div>
              </div>
              <div className="mt-6 rounded-2xl border border-card-border p-4">
                <div className="text-sm font-semibold">层级与显示</div>
                <div className="mt-3 flex items-center justify-between text-xs text-muted">
                  <label className="flex items-center gap-2">
                    <Checkbox
                      checked={Boolean(activeBlock.locked)}
                      onCheckedChange={(value) => {
                        pushHistory();
                        setBlocks((prev) =>
                          prev.map((block) =>
                            block.id === activeBlock.id ? { ...block, locked: Boolean(value) } : block
                          )
                        );
                      }}
                    />
                    锁定
                  </label>
                  <label className="flex items-center gap-2">
                    <Checkbox
                      checked={!activeBlock.hidden}
                      onCheckedChange={(value) => {
                        pushHistory();
                        setBlocks((prev) =>
                          prev.map((block) =>
                            block.id === activeBlock.id ? { ...block, hidden: !Boolean(value) } : block
                          )
                        );
                      }}
                    />
                    显示
                  </label>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="mt-4 rounded-2xl border border-card-border p-4">
                <div className="text-sm font-semibold">画布信息</div>
                <div className="mt-3 text-xs text-muted">
                  <div>尺寸：{canvasSize.width} x {canvasSize.height}</div>
                  <div>
                    背景：
                    {canvasBackground
                      ? `${canvasBgMode === "gradient" ? "图片 + 渐变" : "图片 + 纯色"}`
                      : canvasBgMode === "gradient"
                        ? "渐变"
                        : canvasColor}
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <div className="mb-2 text-[11px] uppercase text-muted">背景模式</div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={canvasBgMode === "solid" ? "default" : "secondary"}
                        className="h-8 border border-transparent"
                        onClick={() => {
                          pushHistory();
                          setCanvasBgMode("solid");
                        }}
                      >
                        纯色
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={canvasBgMode === "gradient" ? "default" : "secondary"}
                        className="h-8 border border-transparent"
                        onClick={() => {
                          pushHistory();
                          setCanvasBgMode("gradient");
                        }}
                      >
                        渐变
                      </Button>
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 text-[11px] uppercase text-muted">画布背景色</div>
                    <div className="flex items-center gap-2">
                      {(selectedTemplate.palette ?? [])
                        .filter((value, index, array) => array.indexOf(value) === index)
                        .slice(0, 6)
                        .map((color) => (
                          <button
                            key={`canvas-palette-${color}`}
                            type="button"
                            className={`h-7 w-7 rounded-full border ${canvasColor === color ? "border-primary" : "border-card-border/50"}`}
                            style={{ backgroundColor: color }}
                            onClick={() => {
                              pushHistory();
                              setCanvasBgMode("solid");
                              setCanvasColor(color);
                            }}
                            title={color}
                          />
                        ))}
                      <Input
                        type="color"
                        value={resolveColorToHex(canvasColor, "var(--background)")}
                        onChange={(event) => {
                          pushHistory();
                          setCanvasBgMode("solid");
                          setCanvasColor(event.target.value);
                        }}
                        className="h-8 w-10 border-card-border p-1"
                        title="自定义背景色"
                      />
                    </div>
                  </div>
                  {canvasBgMode === "gradient" && (
                    <div className="grid grid-cols-4 gap-2">
                      <label className="block">
                        <span className="text-[11px] uppercase text-muted">from</span>
                        <Input
                          type="color"
                          value={resolveColorToHex(canvasGradientFrom, "var(--primary)")}
                          onChange={(event) => {
                            pushHistory();
                            setCanvasGradientFrom(event.target.value);
                          }}
                          className="mt-1 h-8 w-full border-card-border p-1"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase text-muted">to</span>
                        <Input
                          type="color"
                          value={resolveColorToHex(canvasGradientTo, "var(--accent)")}
                          onChange={(event) => {
                            pushHistory();
                            setCanvasGradientTo(event.target.value);
                          }}
                          className="mt-1 h-8 w-full border-card-border p-1"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase text-muted">angle</span>
                        <Input
                          type="number"
                          min={0}
                          max={360}
                          value={canvasGradientAngle}
                          onChange={(event) => {
                            pushHistory();
                            setCanvasGradientAngle(Math.max(0, Math.min(360, Number(event.target.value) || 0)));
                          }}
                          className="mt-1 h-8 text-xs"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] uppercase text-muted">stop%</span>
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={canvasGradientStop}
                          onChange={(event) => {
                            pushHistory();
                            setCanvasGradientStop(Math.max(0, Math.min(100, Number(event.target.value) || 0)));
                          }}
                          className="mt-1 h-8 text-xs"
                        />
                      </label>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      ref={canvasBgInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCanvasBackgroundUpload}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="h-8 border border-transparent bg-card/60 hover:bg-card/80"
                      onClick={() => canvasBgInputRef.current?.click()}
                    >
                      上传背景图
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="h-8 border border-transparent bg-card/60 hover:bg-card/80"
                      disabled={!canvasBackground}
                      onClick={() => {
                        pushHistory();
                        setCanvasBackground(null);
                      }}
                    >
                      清除背景图
                    </Button>
                  </div>
                </div>
              </div>
              {exportWarnings.length > 0 && (
                <div className="mt-4 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-xs text-accent">
                  <div className="text-sm font-semibold">导出提示</div>
                  <div className="mt-2 space-y-3">
                    {exportWarningsGrouped.map((group) => (
                      <div key={group.group}>
                        <div className="mb-1 text-[11px] font-semibold text-accent/90">{group.label}</div>
                        <ul className="space-y-2">
                          {group.items.map((item) => (
                            <li key={item.id} className="flex items-center justify-between gap-2">
                              <span>{item.message}</span>
                              {item.blockIds && item.blockIds.length > 0 && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="h-7 border border-transparent bg-card/60 px-2 text-[11px] hover:bg-card/80"
                                  onClick={() => focusProblemBlock(item.blockIds ?? [])}
                                >
                                  定位
                                </Button>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-6 rounded-2xl border border-card-border p-4">
                <div className="text-sm font-semibold">导出设置</div>
                <div className="mt-3 space-y-3 text-xs text-muted">
                  <label className="block">
                    <span className="text-[11px] uppercase">profile</span>
                    <Select value={exportProfileId} onValueChange={(value) => setExportProfileId(getExportProfileById(value).id)}>
                      <SelectTrigger className="mt-1 h-9 w-full text-sm">
                        <SelectValue placeholder="选择导出场景" />
                      </SelectTrigger>
                      <SelectContent>
                        {EXPORT_PROFILES.map((profile) => (
                          <SelectItem key={profile.id} value={profile.id}>
                            {profile.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="mt-1 text-[11px] text-muted">{exportProfile.description}</div>
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase">scale</span>
                    <Input
                      type="number"
                      min={1}
                      step={1}
                      value={exportScale}
                      onChange={(event) => setExportScale(Math.max(1, Number(event.target.value)))}
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <Checkbox checked={exportTransparent} onCheckedChange={(value) => setExportTransparent(Boolean(value))} />
                    背景透明
                  </label>
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <Checkbox checked={exportWatermark} onCheckedChange={(value) => setExportWatermark(Boolean(value))} />
                    水印
                  </label>
                  {exportWatermark && (
                    <Input
                      value={watermarkText}
                      onChange={(event) => setWatermarkText(event.target.value)}
                      className="h-9 text-sm"
                    />
                  )}
                </div>
              </div>
              <div className="mt-6 rounded-2xl border border-card-border p-4">
                <div className="text-sm font-semibold">导出记录</div>
                <div className="mt-3 space-y-2 text-xs text-muted">
                  {exportRecords.length === 0 && <div>暂无导出记录</div>}
                  {exportRecords.map((record) => (
                    <div key={record.id} className="flex items-center justify-between rounded-lg border border-card-border px-2 py-2">
                      <span className="uppercase text-foreground">{record.type}</span>
                      <span>{new Date(record.at).toLocaleTimeString()}</span>
                      <span className={record.status === "success" ? "text-foreground" : "text-destructive"}>{record.status === "success" ? "成功" : "失败"}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-6 rounded-2xl border border-card-border p-4">
                <div className="text-sm font-semibold">网格与吸附</div>
                <div className="mt-3 space-y-3 text-xs text-muted">
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <Checkbox checked={showGrid} onCheckedChange={(value) => setShowGrid(Boolean(value))} />
                    显示网格
                  </label>
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <Checkbox checked={snapEnabled} onCheckedChange={(value) => setSnapEnabled(Boolean(value))} />
                    吸附网格
                  </label>
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <Checkbox checked={guideSnapEnabled} onCheckedChange={(value) => setGuideSnapEnabled(Boolean(value))} />
                    智能参考线
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase">grid</span>
                    <Input
                      type="number"
                      min={4}
                      step={2}
                      value={gridSize}
                      onChange={(event) => setGridSize(Math.max(4, Number(event.target.value)))}
                      className="mt-1 h-9 text-sm"
                    />
                  </label>
                </div>
              </div>
            </>
          )}
          </ScrollArea>
        </aside>
      </div>
      {contextMenu.open && (
        <Card
          className="fixed z-[90] w-[190px] border border-card-border bg-card/95 p-1 text-card-foreground shadow-xl backdrop-blur"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onPointerDown={(event) => event.stopPropagation()}
          onContextMenu={(event) => event.preventDefault()}
        >
          <CardContent className="space-y-1 p-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start text-xs"
              onClick={() => handleContextAction(() => copyBlocks(contextTargetIds))}
              disabled={contextTargetIds.length === 0}
            >
              复制
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start text-xs"
              onClick={() =>
                handleContextAction(() => {
                  const point = viewportToCanvasPoint(contextMenu.x, contextMenu.y);
                  pasteBlock(point);
                })
              }
              disabled={!copiedBlockRef.current}
            >
              粘贴
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start text-xs"
              onClick={() => handleContextAction(() => duplicateSelectedBlocks(contextTargetIds))}
              disabled={contextTargetIds.length === 0}
            >
              快速克隆
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start text-xs"
              onClick={() => handleContextAction(() => moveSelectedZ("front", contextTargetIds))}
              disabled={contextTargetIds.length === 0}
            >
              置顶
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start text-xs"
              onClick={() => handleContextAction(() => moveSelectedZ("back", contextTargetIds))}
              disabled={contextTargetIds.length === 0}
            >
              置底
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start text-xs"
              onClick={() =>
                handleContextAction(() => batchSetLayerLock(!contextAllLocked, contextTargetIds))
              }
              disabled={contextTargetIds.length === 0}
            >
              {contextAllLocked ? "解锁" : "锁定"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start text-xs"
              onClick={() =>
                handleContextAction(() => batchSetLayerVisibility(!contextAllVisible, contextTargetIds))
              }
              disabled={contextTargetIds.length === 0}
            >
              {contextAllVisible ? "隐藏" : "显示"}
            </Button>
            <div className="my-1 h-px bg-card-border" />
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start text-xs text-destructive hover:text-destructive"
              onClick={() => handleContextAction(() => deleteBlocksByIds(contextTargetIds))}
              disabled={contextTargetIds.length === 0}
            >
              删除
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function EditorPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-background" />}>
      <EditorPageInner />
    </React.Suspense>
  );
}
