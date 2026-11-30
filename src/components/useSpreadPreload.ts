import { useEffect } from 'react';
import { getImageProps } from 'next/image';
import { MANUAL_IMAGE_SIZES } from '../lib/manualImage';
import { ManualPage } from '../types';

const SPREADS_AHEAD = 2;
const SPREADS_BEHIND = 1;

const requested = new Set<string>();
const inFlight = new Map<string, HTMLImageElement>();

function preloadPage(page: ManualPage) {
  const { props } = getImageProps({
    src: page.imageUrl,
    alt: '',
    fill: true,
    sizes: MANUAL_IMAGE_SIZES,
  });
  if (requested.has(props.src)) return;
  requested.add(props.src);

  const img = new window.Image();
  const release = () => inFlight.delete(props.src);
  img.onload = release;
  img.onerror = () => {
    requested.delete(props.src);
    release();
  };
  img.decoding = 'async';
  img.fetchPriority = 'low';
  img.sizes = props.sizes ?? '';
  img.srcset = props.srcSet ?? '';
  img.src = props.src;
  inFlight.set(props.src, img);
}

export function useSpreadPreload(spreads: ManualPage[][], currentIndex: number) {
  useEffect(() => {
    const from = Math.max(0, currentIndex - SPREADS_BEHIND);
    const to = Math.min(spreads.length - 1, currentIndex + SPREADS_AHEAD);

    const order: number[] = [];
    for (let i = currentIndex + 1; i <= to; i++) order.push(i);
    for (let i = currentIndex - 1; i >= from; i--) order.push(i);

    for (const index of order) {
      spreads[index]?.forEach(preloadPage);
    }
  }, [spreads, currentIndex]);
}
