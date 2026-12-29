import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { isFilledIn, site } from '@/config/site';
import { motionChoices, setMotionChoice, useMotionChoice } from '@/shared/lib/motionChoice';

const links = [
  { to: '/about', key: 'about' },
  { to: '/careers', key: 'careers' },
  { to: '/advertise', key: 'advertise' },
  { to: '/policies/terms', key: 'terms' },
  { to: '/policies/privacy', key: 'privacy' },
  { to: '/policies/refunds', key: 'refunds' },
  { to: '/credits', key: 'credits' },
] as const;

const item = 'inline-flex min-h-11 items-center text-mist transition-colors hover:text-action';

export function SiteFooter() {
  const { t } = useTranslation();
  const motion = useMotionChoice();
  return (
    <footer
      aria-label={t('footer.label')}
      className="side-padding flex flex-wrap gap-x-6.5 pt-10 pb-28 text-base text-soft sm:pb-2"
    >
      <span className="mr-auto inline-flex min-h-11 items-center">
        © {new Date().getFullYear()} {site.name}
      </span>
      {links.map(({ to, key }) => (
        <Link key={to} to={to} className={item}>
          {t(`footer.${key}`)}
        </Link>
      ))}
      {Object.values(site.social).map((address) =>
        isFilledIn(address) ? (
          <a key={address} href={address} className={item}>
            {new URL(address).hostname.replace('www.', '')}
          </a>
        ) : (
          <span key={address} className="inline-flex min-h-11 items-center">
            {address}
          </span>
        ),
      )}
      <label className="inline-flex min-h-11 items-center gap-2">
        {t('motion.label')}
        <select
          value={motion}
          onChange={(event) => {
            const choice = motionChoices.find((option) => option === event.target.value);
            if (choice) setMotionChoice(choice);
          }}
          className="h-9 rounded-chip bg-page text-mist"
        >
          {motionChoices.map((choice) => (
            <option key={choice} value={choice}>
              {t(`motion.${choice}`)}
            </option>
          ))}
        </select>
      </label>
    </footer>
  );
}
