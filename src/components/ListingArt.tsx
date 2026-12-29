import { useEffect, useState } from 'react';
import { FALLBACK_PHOTO, photosFor } from '../data/defaultPhotos';
import type { Listing } from '../data/listings';
import { useLang } from '../data/i18n';

/** The listing's photo (or a default real photo by type/activity when none uploaded). Never an illustration. */
export default function ListingArt({ listing, index, seed }: { listing: Listing; index: number; seed?: string }) {
  void seed;
  const { lang } = useLang();
  const alt = lang === 'en' && listing.titleEn ? listing.titleEn : listing.title;
  const photos = photosFor(listing);
  const photo = photos.length > 0 ? photos[Math.abs(index) % photos.length] : FALLBACK_PHOTO;
  const [src, setSrc] = useState(photo);

  useEffect(() => {
    setSrc(photo);
  }, [photo]);

  return (
    <img
      src={src}
      alt={alt}
      className="listing-img"
      loading="lazy"
      onError={() => {
        if (src !== FALLBACK_PHOTO) setSrc(FALLBACK_PHOTO);
      }}
    />
  );
}
