import React, { useEffect, useMemo, useState } from 'react';
import {
  Star,
  ShieldCheck,
  MessageSquareQuote,
  BedDouble,
  PenLine,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { fetchPublicReviews } from '../services/reviewService';
import { applyPageSEO } from '../utils/seo';
import ReviewModal from '../components/ReviewModal';
import RoomsBanner from '../components/RoomsBanner';
import ReviewsPageHero from '../assets/ReviewsPageHero.webp';

const formatStayMonth = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const getInitials = (name) => {
  const parts = String(name || 'VG').trim().split(/\s+/);
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'VG';
};

/**
 * Public Verified Guest Reviews Page (/reviews)
 * - Displays overall rating summary, category breakdown, and star distribution
 * - Filterable by room category, minimum rating, and sort order
 * - Includes Schema.org Hotel + AggregateRating JSON-LD for SEO
 */
export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    total_reviews: 0,
    average_rating: 0,
    avg_cleanliness: 0,
    avg_service: 0,
    avg_location: 0,
    avg_rooms: 0,
    stars_5: 0,
    stars_4: 0,
    stars_3: 0,
    stars_2: 0,
    stars_1: 0,
  });
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [roomId, setRoomId] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [sort, setSort] = useState('newest');

  // Review submission modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadReviews = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPublicReviews({ roomId, rating: ratingFilter, sort });
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      if (data.summary) setSummary(data.summary);
      if (Array.isArray(data.rooms)) setRooms(data.rooms);
    } catch (err) {
      setError(err.message || 'Unable to load guest reviews right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    loadReviews();
  }, [roomId, ratingFilter, sort]);

  // Dynamic SEO & Schema.org AggregateRating JSON-LD
  useEffect(() => {
    const total = Number(summary.total_reviews || 0);
    const avg = Number(summary.average_rating || 0);

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Hotel',
      name: 'Serenity Bay Hotel & Resort',
      url: typeof window !== 'undefined' ? window.location.origin : '',
      ...(total > 0
        ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: avg,
            reviewCount: total,
            bestRating: 5,
            worstRating: 1,
          },
        }
        : {}),
    };

    return applyPageSEO({
      title: 'Verified Guest Reviews',
      description:
        'Read authentic, verified guest reviews and stay ratings for Serenity Bay Hotel & Resort. Discover real experiences across our Ocean Suites, Pool Villas, and coastal hospitality.',
      canonicalPath: '/reviews',
      jsonLd,
    });
  }, [summary.total_reviews, summary.average_rating]);

  const totalCount = Number(summary.total_reviews || 0);
  const avgScore = totalCount > 0 ? Number(summary.average_rating || 0).toFixed(1) : '—';

  const categoryMetrics = useMemo(
    () => [
      { label: 'Cleanliness', score: summary.avg_cleanliness },
      { label: 'Hospitality & Service', score: summary.avg_service },
      { label: 'Location & Views', score: summary.avg_location },
      { label: 'Room Comfort', score: summary.avg_rooms },
    ],
    [summary]
  );

  return (
    <div className="min-h-screen bg-[#F2EFE9] text-gray-800">
      {/* ================= HERO BANNER (MATCHING GALLERY & OFFERS STYLE WITH FLOATING REVEAL) ================= */}
      <header
        className="relative h-[450px] md:h-[600px] bg-cover bg-center flex flex-col justify-center px-6 pt-20 md:px-12 md:pt-28"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(6, 59, 50, 0.88) 0%, rgba(6, 59, 50, 0.55) 45%, rgba(6, 59, 50, 0.18) 75%, rgba(6, 59, 50, 0.05) 95%), url(${ReviewsPageHero})`,
        }}
        role="banner"
        aria-label="Verified Guest Reviews Header"
      >
        {/* Floating upward entrance animation matching site-wide hero sections */}
        <div className="max-w-7xl mx-auto w-full text-left animate-[fadeInUp_1s_ease-out]">
          <span className="text-[#C5A253] tracking-[0.2em] uppercase text-xs font-bold block mb-2">
            100% VERIFIED STAYS · SERENITY BAY
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-normal mb-3 md:mb-4">
            Guest Stories &amp; <span className="italic text-[#C9A24B]">Reviews</span>
          </h1>
          <p className="text-gray-200 text-xs sm:text-sm md:text-base font-light max-w-xl leading-relaxed mb-6">
            Every review is submitted exclusively by guests who have completed a stay at
            Serenity Bay Hotel &amp; Resort.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-[#C9A24B] to-[#b49147] text-[#061C2B] px-6 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider hover:opacity-95 transition shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <PenLine className="w-4 h-4" aria-hidden="true" />
              <span>Write a Verified Review</span>
            </button>

            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-[#C9A24B]/40 text-white px-4 py-2.5 rounded-full text-xs">
              <ShieldCheck className="w-4 h-4 text-[#C9A24B]" aria-hidden="true" />
              <span>{totalCount} Verified Stays</span>
            </div>
          </div>
        </div>
      </header>

      {/* ================= EDITORIAL INTRO HEADING ================= */}
      <section
        className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 md:pt-14 pb-6 text-center"
        aria-label="Guest Reviews Introduction"
      >
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="h-[1px] w-10 bg-[#C9A24B]" />
          <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-[#C9A24B]">
            AUTHENTIC HOSPITALITY
          </p>
          <span className="h-[1px] w-10 bg-[#C9A24B]" />
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#063B32] font-normal mb-3">
          Words From Our Guests
        </h2>
        <p className="mx-auto max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed text-gray-600 font-light">
          Explore verified impressions from travelers who experienced our oceanfront suites, private pool villas, and coastal dining.
        </p>
      </section>

      {/* ================= MAIN CONTENT ================= */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-4 relative z-20 pb-16 space-y-8">
        {/* Rating Summary Card */}
        <section
          className="bg-white rounded-3xl p-5 sm:p-8 shadow-xl border border-[#C9A24B]/30"
          aria-label="Overall Guest Rating Summary"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Overall Score Highlight Box */}
            <div className="lg:col-span-4 bg-[#FAF8F5] rounded-2xl p-5 sm:p-6 border border-[#C9A24B]/20 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#063B32] bg-[#C9A24B]/20 px-2.5 py-1 rounded-full">
                    {Number(summary.average_rating || 0) >= 4.5 ? 'Exceptional Stay' : 'Verified Score'}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-5xl sm:text-6xl text-[#061C2B]">
                    {avgScore}
                  </span>
                  <span className="text-sm text-gray-400 font-medium">/ 5.0</span>
                </div>
                <div className="flex items-center gap-1 mt-2" aria-label={`Average rating ${avgScore} out of 5`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= Math.round(Number(summary.average_rating || 0))
                          ? 'text-[#C9A24B] fill-[#C9A24B]'
                          : 'text-gray-200'
                        }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-gray-500">
                Based on <strong className="text-[#061C2B]">{totalCount}</strong>{' '}
                verified guest {totalCount === 1 ? 'stay' : 'stays'}
              </p>
            </div>

            {/* Category Breakdown */}
            <div className="lg:col-span-4 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Experience Breakdown
              </p>
              {categoryMetrics.map((cat) => {
                const val = Number(cat.score || 0);
                const pct = val > 0 ? Math.min(100, (val / 5) * 100) : 0;
                return (
                  <div key={cat.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-700 font-medium">{cat.label}</span>
                      <span className="font-bold text-[#061C2B]">
                        {val > 0 ? val.toFixed(1) : '—'}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C9A24B] to-[#b49147] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Star Distribution (Click any row to filter by rating) */}
            <div className="lg:col-span-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Rating Distribution
              </p>
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = Number(summary[`stars_${stars}`] || 0);
                const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
                return (
                  <div key={stars} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-semibold text-gray-600">{stars}★</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#063B32] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-gray-500">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Filter Toolbar */}
        <section
          className="bg-[#FAF8F5] rounded-2xl p-4 sm:p-5 shadow-sm border border-[#C9A24B]/30 flex flex-col md:flex-row md:items-center justify-between gap-3"
          aria-label="Filter Guest Reviews"
        >
          <div className="flex items-center justify-between md:justify-start gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#063B32]">
              <SlidersHorizontal className="w-4 h-4 text-[#C9A24B]" aria-hidden="true" />
              <span>Filter Reviews</span>
            </div>
            <span className="text-xs text-gray-500 font-medium">
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:w-auto">
            {/* Room Filter */}
            <select
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              aria-label="Filter by suite or villa"
              className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#061C2B] focus:outline-none focus:border-[#C9A24B] cursor-pointer"
            >
              <option value="">All Suites &amp; Villas</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.room_name}
                </option>
              ))}
            </select>

            {/* Rating Filter */}
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              aria-label="Filter by minimum rating"
              className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#061C2B] focus:outline-none focus:border-[#C9A24B] cursor-pointer"
            >
              <option value="">All Ratings</option>
              <option value="5">5 Stars Only</option>
              <option value="4">4 Stars &amp; Up</option>
              <option value="3">3 Stars &amp; Up</option>
            </select>

            {/* Sort */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort reviews"
              className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#061C2B] focus:outline-none focus:border-[#C9A24B] cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="highest">Highest Rated</option>
            </select>
          </div>
        </section>

        {/* Reviews List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white rounded-3xl p-6 border border-gray-100 animate-pulse space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gray-200" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 bg-gray-200 rounded w-1/3" />
                    <div className="h-3 bg-gray-100 rounded w-1/4" />
                  </div>
                </div>
                <div className="h-4 bg-gray-200 rounded w-2/3" />
                <div className="h-16 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-red-100">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-[#C9A24B]/20 shadow-sm space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FAF8F5] text-[#C9A24B] flex items-center justify-center mx-auto">
              <MessageSquareQuote className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl text-[#061C2B]">
              No Reviews Match Your Filter
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
              {totalCount === 0
                ? 'Be the first verified guest to share your Serenity Bay experience.'
                : 'Try clearing your room or rating filters to explore more guest stories.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {(roomId || ratingFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setRoomId('');
                    setRatingFilter('');
                  }}
                  className="bg-gradient-to-r from-[#C9A24B] to-[#b49147] text-[#061C2B] px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider hover:opacity-95 transition shadow-sm cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-[#C9A24B] to-[#b49147] text-[#061C2B] px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider hover:opacity-95 transition shadow-md cursor-pointer"
              >
                Leave a Review
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl hover:-translate-y-0.5 border border-[#C9A24B]/15 hover:border-[#C9A24B]/45 transition-all duration-300 flex flex-col justify-between gap-4 relative overflow-hidden"
              >
                <div className="space-y-4">
                  {/* Top Row: Guest Info + Verified Stay Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-full bg-[#061C2B] text-[#C9A24B] font-serif text-sm flex items-center justify-center shrink-0 ring-2 ring-[#C9A24B]/30 shadow-sm">
                        {getInitials(review.guest_name)}
                      </div>
                      <div>
                        <h3 className="font-serif text-base sm:text-lg text-[#061C2B] leading-tight">
                          {review.guest_name}
                        </h3>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          {review.guest_country ? `${review.guest_country} · ` : ''}
                          {formatStayMonth(review.check_out || review.created_at)}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full shrink-0">
                      <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                      Verified Stay
                    </span>
                  </div>

                  {/* Rating & Stayed Room Pill */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-1" aria-label={`Rated ${review.overall_rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${star <= review.overall_rating
                              ? 'text-[#C9A24B] fill-[#C9A24B]'
                              : 'text-gray-200'
                            }`}
                        />
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#063B32] bg-[#FAF8F5] border border-[#C9A24B]/25 px-3 py-1 rounded-full">
                      <BedDouble className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                      {review.room_name}
                    </span>
                  </div>

                  {/* Review Headline & Body */}
                  <div>
                    <h4 className="font-serif text-base sm:text-lg text-[#061C2B] mb-1.5">
                      {review.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                      {review.comment}
                    </p>
                  </div>
                </div>

                {/* Hotel Management Reply */}
                {review.admin_reply && (
                  <div className="bg-[#FAF8F5] border-l-2 border-[#C9A24B] rounded-r-2xl p-3.5 sm:p-4 mt-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#061C2B] flex items-center gap-1.5 mb-1">
                      <Sparkles className="w-3 h-3 text-[#C9A24B]" aria-hidden="true" />
                      Response from Serenity Bay Management
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {review.admin_reply}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </main>

      {/* ================= SERENITY EXPERIENCE ROOMS BANNER ================= */}
      <RoomsBanner />

      {/* Review Submission Modal */}
      <ReviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => loadReviews()}
      />

      {/* Keyframe animation for floating hero entrance */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
