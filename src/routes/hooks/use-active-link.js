import { useLocation } from 'react-router-dom';

import { usePathname } from './use-pathname';
import { hasParams, removeParams, isExternalLink, removeLastSlash } from '../utils';

// ----------------------------------------------------------------------

function getSearchParams(search = '') {
  const raw = String(search || '');
  return new URLSearchParams(raw.startsWith('?') ? raw.slice(1) : raw);
}

function itemQueryString(itemPath = '') {
  const idx = String(itemPath).indexOf('?');
  return idx >= 0 ? String(itemPath).slice(idx + 1) : '';
}

/** True when every query param on the nav item is present with the same value in the current URL. */
function queryParamsMatch(itemPath, search) {
  const required = getSearchParams(itemQueryString(itemPath));
  if (![...required.keys()].length) return true;

  const current = getSearchParams(search);
  for (const [key, value] of required.entries()) {
    if (current.get(key) !== value) return false;
  }
  return true;
}

export function checkActiveLink(pathname, itemPath, deep = true, search = '') {
  const normalizedPathname = removeLastSlash(pathname ?? '');

  const pathHasParams = hasParams(itemPath);

  const notValid = itemPath?.startsWith('#') || isExternalLink(itemPath);

  if (notValid) {
    return false;
  }

  const originItemPath = removeLastSlash(removeParams(itemPath));

  // Paths with ?query=… must match pathname + those query values exactly.
  // (Previously only the bare pathname was compared, so My profile + Verification both lit up.)
  if (pathHasParams) {
    if (originItemPath !== normalizedPathname) return false;
    return queryParamsMatch(itemPath, search);
  }

  const isDeep = deep;

  if (isDeep) {
    return normalizedPathname.includes(originItemPath);
  }

  if (normalizedPathname !== originItemPath) return false;

  // Bare `/user/account` should not stay active when a sibling owns `?tab=…`
  // (e.g. Verification → ?tab=verification).
  if (originItemPath.includes('/user/account')) {
    const tab = getSearchParams(search).get('tab');
    if (tab && tab !== 'general') return false;
  }

  return true;
}

export function hasActiveNavDescendant(pathname, children, search = '') {
  if (!children?.length) {
    return false;
  }

  return children.some((child) => {
    if (checkActiveLink(pathname, child.path, child.deep ?? !!child.children, search)) {
      return true;
    }

    return hasActiveNavDescendant(pathname, child.children, search);
  });
}

export function useActiveLink(itemPath, deep = true) {
  const pathname = removeLastSlash(usePathname());
  const { search } = useLocation();

  return checkActiveLink(pathname, itemPath, deep, search);
}

export function useNavListActive(data) {
  const pathname = usePathname();
  const { search } = useLocation();
  const active = useActiveLink(data.path, data.deep ?? !!data.children);
  const hasActiveChild = hasActiveNavDescendant(pathname, data.children, search);

  return active || hasActiveChild;
}
