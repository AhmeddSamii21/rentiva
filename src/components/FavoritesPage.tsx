import type { DemoUser, Listing } from '../data/listings';
import ListingCard from './ListingCard';
import EmptyState from './EmptyState';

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
  return (
    <div className="favorites-page">
      <div className="favorites-container">
        <h1 className="favorites-h1">المفضلة</h1>

        {!user ? (
          <div className="favorites-empty">
            <EmptyState kind="heart" />
            <h2 className="favorites-h2">سجّل دخولك عشان تشوف مفضلتك</h2>
            <p className="favorites-muted">
              لما تسجّل دخولك هتلاقي كل الأماكن اللي حفظتها هنا في مكان واحد.
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              تسجيل الدخول
            </button>
          </div>
        ) : favouriteListings.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="heart" />
            <h2 className="favorites-h2">لسه ما حفظتش أماكن</h2>
            <p className="favorites-muted">
              دوس على القلب في أي مكان عشان تحفظه هنا وتلاقيه بسرعة.
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onBackHome}>
              استكشف الأماكن
            </button>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}
