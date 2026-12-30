import { useTranslation } from 'react-i18next';
import { formatDayMonth, formatDuration } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Poster } from '@/shared/ui/Poster';
import { StatusTag } from '@/shared/ui/StatusTag';
import '../../text';
import { AdminPage } from '../../common/AdminPage';
import { AdminTable } from '../../common/AdminTable';
import { OpenItem } from '../../common/OpenItem';
import { NEW, useOpenItem } from '../../common/useOpenItem';
import { useAdminMovies } from '../api/adminMovieQueries';
import { MovieForm } from '../components/MovieForm';

export function MoviesPage() {
  const { t } = useTranslation('admin');
  const { openId, open, close, saved } = useOpenItem();
  const query = useAdminMovies();
  return (
    <AdminPage
      title={t('nav.movies')}
      actions={
        <Button data-open={NEW} onClick={() => open(NEW)}>
          {t('movies.add')}
        </Button>
      }
      panel={
        <OpenItem
          openId={openId}
          items={query.data?.items}
          idOf={({ id }) => id}
          title={(movie) => (movie ? t('movies.edit') : t('movies.add'))}
          onClose={close}
        >
          {(movie) => <MovieForm movie={movie} onAdded={saved} />}
        </OpenItem>
      }
    >
      <AdminTable
        caption={t('nav.movies')}
        query={query}
        rowKey={({ id }) => id}
        rowName={({ title }) => title}
        openId={openId}
        onOpen={open}
        empty={<EmptyState title={t('movies.none')} text={t('movies.noneText')} />}
        columns={[
          {
            key: 'movie',
            header: t('column.movie'),
            sortBy: ({ title }) => title,
            cell: ({ title, posterUrl }) => (
              <span className="flex items-center gap-3">
                <span className="w-9.5 shrink-0 overflow-hidden">
                  <Poster title="" src={posterUrl} alt="" sizes="38px" />
                </span>
                {title}
              </span>
            ),
          },
          { key: 'language', header: t('movies.language'), cell: ({ language }) => language },
          {
            key: 'length',
            header: t('column.length'),
            cell: ({ durationMin }) =>
              durationMin ? formatDuration(durationMin) : t('movies.unknownLength'),
          },
          {
            key: 'status',
            header: t('column.status'),
            cell: ({ status, releaseDate }) =>
              status === 'coming_soon' ? (
                <StatusTag tone="light">
                  {t('movies.from', { date: formatDayMonth(releaseDate) })}
                </StatusTag>
              ) : (
                <StatusTag tone={status === 'ended' ? 'danger' : 'neutral'}>
                  {t(`movies.status_${status}`)}
                </StatusTag>
              ),
          },
          {
            key: 'week',
            header: t('column.thisWeek'),
            align: 'right',
            sortBy: ({ showingsThisWeek }) => showingsThisWeek,
            cell: ({ showingsThisWeek }) => showingsThisWeek,
          },
        ]}
      />
    </AdminPage>
  );
}
