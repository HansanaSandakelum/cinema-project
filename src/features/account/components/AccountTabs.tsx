import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { tabs } from './tabs';

export function AccountTabs() {
  const { t } = useTranslation('account');
  return (
    <nav aria-label={t('tabs.label')} className="flex gap-7">
      {tabs.map((tab) => (
        <NavLink
          key={tab}
          to={`/account/${tab}`}
          className={({ isActive }) =>
            cx(
              'motion-press relative inline-flex min-h-11 items-center font-medium hover:text-text',
              isActive ? 'text-text' : 'text-mist',
            )
          }
        >
          {({ isActive }) => (
            <>
              {t(`tabs.${tab}`)}
              <span
                aria-hidden="true"
                className={cx(
                  'absolute inset-x-0 bottom-1.5 h-0.5 origin-left bg-action transition-transform duration-450 ease-out-soft',
                  isActive ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
