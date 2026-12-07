
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
    Menu,
    X,
    Globe2,
    Sun,
    Moon,
    ChevronDown,
    Compass,
    MapPinned,
    Users,
    Package,
    Info,
    Mail,
    LogOut,
    LayoutDashboard,
    ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../../app/contexts/AuthContext";
import { usePreferences } from "../../app/contexts/PreferencesContext";

function WaslaLogo({ onClick }) {
    return (
        <Link
            to="/"
            onClick={onClick}
            aria-label="WASLA - Discover Egypt"
            className="group flex shrink-0 items-center"
        >
            <img
                src="/images/wasla-logo.png"
                alt="WASLA - Discover Egypt"
                className="
                    h-[54px] w-[175px] object-contain
                    transition-transform duration-300
                    group-hover:scale-[1.025]
                    sm:h-[64px] sm:w-[210px]
                    lg:h-[72px] lg:w-[235px]
                    2xl:h-[78px] 2xl:w-[255px]
                "
            />
        </Link>
    );
}

function getInitials(name) {
    return (
        name
            ?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase() || "U"
    );
}

function Avatar({ user, size = "normal" }) {
    const dimensions =
        size === "small" ? "h-10 w-10" : "h-11 w-11";

    return (
        <div
            className={`
                ${dimensions}
                flex shrink-0 items-center justify-center
                overflow-hidden rounded-full
                border-2 border-[#F5A623]/80
                bg-[#183B56]
                text-sm font-extrabold text-[#FFD477]
                shadow-md
            `}
        >
            {user?.image ? (
                <img
                    src={user.image}
                    alt={user.name || "Profile"}
                    className="h-full w-full object-cover"
                />
            ) : (
                getInitials(user?.name)
            )}
        </div>
    );
}

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [languageOpen, setLanguageOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const { user, isAuthenticated, logout } = useAuth();

    const {
        language,
        toggleLanguage,
        theme,
        toggleTheme,
    } = usePreferences();

    const isArabic = language === "ar";

    // Detect scroll and change navbar appearance.
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 35);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const labels = {
        en: {
            home: "Home",
            places: "Destinations",
            guides: "Find a Guide",
            packages: "Tour Packages",
            about: "About Us",
            contact: "Contact",
            login: "Log In",
            signup: "Get Started",
            dashboard: "Dashboard",
            logout: "Log Out",
            subtitle: "DISCOVER THE BEAUTY OF EGYPT",
            account: "My Account",
        },
        ar: {
            home: "الرئيسية",
            places: "الوجهات",
            guides: "اكتشف مرشدًا",
            packages: "الرحلات السياحية",
            about: "من نحن",
            contact: "تواصل معنا",
            login: "تسجيل الدخول",
            signup: "ابدأ رحلتك",
            dashboard: "لوحة التحكم",
            logout: "تسجيل الخروج",
            subtitle: "اكتشف جمال مصر",
            account: "حسابي",
        },
    };

    const t = labels[isArabic ? "ar" : "en"];

    const navItems = [
        { label: t.home, to: "/", icon: Compass },
        { label: t.places, to: "/places", icon: MapPinned },
        { label: t.guides, to: "/guides", icon: Users },
        { label: t.packages, to: "/packages", icon: Package },
        { label: t.about, to: "/about", icon: Info },
        { label: t.contact, to: "/contact", icon: Mail },
    ];

    function closeMenus() {
        setMobileOpen(false);
        setLanguageOpen(false);
        setAccountOpen(false);
    }

    function handleLogout() {
        logout();
        closeMenus();
    }

    function handleLanguage() {
        toggleLanguage();
        closeMenus();
    }

    return (
        <>
            <style>{`
                .wasla-nav-link {
                    position: relative;
                    display: inline-flex;
                    align-items: center;
                    width: fit-content;
                    min-height: 44px;
                    padding: 7px 0 12px;
                    white-space: nowrap;
                    font-size: 14px;
                    font-weight: 700;
                    letter-spacing: -0.01em;
                    color: rgba(255,255,255,.90);
                    transition: color 250ms ease;
                }

                .wasla-nav-link::after {
                    content: "";
                    position: absolute;
                    inset-inline-start: 0;
                    bottom: 2px;
                    width: 0;
                    height: 3px;
                    border-radius: 20px;
                    background: linear-gradient(
                        90deg,
                        #F5A623,
                        #F28A38
                    );
                    box-shadow: 0 0 12px rgba(245,166,35,.35);
                    transition: width 300ms ease;
                }

                .wasla-nav-link:hover,
                .wasla-nav-link.active {
                    color: #FFD477;
                }

                .wasla-nav-link:hover::after,
                .wasla-nav-link.active::after {
                    width: 100%;
                }

                .wasla-primary-button {
                    position: relative;
                    isolation: isolate;
                    overflow: hidden;
                    background: linear-gradient(
                        115deg,
                        #FFD477 0%,
                        #F5A623 48%,
                        #F28A38 100%
                    );
                    box-shadow: 0 5px 18px rgba(242,138,56,.20);
                    transition:
                        transform 300ms ease,
                        box-shadow 300ms ease,
                        filter 300ms ease;
                }

                .wasla-primary-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 9px 26px rgba(242,138,56,.32);
                    filter: saturate(1.08);
                }

                .wasla-primary-button:active {
                    transform: translateY(0);
                }

                @media (min-width: 1536px) {
                    .wasla-nav-link {
                        font-size: 15px;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .wasla-nav-link,
                    .wasla-nav-link::after,
                    .wasla-primary-button {
                        transition: none;
                    }
                }
            `}</style>

            <header
                dir={isArabic ? "rtl" : "ltr"}
                className={`
                    fixed inset-x-0 top-0
                    z-[9999] w-full
                    px-3 sm:px-5 lg:px-7
                    transition-all duration-300
                    ${scrolled ? "pt-2" : "pt-0"}
                `}
            >
                <div className="relative mx-auto max-w-[1600px]">

                    <nav
                        className={`
                            relative
                            border border-[#D9A441]/20
                            transition-all duration-300
                            ${
                                scrolled
                                    ? `
                                        rounded-[20px]
                                        bg-[#102B40]/95
                                        shadow-[0_12px_38px_rgba(5,20,35,0.38)]
                                        backdrop-blur-2xl
                                    `
                                    : `
                                        rounded-b-[20px]
                                        rounded-t-none
                                        border-t-0
                                        bg-[#102B40]/35
                                        shadow-[0_8px_25px_rgba(5,20,35,0.12)]
                                        backdrop-blur-md
                                    `
                            }
                        `}
                    >
                        <div
                            className="
                                flex min-h-[82px] items-center
                                justify-between gap-3
                                px-3 sm:px-5
                                lg:min-h-[92px] lg:px-6
                            "
                        >
                            <WaslaLogo onClick={closeMenus} />

                            {/* Desktop Navigation */}
                            <div className="hidden items-center gap-4 xl:flex 2xl:gap-6">
                                {navItems.map((item) => (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        end={item.to === "/"}
                                        className={({ isActive }) =>
                                            `wasla-nav-link ${
                                                isActive ? "active" : ""
                                            }`
                                        }
                                    >
                                        {item.label}
                                    </NavLink>
                                ))}
                            </div>

                            {/* Desktop Actions */}
                            <div className="hidden shrink-0 items-center gap-2 xl:flex">

                                {/* Language */}
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setLanguageOpen(!languageOpen)
                                        }
                                        aria-expanded={languageOpen}
                                        className="
                                            flex h-10 items-center gap-2
                                            rounded-full border border-white/10
                                            bg-white/[0.04] px-3
                                            text-xs font-bold text-white
                                            transition-all duration-300
                                            hover:border-[#F5A623]/50
                                            hover:bg-white/[0.08]
                                        "
                                    >
                                        <Globe2
                                            size={16}
                                            className="text-[#F5A623]"
                                        />
                                        {isArabic ? "AR" : "EN"}
                                        <ChevronDown
                                            size={13}
                                            className={`transition-transform ${
                                                languageOpen ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    {languageOpen && (
                                        <div className="
                                            absolute end-0 top-full z-[10000] mt-3
                                            w-40 overflow-hidden rounded-2xl
                                            border border-white/10
                                            bg-[#15364F] p-1.5 shadow-2xl
                                        ">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (isArabic) {
                                                        handleLanguage();
                                                    } else {
                                                        setLanguageOpen(false);
                                                    }
                                                }}
                                                className={`
                                                    w-full rounded-xl px-3 py-2.5
                                                    text-start text-sm transition
                                                    hover:bg-white/10
                                                    ${!isArabic
                                                        ? "text-[#FFD477]"
                                                        : "text-white/75"
                                                    }
                                                `}
                                            >
                                                English
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (!isArabic) {
                                                        handleLanguage();
                                                    } else {
                                                        setLanguageOpen(false);
                                                    }
                                                }}
                                                className={`
                                                    w-full rounded-xl px-3 py-2.5
                                                    text-start text-sm transition
                                                    hover:bg-white/10
                                                    ${isArabic
                                                        ? "text-[#FFD477]"
                                                        : "text-white/75"
                                                    }
                                                `}
                                            >
                                                العربية
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Theme */}
                                <button
                                    type="button"
                                    onClick={toggleTheme}
                                    aria-label="Toggle theme"
                                    className="
                                        flex h-10 w-10 items-center justify-center
                                        rounded-full border border-white/10
                                        bg-white/[0.04] text-[#FFD477]
                                        transition-all duration-300
                                        hover:border-[#F5A623]/50
                                        hover:bg-white/[0.1]
                                    "
                                >
                                    {theme === "dark" ? (
                                        <Sun size={17} />
                                    ) : (
                                        <Moon size={17} />
                                    )}
                                </button>

                                <div className="mx-1 h-7 w-px bg-white/10" />

                                {/* Account or Auth Buttons */}
                                {isAuthenticated ? (
                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setAccountOpen(!accountOpen)
                                            }
                                            aria-expanded={accountOpen}
                                            className="
                                                flex items-center gap-2.5
                                                rounded-full
                                                border border-[#D9A441]/30
                                                bg-white/[0.05] p-1.5 pe-3
                                                transition-all duration-300
                                                hover:border-[#F5A623]/70
                                                hover:bg-white/[0.09]
                                            "
                                        >
                                            <Avatar user={user} size="small" />

                                            <span className="
                                                max-w-[105px] truncate
                                                text-xs font-bold text-white
                                            ">
                                                {user?.name || t.account}
                                            </span>

                                            <ChevronDown
                                                size={15}
                                                className={`
                                                    text-[#FFD477]
                                                    transition-transform
                                                    ${accountOpen ? "rotate-180" : ""}
                                                `}
                                            />
                                        </button>

                                        {accountOpen && (
                                            <div className="
                                                absolute end-0 top-full z-[10000] mt-3
                                                w-60 overflow-hidden rounded-2xl
                                                border border-white/10
                                                bg-[#15364F] p-2
                                                shadow-[0_15px_45px_rgba(0,0,0,.3)]
                                            ">
                                                <div className="
                                                    flex items-center gap-3
                                                    border-b border-white/10
                                                    px-3 py-3
                                                ">
                                                    <Avatar user={user} size="small" />
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-bold text-white">
                                                            {user?.name}
                                                        </p>
                                                        <p className="mt-1 truncate text-xs text-white/50">
                                                            {user?.email}
                                                        </p>
                                                    </div>
                                                </div>

                                                <Link
                                                    to="/dashboard"
                                                    onClick={closeMenus}
                                                    className="
                                                        mt-2 flex items-center gap-3
                                                        rounded-xl px-3 py-3
                                                        text-sm font-semibold
                                                        text-white/85 transition
                                                        hover:bg-white/10
                                                        hover:text-[#FFD477]
                                                    "
                                                >
                                                    <LayoutDashboard
                                                        size={17}
                                                        className="text-[#F5A623]"
                                                    />
                                                    {t.dashboard}
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={handleLogout}
                                                    className="
                                                        flex w-full items-center gap-3
                                                        rounded-xl px-3 py-3
                                                        text-sm font-semibold
                                                        text-red-300 transition
                                                        hover:bg-red-500/10
                                                    "
                                                >
                                                    <LogOut size={17} />
                                                    {t.logout}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <>
                                        <Link
                                            to="/login"
                                            className="
                                                whitespace-nowrap rounded-full
                                                px-3 py-2.5 text-[13px]
                                                font-bold text-white/90
                                                transition-colors
                                                hover:text-[#FFD477]
                                            "
                                        >
                                            {t.login}
                                        </Link>

                                        <Link
                                            to="/signup"
                                            className="
                                                wasla-primary-button group
                                                flex h-11 items-center gap-2.5
                                                whitespace-nowrap rounded-xl
                                                border border-[#FFD477]/40
                                                px-5 text-[13px] font-extrabold
                                                text-[#102B40]
                                            "
                                        >
                                            <span>{t.signup}</span>
                                            <ArrowUpRight
                                                size={17}
                                                strokeWidth={2.5}
                                                className="
                                                    transition-transform duration-300
                                                    group-hover:-translate-y-1
                                                    group-hover:translate-x-1
                                                "
                                            />
                                        </Link>
                                    </>
                                )}
                            </div>

                            {/* Mobile Controls */}
                            <div className="flex shrink-0 items-center gap-2 xl:hidden">
                                <button
                                    type="button"
                                    onClick={toggleTheme}
                                    aria-label="Toggle theme"
                                    className="
                                        flex h-9 w-9 items-center justify-center
                                        rounded-full border border-white/10
                                        text-[#FFD477] transition
                                        hover:bg-white/10
                                    "
                                >
                                    {theme === "dark" ? (
                                        <Sun size={17} />
                                    ) : (
                                        <Moon size={17} />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleLanguage}
                                    aria-label="Change language"
                                    className="
                                        flex h-9 items-center gap-1.5
                                        rounded-full border border-white/10
                                        px-2.5 text-[11px] font-bold
                                        text-white transition
                                        hover:border-[#F5A623]/50
                                    "
                                >
                                    <Globe2
                                        size={14}
                                        className="text-[#F5A623]"
                                    />
                                    {isArabic ? "EN" : "AR"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setMobileOpen(!mobileOpen)}
                                    aria-label={
                                        mobileOpen ? "Close menu" : "Open menu"
                                    }
                                    aria-expanded={mobileOpen}
                                    className="
                                        flex h-10 w-10 items-center justify-center
                                        rounded-xl border border-[#F5A623]/30
                                        bg-[#F5A623]/10 text-[#FFD477]
                                        transition-all duration-300
                                        hover:bg-[#F5A623]/20
                                    "
                                >
                                    {mobileOpen ? (
                                        <X size={21} />
                                    ) : (
                                        <Menu size={21} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Mobile Menu */}
                        <div
                            className={`
                                overflow-hidden transition-all duration-300
                                xl:hidden
                                ${
                                    mobileOpen
                                        ? "max-h-[750px] border-t border-white/10 opacity-100"
                                        : "max-h-0 border-t border-transparent opacity-0"
                                }
                            `}
                        >
                            <div className="space-y-1 px-4 py-4 sm:px-6">
                                {navItems.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <NavLink
                                            key={item.to}
                                            to={item.to}
                                            end={item.to === "/"}
                                            onClick={closeMenus}
                                            className={({ isActive }) => `
                                                flex items-center gap-3
                                                rounded-xl px-4 py-3
                                                text-sm font-semibold
                                                transition-all duration-200
                                                ${
                                                    isActive
                                                        ? "bg-[#F5A623]/15 text-[#FFD477]"
                                                        : "text-white/80 hover:bg-white/5 hover:text-white"
                                                }
                                            `}
                                        >
                                            <Icon
                                                size={18}
                                                className="text-[#F5A623]"
                                            />
                                            {item.label}
                                        </NavLink>
                                    );
                                })}

                                <div className="my-3 h-px bg-white/10" />

                                {isAuthenticated ? (
                                    <>
                                        <div className="
                                            flex items-center gap-3
                                            rounded-xl border border-white/10
                                            bg-white/[0.04] px-4 py-3
                                        ">
                                            <Avatar user={user} size="small" />
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-white">
                                                    {user?.name}
                                                </p>
                                                <p className="truncate text-xs text-white/50">
                                                    {user?.email}
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            to="/dashboard"
                                            onClick={closeMenus}
                                            className="
                                                flex items-center gap-3
                                                rounded-xl px-4 py-3
                                                text-sm font-bold text-white
                                                transition hover:bg-white/5
                                            "
                                        >
                                            <LayoutDashboard
                                                size={18}
                                                className="text-[#F5A623]"
                                            />
                                            {t.dashboard}
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="
                                                flex w-full items-center gap-3
                                                rounded-xl px-4 py-3
                                                text-sm font-bold text-red-300
                                                transition hover:bg-red-500/10
                                            "
                                        >
                                            <LogOut size={18} />
                                            {t.logout}
                                        </button>
                                    </>
                                ) : (
                                    <div className="grid grid-cols-2 gap-3">
                                        <Link
                                            to="/login"
                                            onClick={closeMenus}
                                            className="
                                                rounded-xl border border-white/15
                                                px-4 py-3 text-center
                                                text-sm font-bold text-white
                                                transition hover:bg-white/5
                                            "
                                        >
                                            {t.login}
                                        </Link>

                                        <Link
                                            to="/signup"
                                            onClick={closeMenus}
                                            className="
                                                wasla-primary-button
                                                rounded-xl px-4 py-3
                                                text-center text-sm font-extrabold
                                                text-[#102B40]
                                            "
                                        >
                                            {t.signup}
                                        </Link>
                                    </div>
                                )}

                                <div className="
                                    flex items-center justify-center gap-3 pt-4
                                ">
                                    <span className="h-px w-7 bg-[#F5A623]/40" />
                                    <span className="
                                        text-[9px] font-bold tracking-[0.2em]
                                        text-white/45
                                    ">
                                        {t.subtitle}
                                    </span>
                                    <span className="h-px w-7 bg-[#F5A623]/40" />
                                </div>
                            </div>
                        </div>
                    </nav>
                </div>
            </header>
        </>
    );
}
