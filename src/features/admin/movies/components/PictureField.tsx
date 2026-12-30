import { useId, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/shared/api/errors';
import { useErrorText } from '@/shared/i18n/useErrorText';
import { Button } from '@/shared/ui/Button';
import { useUploadImage } from '../api/adminMovieQueries';

interface PictureFieldProps {
  label: string;
  /** The picture as it is now. */
  preview: ReactNode;
  hasPicture: boolean;
  onPicture: (url: string) => void;
}

/** Sends a picture as soon as it is chosen. The movie gets it when the form is saved. */
export function PictureField({ label, preview, hasPicture, onPicture }: PictureFieldProps) {
  const { t } = useTranslation('admin');
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const errorText = useErrorText();
  const upload = useUploadImage();
  const send = (file: File | undefined) => {
    if (file) upload.mutate(file, { onSuccess: ({ url }) => onPicture(url) });
  };
  const problem =
    upload.error &&
    ((upload.error instanceof ApiError && upload.error.fieldErrors.file) ||
      errorText(upload.error).message);
  return (
    <div className="flex items-end gap-4">
      {preview}
      <div className="min-w-0">
        <p id={id} className="mb-1.5 text-[0.9375rem] font-semibold">
          {label}
        </p>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          tabIndex={-1}
          aria-labelledby={id}
          className="sr-only"
          onChange={({ target }) => {
            send(target.files?.[0]);
            target.value = '';
          }}
        />
        <Button
          look="second"
          size="small"
          aria-describedby={id}
          loading={upload.isPending}
          onClick={() => input.current?.click()}
        >
          {t(hasPicture ? 'movies.replace' : 'movies.choose')}
        </Button>
        <p role="alert" className="mt-1.5 text-danger-text empty:hidden">
          {problem}
        </p>
      </div>
    </div>
  );
}
