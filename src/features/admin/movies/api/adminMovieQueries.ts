import { useMutation } from '@tanstack/react-query';
import { useAdminMutation, useAdminQuery } from '../../common/adminQueries';
import type { MovieInput, MovieUpdate } from '../model/schemas';
import { addMovie, getAdminMovies, updateMovie, uploadImage } from './adminMoviesApi';

export const useAdminMovies = () => useAdminQuery(['movies'], getAdminMovies);
export const useAddMovie = () => useAdminMutation((input: MovieInput) => addMovie(input));
export const useUpdateMovie = () =>
  useAdminMutation(({ id, changes }: { id: string; changes: MovieUpdate }) =>
    updateMovie(id, changes),
  );
/** The picture belongs to nothing until the movie is saved. */
export const useUploadImage = () => useMutation({ mutationFn: uploadImage });
