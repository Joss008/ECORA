import type { WasteCategory } from '../types/ecora';
import { CATEGORY_META } from '../utils/categoryMeta';
import { useTranslation } from '../i18n/I18nContext';

interface CategoryBadgeProps {
  category: WasteCategory;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const { t } = useTranslation();
  const meta = CATEGORY_META[category] ?? CATEGORY_META.other;
  const Icon = meta.icon;

  const sizeClasses =
    size === 'sm'
      ? 'px-2 py-0.5 text-xs gap-1.5'
      : 'px-2.5 py-1 text-xs font-medium gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder} ${sizeClasses}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
      <span>{t.categories[category]}</span>
    </span>
  );
}
