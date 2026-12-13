// homepage-ai-entry spec §2/§5：AI 助手入口区块（RSC，零取数，SSR 直出）。
// FEATURES.AI_CHAT=false 时整块不渲染、不留占位（与 Hero 主 CTA 同开关，flag-consistency 用例断言）。
// 响应式：375 单列 / 768 两列 / 1366 三列（浏览器层验收移交 e2e backlog，此处为实现侧落实）。
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { SectionHeader } from '@/components/home/section-header'
import { AI_SCENES, sceneHref, type AiScene } from '@/content/ai-scenes'
import { FEATURES } from '@/lib/features'
import { HOME_ANCHORS } from '@/lib/home-anchors'

interface SceneCardProps {
  scene: AiScene
}

/** 整卡单链接（Card asChild 包 next/link）：单一焦点目标，读屏不产生双重链接（design D-4） */
function SceneCard({ scene }: SceneCardProps) {
  const Icon = scene.icon
  return (
    <li>
      {/* 首页改版单元：hover 抬升 + 渐变描边（fx-* 见 globals.css） */}
      <Card asChild size="sm" className="fx-lift fx-ring-hover min-h-14 hover:bg-muted">
        <Link
          href={sceneHref(scene)}
          className="flex items-center gap-3 p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Icon aria-hidden="true" className="size-6 shrink-0 text-primary" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-medium text-foreground">{scene.label}</span>
            <span className="line-clamp-2 text-sm text-muted-foreground transition-colors group-hover:text-foreground">
              “{scene.presetQuestion}”
            </span>
          </span>
          {/* sr-only 拼接：读屏用户先于可见文本理解点击后果（规格 §5） */}
          <span className="sr-only">, ask the AI assistant</span>
        </Link>
      </Card>
    </li>
  )
}

export function AiSceneCards() {
  if (!FEATURES.AI_CHAT) return null
  return (
    <section id={HOME_ANCHORS.AI_SCENES} className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-16">
      <SectionHeader
        title="Ask the questions you actually have"
        subtitle="The questions people ask most, already written out — one click sends them as they are"
      />
      <ul
        aria-label="AI assistant quick prompts"
        className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {AI_SCENES.map((scene) => (
          <SceneCard key={scene.id} scene={scene} />
        ))}
      </ul>
    </section>
  )
}
