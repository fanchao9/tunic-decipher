import { ManualPage } from '../types';

export const buildSpreads = (pages: ManualPage[]): ManualPage[][] => {
  const frontCover = pages.find((page) => page.cover === 'front');
  const backCover = pages.find((page) => page.cover === 'back');
  const numbered = new Map<number, ManualPage>();
  for (const page of pages) {
    if (page.pageNumber !== undefined) numbered.set(page.pageNumber, page);
  }

  const spreads: ManualPage[][] = [];
  if (frontCover) spreads.push([frontCover]);

  const maxPageNumber = Math.max(0, ...numbered.keys());
  for (let p = 1; p <= maxPageNumber; p += 2) {
    const spread = [numbered.get(p), numbered.get(p + 1)].filter((page): page is ManualPage => !!page);
    if (spread.length) spreads.push(spread);
  }

  if (backCover) spreads.push([backCover]);
  return spreads;
};

export const getSpreadLabel = (spread: ManualPage[], prefix: 'Page' | 'Pages' = 'Pages'): string => {
  if (spread.length === 1 && spread[0].cover) return spread[0].title;
  return `${prefix} ${spread.map((page) => page.pageNumber).join('/')}`;
};
