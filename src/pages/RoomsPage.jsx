import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, SlidersHorizontal, Users, Bed, ArrowRight, LayoutGrid, List, ChevronDown, X, Waves, Wifi, Wind, DoorOpen, Utensils, Sparkles, Maximize2, Eye, Building2, Castle, BedDouble, Check, Filter, Globe, MapPin } from 'lucide-react';
import { ROOMS_DATA } from '../constants/hotelData';
import { fetchLiveRooms } from '../services/publicHotelService';
import { applyPageSEO } from '../utils/seo';
import {
    formatCurrency,
    getEffectiveRoomNightlyRate,
    getStoredResidency,
    setStoredResidency
} from '../utils/currency';
import BookingBar from '../components/BookingBar';
import RoomsBanner from '../components/RoomsBanner';
import roomsPageHero from '../assets/roomsPageHero.webp';

/**
 * Amenity Icons Mapping Object
 * Maps room amenity strings to corresponding Lucide icons for visual representation.
 */
const amenityIcons = {
    'Ocean View': Waves,
    'Garden View': Sparkles,
    'Private Pool': Waves,
    'Free Wi-Fi': Wifi,
    'Air Conditioning': Wind,
    Balcony: DoorOpen,
    'In-room Dining': Utensils,
    'Breakfast Included': Utensils,
    'Living Area': Sparkles,
    Terrace: DoorOpen
};

const viewIcons = {
    'Ocean View': Waves,
    'Pool View': Waves,
    'Garden View': Sparkles
};

export default function RoomsPage() {
    const navigate = useNavigate();
    const [roomsList, setRoomsList] = useState(ROOMS_DATA);
    const [residency, setResidency] = useState(getStoredResidency);
    const [maxPrice, setMaxPrice] = useState(1000);

    useEffect(() => {
        applyPageSEO({
            title: 'Luxury Rooms, Suites & Villas',
            description:
                'Explore ocean-view rooms, private pool villas, and family suites at Serenity Bay Hotel & Resort with Resident (LKR) and Non-Resident (USD) rates.',
            path: '/rooms'
        });

        fetchLiveRooms().then((liveRooms) => {
            if (liveRooms?.length) {
                setRoomsList(liveRooms);
                const activeRes = getStoredResidency();
                const prices = liveRooms.map((r) => getEffectiveRoomNightlyRate(r, activeRes)).filter((p) => p > 0);
                if (prices.length) {
                    setMaxPrice(Math.max(...prices));
                }
            }
        });

        const handleResidencySync = (e) => {
            const nextRes = e?.detail || getStoredResidency();
            setResidency(nextRes);
        };
        window.addEventListener('residencyChange', handleResidencySync);
        return () => window.removeEventListener('residencyChange', handleResidencySync);
    }, []);

    // Keep maxPrice aligned with the active residency's highest room rate whenever rooms or residency change
    useEffect(() => {
        const prices = roomsList.map((r) => getEffectiveRoomNightlyRate(r, residency)).filter((p) => p > 0);
        if (prices.length) {
            setMaxPrice(Math.max(...prices));
        }
    }, [roomsList, residency]);

    const handleResidencyToggle = (nextResidency) => {
        setResidency(nextResidency);
        setStoredResidency(nextResidency);
        const nextPrices = roomsList.map((r) => getEffectiveRoomNightlyRate(r, nextResidency)).filter((p) => p > 0);
        if (nextPrices.length) {
            setMaxPrice(Math.max(...nextPrices));
        }
    };

    const roomCategories = useMemo(() => [...new Set(roomsList.map((r) => r.category).filter(Boolean))], [roomsList]);
    const roomViews = useMemo(() => [...new Set(roomsList.map((r) => r.view).filter(Boolean))], [roomsList]);
    const bedTypes = useMemo(() => [...new Set(roomsList.map((r) => r.bed).filter(Boolean))], [roomsList]);
    const roomAmenities = useMemo(() => [...new Set(roomsList.flatMap((r) => r.amenities || []))], [roomsList]);
    const roomPrices = useMemo(
        () => roomsList.map((r) => getEffectiveRoomNightlyRate(r, residency)).filter((p) => p > 0),
        [roomsList, residency]
    );
    const minRoomPrice = useMemo(() => (roomPrices.length ? Math.min(...roomPrices) : 0), [roomPrices]);
    const maxRoomPrice = useMemo(() => (roomPrices.length ? Math.max(...roomPrices) : 1000), [roomPrices]);

    // Filter and UI layout state variables
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedViews, setSelectedViews] = useState([]);
    const [selectedBeds, setSelectedBeds] = useState([]);
    const [selectedAmenities, setSelectedAmenities] = useState([]);
    const [sortBy, setSortBy] = useState('Popular');
    const [viewMode, setViewMode] = useState('grid');
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false); // Controls mobile filter drawer visibility

    // Interactive states for each room (Active image index & Video modal state)
    const [activeImageIndices, setActiveImageIndices] = useState({});
    const [activeVideoUrl, setActiveVideoUrl] = useState(null);

    // Handle thumbnail image click to switch main room image dynamically
    const handleThumbnailClick = (roomId, imgIndex) => {
        setActiveImageIndices(prev => ({
            ...prev,
            [roomId]: imgIndex
        }));
    };

    // Helper function to toggle individual filter values in arrays
    const toggleFilterValue = (setter, value) => {
        setter(currentValues => currentValues.includes(value)
            ? currentValues.filter(currentValue => currentValue !== value)
            : [...currentValues, value]);
    };

    // Helper function to handle filter changes including 'All' reset logic
    const handleFilterChange = (setter, value) => {
        if (value === 'All') {
            setter([]);
            return;
        }
        toggleFilterValue(setter, value);
    };

    // Comprehensive filter logic based on user selections and pricing boundaries
    const filteredRooms = roomsList.filter(room => {
        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(room.category);
        const matchesView = selectedViews.length === 0 || selectedViews.includes(room.view);
        const matchesBed = selectedBeds.length === 0 || selectedBeds.includes(room.bed);
        const matchesAmenity = selectedAmenities.length === 0
            || selectedAmenities.every(amenity => room.amenities?.includes(amenity));
        const price = getEffectiveRoomNightlyRate(room, residency);
        return matchesCategory && matchesView && matchesBed && matchesAmenity && price >= minRoomPrice && price <= maxPrice;
    });

    // Sorting logic for filtered room listings
    const sortedRooms = [...filteredRooms].sort((a, b) => {
        const priceA = getEffectiveRoomNightlyRate(a, residency);
        const priceB = getEffectiveRoomNightlyRate(b, residency);
        if (sortBy === 'Price: Low to High') return priceA - priceB;
        if (sortBy === 'Price: High to Low') return priceB - priceA;
        return 0;
    });

    return (
        <div className="min-h-screen bg-[#F8F5F0] text-[#061C2B] relative overflow-x-hidden">

            {/* SEO & Semantic Head Metadata Container */}
            <div className="sr-only">
                <h1>Luxury Hotel Rooms, Suites &amp; Private Villas in Sri Lanka | Serenity Bay</h1>
                <p>Explore luxury accommodation at Serenity Bay Resort. Book ocean-view suites, garden villas, and premium rooms with best rate guarantees.</p>
            </div>

            {/* Hero Section with Smooth Fade-In & Slide-Up Animation */}
            <div
                className="relative h-[450px] md:h-[600px] bg-cover bg-center flex flex-col justify-center px-6 pt-20 md:px-12 md:pt-28"
                style={{ backgroundImage: `linear-gradient(to right, rgba(6, 59, 50, 0.85) 0%, rgba(6, 59, 50, 0.45) 40%, rgba(6, 59, 50, 0.1) 70%, rgba(6, 59, 50, 0) 90%), url(${roomsPageHero})` }}
            >
                <div className="max-w-7xl mx-auto w-full text-left animate-[fadeInUp_1s_ease-out]">
                    <span className="text-[#C5A253] tracking-[0.2em] uppercase text-xs font-bold block mb-2">
                        LUXURY STAYS / ROOMS &amp; SUITES
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-normal mb-3 md:mb-4">
                        Discover Our<br />
                        Rooms &amp; <span className="italic text-[#C9A24B]">Suites</span>
                    </h1>
                    <p className="text-gray-200 text-xs sm:text-sm md:text-base font-light max-w-xl leading-relaxed">
                        Elegant spaces, breathtaking views, unforgettable stays.<br />
                        Your perfect stay awaits.
                    </p>
                </div>
            </div>

            {/* Booking Bar Component Integration */}
            <div className="w-full max-w-[1350px] mx-auto px-4 -mt-12 md:-mt-16 relative z-20 mb-12 md:mb-16">
                <BookingBar />
            </div>

            {/* Mobile Filter Toggle Button Bar */}
            <div className="max-w-[1440px] mx-auto px-6 mb-6 lg:hidden flex justify-between items-center">
                <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="flex items-center gap-2 bg-[#063B32] text-[#C9A24B] px-4 py-2.5 rounded-xl text-xs font-semibold shadow-md w-full justify-center cursor-pointer"
                >
                    <Filter className="w-4 h-4" />
                    <span>Filter &amp; Sort Options ({filteredRooms.length} Rooms Available)</span>
                </button>
            </div>

            {/* Main Content: Filter Sidebar & Rooms Grid Layout */}
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 relative">

                {/* Left Sidebar: Filter & Sort Controls (Desktop Sticky & Full-screen Mobile Drawer) */}
                <aside
                    aria-label="Room Filter Sidebar"
                    className={`
                        fixed inset-0 z-50 w-full md:w-80 bg-[#F7F3E8] p-6 shadow-2xl transition-transform duration-300 overflow-y-auto border-r border-[#C9A24B]/40
                        lg:static lg:z-auto lg:w-auto lg:col-span-3 lg:mt-3 lg:rounded-2xl lg:shadow-sm lg:h-fit lg:sticky lg:top-28 lg:translate-x-0 lg:p-5
                        ${isMobileFilterOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                    `}
                >
                    {/* Mobile Close Drawer Header */}
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#C9A24B]/30">
                        <div className="flex items-center gap-2 font-serif text-lg font-medium text-[#061C2B]">
                            <SlidersHorizontal className="w-4 h-4 text-[#C9A24B]" />
                            <span>Filter &amp; Sort</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedCategories([]);
                                    setSelectedViews([]);
                                    setSelectedBeds([]);
                                    setSelectedAmenities([]);
                                    setMaxPrice(maxRoomPrice);
                                }}
                                className="text-xs text-gray-500 hover:text-[#C9A24B] underline cursor-pointer"
                            >
                                Clear All
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsMobileFilterOpen(false)}
                                className="lg:hidden text-gray-500 hover:text-[#061C2B] p-1.5 rounded-full bg-black/5 cursor-pointer"
                                aria-label="Close filters"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Room Type Filter Section */}
                    <div className="mb-6">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Room Type</h4>
                        <div className="space-y-2.5 text-sm">
                            {['All', ...roomCategories].map((cat) => {
                                const Icon = cat === 'All' ? SlidersHorizontal : cat.includes('Villa') ? Castle : cat === 'Suites' ? Castle : Building2;
                                const isSelected = cat === 'All' ? selectedCategories.length === 0 : selectedCategories.includes(cat);
                                return (
                                    <label key={cat} className="flex items-center justify-between cursor-pointer py-1">
                                        <div className="flex items-center gap-2.5">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => handleFilterChange(setSelectedCategories, cat)}
                                                className="peer sr-only"
                                            />
                                            <span className="flex h-4 w-4 items-center justify-center rounded border border-[#C9A24B] text-transparent transition peer-checked:border-[#C9A24B] peer-checked:bg-[#C9A24B] peer-checked:text-[#061C2B]">
                                                <Check className="h-3 w-3" />
                                            </span>
                                            <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-[#C9A24B]' : 'text-gray-400'}`} />
                                            <span className={isSelected ? 'font-medium text-[#061C2B]' : 'text-gray-600'}>{cat === 'All' ? 'All Rooms' : cat}</span>
                                        </div>
                                        <span className="text-xs text-gray-400">
                                            {cat === 'All' ? ROOMS_DATA.length : ROOMS_DATA.filter(r => r.category === cat).length}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* View Filter Section */}
                    <div className="mb-6">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">View</h4>
                        <div className="space-y-2.5 text-sm">
                            {['All', ...roomViews].map((view) => {
                                const Icon = view === 'All' ? Eye : view.includes('Pool') ? Waves : view.includes('Garden') ? Sparkles : Waves;
                                const isSelected = view === 'All' ? selectedViews.length === 0 : selectedViews.includes(view);
                                return (
                                    <label key={view} className="flex items-center justify-between cursor-pointer py-1">
                                        <div className="flex items-center gap-2.5">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => handleFilterChange(setSelectedViews, view)}
                                                className="peer sr-only"
                                            />
                                            <span className="flex h-4 w-4 items-center justify-center rounded border border-[#C9A24B] text-transparent transition peer-checked:border-[#C9A24B] peer-checked:bg-[#C9A24B] peer-checked:text-[#061C2B]">
                                                <Check className="h-3 w-3" />
                                            </span>
                                            <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-[#C9A24B]' : 'text-gray-400'}`} />
                                            <span className={isSelected ? 'font-medium text-[#061C2B]' : 'text-gray-600'}>{view === 'All' ? 'All Views' : view}</span>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Bed Type Filter Section */}
                    <div className="mb-6">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Bed Type</h4>
                        <div className="space-y-2.5 text-sm">
                            {['All', ...bedTypes].map((bed) => {
                                const Icon = bed === 'All' ? BedDouble : bed.includes('2') ? BedDouble : Bed;
                                const isSelected = bed === 'All' ? selectedBeds.length === 0 : selectedBeds.includes(bed);
                                return (
                                    <label key={bed} className="flex items-center justify-between cursor-pointer py-1">
                                        <div className="flex items-center gap-2.5">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => handleFilterChange(setSelectedBeds, bed)}
                                                className="peer sr-only"
                                            />
                                            <span className="flex h-4 w-4 items-center justify-center rounded border border-[#C9A24B] text-transparent transition peer-checked:border-[#C9A24B] peer-checked:bg-[#C9A24B] peer-checked:text-[#061C2B]">
                                                <Check className="h-3 w-3" />
                                            </span>
                                            <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-[#C9A24B]' : 'text-gray-400'}`} />
                                            <span className={isSelected ? 'font-medium text-[#061C2B]' : 'text-gray-600'}>{bed === 'All' ? 'All Beds' : bed}</span>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Amenities Filter Section */}
                    <div className="mb-6">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Amenities</h4>
                        <div className="space-y-2.5 text-sm">
                            {['All', ...roomAmenities].map((amenity) => {
                                const Icon = amenity === 'All' ? Sparkles : amenityIcons[amenity] || Sparkles;
                                const isSelected = amenity === 'All' ? selectedAmenities.length === 0 : selectedAmenities.includes(amenity);
                                return (
                                    <label key={amenity} className="flex items-center gap-2.5 cursor-pointer py-1">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => handleFilterChange(setSelectedAmenities, amenity)}
                                            className="peer sr-only"
                                        />
                                        <span className="flex h-4 w-4 items-center justify-center rounded border border-[#C9A24B] text-transparent transition peer-checked:border-[#C9A24B] peer-checked:bg-[#C9A24B] peer-checked:text-[#061C2B]">
                                            <Check className="h-3 w-3" />
                                        </span>
                                        <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-[#C9A24B]' : 'text-gray-400'}`} />
                                        <span className={isSelected ? 'font-medium text-[#061C2B]' : 'text-gray-600'}>{amenity === 'All' ? 'All Amenities' : amenity}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Price Range Slider Section */}
                    <div className="mb-6">
                        <div className="mb-3 flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Price Range</h4>
                            <span className="flex items-center text-xs font-medium text-[#C9A24B]">
                                {formatCurrency(maxPrice, residency)}
                            </span>
                        </div>
                        <input
                            type="range"
                            min={minRoomPrice}
                            max={maxRoomPrice}
                            step="1"
                            value={Math.min(maxPrice, maxRoomPrice)}
                            onChange={(event) => setMaxPrice(Number(event.target.value))}
                            className="h-1 w-full accent-[#C9A24B]"
                            aria-label="Maximum price per night"
                        />
                        <div className="mt-1 flex justify-between text-[10px] text-gray-400">
                            <span>{formatCurrency(minRoomPrice, residency)}</span>
                            <span>{formatCurrency(maxRoomPrice, residency)}+</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setIsMobileFilterOpen(false);
                            document.getElementById('room-listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="w-full rounded-xl border border-[#C9A24B] bg-transparent px-4 py-3 text-xs font-semibold tracking-wide text-[#C9A24B] transition hover:bg-[#C9A24B]/10 focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/40 cursor-pointer"
                    >
                        Apply Filters
                    </button>
                </aside>

                {/* Mobile Filter Backdrop Overlay */}
                {isMobileFilterOpen && (
                    <div
                        onClick={() => setIsMobileFilterOpen(false)}
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
                        aria-hidden="true"
                    />
                )}

                {/* ================= ROOMS LISTING SECTION ================= */}
                <div id="room-listings" className="lg:col-span-9 w-full">

                    {/* Rooms Listing Header & Sorting Controls */}
                    <div className="mb-8 flex flex-col gap-6 border-b border-[#e5dfd4] pb-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl pt-3">
                            <span className="mb-2 block text-xs font-bold uppercase tracking-[0.25em] text-[#C5A253]">
                                OUR ROOMS &amp; SUITES
                            </span>
                            <h2 className="mb-3 font-serif text-3xl font-medium text-[#061C2B] md:text-4xl">
                                Find Your Perfect Stay
                            </h2>
                            <p className="text-sm font-light leading-relaxed text-gray-500">
                                Thoughtfully designed spaces, inspired by nature, crafted for your comfort. Choose from our curated selection of rooms, suites and private villas.
                            </p>
                        </div>

                        <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto lg:justify-end">
                            {/* Residency / Currency Toggle (Matches OffersPage Luxury Pill Style) */}
                            <div
                                className="inline-flex items-center rounded-full border border-[#C9A24B]/40 bg-[#FAF8F5] p-1 shadow-sm"
                                role="group"
                                aria-label="Currency and Residency Selection"
                            >
                                <button
                                    type="button"
                                    onClick={() => handleResidencyToggle('Non-Resident')}
                                    aria-pressed={residency === 'Non-Resident'}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5 ${
                                        residency === 'Non-Resident'
                                            ? 'bg-[#063B32] text-[#C9A24B] shadow-sm font-bold'
                                            : 'text-[#063B32]/75 hover:text-[#063B32] hover:bg-[#C9A24B]/10'
                                    }`}
                                >
                                    <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>Non-Resident</span>
                                    <span className="text-[10px] opacity-80">(USD)</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleResidencyToggle('Resident')}
                                    aria-pressed={residency === 'Resident'}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5 ${
                                        residency === 'Resident'
                                            ? 'bg-[#063B32] text-[#C9A24B] shadow-sm font-bold'
                                            : 'text-[#063B32]/75 hover:text-[#063B32] hover:bg-[#C9A24B]/10'
                                    }`}
                                >
                                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>SL Resident</span>
                                    <span className="text-[10px] opacity-80">(LKR)</span>
                                </button>
                            </div>

                            {/* Sort Dropdown Selector */}
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsSortOpen(!isSortOpen)}
                                    className="flex items-center gap-2 rounded-lg border border-[#e5dfd4] bg-white px-3 py-2 text-xs font-medium text-[#061C2B] shadow-sm transition hover:border-[#C5A253] cursor-pointer"
                                >
                                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A253]" />
                                    <span>Sort by: {sortBy}</span>
                                    <ChevronDown className={`h-3.5 w-3.5 text-gray-500 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {isSortOpen && (
                                    <div className="absolute right-0 top-full z-30 mt-2 min-w-[190px] rounded-xl border border-[#e5dfd4] bg-white p-1.5 shadow-xl">
                                        {['Popular', 'Price: Low to High', 'Price: High to Low'].map((option) => (
                                            <button
                                                key={option}
                                                type="button"
                                                onClick={() => {
                                                    setSortBy(option);
                                                    setIsSortOpen(false);
                                                }}
                                                className={`block w-full rounded-lg px-3 py-2 text-left text-xs transition cursor-pointer ${sortBy === option ? 'bg-[#063B32] text-white' : 'text-[#061C2B] hover:bg-[#F2EFE9]'}`}
                                            >
                                                {option}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* View Mode Switcher (Grid / List view toggle) */}
                            <div className="flex rounded-lg border border-[#e5dfd4] bg-white p-1 shadow-sm">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    className={`rounded-md p-1.5 transition cursor-pointer ${viewMode === 'grid' ? 'bg-[#063B32]' : 'bg-transparent'}`}
                                    aria-label="Grid view"
                                >
                                    <LayoutGrid className={`h-4 w-4 ${viewMode === 'grid' ? 'text-[#C9A24B]' : 'text-[#C9A24B]/70'}`} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('list')}
                                    className={`rounded-md p-1.5 transition cursor-pointer ${viewMode === 'list' ? 'bg-[#063B32]' : 'bg-transparent'}`}
                                    aria-label="List view"
                                >
                                    <List className={`h-4 w-4 ${viewMode === 'list' ? 'text-[#C9A24B]' : 'text-[#C9A24B]/70'}`} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Room Cards Grid or Centered List View */}
                    <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-10' : 'max-w-3xl mx-auto grid grid-cols-1 gap-6'}>
                        {sortedRooms.map((room) => {
                            const activeImgIdx = activeImageIndices[room.id] || 0;
                            const currentMainImg = room.images?.[activeImgIdx] || room.images[0];

                            return (
                                <article key={room.id} className="bg-white rounded-3xl overflow-hidden shadow-md border border-[#C5A253]/30 flex flex-col justify-between group hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300">

                                    <div>
                                        {/* Main Room Image with Video Walkthrough Trigger & Gallery Thumbnails */}
                                        <div className={`relative bg-gray-100 overflow-hidden ${viewMode === 'list' ? 'h-80 md:h-96' : 'h-72'}`}>
                                            <img
                                                src={currentMainImg}
                                                alt={room.title}
                                                className="w-full h-full object-cover transition duration-700 group-hover:scale-105"
                                                loading="lazy"
                                            />

                                            {/* Expandable Hover Video Play Button */}
                                            {room.videoUrl && (
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveVideoUrl(room.videoUrl)}
                                                    className="absolute top-4 left-4 group/btn bg-black/50 backdrop-blur-md text-white h-9 px-2.5 rounded-full flex items-center gap-2 overflow-hidden transition-all duration-300 hover:bg-[#C5A253] hover:text-[#061C2B] shadow-lg cursor-pointer z-10"
                                                    aria-label={`Watch video walkthrough for ${room.title}`}
                                                >
                                                    <Play className="w-4 h-4 fill-current flex-shrink-0 ml-0.5" />
                                                    <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-medium transition-all duration-300 group-hover/btn:max-w-[100px] group-hover/btn:pr-1">
                                                        Watch Video
                                                    </span>
                                                </button>
                                            )}

                                            {/* Gallery Thumbnails Strip at Bottom of Image */}
                                            <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 overflow-x-auto pb-1 z-10 scrollbar-none">
                                                {room.images?.map((img, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => handleThumbnailClick(room.id, idx)}
                                                        className={`w-12 h-8 rounded overflow-hidden border-2 flex-shrink-0 cursor-pointer transition ${activeImgIdx === idx ? 'border-[#C5A253] scale-105' : 'border-white/60 opacity-80 hover:opacity-100'}`}
                                                        aria-label={`Show image ${idx + 1} for ${room.title}`}
                                                    >
                                                        <img src={img} alt="thumb" className="w-full h-full object-cover" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Room Information & Description */}
                                        <div className="p-6 md:p-7 text-[#061C2B]">
                                            <h3 className="font-serif text-2xl font-semibold mb-2 text-[#061C2B] tracking-wide">{room.title}</h3>
                                            <p className="text-sm text-gray-600 font-light leading-relaxed mb-4">{room.description}</p>

                                            {/* Read More Link */}
                                            <div className="mb-5">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigate(`/rooms/${room.id}`);
                                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                                    }}
                                                    className="text-xs font-bold tracking-wider text-[#C5A253] hover:text-[#b49147] transition-colors cursor-pointer flex items-center gap-1.5"
                                                >
                                                    <span>Read More</span>
                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                </button>
                                            </div>

                                            {/* Room Specifications with Icons */}
                                            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700 mb-4 font-normal pt-4 border-t border-[#C5A253]/20">
                                                <span className="flex items-center gap-1.5">
                                                    <Bed className="w-4 h-4 text-[#C5A253]" /> {room.bed}
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <Users className="w-4 h-4 text-[#C5A253]" /> {room.guests}
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <Maximize2 className="w-4 h-4 text-[#C5A253]" /> {room.size}
                                                </span>
                                            </div>

                                            {/* Room Amenities Badges with Icons */}
                                            <div className="flex flex-wrap gap-2">
                                                {(() => {
                                                    const ViewIcon = viewIcons[room.view] || Eye;
                                                    return (
                                                        <span className="inline-flex items-center gap-1.5 text-[11px] bg-[#FAF8F5] text-[#061C2B] px-3 py-1.5 rounded-lg border border-[#C5A253]/30 font-medium shadow-2xs">
                                                            <ViewIcon className="h-3.5 w-3.5 text-[#C5A253]" aria-hidden="true" />
                                                            {room.view}
                                                        </span>
                                                    );
                                                })()}
                                                {room.amenities?.filter((amenity) => amenity !== room.view).map((amenity, index) => {
                                                    const AmenityIcon = amenityIcons[amenity] || Sparkles;
                                                    return (
                                                        <span key={index} className="inline-flex items-center gap-1.5 text-[11px] bg-[#FAF8F5] text-[#061C2B] px-3 py-1.5 rounded-lg border border-[#C5A253]/30 font-medium shadow-2xs">
                                                            <AmenityIcon className="h-3.5 w-3.5 text-[#C5A253]" aria-hidden="true" />
                                                            {amenity}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pricing and Booking Action Footer */}
                                    <div className="px-6 py-5 border-t border-[#C5A253]/20 flex justify-between items-center gap-3 bg-[#FAF8F5]">
                                        <div className="flex items-baseline gap-1.5 flex-wrap">
                                            <span className="text-xs text-gray-600 font-medium">From</span>
                                            <span className="font-serif text-xl sm:text-2xl font-bold text-[#061C2B]">
                                                {formatCurrency(getEffectiveRoomNightlyRate(room, residency), residency)}
                                            </span>
                                            <span className="text-xs text-gray-600 font-medium">/ night</span>
                                        </div>

                                        {/* Navigate to availability check with selected room & residency */}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                navigate('/availability', { state: { selectedRoomId: room.id, selectedRoom: room, residency } });
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            }}
                                            className="bg-gradient-to-r from-[#C5A253] to-[#b49147] text-[#061C2B] px-5 py-3 rounded-xl text-xs font-bold tracking-wider hover:opacity-95 transition-all shadow-md flex items-center gap-2 cursor-pointer shrink-0"
                                        >
                                            <span>Book Now</span> <ArrowRight className="w-3.5 h-3.5 text-[#061C2B]" />
                                        </button>
                                    </div>

                                </article>
                            );
                        })}
                    </div>
                </div>

            </div>

            {/* Video Walkthrough Modal Popup */}
            {activeVideoUrl && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/20">
                        <button
                            type="button"
                            onClick={() => setActiveVideoUrl(null)}
                            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-white hover:text-black transition cursor-pointer"
                            aria-label="Close video modal"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <div className="relative pt-[56.25%]">
                            <video
                                src={activeVideoUrl}
                                controls
                                autoPlay
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Rooms Banner Component - Positioned directly above the footer */}
            <RoomsBanner />

            {/* Custom keyframes for smooth fade-in-up animation */}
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