import { getImageProps } from 'next/image';
import { preload } from 'react-dom';
import ManualApp from '../components/ManualApp';
import { manualPages } from '../lib/manualPages';
import { MANUAL_IMAGE_SIZES } from '../lib/manualImage';
import { buildSpreads } from '../lib/manualSpreads';

const PRELOADED_SPREADS = 2;

export default function Page() {
  buildSpreads(manualPages)
    .slice(0, PRELOADED_SPREADS)
    .forEach((spread, spreadIndex) => {
      for (const page of spread) {
        const { props } = getImageProps({
          src: page.imageUrl,
          alt: '',
          fill: true,
          sizes: MANUAL_IMAGE_SIZES,
        });
        preload(props.src, {
          as: 'image',
          imageSrcSet: props.srcSet,
          imageSizes: props.sizes,
          fetchPriority: spreadIndex === 0 ? 'high' : 'low',
        });
      }
    });

  return <ManualApp />;
}
