import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { Listing, OfferInquiry, StudentUser } from '../types';
import { SAFE_ZONES } from '../data/mockListings';
import { apiGetListingById } from '../services/api';
import { ResilientImage } from './ResilientImage';

interface ListingDetailModalProps {
  listing: Listing | null;
  currentUser?: StudentUser | null;
  isFavorite: boolean;
  onToggleFavorite: (listingId: string) => void;
  onClose: () => void;
  onSubmitInquiry: (inquiry: OfferInquiry) => void;
  onMarkSold?: (listing: Listing) => void;
  onDeleteListing?: (listingId: string) => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  currentUser,
  isFavorite,
  onToggleFavorite,
  onClose,
  onSubmitInquiry,
  onMarkSold,
  onDeleteListing,
}) => {
  const [detailedListing, setDetailedListing] = useState<Listing | null>(listing);
  const [offerPrice, setOfferPrice] = useState(listing ? String(listing.price) : '');
  const [tradeItem, setTradeItem] = useState('');
  const [meetupZone, setMeetupZone] = useState(
    listing
      ? SAFE_ZONES.find((z) => z.id === listing.campus)?.station || SAFE_ZONES[0].station
      : SAFE_ZONES[0].station
  );
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setDetailedListing(listing);
    if (!listing) return;
    let cancelled = false;
    apiGetListingById(listing.id)
      .then((fresh) => {
        if (!cancelled) setDetailedListing(fresh);
      })
      .catch(() => {
        // keep existing listing snapshot if detail fetch fails
      });
    return () => {
      cancelled = true;
    };
  }, [listing]);

  const active = detailedListing || listing;
  if (!listing || !active) return null;

  const canManage =
    Boolean(currentUser) &&
    (currentUser?.role === 'admin' ||
      (active.sellerId ? currentUser?.id === active.sellerId : false));

  const campusZone = SAFE_ZONES.find((z) => z.id === active.campus) || SAFE_ZONES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inquiry: OfferInquiry = {
      id: `inq-${Date.now()}`,
      listingId: active.id,
      listingTitle: active.title,
      sellerName: active.sellerName,
      type: active.type,
      proposedPrice:
        active.type === 'trade' ? undefined : parseFloat(offerPrice) || active.price,
      tradeItem: active.type === 'trade' ? tradeItem.trim() : undefined,
      meetupZone: `${campusZone.name} — ${meetupZone}`,
      message:
        message.trim() ||
        `Hi ${active.sellerName}, I'm interested in "${active.title}" and can meet at ${campusZone.name}.`,
      createdAt: 'Just now',
      status: active.type === 'service' ? 'Scheduled' : 'Pending Peer Reply',
    };
    onSubmitInquiry(inquiry);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-4xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-12 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Media & Details Column */}
        <div className="md:col-span-6 bg-surface-container-low flex flex-col">
          <div className="relative h-64 md:h-72 bg-surface-container">
            <ResilientImage
              src={listing.imageUrl}
              alt={listing.imageAlt}
              fallbackLabel={listing.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 flex gap-1.5">
              <span className="px-2.5 py-1 rounded bg-primary text-on-primary text-xs font-bold uppercase tracking-wider shadow-sm">
                {listing.type}
              </span>
              <span className="px-2.5 py-1 rounded bg-surface/90 text-primary text-xs font-semibold shadow-sm">
                {listing.conditionLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onToggleFavorite(listing.id)}
              aria-label="Toggle favorite"
              className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-surface/90 flex items-center justify-center shadow-sm cursor-pointer ${
                isFavorite ? 'text-danger-alert' : 'text-outline hover:text-danger-alert'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                {listing.type === 'trade' ? (
                  <span className="font-display text-2xl font-extrabold text-campus-gold">
                    Trade Exchange
                  </span>
                ) : (
                  <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                    CA$ {listing.price}{' '}
                    <span className="text-xs font-normal text-outline">
                      {listing.priceUnit === 'fixed' ? 'fixed' : `/ ${listing.priceUnit}`}
                    </span>
                  </span>
                )}
                <span className="text-xs text-outline">{listing.postedAgo}</span>
              </div>

              <h2 className="font-display text-xl font-bold text-on-surface leading-snug">
                {listing.title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-on-surface-variant">
                <span>{listing.category}</span>
                {listing.courseCode && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-primary">
                      Course {listing.courseCode}
                    </span>
                  </>
                )}
                {listing.isbn && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">ISBN {listing.isbn}</span>
                  </>
                )}
              </div>

              <p className="text-sm text-on-surface-variant mt-3 leading-relaxed">
                {listing.description}
              </p>

              {listing.type === 'trade' && listing.tradeFor && (
                <div className="mt-3 p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/40">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-outline">
                    Looking to Trade For
                  </div>
                  <div className="text-sm font-semibold text-primary mt-0.5">
                    {listing.tradeFor}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-outline-variant/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-full font-bold flex items-center justify-center text-xs ${listing.sellerAvatarBg} ${listing.sellerAvatarText}`}
                >
                  {listing.sellerInitials}
                </div>
                <div>
                  <div className="text-sm font-bold text-on-surface flex items-center gap-1">
                    {listing.sellerName}
                    <CheckCircle2 className="w-3.5 h-3.5 text-verified-teal" />
                  </div>
                  <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
                    <span>{active.sellerProgram}</span>
                    {active.sellerRating && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-verified-teal font-semibold">
                          <Star className="w-3 h-3 fill-current" />
                          {active.sellerRating}
                        </span>
                      </>
                    )}
                  </div>
                  {active.sellerEmail && (
                    <div className="text-[11px] text-outline mt-0.5">{active.sellerEmail}</div>
                  )}
                </div>
              </div>
              {canManage && (
                <div className="flex items-center gap-3">
                  {onMarkSold && active.status === 'available' && (
                    <button
                      type="button"
                      onClick={() => onMarkSold(active)}
                      className="text-xs font-semibold text-outline hover:text-primary underline cursor-pointer"
                    >
                      {active.type === 'rent'
                        ? 'Mark Rented'
                        : active.type === 'trade'
                        ? 'Mark Traded'
                        : 'Mark Sold'}
                    </button>
                  )}
                  {onDeleteListing && (
                    <button
                      type="button"
                      onClick={() => onDeleteListing(active.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-danger-alert hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Transaction / Meetup Form Column */}
        <div className="md:col-span-6 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-verified-teal">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Campus Safe Exchange</span>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-surface-container-low flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {listing.status === 'sold' ? (
              <div className="p-5 rounded-xl bg-surface-container-low text-center my-6">
                <CheckCircle2 className="w-10 h-10 text-verified-teal mx-auto mb-2" />
                <h3 className="font-display text-lg font-bold text-primary">
                  Exchange Completed
                </h3>
                <p className="text-xs text-on-surface-variant mt-1">
                  This peer listing has already been fulfilled at {listing.campusLabel}.
                </p>
              </div>
            ) : submitted ? (
              <div className="p-5 rounded-xl bg-verified-teal/10 text-center my-4 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-verified-teal mx-auto" />
                <h3 className="font-display text-lg font-bold text-primary">
                  {listing.type === 'trade'
                    ? 'Trade Proposal Sent!'
                    : listing.type === 'service'
                    ? 'Session Request Sent!'
                    : 'Offer Sent to Peer!'}
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {listing.sellerName} has been notified via myCentennial inbox. Recommended meetup
                  checkpoint: <strong>{campusZone.name}</strong> ({meetupZone}).
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors cursor-pointer"
                >
                  Return to Listings
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-primary">
                    {listing.ctaLabel} — {listing.sellerName}
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Propose terms and confirm a staffed Centennial Safe Meetup Zone.
                  </p>
                </div>

                {listing.type === 'trade' ? (
                  <div>
                    <label
                      htmlFor="modalTradeItem"
                      className="block text-xs font-bold text-on-surface mb-1"
                    >
                      Item / Service You Are Offering in Trade
                    </label>
                    <input
                      id="modalTradeItem"
                      type="text"
                      required
                      value={tradeItem}
                      onChange={(e) => setTradeItem(e.target.value)}
                      placeholder={listing.tradeFor || 'Describe your trade item'}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="modalOfferPrice"
                      className="block text-xs font-bold text-on-surface mb-1"
                    >
                      {listing.type === 'service'
                        ? 'Confirmed Hourly Rate (CAD)'
                        : listing.type === 'rent'
                        ? 'Rental Offer (CAD)'
                        : 'Your Offer (CAD)'}
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-sm font-bold text-primary">CA$</span>
                      <input
                        id="modalOfferPrice"
                        type="number"
                        min={0}
                        step="1"
                        value={offerPrice}
                        onChange={(e) => setOfferPrice(e.target.value)}
                        className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-surface-container-low font-display text-lg font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary tabular-nums"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="modalMeetupZone"
                    className="block text-xs font-bold text-on-surface mb-1"
                  >
                    Preferred Safe Meetup Station ({campusZone.name})
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 absolute left-3 top-3 text-verified-teal" />
                    <select
                      id="modalMeetupZone"
                      value={meetupZone}
                      onChange={(e) => setMeetupZone(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                    >
                      <option value={campusZone.station}>{campusZone.station}</option>
                      {SAFE_ZONES.filter((z) => z.id !== campusZone.id).map((z) => (
                        <option key={z.id} value={z.station}>
                          {z.name} — {z.station}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="modalMsg"
                    className="block text-xs font-bold text-on-surface mb-1"
                  >
                    Message to {listing.sellerName}
                  </label>
                  <div className="relative">
                    <MessageSquare className="w-4 h-4 absolute left-3 top-3 text-outline" />
                    <textarea
                      id="modalMsg"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={`Hi ${listing.sellerName}, is this still available? I have class at ${campusZone.shortName} tomorrow afternoon.`}
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-lg bg-secondary-container hover:bg-secondary-fixed text-primary font-display text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Verified Peer Request</span>
                </button>
              </form>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-surface-container text-[11px] text-outline flex items-center justify-between">
            <span>Monitored Security Ext: {campusZone.securityExt}</span>
            <span>0% ColtCart Platform Fee</span>
          </div>
        </div>
      </div>
    </div>
  );
};
