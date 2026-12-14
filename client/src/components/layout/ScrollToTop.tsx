import { useEffect, useRef } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router';

/**
 * Opens a new page at the top, or at the part named in the address. Going back
 * and changing only the query, such as the page of a list, keep their place.
 */
export function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const lastPathname = useRef(pathname);

  useEffect(() => {
    const isNewPage = lastPathname.current !== pathname;
    lastPathname.current = pathname;
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else if (isNewPage && navigationType !== NavigationType.Pop) window.scrollTo(0, 0);
  }, [pathname, hash, key, navigationType]);

  return null;
}
