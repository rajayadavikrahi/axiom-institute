import { startTransition, type FormEvent } from 'react';
/** Submits to a server action without React clearing the form, so a failed try keeps what was typed. */
export const keep = (act: (f: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => act(data));
};
