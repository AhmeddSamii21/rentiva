import SceneArt from './SceneArt';
import type { Listing } from '../data/listings';

/** The owner's photo when there is one, otherwise the illustration. */
export default function ListingArt({ listing, index, seed }: { listing: Listing; index: number; seed: string }) {
  const photo = listing.photos?.[index];
  if (photo) return <img src={photo} alt="" className="listing-img" />;
  return <SceneArt kind={listing.type} seed={seed} />;
}
