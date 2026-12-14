import { useEffect } from 'react';

/** Names the browser tab, which screen readers also announce on a new page. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} – Sweety`;
  }, [title]);
}
