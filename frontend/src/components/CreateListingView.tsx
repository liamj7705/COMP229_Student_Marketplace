import React, { useRef, useState } from 'react';
import {
  Armchair,
  ArrowLeft,
  BadgeCheck,
  Barcode,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronsUpDown,
  Cpu,
  GraduationCap,
  Handshake,
  ImagePlus,
  Info,
  Laptop,
  LayoutGrid,
  MapPin,
  Pencil,
  Repeat,
  Rocket,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Star,
  ArrowLeftRight,
  X,
} from 'lucide-react';
import {
  AppView,
  CampusId,
  DraftListing,
  ItemCondition,
  Listing,
  ListingCategory,
  ListingType,
  PriceUnit,
  StudentUser,
} from '../types';
import {
  CREATE_LISTING_SAMPLE_IMAGES,
  DEFAULT_USER,
  PREVIEW_DEFAULT_IMAGE,
} from '../data/mockListings';
import { apiCreateListing } from '../services/api';
import { ResilientImage } from './ResilientImage';

interface CreateListingViewProps {
  currentUser: StudentUser | null;
  onPublishListing: (listing: Listing) => void;
  onSaveDraft: (draft: DraftListing) => void;
  initialDraft?: DraftListing | null;
  onNavigate: (view: AppView) => void;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const TRANSACTION_TYPES: {
  id: ListingType;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  notice: string;
}[] = [
  {
    id: 'sale',
    label: 'Sale',
    subtitle: 'Fixed 1-time CAD price',
    icon: ShoppingCart,
    notice:
      'Sale Listing: Specify a direct CAD price. All purchases comply with standard campus exchange guidelines.',
  },
  {
    id: 'rent',
    label: 'Rent',
    subtitle: 'Hourly, daily, monthly',
    icon: Repeat,
    notice:
      'Rental Listing: Choose a billing cadence (hour, day, week, month) for equipment, textbooks, or calculators.',
  },
  {
    id: 'trade',
    label: 'Trade',
    subtitle: 'Zero cash barter',
    icon: ArrowLeftRight,
    notice:
      'Trade Listing: Zero cash allowed! Price is strictly locked to CA$0. Clearly describe the item or service you want in barter exchange.',
  },
  {
    id: 'service',
    label: 'Service',
    subtitle: 'Tutoring, tech repair',
    icon: Handshake,
    notice:
      'Service Listing: Perfect for tutoring, code debugging, photo sessions, or move-in help. Choose fixed or hourly rate.',
  },
];

const CATEGORY_OPTIONS: {
  id: ListingCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'Textbooks', label: 'Textbook', icon: BookOpen },
  { id: 'Electronics', label: 'Electronics', icon: Laptop },
  { id: 'Furniture', label: 'Furniture', icon: Armchair },
  { id: 'Clothing', label: 'Clothing', icon: Shirt },
  { id: 'School Supplies', label: 'School Supplies', icon: Pencil },
  { id: 'Digital', label: 'Digital', icon: Cpu },
  { id: 'Services', label: 'Peer Service', icon: GraduationCap },
  { id: 'Other', label: 'Other', icon: LayoutGrid },
];

const CONDITION_OPTIONS: {
  id: ItemCondition;
  label: string;
  hint: string;
}[] = [
  { id: 'new', label: 'New', hint: 'Sealed, pristine, unused' },
  { id: 'likenew', label: 'Like New', hint: 'Flawless, minimal signs' },
  { id: 'good', label: 'Good', hint: 'Fully functional, light wear' },
  { id: 'fair', label: 'Fair', hint: 'Noticeable wear, fully usable' },
];

const CAMPUS_MEETUP_OPTIONS: { value: string; campusId: CampusId; shortName: string }[] = [
  {
    value: 'Progress Campus - Student Centre (Main Hub)',
    campusId: 'progress',
    shortName: 'Progress Campus',
  },
  {
    value: 'Progress Campus - L-Block Library Commons',
    campusId: 'progress',
    shortName: 'Progress Campus',
  },
  {
    value: 'Ashtonbee Campus - Main Campus Foyer & Security Desk',
    campusId: 'ashtonbee',
    shortName: 'Ashtonbee Campus',
  },
  {
    value: 'Morningside Campus - Main Atrium',
    campusId: 'morningside',
    shortName: 'Morningside Campus',
  },
  {
    value: 'Story Arts Centre (SAC) - Front Atrium',
    campusId: 'sac',
    shortName: 'Story Arts Centre',
  },
  {
    value: 'Downsview Campus - Main Lobby Entrance',
    campusId: 'downsview',
    shortName: 'Downsview Campus',
  },
];

export const CreateListingView: React.FC<CreateListingViewProps> = ({
  currentUser,
  onPublishListing,
  onSaveDraft,
  initialDraft,
  onNavigate,
  onShowToast,
}) => {
  const activeSeller = currentUser || DEFAULT_USER;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [listingType, setListingType] = useState<ListingType>(initialDraft?.type || 'sale');
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [category, setCategory] = useState<ListingCategory>(
    initialDraft?.category || 'Textbooks'
  );
  const [isbn, setIsbn] = useState(initialDraft?.isbn || '');
  const [courseCode, setCourseCode] = useState(initialDraft?.courseCode || '');
  const [condition, setCondition] = useState<ItemCondition>(initialDraft?.condition || 'new');
  const [price, setPrice] = useState(initialDraft?.price || '');
  const [priceUnit, setPriceUnit] = useState<PriceUnit>(initialDraft?.priceUnit || 'fixed');
  const [tradeFor, setTradeFor] = useState(initialDraft?.tradeFor || '');
  const [description, setDescription] = useState(initialDraft?.description || '');
  const [campusLocation, setCampusLocation] = useState(
    initialDraft?.campusLocation || CAMPUS_MEETUP_OPTIONS[0].value
  );
  const [images, setImages] = useState<string[]>(
    initialDraft?.images?.length ? initialDraft.images : CREATE_LISTING_SAMPLE_IMAGES
  );
  const [isPublishing, setIsPublishing] = useState(false);

  const handleTypeSelect = (type: ListingType) => {
    setListingType(type);
    if (type === 'trade') {
      setPrice('0.00');
      setPriceUnit('fixed');
    } else if (type === 'sale') {
      setPriceUnit('fixed');
      if (price === '0.00') setPrice('');
    } else if (type === 'rent' && priceUnit === 'fixed') {
      setPriceUnit('day');
    } else if (type === 'service') {
      setPriceUnit('hour');
      setCategory('Services');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 5 - images.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => (prev.length < 5 ? [...prev, reader.result as string] : prev));
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const selectedNotice =
    TRANSACTION_TYPES.find((t) => t.id === listingType)?.notice || TRANSACTION_TYPES[0].notice;

  const selectedCampusMeta =
    CAMPUS_MEETUP_OPTIONS.find((c) => c.value === campusLocation) || CAMPUS_MEETUP_OPTIONS[0];

  const getPreviewPrice = () => {
    if (listingType === 'trade') return 'Trade Exchange';
    const numeric = parseFloat(price) || 0;
    const cadence = priceUnit === 'fixed' || listingType === 'sale' ? '' : `/${priceUnit}`;
    return `CA$ ${numeric.toFixed(2)}${cadence}`;
  };

  const conditionDisplayLabel =
    CONDITION_OPTIONS.find((c) => c.id === condition)?.label || 'New';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onShowToast('Please enter a listing title before publishing.', 'error');
      return;
    }
    if (!description.trim()) {
      onShowToast('Please add a brief description of your item or service.', 'error');
      return;
    }
    if (listingType === 'trade' && !tradeFor.trim()) {
      onShowToast('Please specify what item or service you want to trade for.', 'error');
      return;
    }

    setIsPublishing(true);

    try {
      const numericPrice = listingType === 'trade' ? 0 : Math.max(0, parseFloat(price) || 0);
      const createdListing = await apiCreateListing(
        {
          title: title.trim(),
          description: description.trim(),
          listingType,
          category,
          price: numericPrice,
          priceUnit: listingType === 'sale' || listingType === 'trade' ? 'fixed' : priceUnit,
          tradeFor: listingType === 'trade' ? tradeFor.trim() : undefined,
          condition: listingType === 'service' ? 'na' : condition,
          images: images.length ? images : [PREVIEW_DEFAULT_IMAGE],
          location: campusLocation,
          isbn: isbn.trim() || undefined,
          courseCode: courseCode.trim() ? courseCode.trim().toUpperCase() : undefined,
        },
        currentUser
      );
      onPublishListing(createdListing);
    } catch (err) {
      onShowToast(
        err instanceof Error ? err.message : 'Failed to publish listing. Please try again.',
        'error'
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSaveAsDraft = () => {
    const draft: DraftListing = {
      id: initialDraft?.id || `draft-${Date.now()}`,
      title: title.trim() || 'Untitled Campus Draft',
      type: listingType,
      category,
      condition,
      price,
      priceUnit,
      tradeFor,
      isbn,
      courseCode,
      description,
      campusLocation,
      images,
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    onSaveDraft(draft);
    onShowToast('Listing saved as draft in your student account.', 'info');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Progress Indicator & Micro-header Context */}
      <div className="w-full bg-surface-container-low py-2">
        <div className="max-w-[1280px] mx-auto px-4 md:px-10 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Marketplace</span>
            </button>
            <span>/</span>
            <span className="text-on-surface font-semibold">Post New Listing</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-verified-teal/10 text-verified-teal text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              myCentennial SSO Active
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid Workspace */}
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-10 py-8">
        {/* Header Block */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-1.5">
            <span>ColtCart Peer Exchange</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-primary tracking-tight">
            List an Item or Service
          </h1>
          <p className="text-base text-on-surface-variant mt-1 max-w-2xl">
            Reach over 25,000 Centennial College students across Progress, Morningside, Ashtonbee
            &amp; SAC campuses. Verified college accounts only.
          </p>
        </div>

        {/* 12-Column Responsive Layout */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left / Main Form Column (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* 1. Listing Type Selector */}
            <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-xs text-primary font-bold uppercase tracking-wider">
                    01 • Transaction Model
                  </span>
                  <h2 className="font-display text-xl font-semibold text-primary">Listing Type</h2>
                </div>
                <ArrowLeftRight className="w-5 h-5 text-outline" />
              </div>
              <p className="text-xs text-on-surface-variant mb-4">
                Specify how fellow students acquire this item or service. Validation rules adapt in
                real-time to Centennial commerce schema.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TRANSACTION_TYPES.map((t) => {
                  const Icon = t.icon;
                  const active = listingType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleTypeSelect(t.id)}
                      className={`relative flex flex-col p-4 rounded-lg text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <Icon className="w-6 h-6" />
                        <CheckCircle2
                          className={`w-[18px] h-[18px] transition-opacity ${
                            active ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </div>
                      <span className="font-display text-base font-bold">{t.label}</span>
                      <span
                        className={`text-[11px] mt-0.5 ${
                          active ? 'opacity-80' : 'text-on-surface-variant'
                        }`}
                      >
                        {t.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 p-3 rounded-lg bg-surface-container-low flex items-start gap-2.5">
                <Info className="w-5 h-5 text-verified-teal shrink-0 mt-0.5" />
                <span className="text-xs text-on-surface leading-relaxed">{selectedNotice}</span>
              </div>
            </section>

            {/* 2. Basic Details */}
            <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
              <span className="text-xs text-primary font-bold uppercase tracking-wider">
                02 • Core Attributes
              </span>
              <h2 className="font-display text-xl font-semibold text-primary mb-4">
                Item Overview
              </h2>

              {/* Listing Title */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="listingTitle" className="text-sm text-on-surface font-semibold">
                    Listing Title <span className="text-danger-alert">*</span>
                  </label>
                  <span className="text-[11px] text-on-surface-variant tabular-nums">
                    <span className="font-bold text-primary">{title.length}</span>/120 characters
                  </span>
                </div>
                <input
                  id="listingTitle"
                  type="text"
                  maxLength={120}
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. COMP 214 Textbook - Database Concepts 8th Ed with Lab Code"
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-container-low text-sm text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm transition-all"
                />
                <p className="text-[11px] text-on-surface-variant mt-1">
                  Include brand, course edition, or exact model name for fast student discovery.
                </p>
              </div>

              {/* Category Selector */}
              <div className="mb-4">
                <span className="block text-sm text-on-surface font-semibold mb-1.5">
                  ColtCart Category <span className="text-danger-alert">*</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORY_OPTIONS.map((cat) => {
                    const Icon = cat.icon;
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`flex items-center gap-2 p-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                        }`}
                      >
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 ${
                            active ? 'text-secondary-container' : 'text-primary'
                          }`}
                        />
                        <span className="text-xs font-medium truncate">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional Textbook Academic Meta */}
              {category === 'Textbooks' && (
                <div className="mt-4 p-4 rounded-lg bg-surface-container-low transition-all">
                  <div className="flex items-center gap-2 mb-3 text-verified-teal">
                    <BookOpenCheck className="w-5 h-5" />
                    <span className="text-sm font-bold">Textbook Academic Meta</span>
                    <span className="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-verified-teal/15 text-verified-teal font-semibold">
                      Boosts Peer Matches
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="isbnField"
                        className="block text-xs text-on-surface font-semibold mb-1"
                      >
                        ISBN-10 / ISBN-13 (Optional)
                      </label>
                      <div className="relative">
                        <Barcode className="w-4 h-4 absolute left-3 top-2.5 text-outline" />
                        <input
                          id="isbnField"
                          type="text"
                          value={isbn}
                          onChange={(e) => setIsbn(e.target.value)}
                          placeholder="978-0134876924"
                          className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container-lowest text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                        />
                      </div>
                      <span className="text-[11px] text-on-surface-variant block mt-1">
                        Located on back barcode or copyright page
                      </span>
                    </div>
                    <div>
                      <label
                        htmlFor="courseCodeField"
                        className="block text-xs text-on-surface font-semibold mb-1"
                      >
                        Centennial Course Code (Optional)
                      </label>
                      <div className="relative">
                        <GraduationCap className="w-4 h-4 absolute left-3 top-2.5 text-outline" />
                        <input
                          id="courseCodeField"
                          type="text"
                          value={courseCode}
                          onChange={(e) => setCourseCode(e.target.value)}
                          placeholder="COMP-214, MATH-185, COMM-170"
                          className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container-lowest text-sm text-on-surface placeholder:text-outline uppercase focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                        />
                      </div>
                      <span className="text-[11px] text-on-surface-variant block mt-1">
                        Matches students enrolled in the same course CRN
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Item Condition */}
              <div className="mt-4">
                <span className="block text-sm text-on-surface font-semibold mb-2">
                  Item Condition <span className="text-danger-alert">*</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CONDITION_OPTIONS.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex flex-col p-3 rounded-lg cursor-pointer transition-colors ${
                        condition === opt.id
                          ? 'bg-primary/5 ring-1 ring-primary'
                          : 'bg-surface-container-low hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-on-surface">{opt.label}</span>
                        <input
                          type="radio"
                          name="condition"
                          checked={condition === opt.id}
                          onChange={() => setCondition(opt.id)}
                          className="accent-primary"
                        />
                      </div>
                      <span className="text-[11px] text-on-surface-variant">{opt.hint}</span>
                    </label>
                  ))}
                </div>
              </div>
            </section>

            {/* 3. Pricing & Transaction */}
            <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
              <span className="text-xs text-primary font-bold uppercase tracking-wider">
                03 • Valuation &amp; Terms
              </span>
              <h2 className="font-display text-xl font-semibold text-primary mb-4">
                Financials &amp; Terms
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                <div
                  className={`sm:col-span-6 ${listingType === 'trade' ? 'opacity-50' : ''}`}
                >
                  <label
                    htmlFor="priceInput"
                    className="block text-sm text-on-surface font-semibold mb-1.5"
                  >
                    Asking Price (CAD){' '}
                    {listingType !== 'trade' && <span className="text-danger-alert">*</span>}
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 font-display text-primary font-bold text-base">
                      CA$
                    </span>
                    <input
                      id="priceInput"
                      type="number"
                      min={0}
                      step="0.01"
                      disabled={listingType === 'trade'}
                      required={listingType !== 'trade'}
                      value={listingType === 'trade' ? '0.00' : price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-12 pr-4 py-2.5 rounded-lg bg-surface-container-low font-display text-xl font-extrabold text-primary placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm tabular-nums"
                    />
                  </div>
                  <span className="text-[11px] text-on-surface-variant mt-1 block">
                    {listingType === 'trade'
                      ? 'Price locked to CA$0.00 for barter items per campus guidelines.'
                      : 'Students typically price textbooks 30-50% below bookstore.'}
                  </span>
                </div>

                <div
                  className={`sm:col-span-6 ${
                    listingType === 'trade' || listingType === 'sale' ? 'opacity-50' : ''
                  }`}
                >
                  <label
                    htmlFor="priceUnitSelect"
                    className="block text-sm text-on-surface font-semibold mb-1.5"
                  >
                    Billing Cadence / Unit
                  </label>
                  <div className="relative">
                    <select
                      id="priceUnitSelect"
                      disabled={listingType === 'trade' || listingType === 'sale'}
                      value={priceUnit}
                      onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}
                      className="w-full px-4 py-2.5 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none appearance-none cursor-pointer shadow-sm"
                    >
                      <option value="fixed">One-time Fixed Price</option>
                      <option value="hour">Per Hour (/hr)</option>
                      <option value="day">Per Day (/day)</option>
                      <option value="week">Per Week (/wk)</option>
                      <option value="month">Per Month (/mo)</option>
                    </select>
                    <ChevronsUpDown className="w-4 h-4 absolute right-3 top-3 text-outline pointer-events-none" />
                  </div>
                  <span className="text-[11px] text-on-surface-variant mt-1 block">
                    {listingType === 'sale'
                      ? "Locked to 'fixed' for one-time sales."
                      : 'Select how peers are billed for rental or tutoring.'}
                  </span>
                </div>

                {listingType === 'trade' && (
                  <div className="sm:col-span-12">
                    <div className="p-4 rounded-lg bg-secondary-container/20 border border-secondary-container/70">
                      <label
                        htmlFor="tradeForInput"
                        className="block text-sm text-primary font-bold mb-1.5"
                      >
                        What are you looking to trade for?{' '}
                        <span className="text-danger-alert">*</span>
                      </label>
                      <div className="relative">
                        <ArrowLeftRight className="w-5 h-5 absolute left-3 top-2.5 text-secondary" />
                        <input
                          id="tradeForInput"
                          type="text"
                          required
                          value={tradeFor}
                          onChange={(e) => setTradeFor(e.target.value)}
                          placeholder="e.g. TI-84 Plus CE Calculator, or Drawing Tablet with Stylus, or COMP 100 notes"
                          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-lowest text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                        />
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1.5">
                        <strong>Strict College Rule:</strong> Cash transfers are prohibited on Trade
                        listings. Specify your required barter item or peer service.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 4. Description & Media */}
            <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
              <span className="text-xs text-primary font-bold uppercase tracking-wider">
                04 • Content &amp; Imagery
              </span>
              <h2 className="font-display text-xl font-semibold text-primary mb-4">
                Description &amp; Campus Photos
              </h2>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="listingDescription"
                    className="text-sm text-on-surface font-semibold"
                  >
                    Item Description <span className="text-danger-alert">*</span>
                  </label>
                  <span className="text-[11px] text-on-surface-variant">
                    Min. 20 words recommended
                  </span>
                </div>
                <textarea
                  id="listingDescription"
                  rows={5}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe exact condition, edition year, lab code activation status, any highlighting or wear, or service scope (hours, availability during finals)..."
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-container-low text-sm text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm leading-relaxed"
                />
              </div>

              <div>
                <span className="block text-sm text-on-surface font-semibold mb-1.5">
                  Listing Media (Upload up to 5 photos)
                </span>
                <p className="text-xs text-on-surface-variant mb-3">
                  Clear photos taken on campus or under natural daylight attract 3x faster student
                  inquiries.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {images.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl.slice(0, 24)}-${idx}`}
                      className="relative group rounded-lg overflow-hidden bg-surface-container aspect-square shadow-sm"
                    >
                      <ResilientImage
                        src={imgUrl}
                        alt={`Listing preview photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-primary/90 text-on-primary text-[10px] font-bold">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label="Remove photo"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-inverse-surface/80 text-inverse-on-surface flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {images.length < 5 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-outline-variant/60 rounded-lg aspect-square flex flex-col items-center justify-center p-3 text-center cursor-pointer hover:bg-surface-container-low transition-colors group"
                    >
                      <ImagePlus className="w-7 h-7 text-outline group-hover:text-primary transition-colors" />
                      <span className="text-[11px] text-on-surface-variant group-hover:text-on-surface font-semibold mt-1">
                        Upload Photo
                      </span>
                      <span className="text-[10px] text-outline">JPG, PNG (Max 8MB)</span>
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* 5. Campus Location & Safe Meetup */}
            <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-xs text-primary font-bold uppercase tracking-wider">
                    05 • Physical Exchange
                  </span>
                  <h2 className="font-display text-xl font-semibold text-primary">
                    Centennial Campus Meetup
                  </h2>
                </div>
                <MapPin className="w-5 h-5 text-verified-teal" />
              </div>
              <p className="text-xs text-on-surface-variant mb-4">
                For personal security, all ColtCart transactions must take place inside official
                designated Campus Safe Exchange Zones monitored by campus security.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label
                    htmlFor="campusSelect"
                    className="block text-sm text-on-surface font-semibold mb-1.5"
                  >
                    Primary Campus Location <span className="text-danger-alert">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="campusSelect"
                      value={campusLocation}
                      onChange={(e) => setCampusLocation(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none appearance-none cursor-pointer shadow-sm"
                    >
                      {CAMPUS_MEETUP_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.value}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-3 top-3 text-outline pointer-events-none" />
                  </div>
                </div>

                <div>
                  <span className="block text-sm text-on-surface font-semibold mb-1.5">
                    Listing Availability Status
                  </span>
                  <div className="flex items-center gap-2 h-[42px] px-4 rounded-lg bg-surface-container-low">
                    <CheckCircle2 className="w-4 h-4 text-verified-teal shrink-0" />
                    <span className="text-xs text-on-surface font-semibold">
                      Available for Pickup
                    </span>
                    <span className="ml-auto text-[11px] text-on-surface-variant">
                      Default status
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-surface-container-low flex flex-col sm:flex-row items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-verified-teal/15 text-verified-teal flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm text-primary font-bold">
                    Designated Campus Safe Zone Recommended
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                    Both parties are protected by security camera coverage at the{' '}
                    {selectedCampusMeta.shortName} exchange desk. Always inspect textbooks and test
                    electronics on-site prior to final handover.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('safe-zones')}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-primary hover:bg-surface text-xs font-bold shrink-0 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
                >
                  View Zone Map
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Seller Credentials, Live Preview & Actions */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Seller Credentials */}
            <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <BadgeCheck className="w-5 h-5 text-verified-teal" />
                <span className="text-xs text-primary font-bold uppercase tracking-wider">
                  Seller Credentials
                </span>
              </div>
              <div className="flex items-center gap-4 pb-4 border-b border-surface-container">
                <div className="relative shrink-0">
                  <img
                    src={activeSeller.avatarUrl}
                    alt={activeSeller.fullName}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover"
                  />
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-verified-teal text-surface flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-display text-base font-bold text-on-surface truncate">
                    {activeSeller.fullName}
                  </span>
                  <span className="text-xs text-on-surface-variant truncate">
                    {activeSeller.programLabel}
                  </span>
                  <span className="text-[11px] text-verified-teal font-semibold flex items-center gap-1 mt-0.5">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {activeSeller.rating} Rating • {activeSeller.exchanges} Past Exchanges
                  </span>
                </div>
              </div>
              <div className="pt-3 flex flex-col gap-2 text-xs text-on-surface-variant">
                <div className="flex items-center justify-between gap-2">
                  <span>Collegiate Email</span>
                  <span className="font-semibold text-on-surface truncate">
                    {activeSeller.maskedEmail}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Primary Hub</span>
                  <span className="font-semibold text-on-surface">{activeSeller.campusLabel}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Average Response</span>
                  <span className="font-semibold text-on-surface">{activeSeller.avgResponse}</span>
                </div>
              </div>
            </div>

            {/* Live Preview Card */}
            <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-primary font-bold uppercase tracking-wider">
                  Live Preview Card
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-campus-gold/20 text-on-surface font-bold">
                  Realtime
                </span>
              </div>
              <div className="rounded-lg overflow-hidden bg-surface-container-low shadow-sm">
                <div className="relative aspect-[4/3] bg-surface-container">
                  <ResilientImage
                    src={images[0] || PREVIEW_DEFAULT_IMAGE}
                    alt="Live listing preview"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-surface/90 text-primary text-[11px] font-bold shadow-sm">
                    {conditionDisplayLabel}
                  </span>
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-primary text-on-primary text-[10px] font-bold shadow-sm uppercase">
                    {listingType}
                  </span>
                </div>
                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-xl font-extrabold text-primary tabular-nums">
                      {getPreviewPrice()}
                    </span>
                    <span className="text-[11px] text-on-surface-variant uppercase font-medium">
                      {category}
                    </span>
                  </div>
                  <h3 className="font-display text-[15px] font-bold text-on-surface line-clamp-2">
                    {title.trim() || 'COMP 214 Textbook - Database Concepts 8th Ed'}
                  </h3>
                  <div className="pt-1 flex items-center gap-1.5 text-on-surface-variant text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-verified-teal shrink-0" />
                    <span className="truncate">{selectedCampusMeta.shortName}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Honor Code Checklist */}
            <div className="bg-surface-container-low p-4 rounded-xl">
              <h3 className="text-sm text-primary font-bold flex items-center gap-1.5 mb-2">
                <ShieldCheck className="w-[18px] h-[18px] text-campus-gold" />
                Centennial Marketplace Honor Code
              </h3>
              <ul className="flex flex-col gap-2 text-xs text-on-surface-variant">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-verified-teal shrink-0 mt-0.5" />
                  <span>
                    Only genuine study supplies, equipment, and peer-to-peer services allowed.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-verified-teal shrink-0 mt-0.5" />
                  <span>
                    Barter items in &lsquo;Trade&rsquo; mode must not negotiate supplementary
                    off-platform cash.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-verified-teal shrink-0 mt-0.5" />
                  <span>Meet during regular campus operating hours inside staffed halls.</span>
                </li>
              </ul>
            </div>

            {/* Submission Actions Box */}
            <div className="bg-surface-container-lowest p-6 rounded-xl shadow-md flex flex-col gap-2.5 lg:sticky lg:top-24">
              <button
                type="submit"
                disabled={isPublishing}
                className="w-full h-12 rounded-lg bg-secondary-container hover:bg-secondary-fixed text-primary font-display text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                <Rocket className="w-5 h-5" />
                <span>{isPublishing ? 'Publishing Listing...' : '+ Publish Listing Now'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveAsDraft}
                className="w-full h-11 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bookmark className="w-4 h-4" />
                <span>Save as Draft</span>
              </button>
              <p className="text-[11px] text-center text-on-surface-variant mt-1 leading-snug">
                Listings are instant upon validation and immediately visible across the ColtCart
                campus network.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
