# Effects Spec (v1)

## 1. Scope

本规格用于编辑器效果系统第一版，目标是：
- 提升视觉质感（宣传/发布/电商）
- 不破坏可读性
- 预览与导出结果尽量一致

不在 v1：
- 复杂位移扭曲
- 3D 透视变形
- 动效导出

## 2. Data Model

新增到 block 级样式结构（建议字段）：

```ts
interface BlockEffects {
  opacity?: number; // 0-100, default 100
  blendMode?:
    | "normal"
    | "multiply"
    | "screen"
    | "overlay"
    | "soft-light";

  shadow?: {
    enabled?: boolean;
    x?: number; // default 0
    y?: number; // default 8
    blur?: number; // default 16
    spread?: number; // default 0
    color?: string; // default var(--foreground)
    opacity?: number; // 0-1, default 0.25
  };

  innerShadow?: {
    enabled?: boolean;
    x?: number; // default 0
    y?: number; // default 2
    blur?: number; // default 6
    color?: string; // default var(--foreground)
    opacity?: number; // 0-1, default 0.18
  };

  glow?: {
    enabled?: boolean;
    size?: number; // default 12
    color?: string; // default var(--primary)
    intensity?: number; // 0-1, default 0.35
  };

  blur?: {
    enabled?: boolean;
    value?: number; // 0-40, default 0
  };

  gradientOverlay?: {
    enabled?: boolean;
    type?: "linear" | "radial";
    angle?: number; // linear only, default 135
    from?: string; // default transparent
    to?: string; // default var(--primary)
    opacity?: number; // 0-1, default 0.2
  };

  noise?: {
    enabled?: boolean;
    amount?: number; // 0-20, default 0
    scale?: number; // default 1
  };
}
```

## 3. Panel UX

右侧新增 `效果` 分组，按以下顺序：
1. `整体`：opacity、blendMode
2. `阴影`：shadow 开关 + 参数
3. `内阴影`：innerShadow 开关 + 参数
4. `发光`：glow 开关 + 参数
5. `模糊`：blur 开关 + 滑杆
6. `渐变叠加`：gradientOverlay 开关 + 参数
7. `噪点`：noise 开关 + 参数

交互要求：
- 每个效果项默认折叠，开启后展开
- 所有颜色使用主题 token 或 color input，不硬编码
- 提供“复制效果 / 粘贴效果”（仅 effects 字段）

## 4. Preset Packs

提供 4 套风格预设（作用于当前选中块，可多选批量应用）：

### 4.1 极简发布
- opacity: 100
- blendMode: normal
- shadow: enabled, x=0, y=6, blur=14, opacity=0.16
- glow: disabled
- blur: disabled
- gradientOverlay: enabled(linear, angle=180, from=transparent, to=var(--muted), opacity=0.12)
- noise: enabled(amount=2)

### 4.2 电商冲击
- opacity: 100
- blendMode: normal
- shadow: enabled, x=0, y=10, blur=24, opacity=0.28
- glow: enabled(size=18, color=var(--primary), intensity=0.38)
- blur: disabled
- gradientOverlay: enabled(linear, angle=145, from=transparent, to=var(--accent), opacity=0.22)
- noise: enabled(amount=4)

### 4.3 科技感
- opacity: 96
- blendMode: screen
- shadow: enabled, x=0, y=8, blur=20, opacity=0.22
- glow: enabled(size=24, color=var(--accent), intensity=0.42)
- blur: enabled(value=1)
- gradientOverlay: enabled(radial, from=transparent, to=var(--accent), opacity=0.18)
- noise: enabled(amount=3)

### 4.4 品牌高级
- opacity: 100
- blendMode: soft-light
- shadow: enabled, x=0, y=4, blur=10, opacity=0.14
- innerShadow: enabled, x=0, y=1, blur=4, opacity=0.1
- glow: disabled
- blur: disabled
- gradientOverlay: enabled(linear, angle=160, from=transparent, to=var(--foreground), opacity=0.08)
- noise: enabled(amount=1)

## 5. Export Compatibility

v1 必须导出一致：
- shadow
- opacity
- basic blur
- gradient overlay

v1 降级策略：
- blendMode 在 PNG 可保真，SVG/PDF 若不稳定则降级为 normal
- noise 如果导出链路不稳定，自动降级为关闭，并在导出提示中说明

二维码保护规则：
- 对 `type === "qr"` 块默认禁用 blur / glow / blendMode 非 normal
- 用户强开时弹提示：可能影响扫码识别

## 6. Implementation Order

1. 数据结构与迁移
2. 阴影 + 内阴影
3. 发光 + 模糊
4. 渐变叠加
5. 预设包
6. 复制/粘贴效果
7. 导出降级提示

## 7. Acceptance Checklist

- 不同块可独立开关效果
- 多选批量应用效果参数
- 预览与 PNG 导出视觉一致
- 详情页长图导出无明显性能抖动
- 二维码块默认不会因为滤镜导致识别失败
