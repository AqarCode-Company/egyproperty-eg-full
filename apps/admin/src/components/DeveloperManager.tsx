'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Building2,
  Check,
  Globe,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  egyPropertyClient,
  IMG_CHALET_NORTH_COAST,
  IMG_HERO_CAIRO,
  IMG_INTERIOR_SUITE,
  IMG_PENTHOUSE_ZAYED,
  IMG_TOWER_NEW_CAPITAL,
  IMG_VILLA_NEW_CAIRO,
} from '@egy-property/api-client';
import { SITE_CONFIG } from '@egy-property/config';
import {
  upsertDeveloperSchema,
  type UpsertDeveloperInput,
} from '@egy-property/schemas';
import {
  Button,
  Modal,
  MotionMagneticCard,
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
  StatCard,
} from '@egy-property/ui';
import type { Developer, DistrictSlug, Locale } from '@egy-property/types';

const DEVELOPER_COVER_PRESETS = [
  { id: 'hero-cairo', label: 'New Cairo Compound', path: IMG_HERO_CAIRO },
  { id: 'villa-new-cairo', label: 'Fifth Settlement Villas', path: IMG_VILLA_NEW_CAIRO },
  { id: 'penthouse-zayed', label: 'Sheikh Zayed Estates', path: IMG_PENTHOUSE_ZAYED },
  { id: 'chalet-north-coast', label: 'Mediterranean Coastline', path: IMG_CHALET_NORTH_COAST },
  { id: 'tower-new-capital', label: 'New Capital Skyline', path: IMG_TOWER_NEW_CAPITAL },
  { id: 'interior-suite', label: 'Architectural Pavilion', path: IMG_INTERIOR_SUITE },
];

const EMPTY_FORM_VALUES: UpsertDeveloperInput = {
  nameEn: '',
  nameAr: '',
  headquartersEn: '',
  headquartersAr: '',
  summaryEn: '',
  summaryAr: '',
  foundedYear: 2010,
  deliveredUnits: 0,
  activeProjectsCount: 1,
  landBankMillionSqm: 2.5,
  flagshipDistricts: ['new-cairo'],
  coverImage: IMG_HERO_CAIRO,
};

function mapDeveloperToForm(developer: Developer): UpsertDeveloperInput {
  return {
    nameEn: developer.name.en,
    nameAr: developer.name.ar,
    headquartersEn: developer.headquarters.en,
    headquartersAr: developer.headquarters.ar,
    summaryEn: developer.summary.en,
    summaryAr: developer.summary.ar,
    foundedYear: developer.foundedYear,
    deliveredUnits: developer.deliveredUnits,
    activeProjectsCount: developer.activeProjectsCount,
    landBankMillionSqm: developer.landBankMillionSqm,
    flagshipDistricts:
      developer.flagshipDistricts.length > 0 ? developer.flagshipDistricts : ['new-cairo'],
    coverImage: developer.coverImage || IMG_HERO_CAIRO,
  };
}

export interface DeveloperManagerProps {
  initialDevelopers: Developer[];
  initialEditId?: string;
}

export function DeveloperManager({
  initialDevelopers,
  initialEditId,
}: DeveloperManagerProps) {
  const [developers, setDevelopers] = useState<Developer[]>(initialDevelopers);
  const [previewLocale, setPreviewLocale] = useState<Locale>('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState<'all' | DistrictSlug>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDeveloper, setEditingDeveloper] = useState<Developer | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const form = useForm<UpsertDeveloperInput>({
    resolver: zodResolver(upsertDeveloperSchema),
    defaultValues: EMPTY_FORM_VALUES,
  });

  const watchedCoverImage = form.watch('coverImage');

  useEffect(() => {
    if (!initialEditId) return;
    const match = initialDevelopers.find(
      (d) => d.id === initialEditId || d.slug === initialEditId
    );
    if (match) {
      setEditingDeveloper(match);
      form.reset(mapDeveloperToForm(match));
      setModalOpen(true);
    }
  }, [initialEditId, initialDevelopers, form]);

  const districtLabelMap = useMemo(() => {
    const map = new Map<DistrictSlug, { en: string; ar: string }>();
    SITE_CONFIG.districts.forEach((d) => {
      map.set(d.slug, d.label);
    });
    return map;
  }, []);

  const filteredDevelopers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return developers.filter((dev) => {
      if (districtFilter !== 'all' && !dev.flagshipDistricts.includes(districtFilter)) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        dev.name.en,
        dev.name.ar,
        dev.headquarters.en,
        dev.headquarters.ar,
        dev.summary.en,
        dev.summary.ar,
        dev.slug,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [developers, districtFilter, searchQuery]);

  const metrics = useMemo(() => {
    const totalDelivered = developers.reduce((sum, d) => sum + d.deliveredUnits, 0);
    const totalProjects = developers.reduce((sum, d) => sum + d.activeProjectsCount, 0);
    const totalLandBank = developers.reduce((sum, d) => sum + d.landBankMillionSqm, 0);
    return {
      count: developers.length,
      totalDelivered,
      totalProjects,
      totalLandBank: Number(totalLandBank.toFixed(1)),
    };
  }, [developers]);

  function openCreateModal() {
    setEditingDeveloper(null);
    setSubmitError(null);
    form.reset(EMPTY_FORM_VALUES);
    setModalOpen(true);
  }

  function openEditModal(developer: Developer) {
    setEditingDeveloper(developer);
    setSubmitError(null);
    form.reset(mapDeveloperToForm(developer));
    setModalOpen(true);
  }

  async function handleSave(values: UpsertDeveloperInput) {
    setSaving(true);
    setSubmitError(null);
    try {
      if (editingDeveloper) {
        const updated = await egyPropertyClient.developers.update(editingDeveloper.id, values);
        setDevelopers((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setFeedbackMessage(`Updated "${updated.name.en}" (${updated.name.ar}).`);
      } else {
        const created = await egyPropertyClient.developers.create(values);
        setDevelopers((prev) => [created, ...prev]);
        setFeedbackMessage(`Added master developer "${created.name.en}" (${created.name.ar}).`);
      }
      setModalOpen(false);
      setEditingDeveloper(null);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save developer record. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await egyPropertyClient.developers.remove(id);
      const removed = developers.find((d) => d.id === id);
      setDevelopers((prev) => prev.filter((d) => d.id !== id));
      setConfirmDeleteId(null);
      if (removed) {
        setFeedbackMessage(`Removed "${removed.name.en}" from active master developers.`);
      }
    } catch {
      setSubmitError('Unable to remove developer right now.');
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & Top Bar Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-5">
        <div className="space-y-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400"
          >
            <Link href="/" className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors">
              Overview
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/developers"
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            >
              Developers
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-stone-900 dark:text-stone-100 font-medium">Manage</span>
          </nav>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
            Manage Master Developers
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Create and edit bilingual English & Arabic developer profiles, headquarters, land bank scale, and district coverage.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Preview Language"
            className="inline-flex items-center rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-100 dark:bg-zinc-900 p-1"
          >
            <button
              type="button"
              onClick={() => setPreviewLocale('en')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                previewLocale === 'en'
                  ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-stone-50 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              EN Preview
            </button>
            <button
              type="button"
              onClick={() => setPreviewLocale('ar')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                previewLocale === 'ar'
                  ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-stone-50 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              AR Preview
            </button>
          </div>

          <Button
            variant="primary"
            onClick={openCreateModal}
            className="whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Developer
          </Button>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-200"
        >
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" />
            {feedbackMessage}
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-xs font-medium underline underline-offset-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Portfolio KPI Summary Strip */}
      <MotionStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MotionStaggerItem>
          <StatCard
            label="Master Developers"
            value={String(metrics.count)}
            delta="Bilingual EN & AR active"
          />
        </MotionStaggerItem>
        <MotionStaggerItem>
          <StatCard
            label="Delivered Residences"
            value={metrics.totalDelivered.toLocaleString()}
            delta="Cumulative units handed over"
          />
        </MotionStaggerItem>
        <MotionStaggerItem>
          <StatCard
            label="Active Developments"
            value={String(metrics.totalProjects)}
            delta="Across Cairo & Coastal hubs"
          />
        </MotionStaggerItem>
        <MotionStaggerItem>
          <StatCard
            label="Combined Land Bank"
            value={`${metrics.totalLandBank}M sqm`}
            delta="Master-planned footprint"
          />
        </MotionStaggerItem>
      </MotionStagger>

      {/* Search & District Filter Bar */}
      <MotionReveal className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search English or Arabic name, HQ, or summary..."
            className="h-10 w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-950 ps-9 pe-3 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDistrictFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              districtFilter === 'all'
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                : 'bg-stone-100 text-stone-600 hover:text-stone-900 dark:bg-zinc-800 dark:text-stone-300 dark:hover:text-white'
            }`}
          >
            All Districts
          </button>
          {SITE_CONFIG.districts.map((dist) => (
            <button
              key={dist.slug}
              type="button"
              onClick={() => setDistrictFilter(dist.slug)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                districtFilter === dist.slug
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                  : 'bg-stone-100 text-stone-600 hover:text-stone-900 dark:bg-zinc-800 dark:text-stone-300 dark:hover:text-white'
              }`}
            >
              {dist.label[previewLocale]}
            </button>
          ))}
        </div>
      </MotionReveal>

      {/* Developers Directory List / Cards */}
      {filteredDevelopers.length === 0 ? (
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
          <Building2 className="h-8 w-8 mx-auto text-stone-400" />
          <h2 className="text-base font-semibold text-stone-900 dark:text-stone-100">
            No matching master developers
          </h2>
          <p className="text-sm text-stone-500 max-w-md mx-auto">
            {developers.length === 0
              ? 'Start building the developer portfolio by adding your first bilingual master developer profile.'
              : 'No developers match your current search or district filter.'}
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            {developers.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setDistrictFilter('all');
                }}
              >
                Reset Filters
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Add Developer
            </Button>
          </div>
        </div>
      ) : (
        <MotionStagger className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredDevelopers.map((dev) => {
            const districtNames = dev.flagshipDistricts
              .map((slug) => districtLabelMap.get(slug)?.[previewLocale] ?? slug)
              .join(' · ');
            const imageFailed = brokenImages[dev.id];

            return (
              <MotionStaggerItem key={dev.id}>
                <MotionMagneticCard className="rounded-xl" lift={-2}>
                  <article className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden transition-colors duration-200 hover:border-amber-700/50 dark:hover:border-amber-500/40">
                    <div className="flex flex-col sm:flex-row">
                      {/* Cover Media */}
                      <div className="sm:w-44 h-44 sm:h-auto shrink-0 bg-stone-100 dark:bg-zinc-950 relative overflow-hidden">
                        {!imageFailed && dev.coverImage ? (
                          <img
                            src={dev.coverImage}
                            alt={dev.name.en}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [dev.id]: true }))
                            }
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-stone-100 to-stone-200 dark:from-zinc-900 dark:to-zinc-800">
                            <Building2 className="h-6 w-6 text-stone-400 mb-1.5" />
                            <span className="text-xs font-medium text-stone-500 line-clamp-2">
                              {dev.name.en}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Bilingual Details */}
                      <div className="flex-1 p-5 flex flex-col justify-between gap-4 min-w-0">
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h2 className="text-base font-semibold text-stone-900 dark:text-stone-50 truncate">
                                {dev.name.en}
                              </h2>
                              <p
                                dir="rtl"
                                lang="ar"
                                className="text-sm font-medium text-amber-800 dark:text-amber-400 truncate mt-0.5"
                              >
                                {dev.name.ar}
                              </p>
                            </div>
                            <span className="font-mono text-xs text-stone-500 tabular-nums shrink-0">
                              Est. {dev.foundedYear}
                            </span>
                          </div>

                          <div
                            dir={previewLocale === 'ar' ? 'rtl' : 'ltr'}
                            lang={previewLocale}
                            className="space-y-1.5"
                          >
                            <p className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                              <MapPin className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{dev.headquarters[previewLocale]}</span>
                            </p>
                            <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300 line-clamp-2">
                              {dev.summary[previewLocale]}
                            </p>
                          </div>

                          <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                            {districtNames}
                          </p>
                        </div>

                        {/* Tabular Metrics & Actions */}
                        <div className="pt-3 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-5 font-mono text-xs tabular-nums">
                            <div>
                              <span className="block text-[11px] font-sans text-stone-500">
                                Delivered
                              </span>
                              <span className="font-semibold text-stone-900 dark:text-stone-100">
                                {dev.deliveredUnits.toLocaleString()}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[11px] font-sans text-stone-500">
                                Projects
                              </span>
                              <span className="font-semibold text-stone-900 dark:text-stone-100">
                                {dev.activeProjectsCount}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[11px] font-sans text-stone-500">
                                Land Bank
                              </span>
                              <span className="font-semibold text-stone-900 dark:text-stone-100">
                                {dev.landBankMillionSqm}M sqm
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {confirmDeleteId === dev.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(dev.id)}
                                  className="rounded-lg bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg border border-stone-200 dark:border-zinc-700 px-2.5 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 cursor-pointer whitespace-nowrap shrink-0"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openEditModal(dev)}
                                  className="whitespace-nowrap shrink-0"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Edit
                                </Button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(dev.id)}
                                  aria-label={`Remove ${dev.name.en}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-500 hover:text-red-600 hover:border-red-300 dark:hover:border-red-800 transition-colors cursor-pointer shrink-0"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </MotionMagneticCard>
              </MotionStaggerItem>
            );
          })}
        </MotionStagger>
      )}

      {/* Bilingual Add / Edit Developer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          if (!saving) setModalOpen(false);
        }}
        size="xl"
        title={editingDeveloper ? `Edit Master Developer — ${editingDeveloper.name.en}` : 'Add Master Developer'}
        subtitle="Provide synchronized English (LTR) and Arabic (RTL) details validated with shared Zod schemas."
      >
        <form onSubmit={form.handleSubmit(handleSave)} className="space-y-6">
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs text-red-700 dark:text-red-300"
            >
              {submitError}
            </div>
          )}

          {/* Section 1: Bilingual Names & Headquarters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dev-name-en" className="block text-xs font-medium mb-1.5">
                Developer Name (English)
              </label>
              <input
                id="dev-name-en"
                {...form.register('nameEn')}
                placeholder="Ora Developers Egypt"
                className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm"
              />
              {form.formState.errors.nameEn && (
                <p className="mt-1 text-xs text-red-600">{form.formState.errors.nameEn.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="dev-name-ar" className="block text-xs font-medium mb-1.5 text-end">
                اسم المطور العقاري (بالعربية)
              </label>
              <input
                id="dev-name-ar"
                dir="rtl"
                lang="ar"
                {...form.register('nameAr')}
                placeholder="أورا للتطوير العقاري"
                className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm"
              />
              {form.formState.errors.nameAr && (
                <p className="mt-1 text-xs text-red-600 text-end">
                  {form.formState.errors.nameAr.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dev-hq-en" className="block text-xs font-medium mb-1.5">
                Headquarters Location (English)
              </label>
              <input
                id="dev-hq-en"
                {...form.register('headquartersEn')}
                placeholder="ZED East, New Cairo"
                className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm"
              />
              {form.formState.errors.headquartersEn && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.headquartersEn.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dev-hq-ar" className="block text-xs font-medium mb-1.5 text-end">
                المقر الرئيسي (بالعربية)
              </label>
              <input
                id="dev-hq-ar"
                dir="rtl"
                lang="ar"
                {...form.register('headquartersAr')}
                placeholder="زيد إيست، القاهرة الجديدة"
                className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm"
              />
              {form.formState.errors.headquartersAr && (
                <p className="mt-1 text-xs text-red-600 text-end">
                  {form.formState.errors.headquartersAr.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 2: Bilingual Summaries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dev-summary-en" className="block text-xs font-medium mb-1.5">
                Executive Summary (English)
              </label>
              <textarea
                id="dev-summary-en"
                rows={3}
                {...form.register('summaryEn')}
                placeholder="Architectural vision, flagship communities, and track record across Egypt..."
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 p-3 text-sm leading-relaxed"
              />
              {form.formState.errors.summaryEn && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.summaryEn.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dev-summary-ar" className="block text-xs font-medium mb-1.5 text-end">
                النبذة التعريفية للمطور (بالعربية)
              </label>
              <textarea
                id="dev-summary-ar"
                dir="rtl"
                lang="ar"
                rows={3}
                {...form.register('summaryAr')}
                placeholder="الرؤية المعمارية والمجتمعات العمرانية المتكاملة وسابقة الأعمال..."
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 p-3 text-sm leading-relaxed"
              />
              {form.formState.errors.summaryAr && (
                <p className="mt-1 text-xs text-red-600 text-end">
                  {form.formState.errors.summaryAr.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 3: Quantitative Track Record */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label htmlFor="dev-founded" className="block text-xs font-medium mb-1.5">
                Founded Year
              </label>
              <input
                id="dev-founded"
                type="number"
                {...form.register('foundedYear', { valueAsNumber: true })}
                className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm font-mono tabular-nums"
              />
              {form.formState.errors.foundedYear && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.foundedYear.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dev-delivered" className="block text-xs font-medium mb-1.5">
                Delivered Units
              </label>
              <input
                id="dev-delivered"
                type="number"
                {...form.register('deliveredUnits', { valueAsNumber: true })}
                className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm font-mono tabular-nums"
              />
              {form.formState.errors.deliveredUnits && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.deliveredUnits.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dev-projects" className="block text-xs font-medium mb-1.5">
                Active Projects
              </label>
              <input
                id="dev-projects"
                type="number"
                {...form.register('activeProjectsCount', { valueAsNumber: true })}
                className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm font-mono tabular-nums"
              />
              {form.formState.errors.activeProjectsCount && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.activeProjectsCount.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dev-landbank" className="block text-xs font-medium mb-1.5">
                Land Bank (M sqm)
              </label>
              <input
                id="dev-landbank"
                type="number"
                step="0.1"
                {...form.register('landBankMillionSqm', { valueAsNumber: true })}
                className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm font-mono tabular-nums"
              />
              {form.formState.errors.landBankMillionSqm && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.landBankMillionSqm.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 4: Flagship Districts Multi-Select */}
          <Controller
            control={form.control}
            name="flagshipDistricts"
            render={({ field }) => (
              <div className="space-y-2">
                <span className="block text-xs font-medium">
                  Flagship Districts Coverage (Select at least one)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {SITE_CONFIG.districts.map((dist) => {
                    const selected = field.value.includes(dist.slug);
                    return (
                      <button
                        key={dist.slug}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          const next = selected
                            ? field.value.filter((item) => item !== dist.slug)
                            : [...field.value, dist.slug];
                          field.onChange(next);
                        }}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-start text-xs transition-colors cursor-pointer ${
                          selected
                            ? 'border-amber-700 bg-amber-50/70 text-stone-900 dark:border-amber-500 dark:bg-amber-950/30 dark:text-stone-50'
                            : 'border-stone-200 bg-stone-50/60 text-stone-600 hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-stone-400'
                        }`}
                      >
                        <span className="truncate">
                          <span className="font-medium block">{dist.label.en}</span>
                          <span dir="rtl" lang="ar" className="text-[11px] text-stone-500 block">
                            {dist.label.ar}
                          </span>
                        </span>
                        <span
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            selected
                              ? 'border-amber-700 bg-amber-700 text-white dark:border-amber-500 dark:bg-amber-500 dark:text-stone-950'
                              : 'border-stone-300 dark:border-zinc-700'
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {form.formState.errors.flagshipDistricts && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.flagshipDistricts.message}
                  </p>
                )}
              </div>
            )}
          />

          {/* Section 5: Cover Image Asset & URL */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="dev-cover-url" className="text-xs font-medium">
                Cover Photography Asset or URL
              </label>
              <span className="text-[11px] text-stone-500">
                Choose a curated architectural preset or enter an image URL
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {DEVELOPER_COVER_PRESETS.map((preset) => {
                const isSelected = watchedCoverImage === preset.path;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => form.setValue('coverImage', preset.path, { shouldValidate: true })}
                    className={`group relative overflow-hidden rounded-lg border text-start cursor-pointer transition-all ${
                      isSelected
                        ? 'border-amber-700 ring-2 ring-amber-600/30 dark:border-amber-500'
                        : 'border-stone-200 dark:border-zinc-800 hover:border-stone-400'
                    }`}
                  >
                    <img
                      src={preset.path}
                      alt={preset.label}
                      referrerPolicy="no-referrer"
                      className="h-14 w-full object-cover"
                    />
                    <span className="block truncate px-1.5 py-1 text-[10px] font-medium text-stone-700 dark:text-stone-300 bg-white dark:bg-zinc-900">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <input
              id="dev-cover-url"
              {...form.register('coverImage')}
              placeholder="/images/cover-image.jpg"
              className="h-9 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-xs font-mono"
            />
            {form.formState.errors.coverImage && (
              <p className="text-xs text-red-600">{form.formState.errors.coverImage.message}</p>
            )}
          </div>

          {/* Footer Submit Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-stone-200 dark:border-zinc-800 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingDeveloper
                  ? 'Save Developer Changes'
                  : 'Create Master Developer'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
