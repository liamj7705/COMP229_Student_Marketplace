import React, { useMemo, useState } from 'react';
import {
  Armchair,
  Backpack,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  Heart,
  Laptop,
  Map as MapIcon,
  MapPin,
  Phone,
  Search,
  Shield,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AppView,
  CampusId,
  ItemCondition,
  Listing,
  ListingCategory,
  ListingType,
} from '../types';
import { CAMPUS_OPTIONS, SAFE_ZONES } from '../data/mockListings';
import { ResilientImage } from './ResilientImage';

interface MarketplaceViewProps {
  listings: Listing[];
  favorites: string[];
  onToggleFavorite: (listingId: string) => void;
  onSelectListing: (listing: Listing) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCampus: CampusId | 'all';
  onCampusChange: (campus: CampusId | 'all') => void;
  selectedCategory: ListingCategory | 'All';
  onCategoryChange: (cat: ListingCategory | 'All') => void;
  onNavigate: (view: AppView) => void;
}

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'campus';

const CATEGORY_CHIPS: {
  id: ListingCategory | 'All';
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'All', label: 'All Categories' },
  { id: 'Textbooks', label: 'Textbooks', icon: BookOpen },
  { id: 'Electronics', label: 'Electronics', icon: Laptop },
  { id: 'Furniture', label: 'Furniture', icon: Armchair },
  { id: 'Clothing', label: 'Clothing & Uniforms', icon: Shirt },
  { id: 'School Supplies', label: 'School Supplies', icon: Backpack },
  { id: 'Digital', label: 'Digital & Calculators', icon: Cpu },
  { id: 'Services', label: 'Peer Services', icon: GraduationCap },
];

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  listings,
  favorites,
  onToggleFavorite,
  onSelectListing,
  searchQuery,
  onSearchChange,
  selectedCampus,
  onCampusChange,
  selectedCategory,
  onCategoryChange,
  onNavigate,
}) => {
  const [statusFilter, setStatusFilter] = useState<'available' | 'sold'>('available');
  const [listingType, setListingType] = useState<ListingType | 'all'>('all');
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [selectedConditions, setSelectedConditions] = useState<ItemCondition[]>([
    'new',
    'likenew',
    'good',
    'fair',
  ]);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 9;

  const availableCount = useMemo(
    () => listings.filter((l) => l.status === 'available').length,
    [listings]
  );
  const soldCount = useMemo(() => listings.filter((l) => l.status === 'sold').length, [listings]);

  const toggleCondition = (cond: ItemCondition) => {
    setSelectedConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    onSearchChange('');
    onCategoryChange('All');
    onCampusChange('all');
    setListingType('all');
    setMaxPrice(500);
    setSelectedConditions(['new', 'likenew', 'good', 'fair']);
    setStatusFilter('available');
    setSortBy('newest');
    setCurrentPage(1);
  };

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = listings.filter((item) => {
      if (item.status !== statusFilter) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (listingType !== 'all' && item.type !== listingType) return false;
      if (selectedCampus !== 'all' && item.campus !== selectedCampus) return false;
      if (maxPrice < 500 && item.price > maxPrice) return false;
      if (
        selectedConditions.length > 0 &&
        item.condition !== 'na' &&
        !selectedConditions.includes(item.condition)
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.description} ${item.courseCode || ''} ${
          item.isbn || ''
        } ${item.category} ${item.sellerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...result];
    if (sortBy === 'newest') {
      sorted.sort((a, b) => b.createdAt - a.createdAt);
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'campus') {
      sorted.sort((a, b) => a.campus.localeCompare(b.campus));
    }
    return sorted;
  }, [
    listings,
    statusFilter,
    selectedCategory,
    listingType,
    selectedCampus,
    maxPrice,
    selectedConditions,
    searchQuery,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredListings.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedListings = filteredListings.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const getTypeBadgeStyle = (type: ListingType) => {
    switch (type) {
      case 'sale':
        return 'bg-primary text-on-primary';
      case 'trade':
        return 'bg-campus-gold text-on-surface';
      case 'rent':
        return 'bg-primary-fixed text-primary';
      case 'service':
        return 'bg-verified-teal text-on-tertiary';
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Hero Banner (Semester Prep Hub) */}
      <section className="max-w-[1280px] mx-auto px-4 w-full pt-4 pb-1">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-primary via-primary-container to-primary text-on-primary shadow-xl">
          <div className="absolute -right-16 -top-20 w-80 h-80 rounded-full bg-verified-teal/20 blur-3xl pointer-events-none" />
          <div className="absolute right-1/3 -bottom-24 w-72 h-72 rounded-full bg-secondary-container/15 blur-2xl pointer-events-none" />
          <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container/20 text-secondary-fixed text-xs font-semibold mb-2 backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4" />
                <span>Centennial Peer-to-Peer Verified Protocol</span>
              </div>
              <h1
                className="font-display text-2xl md:text-[32px] md:leading-[40px] font-bold tracking-tight text-on-primary mb-1"
                style={{ textWrap: 'balance' }}
              >
                Semester Prep Hub: Save up to 70% on Course Kits &amp; Books
              </h1>
              <p className="text-base text-inverse-primary/90 max-w-xl leading-relaxed">
                Acquire approved textbooks, tech kits, and lab gear directly from peers. Transact
                securely at designated safe campus meetup security stations.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
              <div className="flex items-center gap-3 bg-surface/10 backdrop-blur-md rounded-lg p-3 text-on-primary">
                <div className="w-10 h-10 rounded-full bg-verified-teal flex items-center justify-center text-surface shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">100% Student Verified</div>
                  <div className="text-xs text-surface-subtle">myCentennial ID SSO required</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-highest/20 text-on-primary text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-secondary-container" />
                  <span>{availableCount} Active Campus Listings</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Marketplace Workspace: Quick Search + Sidebar Filter + Discovery Grid */}
      <section className="max-w-[1280px] mx-auto px-4 w-full py-6">
        {/* Quick Search & Categorization Bar */}
        <div className="bg-surface-container-lowest rounded-xl shadow-md p-4 mb-6 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row items-center gap-4 justify-between">
            <div className="relative w-full lg:flex-1">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search textbooks, course codes (e.g. COMP 123), electronics, tech gear..."
                className="w-full pl-12 pr-4 py-3 bg-surface-container-low rounded-lg text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
              />
            </div>

            {/* Status Filter Tabs */}
            <div className="flex items-center p-1 bg-surface-container rounded-lg self-stretch lg:self-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('available');
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  statusFilter === 'available'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Available Now ({availableCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('sold');
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  statusFilter === 'sold'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Completed / Sold ({soldCount})
              </button>
            </div>
          </div>

          {/* Quick Category Horizontal Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORY_CHIPS.map((chip) => {
              const Icon = chip.icon;
              const isActive = selectedCategory === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    onCategoryChange(chip.id);
                    setCurrentPage(1);
                  }}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-primary text-on-primary shadow-md'
                      : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container shadow-sm'
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layout Matrix: Filters Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Filter Sidebar Column */}
          <aside className="lg:col-span-3 bg-surface-container-lowest rounded-xl shadow-md p-4 flex flex-col gap-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-primary" />
                <h2 className="font-display text-lg font-bold text-primary">Filters</h2>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-verified-teal hover:underline font-semibold cursor-pointer"
              >
                Reset All
              </button>
            </div>

            {/* Listing Type Radio Matrix */}
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-on-surface">Listing Arrangement</span>
              <div className="flex flex-col gap-2 pt-1">
                {[
                  { value: 'all', label: 'All Arrangements', badge: String(listings.filter((l) => l.status === statusFilter).length), badgeClass: 'text-outline' },
                  { value: 'sale', label: 'Direct Sale', badge: 'SALE', badgeClass: 'px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-bold' },
                  { value: 'trade', label: 'Barter / Trade', badge: 'TRADE', badgeClass: 'px-1.5 py-0.5 rounded bg-campus-gold/20 text-on-surface font-bold' },
                  { value: 'rent', label: 'Semester Rental', badge: 'RENT', badgeClass: 'px-1.5 py-0.5 rounded bg-primary-fixed text-primary font-bold' },
                  { value: 'service', label: 'Peer Tutoring & Services', badge: 'SERVICE', badgeClass: 'px-1.5 py-0.5 rounded bg-verified-teal/20 text-verified-teal font-bold' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low hover:bg-surface-container cursor-pointer transition-colors"
                  >
                    <span className="flex items-center gap-2 text-on-surface text-sm">
                      <input
                        type="radio"
                        name="listing-type"
                        checked={listingType === opt.value}
                        onChange={() => {
                          setListingType(opt.value as ListingType | 'all');
                          setCurrentPage(1);
                        }}
                        className="accent-primary w-4 h-4"
                      />
                      <span>{opt.label}</span>
                    </span>
                    <span className={`text-[11px] tabular-nums ${opt.badgeClass}`}>
                      {opt.badge}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Campus Location Select */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="campus-select"
                className="text-sm font-bold text-on-surface flex items-center justify-between"
              >
                <span>Campus Location</span>
                <MapPin className="w-[18px] h-[18px] text-outline" />
              </label>
              <div className="relative">
                <select
                  id="campus-select"
                  value={selectedCampus}
                  onChange={(e) => {
                    onCampusChange(e.target.value as CampusId | 'all');
                    setCurrentPage(1);
                  }}
                  className="w-full appearance-none px-3.5 py-2.5 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-sm cursor-pointer"
                >
                  {CAMPUS_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
              </div>
            </div>

            {/* Price Range Slider */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="price-range-slider" className="text-sm font-bold text-on-surface">
                  Maximum Budget
                </label>
                <span className="font-display text-sm font-bold text-primary tabular-nums">
                  {maxPrice >= 500 ? 'CA$ 500+' : `CA$ ${maxPrice}`}
                </span>
              </div>
              <input
                id="price-range-slider"
                type="range"
                min={0}
                max={500}
                step={10}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="w-full accent-primary h-2 bg-surface-container rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-xs text-outline font-semibold tabular-nums">
                <span>CA$ 0</span>
                <span>CA$ 250</span>
                <span>CA$ 500+</span>
              </div>
            </div>

            {/* Item Condition Checks */}
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-on-surface">Verified Item Condition</span>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {(
                  [
                    { id: 'new', label: 'Brand New' },
                    { id: 'likenew', label: 'Like New' },
                    { id: 'good', label: 'Good' },
                    { id: 'fair', label: 'Fair Use' },
                  ] as { id: ItemCondition; label: string }[]
                ).map((cond) => (
                  <label
                    key={cond.id}
                    className="flex items-center gap-2 p-2 rounded-lg bg-surface-container-low hover:bg-surface-container cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedConditions.includes(cond.id)}
                      onChange={() => toggleCondition(cond.id)}
                      className="accent-primary w-4 h-4"
                    />
                    <span className="text-xs text-on-surface font-medium">{cond.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Safe Zone Badge */}
            <button
              type="button"
              onClick={() => onNavigate('safe-zones')}
              className="p-3 rounded-lg bg-verified-teal/10 hover:bg-verified-teal/15 transition-colors flex items-start gap-2.5 text-left cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5 text-verified-teal shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-verified-teal">Safe Campus Exchanges</span>
                <span className="text-xs text-on-surface-variant leading-tight mt-0.5">
                  Every listing includes an authorized meetup checkpoint inside Centennial
                  facilities.
                </span>
              </div>
            </button>
          </aside>

          {/* Listing Cards Column */}
          <div className="lg:col-span-9 flex flex-col gap-4">
            {/* Header Controls Bar */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-display text-xl font-bold text-on-surface tabular-nums">
                  {filteredListings.length}{' '}
                  {filteredListings.length === 1 ? 'Listing Found' : 'Listings Found'}
                </span>
                <span className="text-xs text-outline">Verified Centennial community posts</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-outline hidden sm:inline">Sort:</span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-surface-container-lowest text-xs font-semibold text-on-surface shadow-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="newest">Newest Listings</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="campus">Nearest Campus</option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Listings Grid (3-columns on desktop) */}
            {paginatedListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {paginatedListings.map((item) => {
                  const isFav = favorites.includes(item.id);
                  return (
                    <article
                      key={item.id}
                      onClick={() => onSelectListing(item)}
                      className="bg-surface-container-lowest rounded-xl shadow-md overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 group cursor-pointer"
                    >
                      <div className="relative w-full h-52 bg-surface-container overflow-hidden">
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.imageAlt}
                          fallbackLabel={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <span
                            className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider shadow-sm ${getTypeBadgeStyle(
                              item.type
                            )}`}
                          >
                            {item.type}
                          </span>
                          <span className="px-2.5 py-1 rounded bg-surface/90 backdrop-blur-sm text-primary text-[11px] font-semibold shadow-sm">
                            {item.conditionLabel}
                          </span>
                        </div>
                        <button
                          type="button"
                          aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(item.id);
                          }}
                          className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-surface/90 backdrop-blur-sm flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                            isFav
                              ? 'text-danger-alert'
                              : 'text-outline hover:text-danger-alert'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                        {item.courseCode && (
                          <div className="absolute bottom-3 left-3">
                            <span className="px-2 py-0.5 rounded bg-surface-container-lowest/90 backdrop-blur-sm text-primary text-[11px] font-bold">
                              Course: {item.courseCode}
                            </span>
                          </div>
                        )}
                        {item.status === 'sold' && (
                          <div className="absolute inset-0 bg-primary/40 flex items-center justify-center">
                            <span className="px-3 py-1 rounded-full bg-surface text-primary text-xs font-bold shadow-md">
                              Completed Exchange
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            {item.type === 'trade' ? (
                              <span className="font-display text-[20px] font-extrabold text-campus-gold">
                                Trade Only
                              </span>
                            ) : (
                              <span
                                className={`font-display text-[22px] font-extrabold tabular-nums ${
                                  item.type === 'service' ? 'text-verified-teal' : 'text-primary'
                                }`}
                              >
                                CA$ {item.price}{' '}
                                <span className="text-xs text-outline font-normal font-sans">
                                  {item.priceUnit === 'fixed' ? 'fixed' : `/ ${item.priceUnit}`}
                                </span>
                              </span>
                            )}
                            <span className="text-xs text-outline font-medium">
                              {item.postedAgo}
                            </span>
                          </div>

                          <h3 className="font-display text-base font-bold text-on-surface line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                            {item.title}
                          </h3>

                          {item.isbn && (
                            <div className="text-[11px] text-outline font-mono mt-1">
                              ISBN: {item.isbn}
                            </div>
                          )}

                          {item.type === 'trade' && item.tradeFor ? (
                            <div className="p-2 rounded bg-surface-container-low mt-2">
                              <div className="text-[10px] uppercase tracking-wider text-outline font-bold">
                                Looking For:
                              </div>
                              <div className="text-xs text-primary font-medium line-clamp-1">
                                {item.tradeFor}
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-on-surface-variant line-clamp-2 mt-1 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="pt-4 flex flex-col gap-2.5">
                          <div className="flex items-center gap-1.5 text-on-surface-variant text-xs">
                            <MapPin className="w-4 h-4 text-verified-teal shrink-0" />
                            <span className="truncate">{item.campusLabel}</span>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-surface-container">
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-[11px] shrink-0 ${item.sellerAvatarBg} ${item.sellerAvatarText}`}
                              >
                                {item.sellerInitials}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="text-xs font-bold text-on-surface leading-tight truncate">
                                  {item.sellerName}
                                </span>
                                <span className="text-[11px] text-verified-teal flex items-center gap-0.5 truncate">
                                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{item.sellerProgram}</span>
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectListing(item);
                              }}
                              className={`px-3 py-1.5 rounded text-xs font-bold transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer ${
                                item.type === 'trade' || item.type === 'service'
                                  ? 'bg-primary text-on-primary hover:bg-primary-container'
                                  : 'bg-secondary-container hover:bg-secondary-fixed text-primary'
                              }`}
                            >
                              {item.ctaLabel}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-10 text-center flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-surface-container-low text-primary flex items-center justify-center mb-3">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-primary">
                  No matching Centennial listings found
                </h3>
                <p className="text-sm text-on-surface-variant max-w-md mt-1 mb-4">
                  Try widening your maximum budget, enabling additional item conditions, or clearing
                  your course keyword filter.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            )}

            {/* Pagination & Grid Footer */}
            <div className="mt-2 p-4 bg-surface-container-lowest rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-outline tabular-nums">
                Showing{' '}
                <span className="font-bold text-on-surface">
                  {filteredListings.length === 0 ? 0 : (safePage - 1) * pageSize + 1} –{' '}
                  {Math.min(safePage * pageSize, filteredListings.length)}
                </span>{' '}
                of {filteredListings.length} matching peer items across 5 campuses
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface hover:bg-surface-container disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      safePage === page
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface hover:bg-surface-container disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Safe Meetup Zone Callout Banner Section */}
      <section className="max-w-[1280px] mx-auto px-4 w-full pt-2 pb-6">
        <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest shadow-lg p-6 lg:p-8 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="absolute -left-12 -bottom-12 w-64 h-64 rounded-full bg-verified-teal/10 blur-2xl pointer-events-none" />
          <div className="flex-1 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-verified-teal/10 text-verified-teal text-xs font-semibold mb-2">
              <Shield className="w-4 h-4" />
              <span>Centennial College Safety Protocol</span>
            </div>
            <h2 className="font-display text-2xl md:text-[30px] font-bold text-primary tracking-tight mb-1">
              Designated Campus Safe Meetup Zones
            </h2>
            <p className="text-base text-on-surface-variant max-w-2xl leading-relaxed">
              Never exchange cash or items off-campus with strangers. ColtCart partners with
              Centennial Security to provide 24/7 monitored meetup desks with power outlets,
              seating, and verified security presence.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              {SAFE_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onNavigate('safe-zones')}
                  className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-left flex flex-col transition-colors cursor-pointer"
                >
                  <span className="text-xs font-bold text-primary">{zone.name}</span>
                  <span className="text-xs text-outline">{zone.station}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('safe-zones')}
                className="p-3 rounded-lg bg-verified-teal/10 hover:bg-verified-teal/15 text-left flex flex-col justify-center transition-colors cursor-pointer"
              >
                <span className="text-xs font-bold text-verified-teal flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Security: Ext. 5040
                </span>
                <span className="text-xs text-verified-teal">Campus Emergency Hotline</span>
              </button>
            </div>
          </div>

          <div className="z-10 w-full lg:w-80 shrink-0 p-4 rounded-xl bg-surface-container-low flex flex-col gap-3 shadow-sm">
            <div className="flex items-center gap-2">
              <MapIcon className="w-6 h-6 text-verified-teal" />
              <span className="text-sm font-bold text-primary">View Safe Map</span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Explore interactive campus floor plans with real-time video-monitored student exchange
              booths.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('safe-zones')}
              className="w-full py-2.5 px-4 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-sm font-bold text-center transition-colors shadow-sm cursor-pointer"
            >
              Open Safe Zone Map
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
