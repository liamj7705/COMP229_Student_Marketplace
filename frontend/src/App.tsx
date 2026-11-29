import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import {
  AppView,
  CampusId,
  DraftListing,
  Listing,
  ListingCategory,
  NotificationItem,
  OfferInquiry,
  StudentUser,
} from './types';
import { INITIAL_NOTIFICATIONS } from './data/mockListings';
import {
  apiDeleteListing,
  apiDeleteUser,
  apiGetListings,
  apiGetMe,
  apiGetMyListings,
  apiUpdateListing,
  apiUpdateUser,
  getAuthToken,
  getCompletedStatusForType,
  setAuthToken,
} from './services/api';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MarketplaceView } from './components/MarketplaceView';
import { CreateListingView } from './components/CreateListingView';
import { AuthView } from './components/AuthView';
import { ListingDetailModal } from './components/ListingDetailModal';
import {
  AccountView,
  CategoriesView,
  HowItWorksView,
  SafeZonesView,
} from './components/SecondaryViews';

const STORAGE_KEYS = {
  favorites: 'coltcart_favorites_v1',
  drafts: 'coltcart_drafts_v1',
  inquiries: 'coltcart_inquiries_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('marketplace');
  const [listings, setListings] = useState<Listing[]>([]);
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [isLoadingListings, setIsLoadingListings] = useState(true);
  const [favorites, setFavorites] = useState<string[]>(() =>
    loadFromStorage(STORAGE_KEYS.favorites, [])
  );
  const [drafts, setDrafts] = useState<DraftListing[]>(() =>
    loadFromStorage(STORAGE_KEYS.drafts, [])
  );
  const [inquiries, setInquiries] = useState<OfferInquiry[]>(() =>
    loadFromStorage(STORAGE_KEYS.inquiries, [])
  );
  const [currentUser, setCurrentUser] = useState<StudentUser | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCampus, setSelectedCampus] = useState<CampusId | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<ListingCategory | 'All'>('All');
  const [activeListing, setActiveListing] = useState<Listing | null>(null);
  const [activeDraft, setActiveDraft] = useState<DraftListing | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'info' | 'error';
  } | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
      setToast({ message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3800);
    },
    []
  );

  const fetchAllListings = useCallback(async () => {
    setIsLoadingListings(true);
    try {
      const data = await apiGetListings({ status: 'all', limit: 100 });
      setListings(data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load listings from backend.',
        'error'
      );
    } finally {
      setIsLoadingListings(false);
    }
  }, [showToast]);

  const fetchMyListings = useCallback(async (user: StudentUser | null) => {
    if (!user || !getAuthToken()) {
      setMyListings([]);
      return;
    }
    try {
      const data = await apiGetMyListings(user);
      setMyListings(data);
    } catch {
      // ignore if session expired
    }
  }, []);

  // Restore authenticated user session & load listings from backend on mount
  useEffect(() => {
    fetchAllListings();

    const token = getAuthToken();
    if (!token) return;

    apiGetMe()
      .then((user) => {
        setCurrentUser(user);
        fetchMyListings(user);
      })
      .catch(() => {
        setAuthToken(null);
        setCurrentUser(null);
      });
  }, [fetchAllListings, fetchMyListings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(drafts));
    } catch {
      // ignore
    }
  }, [drafts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
    } catch {
      // ignore
    }
  }, [inquiries]);

  const handleNavigate = (view: AppView) => {
    if (view === 'create' && !currentUser) {
      showToast('Please sign in with your Centennial email to post a listing.', 'info');
      setCurrentView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (view !== 'create') {
      setActiveDraft(null);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (listingId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(listingId);
      const next = exists ? prev.filter((id) => id !== listingId) : [...prev, listingId];
      showToast(
        exists ? 'Removed from saved favorites.' : 'Saved to your favorites.',
        'info'
      );
      return next;
    });
  };

  const handlePublishListing = (newListing: Listing) => {
    setListings((prev) => [newListing, ...prev]);
    setMyListings((prev) => [newListing, ...prev]);
    if (activeDraft) {
      setDrafts((prev) => prev.filter((d) => d.id !== activeDraft.id));
      setActiveDraft(null);
    }
    setSelectedCategory('All');
    setSelectedCampus('all');
    setSearchQuery('');
    setCurrentView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`"${newListing.title}" is now live across the ColtCart campus network!`, 'success');
  };

  const handleSaveDraft = (draft: DraftListing) => {
    setDrafts((prev) => {
      const idx = prev.findIndex((d) => d.id === draft.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = draft;
        return copy;
      }
      return [draft, ...prev];
    });
  };

  const handleLoadDraft = (draft: DraftListing) => {
    setActiveDraft(draft);
    setCurrentView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteDraft = (draftId: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
    showToast('Draft removed.', 'info');
  };

  const handleSubmitInquiry = (inquiry: OfferInquiry) => {
    setInquiries((prev) => [inquiry, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Request sent to ${inquiry.sellerName}`,
        body: `Meetup proposed at ${inquiry.meetupZone}.`,
        time: 'Just now',
        unread: true,
        listingId: inquiry.listingId,
      },
      ...prev,
    ]);
    showToast(`Your request for "${inquiry.listingTitle}" was sent to ${inquiry.sellerName}.`, 'success');
  };

  const handleMarkSold = async (listing: Listing) => {
    try {
      const nextStatus = getCompletedStatusForType(listing.type);
      const updated = await apiUpdateListing(listing.id, { status: nextStatus }, currentUser);
      setListings((prev) => prev.map((l) => (l.id === listing.id ? updated : l)));
      setMyListings((prev) => prev.map((l) => (l.id === listing.id ? updated : l)));
      setActiveListing(null);
      showToast(`Listing marked as ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update listing.', 'error');
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    try {
      await apiDeleteListing(listingId);
      setListings((prev) => prev.filter((l) => l.id !== listingId));
      setMyListings((prev) => prev.filter((l) => l.id !== listingId));
      setActiveListing(null);
      showToast('Listing permanently deleted.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete listing.', 'error');
    }
  };

  const handleUpdateProfile = async (payload: { name: string; program: string }) => {
    if (!currentUser) return;
    try {
      const updatedUser = await apiUpdateUser(currentUser.id, payload);
      setCurrentUser(updatedUser);
      fetchAllListings();
      fetchMyListings(updatedUser);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile.', 'error');
      throw err;
    }
  };

  const handleDeleteAccount = async () => {
    if (!currentUser) return;
    try {
      await apiDeleteUser(currentUser.id);
      setAuthToken(null);
      setCurrentUser(null);
      setMyListings([]);
      fetchAllListings();
      setCurrentView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Your account and listings have been deleted.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete account.', 'error');
    }
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setMyListings([]);
    setCurrentView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Signed out of ColtCart student session.', 'info');
  };

  const handleAuthenticated = (user: StudentUser, message: string) => {
    setCurrentUser(user);
    fetchAllListings();
    fetchMyListings(user);
    setCurrentView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(message, 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {currentView !== 'auth' && (
        <Header
          currentView={currentView}
          onNavigate={handleNavigate}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCampus={selectedCampus}
          onCampusSelect={setSelectedCampus}
          currentUser={currentUser}
          onSignOut={handleSignOut}
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
          onOpenListingById={(id) => {
            const match = listings.find((l) => l.id === id);
            if (match) setActiveListing(match);
          }}
          favoritesCount={favorites.length}
          draftsCount={drafts.length}
        />
      )}

      <main
        className={
          currentView === 'auth'
            ? 'w-full min-h-screen bg-surface'
            : 'w-full pt-20 bg-surface flex-1'
        }
      >
        {currentView === 'marketplace' && isLoadingListings && listings.length === 0 ? (
          <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-16 text-center text-sm text-on-surface-variant">
            Loading Centennial campus listings...
          </div>
        ) : currentView === 'marketplace' ? (
          <MarketplaceView
            listings={listings}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectListing={setActiveListing}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCampus={selectedCampus}
            onCampusChange={setSelectedCampus}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onNavigate={handleNavigate}
          />
        ) : null}

        {currentView === 'create' && (
          <CreateListingView
            currentUser={currentUser}
            onPublishListing={handlePublishListing}
            onSaveDraft={handleSaveDraft}
            initialDraft={activeDraft}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}

        {currentView === 'auth' && (
          <AuthView onAuthenticated={handleAuthenticated} onNavigate={handleNavigate} />
        )}

        {currentView === 'categories' && (
          <CategoriesView
            listings={listings}
            onSelectCategory={(cat) => setSelectedCategory(cat)}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'how-it-works' && <HowItWorksView onNavigate={handleNavigate} />}

        {currentView === 'safe-zones' && (
          <SafeZonesView
            onSelectCampusAndBrowse={(campus) => {
              setSelectedCampus(campus);
              handleNavigate('marketplace');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'account' && (
          <AccountView
            currentUser={currentUser}
            listings={listings}
            myListings={myListings}
            favorites={favorites}
            drafts={drafts}
            inquiries={inquiries}
            onSelectListing={setActiveListing}
            onLoadDraft={handleLoadDraft}
            onDeleteDraft={handleDeleteDraft}
            onUpdateProfile={handleUpdateProfile}
            onDeleteAccount={handleDeleteAccount}
            onNavigate={handleNavigate}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {currentView !== 'auth' && (
        <Footer
          onNavigate={handleNavigate}
          onSelectCampus={(campus) => setSelectedCampus(campus)}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
        />
      )}

      {/* Listing Detail & Offer / Trade / Booking Modal */}
      {activeListing && (
        <ListingDetailModal
          listing={activeListing}
          currentUser={currentUser}
          isFavorite={favorites.includes(activeListing.id)}
          onToggleFavorite={handleToggleFavorite}
          onClose={() => setActiveListing(null)}
          onSubmitInquiry={handleSubmitInquiry}
          onMarkSold={handleMarkSold}
          onDeleteListing={handleDeleteListing}
        />
      )}

      {/* Non-blocking Toast Banner */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl bg-inverse-surface text-inverse-on-surface px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs font-semibold"
        >
          {toast.tone === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-secondary-container shrink-0" />
          )}
          {toast.tone === 'info' && <Info className="w-4 h-4 text-tertiary-fixed shrink-0" />}
          {toast.tone === 'error' && (
            <XCircle className="w-4 h-4 text-error-container shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
