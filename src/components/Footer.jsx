import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    MapPin,
    Phone,
    Mail,
    ArrowRight,
    CheckCircle2,
    Calendar,
    X,
    ShieldCheck,
} from 'lucide-react';
import { FaFacebookF, FaInstagram, FaYoutube, FaXTwitter, FaWhatsapp } from 'react-icons/fa6';
import logoImg from '../assets/logo.png'; // Monogram Logo Asset

// Configurable WhatsApp concierge number (digits only, international format without '+')
const WHATSAPP_NUMBER = import.meta.env.VITE_HOTEL_WHATSAPP || '94771234567';

// Legal & stay policy content shown in the lightweight footer policy modal
const POLICIES = {
    privacy: {
        title: 'Privacy Policy',
        subtitle: 'Guest Data Protection & Discretion',
        points: [
            'Personal details collected during reservations (name, email, phone, and NIC/Passport) are used strictly to confirm and personalize your stay at Serenity Bay Hotel & Resort.',
            'We never sell, rent, or share guest contact information with third-party marketers.',
            'All online reservation records and guest accounts are protected with encrypted session authentication.',
        ],
    },
    terms: {
        title: 'Terms & Conditions',
        subtitle: 'Resort Stay Guidelines',
        points: [
            'Standard check-in begins at 2:00 PM and check-out is at 12:00 PM. Early check-in and late check-out are subject to suite availability.',
            'A valid government-issued photo ID or Passport is required upon arrival for all registered guests.',
            'Rates are quoted in USD with applicable 15% taxes and service charges clearly itemized before final confirmation.',
        ],
    },
    cancellation: {
        title: 'Cancellation Policy',
        subtitle: 'Flexible Direct Booking Guarantee',
        points: [
            'Free cancellation is available up to 24 hours prior to your scheduled check-in date on standard direct bookings.',
            'Cancellations made within 24 hours of arrival or no-shows may incur a one-night stay charge.',
            'To modify dates or cancel an existing reservation, visit My Bookings or contact our 24/7 Reservations Desk.',
        ],
    },
};

/**
 * Footer Component
 * Site-wide 5-star luxury footer for Serenity Bay Hotel & Resort.
 * Features:
 *  - Real React Router navigation links across all resort pages (/rooms, /offers, /reviews, /availability, /my-bookings, etc.)
 *  - Synchronized Mirissa resort contact details, WhatsApp Concierge, & social channels
 *  - Interactive newsletter subscription with instant confirmation feedback
 *  - Interactive Legal & Cancellation Policy modal (no dead hash links)
 *  - Mobile-responsive grid, semantic HTML, and accessibility labels
 */
export default function Footer() {
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);
    const [activePolicy, setActivePolicy] = useState(null);

    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        if (!newsletterEmail.trim()) return;
        setSubscribed(true);
        setNewsletterEmail('');
    };

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        'Hello Serenity Bay Concierge, I would like to inquire about a stay.'
    )}`;

    const selectedPolicy = activePolicy ? POLICIES[activePolicy] : null;

    return (
        <footer
            id="contact"
            className="bg-[#061C2B] text-white pt-16 pb-8 border-t border-[#C9A24B]/30 relative overflow-hidden"
            aria-label="Site Footer"
        >
            {/* Subtle ambient gold glow */}
            <div className="absolute -top-28 -right-28 w-80 h-80 bg-[#C9A24B]/5 rounded-full blur-3xl pointer-events-none" />

            {/* Top Main Footer Layout Grid */}
            <div className="max-w-[1500px] mx-auto px-6 md:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10 relative z-10">

                {/* Column 1: Brand Info, Monogram & Direct Booking CTA (Span 3) */}
                <div className="lg:col-span-3 flex flex-col justify-start">
                    <Link
                        to="/"
                        onClick={scrollToTop}
                        className="flex items-center gap-4 mb-3 group focus:outline-none"
                        aria-label="Serenity Bay Hotel & Resort Homepage"
                    >
                        <img
                            src={logoImg}
                            alt="Serenity Bay Logo Monogram"
                            className="h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                        />
                        <div className="flex flex-col">
                            <span className="font-serif tracking-[0.2em] font-bold text-xl text-[#b8972e] leading-none">
                                SERENITY BAY
                            </span>
                            <span className="text-[10px] tracking-[0.3em] text-white uppercase font-light mt-1">
                                HOTEL &amp; RESORT
                            </span>
                        </div>
                    </Link>

                    {/* Brand Tagline */}
                    <div className="mt-2 pl-1">
                        <div className="w-12 h-[1px] bg-[#C9A24B]/50 mb-3" />
                        <p className="text-[11px] tracking-[0.35em] text-[#C9A24B] uppercase font-light">
                            MORE THAN A STAY
                        </p>
                        <p className="text-xs text-gray-400 font-light mt-2.5 leading-relaxed max-w-xs">
                            Five-star coastal sanctuary on Beach Road, Mirissa — Est. 2014.
                        </p>
                    </div>

                    {/* Quick Check Availability CTA */}
                    <div className="mt-5">
                        <Link
                            to="/availability"
                            onClick={scrollToTop}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C9A24B] to-[#b49147] text-[#061C2B] px-5 py-2.5 rounded-lg text-xs font-extrabold uppercase tracking-wider hover:opacity-95 transition shadow-md"
                        >
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Check Availability</span>
                        </Link>
                    </div>
                </div>

                {/* Column 2: Dual-Column Real Site Navigation Links (Span 3) */}
                <div className="lg:col-span-3">
                    <h3 className="text-xs uppercase tracking-[0.25em] font-semibold text-[#C9A24B] mb-6">
                        EXPLORE RESORT
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-300 font-light">
                        <ul className="space-y-3">
                            <li>
                                <Link to="/" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link to="/rooms" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    Rooms &amp; Suites
                                </Link>
                            </li>
                            <li>
                                <Link to="/facilities" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    Facilities
                                </Link>
                            </li>
                            <li>
                                <Link to="/offers" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    Special Offers
                                </Link>
                            </li>
                            <li>
                                <Link to="/reviews" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    Guest Reviews
                                </Link>
                            </li>
                        </ul>
                        <ul className="space-y-3">
                            <li>
                                <Link to="/about" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link to="/gallery" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    Photo Gallery
                                </Link>
                            </li>
                            <li>
                                <Link to="/my-bookings" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    My Bookings
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    Contact &amp; Map
                                </Link>
                            </li>
                            <li>
                                <Link to="/auth" onClick={scrollToTop} className="hover:text-[#C9A24B] transition duration-300">
                                    Guest Sign In
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Column 3: Contact Info & Social Icons (Span 3) */}
                <div className="lg:col-span-3">
                    <h3 className="text-xs uppercase tracking-[0.25em] font-semibold text-[#C9A24B] mb-6">
                        CONCIERGE &amp; CONTACT
                    </h3>
                    <address className="not-italic">
                        <ul className="space-y-3.5 text-sm text-gray-300 font-light mb-6">
                            <li className="flex items-start gap-3">
                                <MapPin className="w-4 h-4 text-[#C9A24B] shrink-0 mt-0.5" aria-hidden="true" />
                                <span>Beach Road, Mirissa 81740, Sri Lanka</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                                <a href="tel:+94112345678" className="hover:text-[#C9A24B] transition duration-300">
                                    +94 11 234 5678
                                </a>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                                <a
                                    href="mailto:reservations@serenitybay.com"
                                    className="hover:text-[#C9A24B] transition duration-300 truncate"
                                >
                                    reservations@serenitybay.com
                                </a>
                            </li>
                        </ul>
                    </address>

                    {/* Social Media & WhatsApp Concierge Buttons */}
                    <div className="flex items-center gap-3">
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-8 h-8 rounded-full bg-[#C9A24B] text-[#061C2B] flex items-center justify-center hover:bg-[#b49147] transition duration-300 shadow-md cursor-pointer"
                            aria-label="Message us on WhatsApp Concierge"
                            title="WhatsApp Concierge"
                        >
                            <FaWhatsapp className="w-4 h-4" />
                        </a>
                        <a
                            href="https://facebook.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-8 h-8 rounded-full bg-[#C9A24B] text-[#061C2B] flex items-center justify-center hover:bg-[#b49147] transition duration-300 shadow-md cursor-pointer"
                            aria-label="Visit our Facebook page"
                        >
                            <FaFacebookF className="w-3.5 h-3.5" />
                        </a>
                        <a
                            href="https://instagram.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-8 h-8 rounded-full bg-[#C9A24B] text-[#061C2B] flex items-center justify-center hover:bg-[#b49147] transition duration-300 shadow-md cursor-pointer"
                            aria-label="Visit our Instagram profile"
                        >
                            <FaInstagram className="w-4 h-4" />
                        </a>
                        <a
                            href="https://youtube.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-8 h-8 rounded-full bg-[#C9A24B] text-[#061C2B] flex items-center justify-center hover:bg-[#b49147] transition duration-300 shadow-md cursor-pointer"
                            aria-label="Visit our YouTube channel"
                        >
                            <FaYoutube className="w-4 h-4" />
                        </a>
                        <a
                            href="https://x.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-8 h-8 rounded-full bg-[#C9A24B] text-[#061C2B] flex items-center justify-center hover:bg-[#b49147] transition duration-300 shadow-md cursor-pointer"
                            aria-label="Visit our X (Twitter) profile"
                        >
                            <FaXTwitter className="w-3.5 h-3.5" />
                        </a>
                    </div>
                </div>

                {/* Column 4: Newsletter Subscription Form (Span 3) */}
                <div className="lg:col-span-3">
                    <h3 className="text-xs uppercase tracking-[0.25em] font-semibold text-[#C9A24B] mb-3">
                        JOIN OUR NEWSLETTER
                    </h3>
                    <p className="text-xs text-gray-400 font-light mb-5 leading-relaxed">
                        Receive private seasonal offers, coastal dining invitations, and suite privileges.
                    </p>

                    {subscribed ? (
                        <div className="bg-emerald-500/15 border border-emerald-400/30 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-emerald-200">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>
                                Thank you — you&apos;re subscribed to Serenity Bay private offers &amp; updates.
                            </span>
                        </div>
                    ) : (
                        <form onSubmit={handleNewsletterSubmit} className="flex items-center w-full">
                            <input
                                type="email"
                                value={newsletterEmail}
                                onChange={(e) => setNewsletterEmail(e.target.value)}
                                placeholder="Your email address"
                                required
                                aria-label="Email address for newsletter"
                                className="w-full bg-[#fcfbfa] text-[#061C2B] placeholder-gray-500 text-xs px-4 py-3 rounded-l-lg focus:outline-none"
                            />
                            <button
                                type="submit"
                                aria-label="Subscribe to newsletter"
                                className="bg-gradient-to-r from-[#C9A24B] to-[#b49147] text-[#061C2B] px-4 py-3 rounded-r-lg hover:opacity-95 transition duration-300 flex items-center justify-center shrink-0 cursor-pointer"
                            >
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                        </form>
                    )}

                    <p className="text-[10px] text-gray-500 mt-3">
                        Check-in: 2:00 PM · Check-out: 12:00 PM
                    </p>
                </div>

            </div>

            {/* Bottom Bar: Copyright & Interactive Legal Policies */}
            <div className="max-w-[1500px] mx-auto px-6 md:px-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-gray-400 font-light relative z-10">
                <p>© {new Date().getFullYear()} Serenity Bay Hotel &amp; Resort. All rights reserved.</p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                    <button
                        type="button"
                        onClick={() => setActivePolicy('privacy')}
                        className="hover:text-[#C9A24B] transition duration-300 cursor-pointer"
                    >
                        Privacy Policy
                    </button>
                    <span className="text-white/20">|</span>
                    <button
                        type="button"
                        onClick={() => setActivePolicy('terms')}
                        className="hover:text-[#C9A24B] transition duration-300 cursor-pointer"
                    >
                        Terms &amp; Conditions
                    </button>
                    <span className="text-white/20">|</span>
                    <button
                        type="button"
                        onClick={() => setActivePolicy('cancellation')}
                        className="hover:text-[#C9A24B] transition duration-300 cursor-pointer"
                    >
                        Cancellation Policy
                    </button>
                </div>
            </div>

            {/* Lightweight Policy Modal */}
            {selectedPolicy && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedPolicy.title}
                    onClick={() => setActivePolicy(null)}
                    className="fixed inset-0 z-50 bg-[#061C2B]/80 backdrop-blur-sm flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white text-[#061C2B] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#C9A24B]/30 space-y-5"
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C9A24B] block mb-1">
                                    {selectedPolicy.subtitle}
                                </span>
                                <h4 className="font-serif text-2xl text-[#061C2B]">
                                    {selectedPolicy.title}
                                </h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActivePolicy(null)}
                                aria-label="Close policy dialog"
                                className="p-2 rounded-full bg-[#FAF8F5] hover:bg-gray-100 text-[#061C2B] transition cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <ul className="space-y-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
                            {selectedPolicy.points.map((pt, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                    <ShieldCheck className="w-4 h-4 text-[#C9A24B] shrink-0 mt-0.5" aria-hidden="true" />
                                    <span>{pt}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="pt-2 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setActivePolicy(null)}
                                className="bg-gradient-to-r from-[#C9A24B] to-[#b49147] text-[#061C2B] px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider hover:opacity-95 transition cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </footer>
    );
}
