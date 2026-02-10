import { SCENARIOS, SIZE_PRESETS } from "@/lib/presets";
import { TEMPLATES } from "@/lib/templates";

const templateForScenario = (key: string) => {
  return TEMPLATES.find((item) => item.scenario === key) ?? TEMPLATES[0];
};

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 poster-grid opacity-40" />
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--primary)_35%,transparent),transparent_60%)] blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent-2)_25%,transparent),transparent_60%)] blur-3xl" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground text-background font-semibold">
            PL
          </div>
          <div>
            <div className="text-lg font-semibold">PosterLab</div>
            <div className="text-xs text-muted">极简高效的海报与电商设计</div>
          </div>
        </div>
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          <a className="hover:text-foreground" href="#scenes">应用场景</a>
          <a className="hover:text-foreground" href="#templates">模板</a>
          <a className="hover:text-foreground" href="#workflow">流程</a>
        </nav>
        <a
          href="/editor"
          className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition hover:scale-[1.02]"
        >
          立即开始
        </a>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-20">
        <section className="grid gap-10 pt-10 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-card-border bg-card/60 px-3 py-1 text-xs text-muted">
              面向运营与普通用户
              <span className="h-1 w-1 rounded-full bg-accent" />
              30s 开始制作
            </div>
            <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
              极简操作，<br />
              快速生成宣传海报与电商素材
            </h1>
            <p className="max-w-xl text-base text-muted">
              模板先行、素材即拖即用、导出即合规。为宣传海报、产品发布、电商主图、详情页与 Banner 场景提供高效方案。
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href="/editor"
                className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:translate-y-[-1px]"
              >
                创建海报
              </a>
              <a
                href="#templates"
                className="rounded-full border border-card-border px-5 py-3 text-sm font-semibold text-foreground/80 transition hover:border-foreground/40"
              >
                浏览模板
              </a>
            </div>
          </div>
          <div className="glass relative rounded-3xl p-6">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>即时预览</span>
              <span className="rounded-full bg-card px-2 py-1 text-[10px]">1080 x 1920</span>
            </div>
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-card/70 to-card/40 p-4">
                <div className="text-xl font-semibold">新品发布会</div>
                <div className="mt-2 text-sm text-muted">更轻、更快、更出色</div>
                <div className="mt-6 flex items-center justify-between">
                  <div className="rounded-full bg-card/60 px-3 py-1 text-xs">3.20 19:30</div>
                  <div className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">立即预约</div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-1 rounded-xl bg-card/40 p-3">
                  <div className="text-xs text-muted">主标题</div>
                  <div className="mt-2 h-2 w-3/4 rounded-full bg-muted/40" />
                </div>
                <div className="flex-1 rounded-xl bg-card/40 p-3">
                  <div className="text-xs text-muted">副标题</div>
                  <div className="mt-2 h-2 w-2/3 rounded-full bg-muted/40" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="scenes" className="mt-20">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-semibold">核心场景</h2>
              <p className="mt-2 text-sm text-muted">针对高频需求预设尺寸与组件结构</p>
            </div>
            <div className="hidden text-xs text-muted md:block">可一键进入编辑器</div>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {SCENARIOS.map((item) => (
              <div key={item.key} className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div className="text-lg font-semibold">{item.title}</div>
                  <span className="rounded-full bg-card/60 px-2 py-1 text-[11px] text-muted">{item.defaultSize}</span>
                </div>
                <p className="mt-3 text-sm text-muted">{item.description}</p>
                <div className="mt-6 flex items-center justify-between text-xs">
                  <span className="text-muted">推荐模板 12+</span>
                  <a className="text-accent" href={`/editor?template=${templateForScenario(item.key).id}`}>立即创建</a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="templates" className="mt-20">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-semibold">模板方向</h2>
              <p className="mt-2 text-sm text-muted">极简与电商冲击两条视觉路线</p>
            </div>
            <div className="hidden text-xs text-muted md:block">支持一键替换文案与图片</div>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-4">
            {TEMPLATES.slice(0, 4).map((item) => (
              <div key={item.id} className="glass rounded-2xl p-4">
                <div
                  className="h-40 rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, ${item.palette[0]}, ${item.palette[1] ?? "var(--card)"})`,
                  }}
                />
                <div className="mt-4 text-sm font-semibold">{item.name}</div>
                <div className="mt-1 text-xs text-muted">{item.tone === "minimal" ? "极简" : "电商冲击"}</div>
                <a
                  className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-card-border py-2 text-xs text-muted hover:border-foreground/40"
                  href={`/editor?template=${item.id}`}
                >
                  立即使用
                </a>
              </div>
            ))}
          </div>
        </section>

        <section id="workflow" className="mt-20 grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">3 步完成设计</h2>
            <p className="text-sm text-muted">
              选择场景模板，拖拽素材和文字，导出适配电商与宣传规范。
            </p>
            <div className="grid gap-4">
              {[
                "选择场景与尺寸",
                "替换主标题、副标题、日期、CTA、二维码",
                "导出 PNG / JPG / PDF",
              ].map((item, index) => (
                <div key={item} className="glass flex items-center gap-4 rounded-xl p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-card/60 text-sm font-semibold">
                    0{index + 1}
                  </div>
                  <div className="text-sm">{item}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass rounded-3xl p-6">
            <h3 className="text-lg font-semibold">常用尺寸预设</h3>
            <div className="mt-4 space-y-3">
              {SIZE_PRESETS.filter((item) => item.recommended).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-card-border px-4 py-3 text-sm">
                  <div>
                    <div className="font-semibold">{item.label}</div>
                    <div className="text-xs text-muted">{item.width} x {item.height}</div>
                  </div>
                  <a className="text-xs text-accent" href="/editor">使用</a>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-card-border py-10 text-center text-xs text-muted">
        PosterLab · 极简高效的海报与电商设计工具
      </footer>
    </div>
  );
}
