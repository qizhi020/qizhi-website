import { Handshake } from 'lucide-react';

export interface PartnerItem {
  name: string;
  /** 可选备注（如联合组建关系、合作项目说明） */
  note?: string;
}

interface PartnerWallProps {
  partners: readonly PartnerItem[];
}

/** 合作伙伴 Logo 墙（文字 Logo 占位，可在 config 中替换为真实 Logo 图） */
export function PartnerWall({ partners }: PartnerWallProps) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {partners.map((partner) => (
        <li
          key={partner.name}
          className="flex min-h-20 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-4 text-sm font-medium text-muted-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-honey/60 hover:text-clay hover:shadow-md"
        >
          <Handshake className="h-4 w-4 shrink-0 text-honey" aria-hidden />
          <div className="text-center">
            <p className="leading-snug">{partner.name}</p>
            {partner.note && (
              <p className="mt-1 text-xs font-normal leading-relaxed text-muted-foreground/80">{partner.note}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
