import { useTranslation } from 'react-i18next';
import { Button } from './Button';

export interface TablePaging {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
}

export function TablePages({ page, pageSize, total, onPage }: TablePaging) {
  const { t } = useTranslation();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages === 1) return null;
  return (
    <nav aria-label={t('table.pages')} className="mt-4 flex items-center gap-4">
      <Button look="second" size="small" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        {t('table.previous')}
      </Button>
      <span className="tabular-nums" aria-live="polite">
        {t('table.page', { page, pages })}
      </span>
      <Button look="second" size="small" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        {t('table.next')}
      </Button>
    </nav>
  );
}
