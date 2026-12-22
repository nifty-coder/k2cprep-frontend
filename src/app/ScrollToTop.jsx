import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Every link click lands at the top of the page, including a link to the page already open.
const ScrollToTop = () => {
  // `key` is new for every navigation, even one to the same URL.
  const { key, pathname, hash, state } = useLocation();
  const navigationType = useNavigationType();
  const keepScroll = Boolean(state?.keepScroll);

  useLayoutEffect(() => {
    // Back/forward: the browser restores the position. Hash links: the page scrolls to its own target.
    // keepScroll: a change made in place, such as a filter.
    if (navigationType === 'POP' || hash || keepScroll) return;
    // 'instant' overrides the smooth scrolling set on <html>.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [key, pathname, hash, keepScroll, navigationType]);

  return null;
};

export default ScrollToTop;
