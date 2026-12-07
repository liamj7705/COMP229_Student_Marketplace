import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { AppView, CampusId, ListingCategory } from '../types';
import { BRAND_LOGO_URL } from '../data/mockListings';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onSelectCampus: (campus: CampusId) => void;
  onSelectCategory: (category: ListingCategory | 'All') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onSelectCampus,
  onSelectCategory,
}) => {
  const [logoError, setLogoError] = useState(false);

  return (
    <footer className="w-full bg-surface-container-low mt-12 border-t border-outline-variant/30">
      <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          <div className="lg:col-span-2 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              {!logoError ? (
                <img
                  src={BRAND_LOGO_URL}
                  alt="ColtCart Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-7 w-auto object-contain"
                />
              ) : (
                <div className="w-7 h-7 rounded bg-primary text-secondary-container flex items-center justify-center font-display font-bold text-xs">
                  CC
                </div>
              )}
              <span className="font-display text-[20px] text-primary font-bold">
                Colt<span className="text-verified-teal">Cart</span>
              </span>
            </div>
            <p className="text-sm text-on-surface-variant max-w-sm leading-relaxed">
              The verified student-to-student marketplace exclusively for Centennial College. Secure
              campus exchanges, peer-evaluated textbooks, and collegiate community gear.
            </p>
            <p className="text-sm font-semibold text-verified-teal max-w-sm leading-relaxed">
              New: ColtCart now supports buying, selling, renting and trading across all five
              Centennial campuses.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-verified-teal/10 text-verified-teal text-xs font-semibold">
                <Shield className="w-4 h-4" />
                <span>SSO Protected Transactions</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm text-primary font-bold mb-3">Centennial Campuses</h4>
            <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
              {(
                [
                  { id: 'progress', label: 'Progress Campus (Main Hub)' },
                  { id: 'ashtonbee', label: 'Ashtonbee Campus' },
                  { id: 'morningside', label: 'Morningside Campus' },
                  { id: 'sac', label: 'Story Arts Centre (SAC)' },
                  { id: 'downsview', label: 'Downsview Aerospace' },
                ] as { id: CampusId; label: string }[]
              ).map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCampus(c.id);
                      onNavigate('marketplace');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-primary transition-colors text-left cursor-pointer"
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm text-primary font-bold mb-3">Student Marketplace</h4>
            <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
              {(
                [
                  { cat: 'Textbooks', label: 'Textbooks & Course Notes' },
                  { cat: 'Electronics', label: 'Laptops & Tech Supplies' },
                  { cat: 'Clothing', label: 'Uniforms & Lab Coats' },
                  { cat: 'Furniture', label: 'Dorm & Study Furniture' },
                  { cat: 'Services', label: 'Peer Tutoring & Services' },
                ] as { cat: ListingCategory; label: string }[]
              ).map((item) => (
                <li key={item.cat}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(item.cat);
                      onNavigate('marketplace');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-primary transition-colors text-left cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm text-primary font-bold mb-3">Safety &amp; Policies</h4>
            <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('safe-zones')}
                  className="hover:text-primary transition-colors text-left cursor-pointer"
                >
                  Designated Safe Meetup Spots
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('safe-zones')}
                  className="hover:text-primary transition-colors text-left cursor-pointer"
                >
                  Campus Security Contacts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('how-it-works')}
                  className="hover:text-primary transition-colors text-left cursor-pointer"
                >
                  Centennial Honor Code
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('how-it-works')}
                  className="hover:text-primary transition-colors text-left cursor-pointer"
                >
                  Prohibited Items Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('auth')}
                  className="hover:text-primary transition-colors text-left cursor-pointer"
                >
                  Student Verification Portal
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-on-surface-variant text-xs">
          <p>
            © 2025 ColtCart. Designed for students of Centennial College. All collegiate identities
            authenticated via myCentennial.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('how-it-works')}
              className="hover:text-primary cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => onNavigate('safe-zones')}
              className="hover:text-primary cursor-pointer"
            >
              Privacy Standards
            </button>
            <button
              type="button"
              onClick={() => onNavigate('how-it-works')}
              className="hover:text-primary cursor-pointer"
            >
              Student Accessibility
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
