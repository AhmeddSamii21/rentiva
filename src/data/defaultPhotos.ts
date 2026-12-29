import type { Listing } from './listings';

const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

/* Real places only: bright, wide interiors/exteriors of the actual space.
   Garage/workshop pools deliberately avoid car close-ups, aerial lots,
   engine/tool shots and drill close-ups. */
export const GARAGE_PHOTOS: string[] = [
  U('1548343361-02248be15911'), // bright empty pillared parking interior
  U('1632019187655-872b82fdd275'), // empty parking garage with large windows
  U('1758448721161-7b3df5ec04b3'), // bright underground parking with marked bays
  U('1604063165585-e17e9c3c3f0b'), // empty parking floor with directional arrows
];

export const WORKSHOP_PHOTOS: string[] = [
  U('1771530789155-b1f03fbf82b5'), // empty modern warehouse interior, polished floor
  U('1694885169342-909981fb408a'), // large empty warehouse interior
  U('1553413077-190dd305871c'), // warehouse aisle with racking
  U('1581091226825-a6a2a5aee158'), // wide industrial workshop interior
];

const SHOP_BY_ACTIVITY: Record<string, string[]> = {
  'كافيه ومطعم': [
    U('1554118811-1e0d58224f24'),
    U('1501339847302-ac426a4a7cbb'),
    U('1453614512568-c4024d13c247'),
    U('1521017432531-fbd92d768814'),
  ],
  'ملابس ومعرض': [
    U('1441986300917-64674bd600d8'),
    U('1521572163474-6864f9cf17ab'),
    U('1490481651871-ab68de25d43d'),
    U('1483985988355-763728e1935b'),
  ],
  'صالون وبوتيك': [
    U('1560066984-138dadb4c035'),
    U('1521590832167-7bcbfaa6381f'),
    U('1605497788044-5a32c7078486'),
    U('1503951914875-452162b0f3f1'),
  ],
};

export const ACTIVITY_PHOTOS: Record<string, string> = {
  'كافيه ومطعم': U('1554118811-1e0d58224f24'),
  'ملابس ومعرض': U('1441986300917-64674bd600d8'),
  'صالون وبوتيك': U('1560066984-138dadb4c035'),
  'ورشة ومخزن': U('1553413077-190dd305871c'),
  'جراج عربية': U('1590674899484-d5640e854abe'),
};

export const HERO_PHOTO = U('1441986300917-64674bd600d8');
export const HOST_SHOP_PHOTO = U('1554118811-1e0d58224f24');
export const HOST_GARAGE_PHOTO = U('1590674899484-d5640e854abe');
export const MENU_STORE_PHOTO = U('1441986300917-64674bd600d8');
export const FALLBACK_PHOTO = U('1590674899484-d5640e854abe');

/** Default real-photo pool for a listing with no uploads, by type/activity. */
export function defaultPoolFor(listing: Pick<Listing, 'type' | 'activity'>): string[] {
  if (listing.activity === 'ورشة ومخزن' || (listing.type === 'garage' && listing.activity === 'ورشة ومخزن')) {
    return WORKSHOP_PHOTOS;
  }
  if (listing.type === 'garage') {
    return GARAGE_PHOTOS;
  }
  return SHOP_BY_ACTIVITY[listing.activity] ?? SHOP_BY_ACTIVITY['ملابس ومعرض'];
}

/** Effective photos: the listing's own uploads when present, else the default pool. */
export function photosFor(listing: Pick<Listing, 'type' | 'activity' | 'photos'>): string[] {
  const own = (listing.photos ?? []).filter(Boolean);
  return own.length > 0 ? own : defaultPoolFor(listing);
}

export function defaultPhotoFor(listing: Pick<Listing, 'type' | 'activity'>, index = 0): string {
  const pool = defaultPoolFor(listing);
  return pool[Math.abs(index) % pool.length] ?? FALLBACK_PHOTO;
}
