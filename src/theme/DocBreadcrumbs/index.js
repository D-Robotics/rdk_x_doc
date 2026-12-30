import React, {useMemo} from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {translate} from '@docusaurus/Translate';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {useSidebarBreadcrumbs, useDocsSidebar} from '@docusaurus/plugin-content-docs/client';
import {useHomePageRoute} from '@docusaurus/theme-common/internal';
import HomeBreadcrumbItem from '@theme/DocBreadcrumbs/Items/Home';
import DocBreadcrumbsStructuredData from '@theme/DocBreadcrumbs/StructuredData';
import {useDocScopeFilter} from '@site/src/context/DocScopeFilterContext';
import {shouldShowInSidebar} from '@site/src/context/sidebar-scope-config';
import {
  flattenSingleChildCategories,
  renumberVisibleItems,
} from '@site/src/utils/sidebar-numbering';
import styles from './styles.module.css';

function filterItemsByScope(items, version, product) {
  if (!Array.isArray(items)) {
    return [];
  }
  const result = [];
  for (const item of items) {
    if (item?.type === 'category' && Array.isArray(item.items)) {
      const filteredChildren = filterItemsByScope(item.items, version, product);
      if (filteredChildren.length > 0) {
        result.push({...item, items: filteredChildren});
      }
      continue;
    }
    if (shouldShowInSidebar(item, version, product)) {
      result.push(item);
    }
  }
  return result;
}

function processSidebarItems(items, version, product) {
  const filtered = filterItemsByScope(items, version, product);
  const flattened = flattenSingleChildCategories(filtered);
  return renumberVisibleItems(flattened);
}

function normalizePath(path) {
  if (!path) return '';
  return String(path)
    .split('#')[0]
    .split('?')[0]
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/\/+$/, '')
    .toLowerCase();
}

function normalizePathTail(path) {
  const normalized = normalizePath(path);
  if (!normalized) return '';
  return normalized
    .replace(/^\/rdk_x_doc\//, '/')
    .replace(/^\/en\//, '/');
}

function findBreadcrumbTrail(items, targetPathname, trail = []) {
  if (!Array.isArray(items)) return null;
  for (const item of items) {
    const permalink = item?.href || item?.permalink || null;
    const matches =
      permalink &&
      (normalizePath(permalink) === normalizePath(targetPathname) ||
        normalizePathTail(permalink) === normalizePathTail(targetPathname));
    if (matches) {
      return [...trail, item];
    }
    if (item?.type === 'category' && Array.isArray(item.items)) {
      const found = findBreadcrumbTrail(item.items, targetPathname, [
        ...trail,
        item,
      ]);
      if (found) return found;
    }
  }
  return null;
}

function BreadcrumbsItemLink({children, href, isLast}) {
  const className = 'breadcrumbs__link';
  if (isLast) {
    return <span className={className}>{children}</span>;
  }
  return href ? (
    <Link className={className} href={href}>
      <span>{children}</span>
    </Link>
  ) : (
    <span className={className}>{children}</span>
  );
}

function BreadcrumbsItem({children, active}) {
  return (
    <li
      className={clsx('breadcrumbs__item', {
        'breadcrumbs__item--active': active,
      })}>
      {children}
    </li>
  );
}

export default function DocBreadcrumbs() {
  const breadcrumbs = useSidebarBreadcrumbs();
  const docsSidebar = useDocsSidebar();
  const {version, product} = useDocScopeFilter();
  const {pathname} = useLocation();
  const homePageRoute = useHomePageRoute();

  const processedSidebarItems = useMemo(() => {
    return processSidebarItems(docsSidebar?.items, version, product);
  }, [docsSidebar?.items, version, product]);

  // 面包屑按当前页在「筛选 + 扁平化 + 重排编号」后的侧边栏里回溯祖先链，
  // 与侧边栏、页面标题共用同一份编号；只替换标签会留下被拍平的中间目录，
  // 出现「上一级 1.5、当前页 1.4」这类错位。
  const scopedBreadcrumbs = useMemo(() => {
    const trail = findBreadcrumbTrail(processedSidebarItems, pathname);
    if (trail) {
      return trail.map((item) => ({
        label: item.label,
        href: item.href || item.permalink || undefined,
      }));
    }
    return breadcrumbs;
  }, [processedSidebarItems, pathname, breadcrumbs]);

  if (!scopedBreadcrumbs) {
    return null;
  }

  return (
    <>
      <DocBreadcrumbsStructuredData breadcrumbs={scopedBreadcrumbs} />
      <nav
        className={clsx(
          ThemeClassNames.docs.docBreadcrumbs,
          styles.breadcrumbsContainer,
        )}
        aria-label={translate({
          id: 'theme.docs.breadcrumbs.navAriaLabel',
          message: 'Breadcrumbs',
          description: 'The ARIA label for the breadcrumbs',
        })}>
        <ul className="breadcrumbs">
          {homePageRoute && <HomeBreadcrumbItem />}
          {scopedBreadcrumbs.map((item, idx) => {
            const isLast = idx === scopedBreadcrumbs.length - 1;
            const href =
              item.type === 'category' && item.linkUnlisted
                ? undefined
                : item.href;
            return (
              <BreadcrumbsItem key={idx} active={isLast}>
                <BreadcrumbsItemLink href={href} isLast={isLast}>
                  {item.label}
                </BreadcrumbsItemLink>
              </BreadcrumbsItem>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
