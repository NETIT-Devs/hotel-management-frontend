import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  BedDouble,
  Sparkles,
  Tag,
  Compass,
  Calendar,
  FileSearch,
  MessageSquareQuote,
  Phone,
} from 'lucide-react';
import { fetchLiveRooms, fetchLiveOffers } from '../services/publicHotelService';
import { fetchPublicFacilities } from '../services/facilityService';
import {
  formatCurrency,
  getEffectiveRoomNightlyRate,
  getStoredResidency
} from '../utils/currency';

// Static site directory for instant navigation across core resort pages
const SITE_PAGES = [
  {
    id: 'page-rooms',
    title: 'Rooms, Suites & Private Villas',
    subtitle: 'Browse all ocean-view rooms, suites & pool villas',
    path: '/rooms',
    keywords: 'rooms suites villas accommodation stay',
    icon: BedDouble,
  },
  {
    id: 'page-offers',
    title: 'Exclusive Offers & Packages',
    subtitle: 'Seasonal discounts, romantic escapes & extended stays',
    path: '/offers',
    keywords: 'offers deals packages discounts promotions',
    icon: Tag,
  },
  {
    id: 'page-facilities',
    title: 'Resort Facilities & Spa',
    subtitle: 'Ayurveda spa, infinity pool, fine dining & concierge',
    path: '/facilities',
    keywords: 'facilities spa dining pool yoga wellness',
    icon: Sparkles,
  },
  {
    id: 'page-availability',
    title: 'Check Live Room Availability',
    subtitle: 'Verify real-time dates, resident rates & instant stay totals',
    path: '/availability',
    keywords: 'availability book dates check rates reservation',
    icon: Calendar,
  },
  {
    id: 'page-my-bookings',
    title: 'My Bookings & Guest Lookup',
    subtitle: 'Track reservations, view receipts & leave verified reviews',
    path: '/my-bookings',
    keywords: 'my bookings lookup track reservation receipt cancel',
    icon: FileSearch,
  },
  {
    id: 'page-reviews',
    title: 'Verified Guest Reviews',
    subtitle: 'Authentic guest ratings and stories from completed stays',
    path: '/reviews',
    keywords: 'reviews testimonials ratings feedback guest stories',
    icon: MessageSquareQuote,
  },
  {
    id: 'page-gallery',
    title: 'Resort Photo Gallery',
    subtitle: 'Explore luxury villas, infinity pools & twilight dining terraces',
    path: '/gallery',
    keywords: 'gallery photos pictures images resort views',
    icon: Compass,
  },
  {
    id: 'page-about',
    title: 'About Serenity Bay',
    subtitle: 'Our coastal heritage, philosophy & 5-star hospitality',
    path: '/about',
    keywords: 'about us story heritage hotel resort',
    icon: Compass,
  },
  {
    id: 'page-contact',
    title: 'Contact & 24/7 Concierge',
    subtitle: 'Reach our private concierge team for bespoke arrangements',
    path: '/contact',
    keywords: 'contact concierge phone email location directions',
    icon: Phone,
  },
];

// Popular quick-discovery search terms shown before typing
const POPULAR_SEARCHES = [
  'Ocean View',
  'Private Pool',
  'Suite',
  'Spa',
  'Honeymoon',
  'Reviews',
];

/**
 * Luxury Command-Palette Search Modal (Ctrl+K / Cmd+K or Navbar Search Icon)
 * - Fetches live Rooms, Special Offers, and Facilities once on first open
 * - Filters results instantaneously across all resort categories
 * - Supports full keyboard navigation (ArrowUp, ArrowDown, Enter, Escape)
 */
export default function SearchModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [query, setQuery] = useState('');
  const [rooms, setRooms] = useState([]);
  const [offers, setOffers] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [residency, setResidency] = useState(getStoredResidency);

  // Fetch live resort data once on first modal open and cache in component state
  useEffect(() => {
    if (!isOpen) return;
    setResidency(getStoredResidency());

    // Focus search input cleanly on open
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    if (!dataLoaded) {
      let cancelled = false;
      setLoading(true);
      Promise.all([
        fetchLiveRooms().catch(() => []),
        fetchLiveOffers().catch(() => []),
        fetchPublicFacilities().catch(() => []),
      ])
        .then(([roomsRes, offersRes, facilitiesRes]) => {
          if (cancelled) return;
          setRooms(Array.isArray(roomsRes) ? roomsRes : []);
          setOffers(Array.isArray(offersRes) ? offersRes : []);
          setFacilities(Array.isArray(facilitiesRes) ? facilitiesRes : []);
          setDataLoaded(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });

      return () => {
        cancelled = true;
        clearTimeout(focusTimer);
      };
    }

    return () => clearTimeout(focusTimer);
  }, [isOpen, dataLoaded]);

  // Reset search query & highlight index when modal closes
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [isOpen]);

  // Lock background page scroll & handle Escape globally while modal is open
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onGlobalEsc = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onGlobalEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onGlobalEsc);
    };
  }, [isOpen, onClose]);

  // Compute categorized live search matches
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { rooms: [], offers: [], facilities: [], pages: [], flat: [] };
    }

    const matchedRooms = rooms
      .filter((r) =>
        [
          r.title,
          r.category,
          r.view,
          r.description,
          r.allowedPackage,
          ...(Array.isArray(r.amenities) ? r.amenities : []),
        ]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      )
      .slice(0, 4)
      .map((r) => ({
        key: `room-${r.id}`,
        type: 'room',
        title: r.title,
        subtitle: `${r.view || 'Ocean View'} · Up to ${r.capacity || 2} Guests`,
        badge: `${formatCurrency(getEffectiveRoomNightlyRate(r, residency), residency)}/night`,
        image: r.image || r.images?.[0],
        path: `/rooms/${r.id}`,
      }));

    const matchedOffers = offers
      .filter((o) =>
        [o.title, o.subtitle, o.description, o.discount, o.room_name]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      )
      .slice(0, 3)
      .map((o) => ({
        key: `offer-${o.id}`,
        type: 'offer',
        title: o.title,
        subtitle: o.subtitle || o.description,
        badge: o.discount || 'SPECIAL OFFER',
        image: o.image || o.images?.[0],
        path: `/offers/${o.id}`,
      }));

    const matchedFacilities = facilities
      .filter((f) =>
        [f.name, f.title, f.category, f.description, f.tagline]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      )
      .slice(0, 3)
      .map((f) => ({
        key: `facility-${f.id || f.name}`,
        type: 'facility',
        title: f.name || f.title,
        subtitle: f.tagline || f.category || 'Luxury Resort Experience',
        badge: f.category || 'Facility',
        image: f.image_url || f.image,
        path: '/facilities',
      }));

    const matchedPages = SITE_PAGES.filter((p) =>
      [p.title, p.subtitle, p.keywords].some((field) =>
        field.toLowerCase().includes(q)
      )
    )
      .slice(0, 4)
      .map((p) => ({
        key: p.id,
        type: 'page',
        title: p.title,
        subtitle: p.subtitle,
        path: p.path,
        icon: p.icon,
      }));

    const flat = [
      ...matchedRooms,
      ...matchedOffers,
      ...matchedFacilities,
      ...matchedPages,
    ];

    return {
      rooms: matchedRooms,
      offers: matchedOffers,
      facilities: matchedFacilities,
      pages: matchedPages,
      flat,
    };
  }, [query, rooms, offers, facilities, residency]);

  // Reset active highlight when query changes
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleNavigate = (path, state) => {
    onClose();
    navigate(path, state ? { state } : undefined);
    window.scrollTo(0, 0);
  };

  // Keyboard navigation (Escape, ArrowUp, ArrowDown, Enter)
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (results.flat.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.flat.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.flat.length) % results.flat.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results.flat[activeIndex];
      if (target) handleNavigate(target.path);
    }
  };

  if (!isOpen) return null;

  const hasQuery = query.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#061C2B]/75 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 pt-14 sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Search Serenity Bay Resort"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#C9A24B]/35 overflow-hidden flex flex-col max-h-[82vh]"
        onKeyDown={handleKeyDown}
      >
        {/* Top Search Input Bar */}
        <div className="flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-gray-100 bg-[#FAF8F5]">
          <Search className="w-5 h-5 text-[#C9A24B] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search suites, spa rituals, offers, or pages..."
            aria-label="Search suites, spa rituals, offers, or pages"
            className="w-full bg-transparent text-sm sm:text-base text-[#061C2B] placeholder-gray-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="text-xs font-semibold text-gray-400 hover:text-[#061C2B] px-2 py-1 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="w-8 h-8 rounded-full bg-gray-200/70 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Results / Discovery Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* STATE A: Quick Discovery (Empty Query) */}
          {!hasQuery && (
            <>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-3">
                  Popular Searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#C9A24B]/20 border border-[#C9A24B]/35 text-xs font-semibold text-[#061C2B] transition cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-3">
                  Quick Actions
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleNavigate('/availability')}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#063B32] text-white hover:opacity-95 transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-[#C9A24B] shrink-0" />
                      <div>
                        <p className="text-xs font-bold">Check Room Availability</p>
                        <p className="text-[10.5px] text-gray-300">Live rates &amp; dates</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#C9A24B]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavigate('/my-bookings')}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#C9A24B]/35 text-[#061C2B] hover:bg-[#C9A24B]/10 transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <FileSearch className="w-4 h-4 text-[#C9A24B] shrink-0" />
                      <div>
                        <p className="text-xs font-bold">Find My Booking</p>
                        <p className="text-[10.5px] text-gray-500">Guest lookup &amp; reviews</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#C9A24B]" />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* STATE B: Live Filtered Results */}
          {hasQuery && loading && (
            <p className="text-xs text-gray-500 text-center py-6">
              Searching Serenity Bay directory...
            </p>
          )}

          {hasQuery && !loading && results.flat.length > 0 && (
            <div className="space-y-5" role="listbox" aria-label="Search Results">
              {/* Rooms & Suites */}
              {results.rooms.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2 flex items-center gap-1.5">
                    <BedDouble className="w-3.5 h-3.5 text-[#C9A24B]" />
                    Rooms &amp; Suites
                  </p>
                  <div className="space-y-1.5">
                    {results.rooms.map((item) => {
                      const idx = results.flat.findIndex((f) => f.key === item.key);
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleNavigate(item.path)}
                          className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl text-left transition cursor-pointer ${
                            isActive
                              ? 'bg-[#FCF9F2] ring-1 ring-[#C9A24B]'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-12 h-12 rounded-xl object-cover shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#061C2B] truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-gray-500 truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-bold text-[#063B32] bg-[#C9A24B]/20 px-2.5 py-1 rounded-lg">
                              {item.badge}
                            </span>
                            <ArrowRight className="w-4 h-4 text-[#C9A24B]" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Special Offers */}
              {results.offers.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#C9A24B]" />
                    Special Offers
                  </p>
                  <div className="space-y-1.5">
                    {results.offers.map((item) => {
                      const idx = results.flat.findIndex((f) => f.key === item.key);
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleNavigate(item.path)}
                          className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl text-left transition cursor-pointer ${
                            isActive
                              ? 'bg-[#FCF9F2] ring-1 ring-[#C9A24B]'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-11 h-11 rounded-xl object-cover shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#061C2B] truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-gray-500 truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-extrabold uppercase bg-[#C9A24B] text-[#061C2B] px-2.5 py-1 rounded-full shrink-0">
                            {item.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Facilities & Experiences */}
              {results.facilities.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C9A24B]" />
                    Facilities &amp; Experiences
                  </p>
                  <div className="space-y-1.5">
                    {results.facilities.map((item) => {
                      const idx = results.flat.findIndex((f) => f.key === item.key);
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleNavigate(item.path)}
                          className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl text-left transition cursor-pointer ${
                            isActive
                              ? 'bg-[#FCF9F2] ring-1 ring-[#C9A24B]'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-11 h-11 rounded-xl object-cover shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#061C2B] truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-gray-500 truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#C9A24B] shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Site Pages */}
              {results.pages.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#C9A24B]" />
                    Pages
                  </p>
                  <div className="space-y-1">
                    {results.pages.map((item) => {
                      const idx = results.flat.findIndex((f) => f.key === item.key);
                      const isActive = idx === activeIndex;
                      const Icon = item.icon || Compass;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleNavigate(item.path)}
                          className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl text-left transition cursor-pointer ${
                            isActive
                              ? 'bg-[#FCF9F2] ring-1 ring-[#C9A24B]'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Icon className="w-4 h-4 text-[#C9A24B] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-[#061C2B] truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-gray-500 truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STATE C: No Results Fallback */}
          {hasQuery && !loading && results.flat.length === 0 && (
            <div className="text-center py-6 space-y-4">
              <p className="font-serif text-xl text-[#061C2B]">
                No exact matches for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Explore all our luxury suites or reach our 24/7 concierge team for personalized assistance.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleNavigate('/rooms')}
                  className="bg-gradient-to-r from-[#C9A24B] to-[#b49147] text-[#061C2B] px-5 py-2.5 rounded-xl text-xs font-bold hover:opacity-95 transition shadow-sm cursor-pointer"
                >
                  Browse All Rooms &amp; Suites
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('/contact')}
                  className="bg-[#063B32] text-[#C9A24B] px-5 py-2.5 rounded-xl text-xs font-bold hover:opacity-95 transition cursor-pointer"
                >
                  Contact Concierge
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Keyboard Hints (Desktop) */}
        <div className="hidden sm:flex items-center justify-between px-6 py-2.5 bg-[#FAF8F5] border-t border-gray-100 text-[10.5px] text-gray-400">
          <span>
            Use <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-gray-600">↑</kbd>{' '}
            <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-gray-600">↓</kbd> to navigate,{' '}
            <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-gray-600">Enter</kbd> to select
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-gray-600">Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
}
