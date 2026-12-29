import { useState } from 'react';
import type { DemoUser, Listing } from '../data/listings';
import ListingCard from './ListingCard';
import EmptyState from './EmptyState';
import { shareOrCopy } from '../data/share';
import { useLang } from '../data/i18n';

interface Props {
  user: DemoUser | null;
  favouriteListings: Listing[];
  favourites: string[];
  onToggleFavourite: (id: string) => void;
  onOpen: (listing: Listing) => void;
  onLoginClick: () => void;
  onBackHome: () => void;
}

export default function FavoritesPage({
  user,
  favouriteListings,
  favourites,
  onToggleFavourite,
  onOpen,
  onLoginClick,
  onBackHome,
}: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [shareMsg, setShareMsg] = useState('');

  const shareFavorites = async () => {
    const title = (l: Listing) => (en && l.titleEn ? l.titleEn : l.title);
    const text = en
      ? `My favorites on Rentiva:\n${favouriteListings.map((l) => `• ${title(l)}`).join('\n')}`
      : `مفضلتي على رينتيفا:\n${favouriteListings.map((l) => `• ${l.title}`).join('\n')}`;
    const result = await shareOrCopy(en ? 'Favorites — Rentiva' : 'المفضلة — رينتيفا', text);
    setShareMsg(
      result === 'copied'
        ? en
          ? 'Favorites link copied'
          : 'اتنسخ رابط المفضلة'
        : result === 'shared'
          ? en
            ? 'Favorites shared'
            : 'اتشاركت المفضلة'
          : en
            ? 'Could not share'
            : 'تعذرت المشاركة',
    );
  };
  return (
    <div className="favorites-page">
      <div className="favorites-container">
        <h1 className="favorites-h1">{en ? 'Favorites' : 'المفضلة'}</h1>

        {!user ? (
          <div className="favorites-empty">
            <EmptyState kind="heart" />
            <h2 className="favorites-h2">{en ? 'Log in to see your favorites' : 'سجّل دخولك عشان تشوف مفضلتك'}</h2>
            <p className="favorites-muted">
              {en
                ? 'When you log in, every place you saved will be here in one place.'
                : 'لما تسجّل دخولك هتلاقي كل الأماكن اللي حفظتها هنا في مكان واحد.'}
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {en ? 'Log in' : 'تسجيل الدخول'}
            </button>
          </div>
        ) : favouriteListings.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="heart" />
            <h2 className="favorites-h2">{en ? 'No saved places yet' : 'لسه ما حفظتش أماكن'}</h2>
            <p className="favorites-muted">
              {en
                ? 'Tap the heart on any place to save it here and find it quickly.'
                : 'دوس على القلب في أي مكان عشان تحفظه هنا وتلاقيه بسرعة.'}
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onBackHome}>
              {en ? 'Explore places' : 'استكشف الأماكن'}
            </button>
          </div>
        ) : (
          <>
            <div className="favorites-share-row">
              <button type="button" className="results-save-alert-btn" onClick={shareFavorites}>
                {en ? 'Share favorites' : 'شارك المفضلة'}
              </button>
              {shareMsg && <span className="favorites-share-msg">{shareMsg}</span>}
            </div>
            <div className="favorites-grid">
            {favouriteListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                favourite={favourites.includes(listing.id)}
                onToggleFavourite={onToggleFavourite}
                onOpen={onOpen}
              />
            ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
