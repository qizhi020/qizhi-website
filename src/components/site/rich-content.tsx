import type { ReactElement } from 'react';
import Image from 'next/image';

/**
 * 富文本渲染器：解析数据库中的轻量标记文本
 * - `## 标题` → h2；`### 标题` → h3
 * - 连续 `- ` 开头行 → 无序列表
 * - `![说明](/images/...)` → 站内图片
 * - 其余行 → 段落
 */
export function RichContent({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: ReactElement[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      const items = listItems;
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="list-disc space-y-2 pl-6 text-foreground/85 marker:text-primary">
          {items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ul>,
      );
      listItems = [];
    }
  };

  lines.forEach((line, index) => {
    const text = line.trim();
    if (!text) {
      flushList();
      return;
    }
    const imageMatch = /^!\[(.*?)\]\((\/[^)\s]+)\)$/.exec(text);
    if (imageMatch) {
      flushList();
      blocks.push(
        <Image
          key={`img-${index}`}
          src={imageMatch[2]}
          alt={imageMatch[1] || '文章配图'}
          width={1000}
          height={660}
          className="h-auto w-full rounded-xl border border-border/60 object-cover"
        />,
      );
    } else if (text.startsWith('### ')) {
      flushList();
      blocks.push(
        <h3
          key={`h3-${index}`}
          className="pt-2 font-serif text-lg font-semibold text-foreground"
        >
          {text.slice(4)}
        </h3>,
      );
    } else if (text.startsWith('## ')) {
      flushList();
      blocks.push(
        <h2
          key={`h2-${index}`}
          className="flex items-center gap-2.5 pt-6 font-serif text-xl font-bold text-foreground first:pt-0"
        >
          <span className="h-5 w-1 rounded-full bg-primary" aria-hidden />
          {text.slice(3)}
        </h2>,
      );
    } else if (text.startsWith('- ')) {
      listItems.push(text.slice(2));
    } else {
      flushList();
      blocks.push(
        <p key={`p-${index}`} className="leading-loose text-foreground/85">
          {text}
        </p>,
      );
    }
  });
  flushList();

  return <div className="space-y-4 text-[15px] md:text-base">{blocks}</div>;
}
