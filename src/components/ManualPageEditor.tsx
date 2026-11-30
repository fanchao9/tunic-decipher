import Image from 'next/image';
import { Translation } from '../types';
import { MANUAL_IMAGE_SIZES } from '../lib/manualImage';
import TranslationBox from './TranslationBox';

interface ManualPageEditorProps {
  imageUrl: string;
  pageTitle: string;
  translations?: Translation[];
  isMissing?: boolean;
  showTranslations?: boolean;
}

export default function ManualPageEditor({
  imageUrl,
  pageTitle,
  translations = [],
  isMissing = false,
  showTranslations = true,
}: ManualPageEditorProps) {
  return (
    <section className="w-full">
      <div
        className="relative mx-auto overflow-hidden border border-slate-600 bg-slate-800 shadow-xl"
        style={{ maxWidth: 1150, aspectRatio: '1150 / 850', width: '100%' }}
      >
        {/* The image is always rendered so it is already loaded when the page is revealed. */}
        <Image
          src={imageUrl}
          alt={isMissing ? '' : pageTitle}
          fill
          sizes={MANUAL_IMAGE_SIZES}
          loading="eager"
          fetchPriority="high"
          className="object-cover"
          draggable={false}
          aria-hidden={isMissing}
        />
        {!isMissing &&
          showTranslations &&
          translations.map((translation) => (
            <TranslationBox key={translation.id} translation={translation} />
          ))}
        {isMissing && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900 p-6 text-center">
            <div className="text-xl font-bold uppercase tracking-wide text-yellow-300">
              MISSING {pageTitle}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
