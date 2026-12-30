import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { movieStatusSchema } from '@/features/movies';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Field, TextArea } from '@/shared/ui/Field';
import { useMessages } from '@/shared/ui/messages';
import { Poster } from '@/shared/ui/Poster';
import { Select } from '@/shared/ui/Select';
import { EditForm } from '../../common/EditForm';
import { changesOnly } from '../../common/inputs';
import { useAddMovie, useUpdateMovie } from '../api/adminMovieQueries';
import { countryOptions, movieFormSchema, movieValues, toMovieInput } from '../model/movieForm';
import type { AdminMovie } from '../model/schemas';
import { PictureField } from './PictureField';

interface MovieFormProps {
  /** Missing for a new movie. */
  movie: AdminMovie | undefined;
  onAdded: (id: string) => void;
}

export function MovieForm({ movie, onAdded }: MovieFormProps) {
  const { t } = useTranslation(['admin', 'common']);
  const { toast } = useMessages();
  const add = useAddMovie();
  const update = useUpdateMovie();
  const form = useAppForm(
    movieFormSchema(movie),
    movieValues(movie),
    async (values) => {
      const input = toMovieInput(values);
      if (movie) {
        await update.mutateAsync({ id: movie.id, changes: changesOnly(movie, input) });
      } else {
        const added = await add.mutateAsync(input);
        onAdded(added.id);
      }
      toast(t('movies.saved', { title: input.title }));
    },
    { fixes: t('fix.movie', { returnObjects: true }), staysOpen: true },
  );
  const [posterUrl, backdropUrl, title] = useWatch({
    control: form.control,
    name: ['posterUrl', 'backdropUrl', 'title'],
  });

  return (
    <EditForm
      label={t(movie ? 'movies.edit' : 'movies.add')}
      form={form}
      save={t(movie ? 'movies.save' : 'movies.add')}
    >
      <PictureField
        label={t('movies.poster')}
        hasPicture={Boolean(posterUrl)}
        onPicture={(url) => form.set('posterUrl', url)}
        preview={
          <div className="w-23 shrink-0">
            <Poster title={title ?? ''} src={posterUrl || undefined} alt="" eager />
          </div>
        }
      />
      <PictureField
        label={t('movies.wide')}
        hasPicture={Boolean(backdropUrl)}
        onPicture={(url) => form.set('backdropUrl', url)}
        preview={
          backdropUrl ? (
            <img
              src={backdropUrl}
              alt=""
              width={160}
              height={90}
              className="aspect-video w-40 shrink-0 object-cover"
            />
          ) : (
            <span aria-hidden="true" className="aspect-video w-40 shrink-0 bg-strip" />
          )
        }
      />
      <Field boxed label={t('movies.title')} autoComplete="off" {...form.field('title')} />
      <Field
        boxed
        label={t('movies.originalTitle')}
        hint={t('movies.originalTitleHint')}
        autoComplete="off"
        {...form.field('originalTitle')}
      />
      <div className="grid grid-cols-2 items-start gap-3">
        <Select
          boxed
          label={t('column.status')}
          options={movieStatusSchema.options.map((value) => ({
            value,
            label: t(`movies.status_${value}`),
          }))}
          {...form.field('status')}
        />
        <Field boxed type="date" label={t('movies.releaseDate')} {...form.field('releaseDate')} />
        <Field boxed label={t('movies.language')} {...form.field('language')} />
        <Field boxed label={t('movies.subtitles')} {...form.field('subtitles')} />
        <Field
          boxed
          label={t('movies.length')}
          inputMode="numeric"
          autoComplete="off"
          {...form.field('durationMin')}
        />
        <Field boxed label={t('movies.ageRating')} {...form.field('ageRating')} />
        <Select
          boxed
          label={t('movies.country')}
          options={countryOptions(movie?.originCountry)}
          {...form.field('originCountry')}
        />
        <Field boxed label={t('movies.director')} {...form.field('director')} />
      </div>
      <Field
        boxed
        label={t('movies.genres')}
        hint={t('movies.genresHint')}
        {...form.field('genres')}
      />
      <Field
        boxed
        type="url"
        inputMode="url"
        label={t('movies.trailer')}
        {...form.field('trailerUrl')}
      />
      <TextArea boxed rows={4} label={t('movies.synopsis')} {...form.field('synopsis')} />
      <TextArea
        boxed
        rows={4}
        label={t('movies.cast')}
        hint={t('movies.castHint')}
        {...form.field('cast')}
      />
      <Checkbox label={t('movies.featured')} {...form.field('featured')} />
    </EditForm>
  );
}
