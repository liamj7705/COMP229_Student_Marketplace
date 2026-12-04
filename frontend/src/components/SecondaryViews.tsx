import React, { useState } from 'react';
import {
  Armchair,
  ArrowLeft,
  Backpack,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  GraduationCap,
  Heart,
  Laptop,
  LogOut,
  MapPin,
  Package,
  Phone,
  PlusCircle,
  Send,
  ShieldCheck,
  Shirt,
  Trash2,
} from 'lucide-react';
import {
  AppView,
  CampusId,
  DraftListing,
  Listing,
  ListingCategory,
  OfferInquiry,
  StudentUser,
} from '../types';
import { SAFE_ZONES } from '../data/mockListings';
import { ResilientImage } from './ResilientImage';

/* ---------------- Categories Directory View ---------------- */

interface CategoriesViewProps {
  listings: Listing[];
  onSelectCategory: (cat: ListingCategory) => void;
  onNavigate: (view: AppView) => void;
}

const CATEGORY_CARDS: {
  id: ListingCategory;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'Textbooks',
    title: 'Textbooks & Course Kits',
    desc: 'COMP, MATH, COMM, NURS, and business editions indexed by course code and ISBN.',
    icon: BookOpen,
  },
  {
    id: 'Electronics',
    title: 'Electronics & Audio',
    desc: 'Noise-canceling headphones, laptops, monitors, USB-C hubs, and studio gear.',
    icon: Laptop,
  },
  {
    id: 'Digital',
    title: 'Calculators & Lab Tech',
    desc: 'TI-84 Plus, TI Nspire CAS, Arduino kits, and semester rental hardware.',
    icon: Cpu,
  },
  {
    id: 'School Supplies',
    title: 'Program Kits & Supplies',
    desc: 'Culinary knife rolls, drafting sets, nursing lab kits, and art portfolios.',
    icon: Backpack,
  },
  {
    id: 'Furniture',
    title: 'Dorm & Study Furniture',
    desc: 'Ergonomic chairs, study lamps, compact desks, and residence essentials.',
    icon: Armchair,
  },
  {
    id: 'Clothing',
    title: 'Uniforms & Campus Apparel',
    desc: 'Hospitality chef coats, clinical scrubs, lab coats, and Centennial hoodies.',
    icon: Shirt,
  },
  {
    id: 'Services',
    title: 'Peer Tutoring & Services',
    desc: 'A+ student tutors for math, C#, SQL, resume reviews, and exam prep.',
    icon: GraduationCap,
  },
];

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  listings,
  onSelectCategory,
  onNavigate,
}) => {
  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-8">
      <button
        type="button"
        onClick={() => onNavigate('marketplace')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Marketplace</span>
      </button>

      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-primary tracking-tight">
          Centennial Marketplace Categories
        </h1>
        <p className="text-base text-on-surface-variant mt-1 max-w-2xl">
          Jump straight into peer listings organized by Centennial College course requirements and
          student essentials.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORY_CARDS.map((cat) => {
          const Icon = cat.icon;
          const count = listings.filter(
            (l) => l.status === 'available' && l.category === cat.id
          ).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onSelectCategory(cat.id);
                onNavigate('marketplace');
              }}
              className="p-6 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all text-left flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-11 h-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-verified-teal tabular-nums">
                  {count} Active
                </span>
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-primary">{cat.title}</h2>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{cat.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- How It Works View ---------------- */

export const HowItWorksView: React.FC<{ onNavigate: (view: AppView) => void }> = ({
  onNavigate,
}) => {
  const steps = [
    {
      num: '01.',
      title: 'Authenticate with myCentennial',
      body: 'Every buyer, seller, and peer tutor signs in with an institutional @my.centennialcollege.ca or @centennialcollege.ca address. Zero anonymous third-party accounts.',
    },
    {
      num: '02.',
      title: 'Browse or List in 4 Modes',
      body: 'Post items for Direct Sale, Semester Rental, Zero-Cash Barter Trade, or Peer Tutoring. Textbook listings automatically surface ISBN and course code matching.',
    },
    {
      num: '03.',
      title: 'Meet Inside Campus Safe Zones',
      body: 'Inspect textbooks, test calculators or laptops using atrium power outlets, and complete your exchange inside staffed Centennial Security Safe Meetup Zones.',
    },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-8">
      <button
        type="button"
        onClick={() => onNavigate('marketplace')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Marketplace</span>
      </button>

      <div className="rounded-xl bg-primary text-on-primary p-8 mb-8 shadow-lg">
        <h1 className="font-display text-3xl font-bold tracking-tight mb-2">
          How ColtCart Works for Centennial Students
        </h1>
        <p className="text-base text-inverse-primary/90 max-w-2xl">
          Built specifically for Progress, Morningside, Ashtonbee, Story Arts Centre, and Downsview
          students with zero listing fees and campus-verified safety.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {steps.map((s) => (
          <div
            key={s.num}
            className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-2"
          >
            <span className="font-display text-2xl font-extrabold text-verified-teal">
              {s.num}
            </span>
            <h2 className="font-display text-lg font-bold text-primary">{s.title}</h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-primary">
            Ready to pass on last semester&rsquo;s textbook or lab kit?
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Listings go live immediately to verified Centennial peers across all 5 campuses.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('safe-zones')}
            className="px-4 py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary text-xs font-bold cursor-pointer"
          >
            View Safe Zones
          </button>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="px-4 py-2.5 rounded-lg bg-secondary-container hover:bg-secondary-fixed text-primary text-xs font-bold cursor-pointer"
          >
            + Post a Listing
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Campus Safety & Safe Meetup Zones View ---------------- */

export const SafeZonesView: React.FC<{
  onSelectCampusAndBrowse: (campus: CampusId) => void;
  onNavigate: (view: AppView) => void;
}> = ({ onSelectCampusAndBrowse, onNavigate }) => {
  const [activeCampus, setActiveCampus] = useState<CampusId>('progress');
  const activeZone = SAFE_ZONES.find((z) => z.id === activeCampus) || SAFE_ZONES[0];

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-8">
      <button
        type="button"
        onClick={() => onNavigate('marketplace')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Marketplace</span>
      </button>

      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-verified-teal/10 text-verified-teal text-xs font-bold mb-2">
          <ShieldCheck className="w-4 h-4" />
          <span>Centennial College Safety Protocol</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-primary tracking-tight">
          Campus Safe Meetup Zones &amp; Directory
        </h1>
        <p className="text-base text-on-surface-variant mt-1 max-w-2xl">
          Every ColtCart transaction takes place inside bright, staffed, camera-monitored campus
          checkpoints. Select a campus below to view station coordinates and security contacts.
        </p>
      </div>

      {/* Campus Selector Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {SAFE_ZONES.map((z) => (
          <button
            key={z.id}
            type="button"
            onClick={() => setActiveCampus(z.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeCampus === z.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container shadow-sm'
            }`}
          >
            {z.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-md flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-verified-teal">
                  Authorized Exchange Station
                </span>
                <h2 className="font-display text-2xl font-bold text-primary mt-1">
                  {activeZone.name} — {activeZone.station}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-verified-teal/10 text-verified-teal text-xs font-bold whitespace-nowrap">
                {activeZone.securityExt}
              </span>
            </div>

            <p className="text-sm text-on-surface-variant mt-3 leading-relaxed">
              {activeZone.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
              <div className="p-3.5 rounded-lg bg-surface-container-low">
                <div className="text-[11px] font-bold uppercase text-outline mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-verified-teal" /> Campus Address
                </div>
                <div className="text-xs font-semibold text-on-surface">{activeZone.address}</div>
              </div>
              <div className="p-3.5 rounded-lg bg-surface-container-low">
                <div className="text-[11px] font-bold uppercase text-outline mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-verified-teal" /> Monitored Hours
                </div>
                <div className="text-xs font-semibold text-on-surface">{activeZone.hours}</div>
              </div>
            </div>

            <div className="mt-5">
              <div className="text-xs font-bold text-primary mb-2">Station Amenities</div>
              <div className="flex flex-wrap gap-2">
                {activeZone.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 text-xs text-on-surface bg-surface-container-low px-3 py-1.5 rounded-lg font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-verified-teal" />
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-surface-container flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-verified-teal" />
              <span>Centennial Campus Security Dispatch: 416-289-5000 ({activeZone.securityExt})</span>
            </div>
            <button
              type="button"
              onClick={() => onSelectCampusAndBrowse(activeZone.id)}
              className="px-4 py-2 rounded-lg bg-secondary-container hover:bg-secondary-fixed text-primary text-xs font-bold shadow-sm cursor-pointer"
            >
              Browse {activeZone.shortName} Listings
            </button>
          </div>
        </div>

        {/* Architectural Floor Locator Card */}
        <div className="lg:col-span-5 bg-primary text-on-primary rounded-xl p-6 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-secondary-fixed">
              Checkpoint Schematic
            </span>
            <h3 className="font-display text-lg font-bold mt-1">
              {activeZone.station} Locator
            </h3>
            <p className="text-xs text-inverse-primary/80 mt-1">
              Look for the teal ColtCart &amp; Campus Security Safe Exchange banner inside the main
              concourse.
            </p>
          </div>

          <div className="my-5 p-4 rounded-xl bg-white/10 border border-white/15">
            <svg
              viewBox="0 0 320 180"
              className="w-full h-auto"
              role="img"
              aria-label={`${activeZone.name} safe meetup floor schematic`}
            >
              <rect
                x="8"
                y="8"
                width="304"
                height="164"
                rx="10"
                fill="rgba(255,255,255,0.06)"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1.5"
              />
              <rect
                x="24"
                y="24"
                width="115"
                height="58"
                rx="6"
                fill="rgba(255,255,255,0.08)"
              />
              <text x="34" y="50" fill="#a2c9ff" fontSize="10" fontWeight="600">
                Main Entrance
              </text>
              <text x="34" y="65" fill="#ffffff" fontSize="9" opacity="0.75">
                Student Atrium
              </text>

              <rect
                x="155"
                y="24"
                width="140"
                height="74"
                rx="8"
                fill="rgba(10,126,118,0.45)"
                stroke="#93f2f2"
                strokeWidth="2"
              />
              <circle cx="176" cy="48" r="8" fill="#dee942" />
              <text x="192" y="51" fill="#ffffff" fontSize="11" fontWeight="700">
                SAFE ZONE HUB
              </text>
              <text x="168" y="72" fill="#93f2f2" fontSize="9">
                CCTV + Power Outlets
              </text>
              <text x="168" y="86" fill="#ffffff" fontSize="9" opacity="0.85">
                {activeZone.securityExt} Patrol Line-of-Sight
              </text>

              <rect
                x="24"
                y="112"
                width="271"
                height="44"
                rx="6"
                fill="rgba(255,255,255,0.07)"
              />
              <text x="36" y="138" fill="#ffffff" fontSize="10" opacity="0.85">
                Security Reception &amp; Campus Transit Access Concourse
              </text>
            </svg>
          </div>

          <div className="text-xs text-inverse-primary/90 leading-relaxed">
            Tip: Always verify textbook editions, page integrity, and electronics power-on before
            completing e-Transfer or cash handoff.
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Student Account Dashboard View ---------------- */

interface AccountViewProps {
  currentUser: StudentUser | null;
  listings: Listing[];
  myListings?: Listing[];
  favorites: string[];
  drafts: DraftListing[];
  inquiries: OfferInquiry[];
  onSelectListing: (listing: Listing) => void;
  onLoadDraft: (draft: DraftListing) => void;
  onDeleteDraft: (draftId: string) => void;
  onUpdateProfile?: (payload: { name: string; program: string }) => Promise<void>;
  onDeleteAccount?: () => Promise<void>;
  onNavigate: (view: AppView) => void;
  onSignOut: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  currentUser,
  listings,
  myListings: myListingsProp,
  favorites,
  drafts,
  inquiries,
  onSelectListing,
  onLoadDraft,
  onDeleteDraft,
  onUpdateProfile,
  onDeleteAccount,
  onNavigate,
  onSignOut,
}) => {
  const [tab, setTab] = useState<'listings' | 'favorites' | 'drafts' | 'inquiries'>('listings');
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.fullName || '');
  const [editProgram, setEditProgram] = useState(currentUser?.programLabel || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-primary">
          Sign in to view your Centennial Student Account
        </h1>
        <p className="text-sm text-on-surface-variant mt-2 mb-6">
          Manage your active campus listings, saved favorites, drafts, and peer inquiries.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('auth')}
          className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-bold hover:bg-primary-container cursor-pointer"
        >
          Go to Student Login
        </button>
      </div>
    );
  }

  const myListings =
    myListingsProp ||
    listings.filter((l) =>
      l.sellerId ? l.sellerId === currentUser.id : l.sellerName === currentUser.fullName
    );
  const favListings = listings.filter((l) => favorites.includes(l.id));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile || !editName.trim()) return;
    setSavingProfile(true);
    try {
      await onUpdateProfile({ name: editName.trim(), program: editProgram.trim() });
      setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteAccountClick = async () => {
    if (!onDeleteAccount) return;
    if (
      !window.confirm(
        'Are you sure you want to permanently delete your ColtCart account and all your listings?'
      )
    ) {
      return;
    }
    setDeletingAccount(true);
    try {
      await onDeleteAccount();
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-8">
      <button
        type="button"
        onClick={() => onNavigate('marketplace')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Marketplace</span>
      </button>

      {/* Profile Header Card */}
      <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.fullName}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover ring-2 ring-verified-teal/40"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-primary">
                {currentUser.fullName}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-verified-teal/10 text-verified-teal text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified Student
              </span>
            </div>
            <div className="text-sm text-on-surface-variant mt-0.5">
              {currentUser.programLabel} · {currentUser.campusLabel}
            </div>
            <div className="text-xs text-outline mt-0.5">{currentUser.email}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="px-4 py-2 rounded-lg bg-secondary-container hover:bg-secondary-fixed text-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post Listing</span>
          </button>
          {onUpdateProfile && (
            <button
              type="button"
              onClick={() => {
                setEditName(currentUser.fullName);
                setEditProgram(currentUser.programLabel);
                setEditingProfile((prev) => !prev);
              }}
              className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary text-xs font-semibold cursor-pointer"
            >
              {editingProfile ? 'Cancel Edit' : 'Edit Profile'}
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
          {onDeleteAccount && (
            <button
              type="button"
              disabled={deletingAccount}
              onClick={handleDeleteAccountClick}
              className="px-3.5 py-2 rounded-lg bg-error-container/60 hover:bg-error-container text-on-error-container text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>{deletingAccount ? 'Deleting...' : 'Delete Account'}</span>
            </button>
          )}
        </div>
      </div>

      {editingProfile && onUpdateProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-surface-container-lowest rounded-xl p-5 shadow-sm mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
        >
          <div>
            <label htmlFor="editProfileName" className="block text-xs font-bold text-on-surface mb-1">
              Full Name
            </label>
            <input
              id="editProfileName"
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label htmlFor="editProfileProgram" className="block text-xs font-bold text-on-surface mb-1">
              Academic Program
            </label>
            <input
              id="editProfileProgram"
              type="text"
              value={editProgram}
              onChange={(e) => setEditProgram(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="h-10 px-4 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 'listings', label: `My Listings (${myListings.length})` },
          { id: 'favorites', label: `Saved Favorites (${favListings.length})` },
          { id: 'drafts', label: `Drafts (${drafts.length})` },
          { id: 'inquiries', label: `Sent Offers & Requests (${inquiries.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'listings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myListings.length > 0 ? (
            myListings.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectListing(item)}
                className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-all"
              >
                <div className="h-40 bg-surface-container">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs text-outline mb-1">
                    <span className="uppercase font-bold text-primary">{item.type}</span>
                    <span>{item.status === 'sold' ? 'Completed' : 'Active'}</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-on-surface line-clamp-1">
                    {item.title}
                  </h3>
                  <div className="text-base font-extrabold text-primary mt-1 tabular-nums">
                    {item.type === 'trade' ? 'Trade Only' : `CA$ ${item.price}`}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-surface-container-lowest rounded-xl p-8 text-center">
              <Package className="w-8 h-8 text-outline mx-auto mb-2" />
              <p className="text-sm text-on-surface-variant mb-3">
                You haven&rsquo;t posted a new listing yet under this session.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="px-4 py-2 rounded-lg bg-secondary-container text-primary text-xs font-bold cursor-pointer"
              >
                Create Your First Listing
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favListings.length > 0 ? (
            favListings.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectListing(item)}
                className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-all"
              >
                <div className="h-40 bg-surface-container">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-sm font-bold text-on-surface line-clamp-1">
                    {item.title}
                  </h3>
                  <div className="text-xs text-on-surface-variant mt-1">{item.campusLabel}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-surface-container-lowest rounded-xl p-8 text-center">
              <Heart className="w-8 h-8 text-outline mx-auto mb-2" />
              <p className="text-sm text-on-surface-variant">
                Tap the heart icon on any marketplace listing to save it here.
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'drafts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drafts.length > 0 ? (
            drafts.map((d) => (
              <div
                key={d.id}
                className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase text-verified-teal">
                    {d.type} · {d.category}
                  </div>
                  <div className="font-display text-base font-bold text-primary truncate">
                    {d.title}
                  </div>
                  <div className="text-xs text-outline">Saved at {d.savedAt}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadDraft(d)}
                    className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold cursor-pointer"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    aria-label="Delete draft"
                    onClick={() => onDeleteDraft(d.id)}
                    className="p-2 rounded-lg text-outline hover:text-danger-alert hover:bg-error-container/30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-surface-container-lowest rounded-xl p-8 text-center text-sm text-on-surface-variant">
              No saved drafts yet.
            </div>
          )}
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="flex flex-col gap-3">
          {inquiries.length > 0 ? (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <Send className="w-3.5 h-3.5 text-verified-teal" />
                    <span className="font-bold text-primary">{inq.listingTitle}</span>
                    <span className="text-outline">· To {inq.sellerName}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1">{inq.message}</p>
                  <div className="text-[11px] text-outline mt-1">
                    Meetup: {inq.meetupZone} · {inq.createdAt}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-verified-teal/10 text-verified-teal text-xs font-bold self-start sm:self-center whitespace-nowrap">
                  {inq.status}
                </span>
              </div>
            ))
          ) : (
            <div className="bg-surface-container-lowest rounded-xl p-8 text-center text-sm text-on-surface-variant">
              No offers or trade requests sent yet. Click any listing in the marketplace to send an
              offer!
            </div>
          )}
        </div>
      )}
    </div>
  );
};
