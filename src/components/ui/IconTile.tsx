import { LucideIcon } from 'lucide-react';
import { Tone, TONES } from '@/lib/look';

interface Props {
  icon: LucideIcon;
  tone: Tone;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** مربّع ملوّن بأيقونة بيضاء — العنصر البصري الأساسي في واجهة ورقتي */
export default function IconTile({ icon: Icon, tone, size = 'md', className = '' }: Props) {
  const t = TONES[tone];
  const box =
    size === 'sm' ? 'size-8 rounded-lg' : size === 'lg' ? 'size-12 rounded-2xl' : 'size-9 rounded-xl';
  const ic = size === 'sm' ? 'size-4' : size === 'lg' ? 'size-6' : 'size-[18px]';
  return (
    <span
      className={`grid shrink-0 place-items-center bg-gradient-to-br ${t.tile} ${box} text-white shadow-md ${t.glow} ${className}`}
    >
      <Icon className={ic} strokeWidth={2.3} />
    </span>
  );
}
