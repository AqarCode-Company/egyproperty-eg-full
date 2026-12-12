import { useDeferredValue, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Globe,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { egyPropertyClient, IMG_HERO_CAIRO } from '@egy-property/api-client';
import { SITE_CONFIG, formatCurrency } from '@egy-property/config';
import {
  Button,
  CookieConsentModal,
  Dropdown,
  EGY_EASE,
  EGY_HERO_SPRING,
  MotionMagneticCard,
  MotionMaskText,
  MotionParallaxMedia,
  MotionReveal,
  MotionScrollProgress,
  MotionSectionDivider,
  MotionStagger,
  MotionStaggerItem,
  ProjectCard,
  PropertyCard,
  PropertyGalleryLightbox,
  PropertyRoiCalculator,
  SkeletonCard,
  SkeletonDetail,
  SkeletonListRow,
  StatCard,
  openCookieSettings,
} from '@egy-property/ui';
import type { DistrictSlug, PropertyType } from '@egy-property/types';
import { useAppStore, type WebRoute } from '../store/useAppStore';
import { LeadForm } from './LeadForm';

export function PublicWebsite() {
  const {
    locale,
    theme,
    currency,
    egpPerUsd,
    webRoute,
    selectedPropertySlug,
    selectedProjectSlug,
    filterDistrict,
    filterType,
    searchQuery,
    setLocale,
    toggleTheme,
    setCurrency,
    setPortal,
    navigateWeb,
    setFilterDistrict,
    setFilterType,
    setSearchQuery,
  } = useAppStore();

  const isAr = locale === 'ar';
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'area_desc'>(
    'featured'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(searchQuery);

  const propertiesQuery = useQuery({
    queryKey: ['properties', filterDistrict, filterType, deferredSearch, sortBy],
    queryFn: () =>
      egyPropertyClient.properties.list({
        district: filterDistrict,
        type: filterType,
        search: deferredSearch,
        sortBy,
        pageSize: 30,
      }),
    placeholderData: keepPreviousData,
  });

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => egyPropertyClient.projects.list(),
  });

  const developersQuery = useQuery({
    queryKey: ['developers'],
    queryFn: () => egyPropertyClient.developers.list(),
  });

  const locationsQuery = useQuery({
    queryKey: ['locations'],
    queryFn: () => egyPropertyClient.locations.list(),
  });

  const articlesQuery = useQuery({
    queryKey: ['articles'],
    queryFn: () => egyPropertyClient.articles.list(),
  });

  const allProperties = propertiesQuery.data?.items ?? [];
  const projects = projectsQuery.data ?? [];
  const developers = developersQuery.data ?? [];
  const locations = locationsQuery.data ?? [];
  const articles = articlesQuery.data ?? [];

  const detailPropertyQuery = useQuery({
    queryKey: ['property-detail', selectedPropertySlug],
    queryFn: () =>
      selectedPropertySlug ? egyPropertyClient.properties.getBySlug(selectedPropertySlug) : null,
    enabled: webRoute === 'property-detail' && Boolean(selectedPropertySlug),
  });

  const detailProjectQuery = useQuery({
    queryKey: ['project-detail', selectedProjectSlug],
    queryFn: () =>
      selectedProjectSlug ? egyPropertyClient.projects.getBySlug(selectedProjectSlug) : null,
    enabled: webRoute === 'project-detail' && Boolean(selectedProjectSlug),
  });

  const inspectedProperty =
    detailPropertyQuery.data ?? allProperties.find((p) => p.slug === selectedPropertySlug) ?? null;
  const inspectedProject =
    detailProjectQuery.data ?? projects.find((p) => p.slug === selectedProjectSlug) ?? null;
  const inspectedArticle = articles.find((a) => a.slug === selectedArticleSlug) ?? articles[0] ?? null;

  const navItems: Array<{ route: WebRoute; label: string }> = [
    { route: 'properties', label: isAr ? 'العقارات' : 'Properties' },
    { route: 'projects', label: isAr ? 'المشروعات' : 'Projects' },
    { route: 'developers', label: isAr ? 'المطورون' : 'Developers' },
    { route: 'locations', label: isAr ? 'المناطق' : 'Locations' },
    { route: 'articles', label: isAr ? 'المقالات' : 'Insights' },
  ];

  const districtOptions: Array<{ value: DistrictSlug | 'all'; label: string }> = [
    { value: 'all', label: isAr ? 'كل المناطق' : 'All Districts' },
    ...SITE_CONFIG.districts.map((d) => ({ value: d.slug, label: d.label[locale] })),
  ];

  const typeOptions: Array<{ value: PropertyType | 'all'; label: string }> = [
    { value: 'all', label: isAr ? 'جميع الأنواع' : 'All Types' },
    { value: 'villa', label: isAr ? 'فيلا' : 'Villa' },
    { value: 'penthouse', label: isAr ? 'بنتهاوس' : 'Penthouse' },
    { value: 'chalet', label: isAr ? 'شاليه / فيلا شاطئية' : 'Beach Villa' },
    { value: 'duplex', label: isAr ? 'دوبلكس' : 'Duplex' },
    { value: 'townhouse', label: isAr ? 'تاون هاوس' : 'Townhouse' },
    { value: 'apartment', label: isAr ? 'شقة' : 'Apartment' },
  ];

  const sortOptions: Array<{ value: typeof sortBy; label: string }> = [
    { value: 'featured', label: isAr ? 'المميزة أولاً' : 'Featured First' },
    { value: 'price_asc', label: isAr ? 'السعر: من الأقل' : 'Price: Low to High' },
    { value: 'price_desc', label: isAr ? 'السعر: من الأعلى' : 'Price: High to Low' },
    { value: 'area_desc', label: isAr ? 'المساحة: الأكبر' : 'Largest Area' },
  ];

  const DirectionalArrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 dark:bg-zinc-950 dark:text-stone-100 transition-colors duration-200 overflow-x-clip">
      <MotionScrollProgress />
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-stone-200 dark:border-zinc-800 bg-stone-50/90 dark:bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => navigateWeb('home')}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-stone-900 dark:text-stone-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <img src="/icons/icon.svg" alt="" aria-hidden="true" className="h-6 w-6 rounded-md shrink-0" />
            <span>{SITE_CONFIG.brandName[locale]}</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-stone-600 dark:text-stone-300">
            {navItems.map((item) => {
              const active = webRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigateWeb(item.route)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-stone-950 dark:hover:text-white ${
                    active ? 'text-stone-950 dark:text-amber-400' : ''
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="web-nav-underline"
                      transition={{ duration: 0.22, ease: EGY_EASE }}
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-amber-700 dark:bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Button size="sm" onClick={() => navigateWeb('contact')} className="hidden sm:inline-flex">
              {isAr ? 'احجز معاينة' : 'Book Viewing'}
            </Button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={isAr ? 'القائمة' : 'Toggle menu'}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-stone-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  navigateWeb(item.route);
                  setMobileMenuOpen(false);
                }}
                className="block w-full rounded-lg px-3 py-2.5 text-start text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-zinc-800"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                navigateWeb('advisory');
                setMobileMenuOpen(false);
              }}
              className="block w-full rounded-lg px-3 py-2.5 text-start text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-zinc-800"
            >
              {isAr ? 'الاستشارات' : 'Advisory'}
            </button>
            <div className="pt-2">
              <Button
                className="w-full"
                onClick={() => {
                  navigateWeb('contact');
                  setMobileMenuOpen(false);
                }}
              >
                {isAr ? 'احجز معاينة' : 'Book Viewing'}
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Non-sticky Workspace & Localization Utility Bar */}
      <div className="border-b border-stone-200/80 dark:border-zinc-800/80 bg-stone-100/70 dark:bg-zinc-900/50">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 py-2 text-xs">
          <span className="font-medium text-stone-700 dark:text-stone-300 truncate max-w-full">
            {isAr
              ? 'القاهرة الجديدة · العاصمة الإدارية · الشيخ زايد · الساحل الشمالي'
              : 'New Cairo · New Capital · Sheikh Zayed · North Coast'}
          </span>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setLocale(isAr ? 'en' : 'ar')}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 font-medium text-stone-700 dark:text-stone-200 hover:border-amber-700/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5" />
              {isAr ? 'English (LTR)' : 'العربية (RTL)'}
            </button>

            <button
              type="button"
              onClick={() => setCurrency(currency === 'EGP' ? 'USD' : 'EGP')}
              className="rounded-md border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 font-mono font-medium text-stone-700 dark:text-stone-200 hover:border-amber-700/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {currency}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 font-medium text-stone-700 dark:text-stone-200 hover:border-amber-700/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {theme === 'dark' ? (isAr ? 'نهاري' : 'Light') : (isAr ? 'ليلي' : 'Dark')}
            </button>

            <button
              type="button"
              onMouseEnter={() => {
                void import('./AdminPortal');
              }}
              onFocus={() => {
                void import('./AdminPortal');
              }}
              onClick={() => setPortal('admin')}
              className="inline-flex items-center gap-1.5 rounded-md bg-stone-900 dark:bg-amber-600 px-2.5 py-1.5 font-medium text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-amber-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              {isAr ? 'لوحة الإدارة' : 'Admin Console'}
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1">
        {webRoute === 'home' && (
          <>
            {/* Hero Split Section */}
            <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 pb-12 sm:pb-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                <MotionStagger
                  trigger="mount"
                  stagger={0.075}
                  delayChildren={0.03}
                  className="lg:col-span-6 flex flex-col justify-between py-1"
                >
                  <div className="space-y-4 sm:space-y-5">
                    <MotionStaggerItem variant="hero">
                      <p className="text-xs font-medium tracking-wide text-amber-800 dark:text-amber-400">
                        {isAr
                          ? 'منصة العقارات الفاخرة الرائدة في مصر'
                          : 'Curated Egyptian Residential & Coastal Portfolio'}
                      </p>
                    </MotionStaggerItem>
                    <MotionStaggerItem variant="hero">
                      <h1 className="font-serif text-[clamp(2.15rem,4vw,3.75rem)] font-semibold leading-[1.06] tracking-tight text-stone-900 dark:text-stone-50 text-balance">
                        {isAr
                          ? 'مساكن معمارية مختارة في أرقى مجتمعات مصر.'
                          : 'Architectural residences across Egypt’s landmark communities.'}
                      </h1>
                    </MotionStaggerItem>
                    <MotionStaggerItem variant="hero">
                      <p className="max-w-xl text-sm sm:text-base leading-relaxed text-stone-600 dark:text-stone-300">
                        {isAr
                          ? 'فيلات مستقلة وبنتهاوس ووحدات شاطئية مباشرة من كبار المطورين العقاريين مع خطط تقسيط موثقة ومواعيد تسليم واضحة.'
                          : 'Verified villas, skyline penthouses, and Mediterranean coastal homes from Egypt’s leading master developers with transparent installment plans.'}
                      </p>
                    </MotionStaggerItem>
                  </div>

                  {/* Embedded Discovery Search Bar with Reusable Dropdown */}
                  <MotionStaggerItem variant="hero" className="mt-6 sm:mt-8">
                    <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <div className="sm:col-span-5 relative">
                          <Search className="pointer-events-none absolute top-3 start-3 h-4 w-4 text-stone-400" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={isAr ? 'ابحث بالمنطقة أو المشروع...' : 'Search district or project...'}
                            className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 ps-9 pe-3 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <Dropdown
                            value={filterDistrict}
                            options={districtOptions}
                            onChange={(val) => setFilterDistrict(val)}
                            className="w-full"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <Button className="w-full h-10" onClick={() => navigateWeb('properties')}>
                            {isAr ? 'عرض النتائج' : 'Explore'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </MotionStaggerItem>
                </MotionStagger>

                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.975 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ ...EGY_HERO_SPRING, delay: 0.14 }}
                  className="lg:col-span-6 relative min-h-[280px] sm:min-h-[360px] lg:min-h-[460px] overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800"
                >
                  <MotionParallaxMedia className="h-full w-full">
                    <img
                      src={IMG_HERO_CAIRO}
                      alt={isAr ? 'مجمع سكني فاخر في القاهرة الجديدة' : 'Luxury architectural compound in New Cairo at twilight'}
                      fetchPriority="high"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </MotionParallaxMedia>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                  />
                  <MotionStagger
                    trigger="mount"
                    stagger={0.07}
                    delayChildren={0.26}
                    className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6 text-white"
                  >
                    <MotionStaggerItem variant="subtle">
                      <p className="text-xs text-amber-200">
                        {isAr ? 'ميفيدا لايمستون · القاهرة الجديدة' : 'Mivida Limestone · Fifth Settlement'}
                      </p>
                      <p className="mt-1 text-base sm:text-lg font-semibold">
                        {isAr ? 'فيلات الحجر الجيري على البحيرة العاكسة' : 'Lagoon-Front Travertine Residences'}
                      </p>
                    </MotionStaggerItem>
                    <MotionStaggerItem variant="subtle">
                      <button
                        type="button"
                        onClick={() => navigateWeb('project-detail', 'mivida-limestone-residences')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {isAr ? 'استعراض' : 'View Project'}
                        <DirectionalArrow className="h-3.5 w-3.5" />
                      </button>
                    </MotionStaggerItem>
                  </MotionStagger>
                </motion.div>
              </div>

              {/* 4-Column KPI Proof Strip */}
              <MotionStagger
                trigger="mount"
                stagger={0.06}
                delayChildren={0.22}
                className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-stone-200 dark:border-zinc-800 pt-8"
              >
                <MotionStaggerItem variant="card">
                  <StatCard
                    label={isAr ? 'كبار المطورين المعتمدين' : 'Tier-One Master Developers'}
                    value="4"
                  />
                </MotionStaggerItem>
                <MotionStaggerItem variant="card">
                  <StatCard
                    label={isAr ? 'وحدة مسلمة عبر الشركاء' : 'Delivered Homes by Partners'}
                    value="95,600+"
                  />
                </MotionStaggerItem>
                <MotionStaggerItem variant="card">
                  <StatCard
                    label={isAr ? 'مقدم حجز · حتى ٨ سنوات' : 'Down Payment · Up to 8 Yrs'}
                    value="5% – 10%"
                  />
                </MotionStaggerItem>
                <MotionStaggerItem variant="card">
                  <StatCard
                    label={isAr ? 'تسعير رسمي مباشر' : 'Official Developer Pricing'}
                    value="100%"
                  />
                </MotionStaggerItem>
              </MotionStagger>
            </section>

            {/* Featured Properties Section */}
            <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 sm:py-14 border-t border-stone-200 dark:border-zinc-800">
              <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                    {isAr ? 'الوحدات المختارة' : 'Featured Residences'}
                  </h2>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    {isAr
                      ? 'تصفية فورية حسب المنطقة ونوع الوحدة السكنية'
                      : 'Filter live inventory across Cairo, New Capital, and the North Coast'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { slug: 'all' as const, label: isAr ? 'الكل' : 'All' },
                    ...SITE_CONFIG.districts.slice(0, 4).map((d) => ({
                      slug: d.slug,
                      label: d.label[locale],
                    })),
                  ].map((tab) => {
                    const active = filterDistrict === tab.slug;
                    return (
                      <button
                        key={tab.slug}
                        type="button"
                        onClick={() => setFilterDistrict(tab.slug)}
                        className={`relative px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'text-white dark:text-zinc-950'
                            : 'bg-stone-200/70 text-stone-700 dark:bg-zinc-800 dark:text-stone-300'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="district-tab-active"
                            transition={{ duration: 0.22, ease: EGY_EASE }}
                            className="absolute inset-0 rounded-lg bg-stone-900 dark:bg-amber-600"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </MotionReveal>

              {propertiesQuery.isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : allProperties.length === 0 ? (
                <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
                  <p className="text-base font-medium">
                    {isAr ? 'لا توجد وحدات مطابقة لمعايير البحث الحالية' : 'No residences match your current filters'}
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setFilterDistrict('all');
                      setFilterType('all');
                      setSearchQuery('');
                    }}
                  >
                    {isAr ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
                  </Button>
                </div>
              ) : (
                <MotionStagger
                  key={`home-properties-${filterDistrict}-${filterType}`}
                  stagger={0.06}
                  delayChildren={0.04}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {allProperties.map((property) => (
                    <MotionStaggerItem key={property.id} variant="card">
                      <PropertyCard
                        property={property}
                        locale={locale}
                        currency={currency}
                        egpPerUsd={egpPerUsd}
                        onSelect={(p) => {
                          navigateWeb('property-detail', p.slug);
                        }}
                      />
                    </MotionStaggerItem>
                  ))}
                </MotionStagger>
              )}
            </section>

            {/* Signature Master Projects */}
            <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 sm:py-14 border-t border-stone-200 dark:border-zinc-800">
              <MotionReveal className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                    {isAr ? 'المشروعات الرئيسية' : 'Signature Master Projects'}
                  </h2>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    {isAr
                      ? 'مجتمعات متكاملة بمراحل تنفيذ موثقة وجداول استلام واضحة'
                      : 'Master-planned communities with verified construction milestones'}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigateWeb('projects')}>
                  {isAr ? 'جميع المشروعات' : 'All Projects'}
                </Button>
              </MotionReveal>

              {projectsQuery.isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SkeletonCard aspect="16/10" />
                  <SkeletonCard aspect="16/10" />
                </div>
              ) : (
                <MotionStagger className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {projects.map((project) => (
                    <MotionStaggerItem key={project.id}>
                      <ProjectCard
                        project={project}
                        locale={locale}
                        currency={currency}
                        egpPerUsd={egpPerUsd}
                        onSelect={(proj) => navigateWeb('project-detail', proj.slug)}
                      />
                    </MotionStaggerItem>
                  ))}
                </MotionStagger>
              )}
            </section>

            {/* Developers & Private Consultation Section */}
            <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 sm:py-14">
              <MotionSectionDivider rtl={isAr} className="mb-12" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <MotionReveal className="lg:col-span-6 space-y-6">
                  <div>
                    <MotionMaskText>
                      <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                        {isAr ? 'شركاؤنا من المطورين العقاريين' : 'Partner Master Developers'}
                      </h2>
                    </MotionMaskText>
                    <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                      {isAr
                        ? 'نعمل مباشرة مع المطورين العقاريين المعتمدين لضمان شفافية الأسعار وتوافر الوحدات المحدث.'
                        : 'Direct portfolio allocations with Egypt’s foremost publicly traded and institutional developers.'}
                    </p>
                  </div>

                  {developersQuery.isLoading ? (
                    <SkeletonListRow count={4} />
                  ) : (
                    <div className="divide-y divide-stone-200 dark:divide-zinc-800 border-y border-stone-200 dark:border-zinc-800">
                      {developers.map((dev) => (
                        <motion.div
                          key={dev.id}
                          whileHover={{ x: isAr ? -4 : 4 }}
                          transition={{ duration: 0.2, ease: EGY_EASE }}
                          className="py-4 flex items-center justify-between gap-4 cursor-default"
                        >
                          <div>
                            <h3 className="font-semibold text-stone-900 dark:text-stone-100">
                              {dev.name[locale]}
                            </h3>
                            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                              {dev.headquarters[locale]} · {dev.deliveredUnits.toLocaleString()}{' '}
                              {isAr ? 'وحدة مسلمة' : 'delivered units'}
                            </p>
                          </div>
                          <span className="font-mono text-xs text-stone-600 dark:text-stone-300 tabular-nums shrink-0">
                            {dev.activeProjectsCount} {isAr ? 'مشروعات' : 'Projects'}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </MotionReveal>

                <MotionReveal
                  delay={0.08}
                  className="lg:col-span-6 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-8"
                >
                  <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
                    {isAr ? 'استشارة استثمارية مخصصة' : 'Request Private Advisory Brief'}
                  </h3>
                  <p className="mt-1.5 mb-6 text-sm text-stone-600 dark:text-stone-400">
                    {isAr
                      ? 'أرسل متطلباتك وسيتواصل معك مستشار عقاري متخصص بمقارنة شاملة.'
                      : 'Receive curated unit comparisons, ROI projections, and official payment schedules.'}
                  </p>
                  <LeadForm locale={locale} source="hero_callback" />
                </MotionReveal>
              </div>
            </section>
          </>
        )}

        {/* Properties Catalog Page using Reusable Dropdowns */}
        {webRoute === 'properties' && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
            <MotionStagger
              trigger="mount"
              stagger={0.06}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
            >
              <MotionStaggerItem variant="hero">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {isAr ? 'دليل العقارات المتاحة' : 'Properties Catalog'}
                </h1>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                  {allProperties.length} {isAr ? 'وحدة مطابقة للبحث' : 'verified residences available'}
                </p>
              </MotionStaggerItem>

              <MotionStaggerItem
                variant="hero"
                className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-3"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAr ? 'بحث بالكود أو الاسم...' : 'Search reference or title...'}
                  className="h-9 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700"
                />

                <Dropdown
                  size="sm"
                  value={filterDistrict}
                  options={districtOptions}
                  onChange={(v) => setFilterDistrict(v)}
                />

                <Dropdown
                  size="sm"
                  value={filterType}
                  options={typeOptions}
                  onChange={(v) => setFilterType(v)}
                />

                <Dropdown
                  size="sm"
                  align="end"
                  value={sortBy}
                  options={sortOptions}
                  onChange={(v) => setSortBy(v)}
                />
              </MotionStaggerItem>
            </MotionStagger>

            {propertiesQuery.isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : allProperties.length === 0 ? (
              <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
                <p className="text-sm font-medium">
                  {isAr ? 'لا توجد وحدات مطابقة للبحث' : 'No properties matched your filter criteria'}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilterDistrict('all');
                    setFilterType('all');
                    setSearchQuery('');
                  }}
                >
                  {isAr ? 'إعادة الضبط' : 'Reset Filters'}
                </Button>
              </div>
            ) : (
              <MotionStagger
                key={`catalog-properties-${filterDistrict}-${filterType}-${sortBy}`}
                trigger="mount"
                stagger={0.055}
                delayChildren={0.06}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {allProperties.map((property) => (
                  <MotionStaggerItem key={property.id} variant="card">
                    <PropertyCard
                      property={property}
                      locale={locale}
                      currency={currency}
                      egpPerUsd={egpPerUsd}
                      onSelect={(p) => {
                        navigateWeb('property-detail', p.slug);
                      }}
                    />
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
            )}
          </section>
        )}

        {/* Property Detail View */}
        {webRoute === 'property-detail' &&
          (detailPropertyQuery.isLoading && !inspectedProperty ? (
            <SkeletonDetail />
          ) : (
            inspectedProperty && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-8">
            <button
              type="button"
              onClick={() => navigateWeb('properties')}
              className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white cursor-pointer"
            >
              {isAr ? '← العودة إلى دليل العقارات' : '← Back to Properties Catalog'}
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              <div className="lg:col-span-7 space-y-6">
                <PropertyGalleryLightbox
                  key={inspectedProperty.id}
                  images={
                    inspectedProperty.gallery.length > 0
                      ? inspectedProperty.gallery
                      : [inspectedProperty.heroImage]
                  }
                  title={inspectedProperty.title[locale]}
                  locale={locale}
                />

                <div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {inspectedProperty.districtLabel[locale]} · {inspectedProperty.projectName[locale]} · {inspectedProperty.referenceCode}
                  </p>
                  <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
                    {inspectedProperty.title[locale]}
                  </h1>
                  <p className="mt-2 font-mono text-xl sm:text-2xl font-semibold tabular-nums text-amber-800 dark:text-amber-400">
                    {formatCurrency(inspectedProperty.priceEgp, currency, locale, egpPerUsd)}
                  </p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-600 dark:text-stone-300">
                    {inspectedProperty.description[locale]}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-stone-200 dark:border-zinc-800 py-5 tabular-nums">
                  <div>
                    <span className="text-xs text-stone-500">{isAr ? 'المساحة' : 'Built Area'}</span>
                    <p className="mt-1 font-mono text-lg font-semibold">
                      {inspectedProperty.areaSqm} {isAr ? 'م²' : 'sqm'}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500">{isAr ? 'غرف النوم' : 'Bedrooms'}</span>
                    <p className="mt-1 font-mono text-lg font-semibold">{inspectedProperty.bedrooms}</p>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500">{isAr ? 'الحمامات' : 'Bathrooms'}</span>
                    <p className="mt-1 font-mono text-lg font-semibold">{inspectedProperty.bathrooms}</p>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500">{isAr ? 'الاستلام' : 'Delivery'}</span>
                    <p className="mt-1 font-mono text-lg font-semibold">
                      {inspectedProperty.paymentPlan.deliveryYear}
                    </p>
                  </div>
                </div>

                {/* Interactive Mortgage & Investment ROI Calculator */}
                <PropertyRoiCalculator
                  key={inspectedProperty.id}
                  property={inspectedProperty}
                  locale={locale}
                  currency={currency}
                  egpPerUsd={egpPerUsd}
                />

                <div>
                  <h2 className="text-base font-semibold mb-3">
                    {isAr ? 'المميزات والمرافق' : 'Architectural Amenities'}
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {inspectedProperty.amenities.map((amenity, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
                        <Check className="h-4 w-4 text-amber-700 dark:text-amber-400 shrink-0" />
                        {amenity[locale]}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <aside className="lg:col-span-5">
                <MotionReveal
                  delay={0.08}
                  className="lg:sticky lg:top-24 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6"
                >
                  <h2 className="text-lg font-semibold mb-1">
                    {isAr ? 'احجز معاينة خاصة لهذه الوحدة' : 'Schedule a Private Viewing'}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mb-5">
                    {inspectedProperty.developerName[locale]} · {inspectedProperty.address[locale]}
                  </p>
                  <LeadForm
                    locale={locale}
                    propertyId={inspectedProperty.id}
                    propertyTitle={inspectedProperty.title[locale]}
                    source="property_detail"
                  />
                </MotionReveal>
              </aside>
            </div>
          </section>
          )))}

        {/* Projects Directory */}
        {webRoute === 'projects' && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
            <MotionStagger trigger="mount" stagger={0.065}>
              <MotionStaggerItem variant="hero">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {isAr ? 'المشروعات العقارية الكبرى' : 'Master Developments'}
                </h1>
              </MotionStaggerItem>
              <MotionStaggerItem variant="hero">
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                  {isAr
                    ? 'مشروعات سكنية وساحلية متكاملة من كبرى شركات التطوير في مصر'
                    : 'Flagship gated communities across New Cairo, New Capital, Sheikh Zayed, and Ras El Hekma'}
                </p>
              </MotionStaggerItem>
            </MotionStagger>
            {projectsQuery.isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
              </div>
            ) : (
              <MotionStagger trigger="mount" stagger={0.06} delayChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.map((project) => (
                  <MotionStaggerItem key={project.id} variant="card">
                    <ProjectCard
                      project={project}
                      locale={locale}
                      currency={currency}
                      egpPerUsd={egpPerUsd}
                      onSelect={(proj) => navigateWeb('project-detail', proj.slug)}
                    />
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
            )}
          </section>
        )}

        {/* Project Detail */}
        {webRoute === 'project-detail' &&
          (detailProjectQuery.isLoading && !inspectedProject ? (
            <SkeletonDetail />
          ) : (
            inspectedProject && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-8">
            <button
              type="button"
              onClick={() => navigateWeb('projects')}
              className="text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white cursor-pointer"
            >
              {isAr ? '← العودة إلى المشروعات' : '← Back to Master Projects'}
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              <div className="lg:col-span-7 space-y-6">
                <img
                  src={inspectedProject.heroImage}
                  alt={inspectedProject.name[locale]}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full rounded-xl object-cover border border-stone-200 dark:border-zinc-800"
                />
                <div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {inspectedProject.developerName[locale]} · {inspectedProject.districtLabel[locale]}
                  </p>
                  <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
                    {inspectedProject.name[locale]}
                  </h1>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-stone-600 dark:text-stone-300">
                    {inspectedProject.description[locale]}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-stone-200 dark:border-zinc-800 py-5 tabular-nums">
                  <div>
                    <span className="text-xs text-stone-500">{isAr ? 'الأسعار تبدأ من' : 'Starting Price'}</span>
                    <p className="mt-1 font-mono font-semibold">
                      {formatCurrency(inspectedProject.startingPriceEgp, currency, locale, egpPerUsd)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500">{isAr ? 'نسبة التنفيذ' : 'Construction'}</span>
                    <p className="mt-1 font-mono font-semibold">{inspectedProject.constructionProgress}%</p>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500">{isAr ? 'الاستلام' : 'Delivery'}</span>
                    <p className="mt-1 font-mono font-semibold">{inspectedProject.deliveryYear}</p>
                  </div>
                </div>

                <ul className="space-y-2">
                  {inspectedProject.highlights.map((h, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-amber-700 dark:text-amber-400 shrink-0" />
                      {h[locale]}
                    </li>
                  ))}
                </ul>
              </div>

              <MotionReveal
                delay={0.08}
                className="lg:col-span-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 h-fit"
              >
                <h2 className="text-lg font-semibold mb-4">
                  {isAr ? 'احصل على كتيب المشروع والأسعار' : 'Request Masterplan & Price Sheet'}
                </h2>
                <LeadForm locale={locale} projectId={inspectedProject.id} source="project_inquiry" />
              </MotionReveal>
            </div>
          </section>
          )))}

        {/* Developers Directory */}
        {webRoute === 'developers' && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
            <MotionStagger trigger="mount" stagger={0.065}>
              <MotionStaggerItem variant="hero">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {isAr ? 'دليل المطورين العقاريين' : 'Master Developers Directory'}
                </h1>
              </MotionStaggerItem>
              <MotionStaggerItem variant="hero">
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                  {isAr
                    ? 'سجل التسليمات ومحفظة الأراضي لأكبر شركات التطوير العقاري'
                    : 'Track records, delivered communities, and land bank scale'}
                </p>
              </MotionStaggerItem>
            </MotionStagger>
            {developersQuery.isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
              </div>
            ) : (
              <MotionStagger trigger="mount" stagger={0.06} delayChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {developers.map((dev) => (
                  <MotionStaggerItem key={dev.id}>
                    <MotionMagneticCard className="rounded-xl h-full" lift={-4}>
                      <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-300 hover:border-amber-700/60 dark:hover:border-amber-500/50">
                        <div className="aspect-[16/8] w-full overflow-hidden bg-stone-200 dark:bg-zinc-800">
                          <img
                            src={dev.coverImage}
                            alt={dev.name[locale]}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                          />
                        </div>
                        <div className="p-5 sm:p-6 space-y-3">
                          <p className="text-xs text-stone-500">
                            {dev.headquarters[locale]} · {isAr ? 'تأسست عام' : 'Est.'} {dev.foundedYear}
                          </p>
                          <h2 className="text-xl font-semibold group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                            {dev.name[locale]}
                          </h2>
                          <p className="text-sm text-stone-600 dark:text-stone-400">{dev.summary[locale]}</p>
                          <div className="grid grid-cols-3 gap-3 border-t border-stone-100 dark:border-zinc-800 pt-4 text-xs tabular-nums">
                            <div>
                              <span className="text-stone-500">{isAr ? 'وحدات مسلمة' : 'Delivered'}</span>
                              <p className="mt-0.5 font-mono font-semibold">{dev.deliveredUnits.toLocaleString()}</p>
                            </div>
                            <div>
                              <span className="text-stone-500">{isAr ? 'المشروعات' : 'Projects'}</span>
                              <p className="mt-0.5 font-mono font-semibold">{dev.activeProjectsCount}</p>
                            </div>
                            <div>
                              <span className="text-stone-500">{isAr ? 'محفظة الأراضي' : 'Land Bank'}</span>
                              <p className="mt-0.5 font-mono font-semibold">{dev.landBankMillionSqm}M sqm</p>
                            </div>
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-amber-700 dark:bg-amber-500 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 ${
                            isAr ? 'origin-right' : 'origin-left'
                          }`}
                        />
                      </article>
                    </MotionMagneticCard>
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
            )}
          </section>
        )}

        {/* Locations Guide */}
        {webRoute === 'locations' && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
            <MotionStagger trigger="mount" stagger={0.065}>
              <MotionStaggerItem variant="hero">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {isAr ? 'المناطق والوجهات العقارية' : 'Egypt Property Locations'}
                </h1>
              </MotionStaggerItem>
              <MotionStaggerItem variant="hero">
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                  {isAr
                    ? 'مقارنة متوسط سعر المتر والمشروعات النشطة في أهم المدن الجديدة'
                    : 'District benchmarks and active residential corridors across Egypt'}
                </p>
              </MotionStaggerItem>
            </MotionStagger>
            {locationsQuery.isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
              </div>
            ) : (
              <MotionStagger trigger="mount" stagger={0.06} delayChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {locations.map((loc) => (
                  <MotionStaggerItem key={loc.slug}>
                    <MotionMagneticCard className="rounded-xl h-full" lift={-4}>
                      <article className="group relative overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col justify-between h-full transition-colors duration-300 hover:border-amber-700/60 dark:hover:border-amber-500/50">
                        <div className="aspect-[16/9] w-full overflow-hidden bg-stone-200 dark:bg-zinc-800">
                          <img
                            src={loc.heroImage}
                            alt={loc.name[locale]}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                          />
                        </div>
                        <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-3">
                            <p className="text-xs text-stone-500">
                              {loc.region[locale]} · {loc.activeProjectsCount} {isAr ? 'مشروعاً نشطاً' : 'Active Projects'}
                            </p>
                            <h2 className="text-xl font-semibold group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                              {loc.name[locale]}
                            </h2>
                            <p className="text-sm text-stone-600 dark:text-stone-400">{loc.summary[locale]}</p>
                          </div>
                          <div className="pt-3 border-t border-stone-100 dark:border-zinc-800 flex items-center justify-between gap-4">
                            <span className="font-mono text-sm font-semibold tabular-nums">
                              {formatCurrency(loc.avgPricePerSqmEgp, currency, locale, egpPerUsd)} / {isAr ? 'م²' : 'sqm'}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setFilterDistrict(loc.slug);
                                navigateWeb('properties');
                              }}
                            >
                              {isAr ? 'عرض الوحدات' : 'Browse Units'}
                            </Button>
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-amber-700 dark:bg-amber-500 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 ${
                            isAr ? 'origin-right' : 'origin-left'
                          }`}
                        />
                      </article>
                    </MotionMagneticCard>
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
            )}
          </section>
        )}

        {/* Articles / Insights */}
        {webRoute === 'articles' && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
            <MotionStagger trigger="mount" stagger={0.065}>
              <MotionStaggerItem variant="hero">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {isAr ? 'أبحاث السوق والمقالات' : 'Market Insights & Advisory Research'}
                </h1>
              </MotionStaggerItem>
              <MotionStaggerItem variant="hero">
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                  {isAr
                    ? 'تقارير تحليلية عن العوائد الاستثمارية وتطور البنية التحتية في مصر'
                    : 'Data-backed research on Egyptian residential yields and urban growth corridors'}
                </p>
              </MotionStaggerItem>
            </MotionStagger>
            {articlesQuery.isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SkeletonCard aspect="16/10" />
                <SkeletonCard aspect="16/10" />
              </div>
            ) : (
              <MotionStagger trigger="mount" stagger={0.06} delayChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {articles.map((art) => (
                  <MotionStaggerItem key={art.id}>
                    <MotionMagneticCard className="rounded-xl h-full" lift={-4}>
                      <article className="group relative overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col justify-between h-full transition-colors duration-300 hover:border-amber-700/60 dark:hover:border-amber-500/50">
                        <div className="aspect-[16/9] w-full overflow-hidden bg-stone-200 dark:bg-zinc-800">
                          <img
                            src={art.coverImage}
                            alt={art.title[locale]}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                          />
                        </div>
                        <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-3">
                            <p className="text-xs text-stone-500">
                              {art.category[locale]} · {art.publishedAt} · {art.readMinutes} {isAr ? 'دقائق للقراءة' : 'min read'}
                            </p>
                            <h2 className="text-xl font-semibold group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                              {art.title[locale]}
                            </h2>
                            <p className="text-sm text-stone-600 dark:text-stone-400">{art.excerpt[locale]}</p>
                          </div>
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedArticleSlug(art.slug);
                                navigateWeb('article-detail');
                              }}
                              className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
                            >
                              {isAr ? 'قراءة التقرير كاملاً' : 'Read Full Brief'} →
                            </button>
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-amber-700 dark:bg-amber-500 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 ${
                            isAr ? 'origin-right' : 'origin-left'
                          }`}
                        />
                      </article>
                    </MotionMagneticCard>
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
            )}
          </section>
        )}

        {/* Article Detail */}
        {webRoute === 'article-detail' &&
          (articlesQuery.isLoading && !inspectedArticle ? (
            <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-12 space-y-6 animate-pulse">
              <div className="h-4 w-36 rounded bg-stone-200 dark:bg-zinc-800" />
              <div className="h-8 w-3/4 rounded bg-stone-200 dark:bg-zinc-800" />
              <div className="aspect-[16/9] w-full rounded-xl bg-stone-200 dark:bg-zinc-800" />
              <div className="h-4 w-full rounded bg-stone-100 dark:bg-zinc-800/70" />
              <div className="h-4 w-5/6 rounded bg-stone-100 dark:bg-zinc-800/70" />
            </div>
          ) : (
            inspectedArticle && (
              <MotionReveal className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-12 space-y-6">
                <button
                  type="button"
                  onClick={() => navigateWeb('articles')}
                  className="text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white cursor-pointer"
                >
                  {isAr ? '← العودة إلى المقالات' : '← Back to Market Insights'}
                </button>
                <p className="text-xs text-stone-500">
                  {inspectedArticle.category[locale]} · {inspectedArticle.author} · {inspectedArticle.publishedAt}
                </p>
                <MotionMaskText>
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                    {inspectedArticle.title[locale]}
                  </h1>
                </MotionMaskText>
                <img
                  src={inspectedArticle.coverImage}
                  alt={inspectedArticle.title[locale]}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full rounded-xl object-cover border border-stone-200 dark:border-zinc-800"
                />
                <p className="text-base leading-relaxed text-stone-700 dark:text-stone-300">
                  {inspectedArticle.body[locale]}
                </p>
              </MotionReveal>
            )
          ))}

        {/* Advisory & Contact */}
        {(webRoute === 'advisory' || webRoute === 'contact') && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <MotionStagger trigger="mount" stagger={0.07} className="lg:col-span-6 space-y-6">
              <MotionStaggerItem variant="hero">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {webRoute === 'advisory'
                    ? isAr
                      ? 'الاستشارات العقارية وإدارة الثروات'
                      : 'Private Client Real Estate Advisory'
                    : isAr
                      ? 'تواصل مع مكتب الاستشارات'
                      : 'Schedule a Private Consultation'}
                </h1>
              </MotionStaggerItem>
              <MotionStaggerItem variant="hero">
                <p className="text-sm sm:text-base leading-relaxed text-stone-600 dark:text-stone-300">
                  {isAr
                    ? 'نقدم تحليلات مقارنة للعائد الإيجاري ونمو رأس المال في القاهرة الجديدة والعاصمة الإدارية والشيخ زايد والساحل الشمالي.'
                    : 'Our advisory team structures acquisitions across primary off-plan launches and prime ready-to-move estates with full legal due diligence.'}
                </p>
              </MotionStaggerItem>

              <MotionStaggerItem variant="hero" className="space-y-4 border-t border-stone-200 dark:border-zinc-800 pt-6">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold">
                      {isAr ? 'مكتب القاهرة الجديدة' : 'New Cairo Advisory Hub'}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {isAr
                        ? 'شارع التسعين الشمالي، التجمع الخامس، القاهرة'
                        : 'Northern 90th Street, Fifth Settlement, New Cairo'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold">
                      {isAr ? 'مكتب غرب القاهرة' : 'West Cairo Gallery'}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {isAr ? 'أركان بلازا، مدينة الشيخ زايد، الجيزة' : 'Arkan Plaza, Sheikh Zayed City, Giza'}
                    </p>
                  </div>
                </div>
              </MotionStaggerItem>
            </MotionStagger>

            <MotionReveal
              trigger="mount"
              delay={0.1}
              className="lg:col-span-6 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-8"
            >
              <LeadForm locale={locale} source="contact_page" />
            </MotionReveal>
          </section>
        )}
      </main>

      <footer className="border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="mx-auto flex max-w-[1440px] flex-col md:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 py-8 text-xs text-stone-500 dark:text-stone-400">
          <div className="flex items-center gap-3">
            <img src="/icons/icon.svg" alt="" aria-hidden="true" className="h-5 w-5 rounded shrink-0" />
            <span className="font-semibold text-stone-900 dark:text-stone-100">
              {SITE_CONFIG.brandName[locale]}
            </span>
            <span>·</span>
            <span>{isAr ? 'جميع الحقوق محفوظة ٢٠٢٦' : '© 2026 Egy Property'}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => navigateWeb(item.route)}
                className="hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigateWeb('advisory')}
              className="hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
            >
              {isAr ? 'الاستشارات' : 'Advisory'}
            </button>
            <button
              type="button"
              onClick={() => openCookieSettings()}
              className="hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
            >
              {isAr ? 'إعدادات الكوكيز' : 'Cookie Preferences'}
            </button>
          </div>
        </div>
      </footer>

      <CookieConsentModal
        locale={locale}
        onPrivacyClick={() => navigateWeb('advisory')}
      />
    </div>
  );
}
