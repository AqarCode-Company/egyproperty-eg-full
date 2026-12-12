import { useDeferredValue, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  Building2,
  Check,
  Copy,
  Download,
  FileText,
  FolderKanban,
  Globe,
  Kanban,
  LayoutDashboard,
  List,
  MapPin,
  Moon,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
  UserCheck,
  Users,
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
import { SITE_CONFIG, formatCurrency } from '@egy-property/config';
import {
  createArticleSchema,
  createProjectSchema,
  createPropertySchema,
  upsertDeveloperSchema,
  type CreateArticleInput,
  type CreateProjectInput,
  type CreatePropertyInput,
  type UpsertDeveloperInput,
} from '@egy-property/schemas';
import {
  Button,
  DataTable,
  Dropdown,
  EGY_EASE,
  Modal,
  MotionMagneticCard,
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
  SkeletonCard,
  SkeletonListRow,
  SkeletonStatStrip,
  SkeletonTable,
  StatCard,
} from '@egy-property/ui';
import type {
  Developer,
  DistrictSlug,
  Lead,
  LeadStatus,
  Property,
  PropertyStatus,
} from '@egy-property/types';
import { useAppStore, type AdminTab } from '../store/useAppStore';

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const MEDIA_LIBRARY = [
  { id: 'img-1', name: 'New Cairo Twilight Compound', path: IMG_HERO_CAIRO, ratio: '16:9' },
  { id: 'img-2', name: 'Fifth Settlement Courtyard Villa', path: IMG_VILLA_NEW_CAIRO, ratio: '4:3' },
  { id: 'img-3', name: 'Sheikh Zayed Golf Penthouse', path: IMG_PENTHOUSE_ZAYED, ratio: '4:3' },
  { id: 'img-4', name: 'Ras El Hekma Beachfront Villa', path: IMG_CHALET_NORTH_COAST, ratio: '4:3' },
  { id: 'img-5', name: 'New Capital Landmark Tower', path: IMG_TOWER_NEW_CAPITAL, ratio: '16:9' },
  { id: 'img-6', name: 'Double-Height Travertine Suite', path: IMG_INTERIOR_SUITE, ratio: '4:3' },
];

export function AdminPortal() {
  const {
    locale,
    theme,
    currency,
    egpPerUsd,
    adminTab,
    setLocale,
    toggleTheme,
    setCurrency,
    setEgpPerUsd,
    setPortal,
    setAdminTab,
  } = useAppStore();

  const isAr = locale === 'ar';
  const queryClient = useQueryClient();

  const [propertySearch, setPropertySearch] = useState('');
  const [propertyDistrictFilter, setPropertyDistrictFilter] = useState<DistrictSlug | 'all'>('all');
  const [propertyStatusFilter, setPropertyStatusFilter] = useState<PropertyStatus | 'all'>('all');
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [editingDeveloper, setEditingDeveloper] = useState<Developer | null>(null);
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);
  const [crmView, setCrmView] = useState<'list' | 'kanban'>('list');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [leadNotesDraft, setLeadNotesDraft] = useState('');
  const [leadAdvisorDraft, setLeadAdvisorDraft] = useState('');
  const [leadStatusDraft, setLeadStatusDraft] = useState<LeadStatus>('new');
  const [copiedMediaId, setCopiedMediaId] = useState<string | null>(null);
  const [benchmarkDrafts, setBenchmarkDrafts] = useState<Record<string, number>>({});
  const deferredPropertySearch = useDeferredValue(propertySearch);

  const analyticsQuery = useQuery({
    queryKey: ['analytics'],
    queryFn: () => egyPropertyClient.analytics.summary(),
    placeholderData: keepPreviousData,
  });
  const propertiesQuery = useQuery({
    queryKey: ['properties', 'admin'],
    queryFn: () => egyPropertyClient.properties.list({ pageSize: 100 }),
    placeholderData: keepPreviousData,
  });
  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => egyPropertyClient.projects.list(),
    placeholderData: keepPreviousData,
  });
  const developersQuery = useQuery({
    queryKey: ['developers'],
    queryFn: () => egyPropertyClient.developers.list(),
    placeholderData: keepPreviousData,
  });
  const locationsQuery = useQuery({
    queryKey: ['locations'],
    queryFn: () => egyPropertyClient.locations.list(),
    placeholderData: keepPreviousData,
  });
  const leadsQuery = useQuery({
    queryKey: ['leads'],
    queryFn: () => egyPropertyClient.leads.list(),
    placeholderData: keepPreviousData,
  });
  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => egyPropertyClient.users.list(),
    placeholderData: keepPreviousData,
  });
  const articlesQuery = useQuery({
    queryKey: ['articles'],
    queryFn: () => egyPropertyClient.articles.list(),
    placeholderData: keepPreviousData,
  });

  const invalidatePortfolio = () => {
    queryClient.invalidateQueries({ queryKey: ['properties'] });
    queryClient.invalidateQueries({ queryKey: ['analytics'] });
  };

  const savePropertyMutation = useMutation({
    mutationFn: (payload: CreatePropertyInput) =>
      editingProperty
        ? egyPropertyClient.properties.update(editingProperty.id, payload)
        : egyPropertyClient.properties.create(payload),
    onSuccess: () => {
      invalidatePortfolio();
      setShowPropertyModal(false);
      setEditingProperty(null);
      propertyForm.reset();
    },
  });

  const updatePropertyStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: PropertyStatus }) =>
      egyPropertyClient.properties.updateStatus(id, status),
    onSuccess: invalidatePortfolio,
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: (id: string) => egyPropertyClient.properties.toggleFeatured(id),
    onSuccess: invalidatePortfolio,
  });

  const deletePropertyMutation = useMutation({
    mutationFn: (id: string) => egyPropertyClient.properties.remove(id),
    onSuccess: invalidatePortfolio,
  });

  const createProjectMutation = useMutation({
    mutationFn: (payload: CreateProjectInput) => egyPropertyClient.projects.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      setShowProjectModal(false);
      projectForm.reset();
    },
  });

  const updateProjectProgressMutation = useMutation({
    mutationFn: ({ id, progress }: { id: string; progress: number }) =>
      egyPropertyClient.projects.updateProgress(id, progress),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  const updateBenchmarkMutation = useMutation({
    mutationFn: ({ slug, avg }: { slug: DistrictSlug; avg: number }) =>
      egyPropertyClient.locations.updateBenchmark(slug, avg),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['locations'] }),
  });

  const updateLeadMutation = useMutation({
    mutationFn: (args: { id: string; status: LeadStatus; assignedAdvisor?: string; notes?: string }) =>
      egyPropertyClient.leads.update(args.id, {
        status: args.status,
        assignedAdvisor: args.assignedAdvisor,
        notes: args.notes,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      setSelectedLead(null);
    },
  });

  const createArticleMutation = useMutation({
    mutationFn: (payload: CreateArticleInput) => egyPropertyClient.articles.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      setShowArticleModal(false);
      articleForm.reset();
    },
  });

  const deleteArticleMutation = useMutation({
    mutationFn: (id: string) => egyPropertyClient.articles.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['articles'] }),
  });

  const toggleUserMutation = useMutation({
    mutationFn: (id: string) => egyPropertyClient.users.toggleActive(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  const saveDeveloperMutation = useMutation({
    mutationFn: (payload: UpsertDeveloperInput) =>
      editingDeveloper
        ? egyPropertyClient.developers.update(editingDeveloper.id, payload)
        : egyPropertyClient.developers.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['developers'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setShowDeveloperModal(false);
      setEditingDeveloper(null);
      developerForm.reset();
    },
  });

  const propertyForm = useForm<CreatePropertyInput>({
    resolver: zodResolver(createPropertySchema),
    defaultValues: {
      titleEn: '',
      titleAr: '',
      summaryEn: '',
      summaryAr: '',
      district: 'new-cairo',
      type: 'villa',
      status: 'available',
      purpose: 'sale',
      priceEgp: 22000000,
      areaSqm: 340,
      bedrooms: 4,
      bathrooms: 4,
      downPaymentPercent: 10,
      installmentYears: 8,
      deliveryYear: 2027,
      projectId: 'proj-mivida-gardens',
      featured: true,
    },
  });

  const projectForm = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      nameEn: '',
      nameAr: '',
      taglineEn: '',
      taglineAr: '',
      district: 'new-cairo',
      developerId: 'dev-emaar-misr',
      startingPriceEgp: 15000000,
      deliveryYear: 2028,
      downPaymentPercent: 10,
      installmentYears: 8,
    },
  });

  const articleForm = useForm<CreateArticleInput>({
    resolver: zodResolver(createArticleSchema),
    defaultValues: {
      titleEn: '',
      titleAr: '',
      excerptEn: '',
      excerptAr: '',
      bodyEn: '',
      bodyAr: '',
      categoryEn: 'Market Research',
      categoryAr: 'أبحاث السوق',
      author: 'Nourhan Tarek',
    },
  });

  const developerForm = useForm<UpsertDeveloperInput>({
    resolver: zodResolver(upsertDeveloperSchema),
    defaultValues: {
      nameEn: '',
      nameAr: '',
      headquartersEn: '',
      headquartersAr: '',
      summaryEn: '',
      summaryAr: '',
      foundedYear: 2012,
      deliveredUnits: 0,
      activeProjectsCount: 1,
      landBankMillionSqm: 2.5,
      flagshipDistricts: ['new-cairo'],
      coverImage: IMG_HERO_CAIRO,
    },
  });

  const summary = analyticsQuery.data;
  const allProperties = propertiesQuery.data?.items ?? [];
  const filteredProperties = allProperties.filter((p) => {
    if (propertyDistrictFilter !== 'all' && p.district !== propertyDistrictFilter) return false;
    if (propertyStatusFilter !== 'all' && p.status !== propertyStatusFilter) return false;
    if (deferredPropertySearch.trim()) {
      const q = deferredPropertySearch.trim().toLowerCase();
      return (
        p.title.en.toLowerCase().includes(q) ||
        p.title.ar.toLowerCase().includes(q) ||
        p.referenceCode.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const projects = projectsQuery.data ?? [];
  const developers = developersQuery.data ?? [];
  const locations = locationsQuery.data ?? [];
  const leads = leadsQuery.data ?? [];
  const users = usersQuery.data ?? [];
  const articles = articlesQuery.data ?? [];
  const qualifiedLeads = leads.filter((l) => l.status !== 'new' && l.status !== 'archived');
  const customers = leads.filter((l) => l.status !== 'archived');

  const exportQualifiedLeadsCsv = () => {
    const sourceRows = qualifiedLeads.length > 0 ? qualifiedLeads : customers;
    downloadCsv(
      'egy-property-qualified-crm-leads.csv',
      [
        'Lead ID',
        'Full Name',
        'Email',
        'Phone',
        'Preferred Language',
        'Pipeline Stage',
        'Assigned Advisor',
        'Property Interest',
        'Budget EGP',
        'Source',
        'Created At',
        'Advisor Notes',
      ],
      sourceRows.map((l) => [
        l.id,
        l.fullName,
        l.email,
        l.phone,
        l.preferredLocale.toUpperCase(),
        l.status,
        l.assignedAdvisor,
        l.propertyTitle ?? '',
        l.budgetEgp ?? '',
        l.source,
        l.createdAt,
        l.notes ?? l.message,
      ])
    );
  };

  const exportBuyerProfilesCsv = () => {
    downloadCsv(
      'egy-property-buyer-profiles.csv',
      [
        'Client ID',
        'Full Name',
        'Email',
        'Phone',
        'Preferred Language',
        'Budget EGP',
        'Budget USD',
        'Pipeline Stage',
        'Assigned Advisor',
        'Property Interest',
        'Advisor Notes',
      ],
      customers.map((c) => [
        c.id,
        c.fullName,
        c.email,
        c.phone,
        c.preferredLocale.toUpperCase(),
        c.budgetEgp ?? '',
        c.budgetEgp ? Math.round(c.budgetEgp / egpPerUsd) : '',
        c.status,
        c.assignedAdvisor,
        c.propertyTitle ?? '',
        c.notes ?? c.message,
      ])
    );
  };

  const exportQualifiedCrmAndBuyersCsv = () => {
    const qualifiedIds = new Set(qualifiedLeads.map((l) => l.id));
    downloadCsv(
      'egy-property-qualified-leads-and-buyers.csv',
      [
        'Profile Type',
        'Record ID',
        'Full Name',
        'Email',
        'Phone',
        'Preferred Language',
        'Pipeline Stage',
        'Assigned Advisor',
        'Property Interest',
        'Budget EGP',
        'Budget USD',
        'Source',
        'Created At',
        'Advisor Notes',
      ],
      customers.map((record) => [
        qualifiedIds.has(record.id) ? 'Qualified Lead & Buyer' : 'Active Buyer Profile',
        record.id,
        record.fullName,
        record.email,
        record.phone,
        record.preferredLocale.toUpperCase(),
        record.status,
        record.assignedAdvisor,
        record.propertyTitle ?? '',
        record.budgetEgp ?? '',
        record.budgetEgp ? Math.round(record.budgetEgp / egpPerUsd) : '',
        record.source,
        record.createdAt,
        record.notes ?? record.message,
      ])
    );
  };

  const sidebarItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: isAr ? 'نظرة عامة والتحليلات' : 'Overview & Analytics', icon: LayoutDashboard },
    { id: 'properties', label: isAr ? 'مخزون العقارات' : 'Properties Inventory', icon: Building2 },
    { id: 'projects', label: isAr ? 'المشروعات الكبرى' : 'Master Projects', icon: FolderKanban },
    { id: 'developers', label: isAr ? 'المطورون والمناطق' : 'Developers & Locations', icon: MapPin },
    { id: 'crm', label: isAr ? 'مسار مبيعات CRM' : 'CRM Lead Pipeline', icon: Users },
    { id: 'customers', label: isAr ? 'قاعدة العملاء' : 'Customers Directory', icon: UserCheck },
    { id: 'content', label: isAr ? 'المحتوى والوسائط' : 'Content & Media', icon: FileText },
    { id: 'team', label: isAr ? 'الفريق والصلاحيات' : 'Team & RBAC', icon: ShieldCheck },
    { id: 'settings', label: isAr ? 'إعدادات المنصة' : 'Platform Settings', icon: Settings },
  ];

  const statusOptions: Array<{ value: PropertyStatus; label: string }> = [
    { value: 'available', label: isAr ? 'متاح' : 'Available' },
    { value: 'off_plan', label: isAr ? 'قيد الإنشاء' : 'Off-Plan' },
    { value: 'reserved', label: isAr ? 'محجوز' : 'Reserved' },
    { value: 'sold', label: isAr ? 'تم البيع' : 'Sold' },
  ];

  const leadStatusOptions: Array<{ value: LeadStatus; label: string }> = [
    { value: 'new', label: isAr ? 'جديد' : 'New' },
    { value: 'contacted', label: isAr ? 'تم التواصل' : 'Contacted' },
    { value: 'viewing_scheduled', label: isAr ? 'معاينة مجدولة' : 'Viewing Scheduled' },
    { value: 'negotiation', label: isAr ? 'تفاوض' : 'Negotiation' },
    { value: 'closed_won', label: isAr ? 'إغلاق ناجح' : 'Closed Won' },
    { value: 'archived', label: isAr ? 'مؤرشف' : 'Archived' },
  ];

  const openCreateProperty = () => {
    setEditingProperty(null);
    propertyForm.reset({
      titleEn: '',
      titleAr: '',
      summaryEn: '',
      summaryAr: '',
      district: 'new-cairo',
      type: 'villa',
      status: 'available',
      purpose: 'sale',
      priceEgp: 22000000,
      areaSqm: 340,
      bedrooms: 4,
      bathrooms: 4,
      downPaymentPercent: 10,
      installmentYears: 8,
      deliveryYear: 2027,
      projectId: projects[0]?.id ?? 'proj-mivida-gardens',
      featured: true,
    });
    setShowPropertyModal(true);
  };

  const openEditProperty = (prop: Property) => {
    setEditingProperty(prop);
    propertyForm.reset({
      titleEn: prop.title.en,
      titleAr: prop.title.ar,
      summaryEn: prop.summary.en,
      summaryAr: prop.summary.ar,
      district: prop.district,
      type: prop.type,
      status: prop.status,
      purpose: prop.purpose,
      priceEgp: prop.priceEgp,
      areaSqm: prop.areaSqm,
      bedrooms: prop.bedrooms,
      bathrooms: prop.bathrooms,
      downPaymentPercent: prop.paymentPlan.downPaymentPercent,
      installmentYears: prop.paymentPlan.installmentYears,
      deliveryYear: prop.paymentPlan.deliveryYear,
      projectId: prop.projectId,
      featured: prop.featured,
    });
    setShowPropertyModal(true);
  };

  const openLeadDrawer = (lead: Lead) => {
    setSelectedLead(lead);
    setLeadStatusDraft(lead.status);
    setLeadAdvisorDraft(lead.assignedAdvisor);
    setLeadNotesDraft(lead.notes ?? '');
  };

  const pipelineStages: Array<{ status: LeadStatus; label: string }> = [
    { status: 'new', label: isAr ? 'جديد' : 'New' },
    { status: 'contacted', label: isAr ? 'تم التواصل' : 'Contacted' },
    { status: 'viewing_scheduled', label: isAr ? 'معاينة مجدولة' : 'Viewing Scheduled' },
    { status: 'negotiation', label: isAr ? 'تفاوض' : 'Negotiation' },
    { status: 'closed_won', label: isAr ? 'تم الإغلاق' : 'Closed Won' },
  ];

  return (
    <div className="min-h-screen flex bg-stone-50 text-stone-900 dark:bg-zinc-950 dark:text-stone-100 overflow-x-clip">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-e border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
        <div>
          <div className="px-2 pb-5 border-b border-stone-200 dark:border-zinc-800 flex items-center gap-2.5">
            <img src="/icons/icon.svg" alt="" aria-hidden="true" className="h-7 w-7 rounded-md shrink-0" />
            <div>
              <span className="text-base font-bold tracking-tight block leading-none">
                {SITE_CONFIG.brandName[locale]}
              </span>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                {isAr ? 'لوحة العمليات وإدارة العملاء' : 'Operations & CRM Console'}
              </p>
            </div>
          </div>

          <nav className="mt-5 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAdminTab(item.id)}
                  className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'text-white dark:text-zinc-950'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-sidebar-pill"
                      transition={{ duration: 0.22, ease: EGY_EASE }}
                      className="absolute inset-0 rounded-lg bg-stone-900 dark:bg-amber-600"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10 truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className="space-y-2 border-t border-stone-200 dark:border-zinc-800 pt-4"
          onMouseEnter={() => {
            void import('./PublicWebsite');
          }}
        >
          <Button variant="outline" size="sm" className="w-full" onClick={() => setPortal('web')}>
            {isAr ? 'العودة للموقع العام' : 'Open Public Website'}
          </Button>
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-stone-500 dark:text-stone-400">apps/admin</span>
            <span className="text-stone-400">/</span>
            <span className="font-semibold capitalize">{adminTab}</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setLocale(isAr ? 'en' : 'ar')}
              className="rounded-lg border border-stone-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              {isAr ? 'EN' : 'AR'}
            </button>
            <button
              type="button"
              onClick={() => setCurrency(currency === 'EGP' ? 'USD' : 'EGP')}
              className="rounded-lg border border-stone-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-mono cursor-pointer"
            >
              {currency}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 p-2 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Button size="sm" variant="outline" className="lg:hidden" onClick={() => setPortal('web')}>
              {isAr ? 'الموقع' : 'Public Site'}
            </Button>
            <Button size="sm" onClick={openCreateProperty}>
              <Plus className="h-4 w-4" />
              {isAr ? 'إضافة وحدة' : 'Add Residence'}
            </Button>
          </div>
        </header>

        {/* Mobile/Tablet Admin Tab Strip */}
        <div className="flex lg:hidden overflow-x-auto gap-2 border-b border-stone-200 dark:border-zinc-800 px-4 sm:px-6 py-2.5 bg-stone-50 dark:bg-zinc-950">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setAdminTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                adminTab === item.id
                  ? 'bg-stone-900 text-white dark:bg-amber-600 dark:text-zinc-950'
                  : 'bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <motion.div
            key={adminTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: EGY_EASE }}
            className="space-y-8"
          >
            {/* 1. OVERVIEW & ANALYTICS */}
            {adminTab === 'overview' &&
              (analyticsQuery.isLoading || !summary ? (
                <div className="space-y-6">
                  <SkeletonStatStrip />
                  <SkeletonListRow count={3} />
                  <SkeletonTable rows={4} cols={3} />
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-semibold tracking-tight">
                        {isAr ? 'ملخص الأداء والتحليلات' : 'Executive Portfolio Overview'}
                      </h1>
                      <p className="mt-1 text-xs text-stone-500">
                        {isAr
                          ? 'مؤشرات المحفظة العقارية ومسار مبيعات العملاء'
                          : 'Live inventory valuation, CRM pipeline conversion, and district pricing benchmarks'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          downloadCsv(
                            'egy-property-inventory.csv',
                            ['Ref', 'Title', 'District', 'Type', 'Status', 'AreaSqm', 'PriceEGP'],
                            allProperties.map((p) => [
                              p.referenceCode,
                              p.title.en,
                              p.districtLabel.en,
                              p.type,
                              p.status,
                              p.areaSqm,
                              p.priceEgp,
                            ])
                          )
                        }
                      >
                        <Download className="h-3.5 w-3.5" />
                        {isAr ? 'تصدير العقارات CSV' : 'Export Inventory CSV'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={customers.length === 0}
                        onClick={exportQualifiedCrmAndBuyersCsv}
                      >
                        <Download className="h-3.5 w-3.5" />
                        {isAr ? 'تصدير العملاء المؤهلين والمشترين CSV' : 'Export Qualified Leads & Buyers CSV'}
                      </Button>
                    </div>
                  </div>

                  <MotionStagger className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <MotionStaggerItem>
                      <StatCard
                        label={isAr ? 'قيمة المحفظة' : 'Total Portfolio Value'}
                        value={formatCurrency(summary.totalPortfolioValueEgp, currency, locale, egpPerUsd)}
                      />
                    </MotionStaggerItem>
                    <MotionStaggerItem>
                      <StatCard
                        label={isAr ? 'الوحدات النشطة' : 'Active Listings'}
                        value={summary.activeListingsCount}
                      />
                    </MotionStaggerItem>
                    <MotionStaggerItem>
                      <StatCard
                        label={isAr ? 'العملاء المفتوحون' : 'Open CRM Leads'}
                        value={summary.openLeadsCount}
                      />
                    </MotionStaggerItem>
                    <MotionStaggerItem>
                      <StatCard
                        label={isAr ? 'معدل التحويل' : 'Lead Conversion'}
                        value={`${summary.conversionRatePercent}%`}
                      />
                    </MotionStaggerItem>
                  </MotionStagger>

                  {/* Pipeline Funnel Visualization */}
                  <MotionReveal className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="text-sm font-semibold">
                        {isAr ? 'توزيع مراحل العملاء (CRM Funnel)' : 'Lead Pipeline Stage Distribution'}
                      </h2>
                      <span className="font-mono text-xs text-stone-500 tabular-nums">
                        {leads.length} {isAr ? 'إجمالي' : 'Total'}
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {pipelineStages.map((stage) => {
                        const count = leads.filter((l) => l.status === stage.status).length;
                        const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
                        return (
                          <div key={stage.status} className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium">{stage.label}</span>
                              <span className="font-mono text-stone-500 tabular-nums">
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-zinc-800">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: Math.max(0.03, pct / 100) }}
                                transition={{ duration: 0.55, ease: EGY_EASE }}
                                style={{ transformOrigin: isAr ? 'right' : 'left' }}
                                className="h-full w-full rounded-full bg-amber-700 dark:bg-amber-500"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </MotionReveal>

                  <div className="space-y-3">
                    <h2 className="text-sm font-semibold">
                      {isAr ? 'متوسط سعر المتر حسب المنطقة' : 'District Pricing Benchmarks'}
                    </h2>
                    <DataTable
                      rows={summary.districtBreakdown}
                      getRowKey={(row) => row.district}
                      columns={[
                        {
                          key: 'district',
                          header: isAr ? 'المنطقة' : 'District',
                          render: (row) => <span className="font-medium">{row.label[locale]}</span>,
                        },
                        {
                          key: 'count',
                          header: isAr ? 'عدد الوحدات' : 'Listings',
                          align: 'end',
                          render: (row) => <span className="font-mono">{row.listingCount}</span>,
                        },
                        {
                          key: 'avg',
                          header: isAr ? 'متوسط سعر المتر' : 'Avg Price / sqm',
                          align: 'end',
                          render: (row) => (
                            <span className="font-mono">
                              {formatCurrency(row.avgPricePerSqmEgp, currency, locale, egpPerUsd)}
                            </span>
                          ),
                        },
                      ]}
                    />
                  </div>
                </>
              ))}

              {/* 2. PROPERTIES INVENTORY */}
              {adminTab === 'properties' && (
                <div className="space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                      <input
                        type="text"
                        value={propertySearch}
                        onChange={(e) => setPropertySearch(e.target.value)}
                        placeholder={isAr ? 'بحث بالكود أو الاسم...' : 'Filter by code or title...'}
                        className="h-9 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 text-xs"
                      />
                      <Dropdown
                        size="sm"
                        value={propertyDistrictFilter}
                        options={[
                          { value: 'all', label: isAr ? 'كل المناطق' : 'All Districts' },
                          ...SITE_CONFIG.districts.map((d) => ({
                            value: d.slug,
                            label: d.label[locale],
                          })),
                        ]}
                        onChange={setPropertyDistrictFilter}
                      />
                      <Dropdown
                        size="sm"
                        value={propertyStatusFilter}
                        options={[
                          { value: 'all', label: isAr ? 'كل الحالات' : 'All Statuses' },
                          ...statusOptions,
                        ]}
                        onChange={setPropertyStatusFilter}
                      />
                    </div>
                  </div>

                  {propertiesQuery.isLoading ? (
                    <SkeletonTable rows={6} cols={6} />
                  ) : (
                    <DataTable<Property>
                      rows={filteredProperties}
                    getRowKey={(p) => p.id}
                    emptyTitle={isAr ? 'لا توجد وحدات مطابقة' : 'No properties matched your filters'}
                    emptyAction={
                      <Button size="sm" onClick={openCreateProperty}>
                        {isAr ? 'إضافة وحدة جديدة' : 'Create Property'}
                      </Button>
                    }
                    columns={[
                      {
                        key: 'ref',
                        header: 'Ref',
                        render: (p) => <span className="font-mono text-xs">{p.referenceCode}</span>,
                      },
                      {
                        key: 'title',
                        header: isAr ? 'الوحدة' : 'Title',
                        render: (p) => (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleFeaturedMutation.mutate(p.id)}
                              title={p.featured ? 'Featured' : 'Set Featured'}
                              className="cursor-pointer shrink-0"
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  p.featured
                                    ? 'fill-amber-500 text-amber-500'
                                    : 'text-stone-300 dark:text-zinc-600'
                                }`}
                              />
                            </button>
                            <span className="font-medium">{p.title[locale]}</span>
                          </div>
                        ),
                      },
                      {
                        key: 'district',
                        header: isAr ? 'المنطقة' : 'District',
                        render: (p) => <span className="text-stone-500">{p.districtLabel[locale]}</span>,
                      },
                      {
                        key: 'area',
                        header: isAr ? 'المساحة' : 'Area',
                        align: 'end',
                        render: (p) => <span className="font-mono">{p.areaSqm} sqm</span>,
                      },
                      {
                        key: 'price',
                        header: isAr ? 'السعر' : 'Price',
                        align: 'end',
                        render: (p) => (
                          <span className="font-mono">
                            {formatCurrency(p.priceEgp, currency, locale, egpPerUsd)}
                          </span>
                        ),
                      },
                      {
                        key: 'status',
                        header: isAr ? 'الحالة' : 'Status',
                        render: (p) => (
                          <Dropdown
                            size="sm"
                            value={p.status}
                            options={statusOptions}
                            onChange={(status) =>
                              updatePropertyStatusMutation.mutate({ id: p.id, status })
                            }
                          />
                        ),
                      },
                      {
                        key: 'action',
                        header: isAr ? 'إجراءات' : 'Actions',
                        align: 'end',
                        render: (p) => (
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditProperty(p)}
                              aria-label={`Edit ${p.title[locale]}`}
                              className="text-stone-500 hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deletePropertyMutation.mutate(p.id)}
                              aria-label={`Delete ${p.title[locale]}`}
                              className="text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ),
                      },
                    ]}
                  />
                  )}
                </div>
              )}

              {/* 3. MASTER PROJECTS */}
              {adminTab === 'projects' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-4">
                    <h1 className="text-xl font-semibold">
                      {isAr ? 'إدارة المشروعات الكبرى' : 'Master Developments'}
                    </h1>
                    <Button size="sm" onClick={() => setShowProjectModal(true)}>
                      <Plus className="h-4 w-4" />
                      {isAr ? 'مشروع جديد' : 'New Project'}
                    </Button>
                  </div>

                  {projectsQuery.isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <SkeletonCard aspect="16/10" />
                      <SkeletonCard aspect="16/10" />
                    </div>
                  ) : (
                    <MotionStagger className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {projects.map((proj) => (
                        <MotionStaggerItem key={proj.id}>
                          <MotionMagneticCard className="rounded-xl" lift={-3}>
                            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4 transition-colors duration-200 hover:border-amber-700/50 dark:hover:border-amber-500/40">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <p className="text-xs text-stone-500">
                                    {proj.developerName[locale]} · {proj.districtLabel[locale]}
                                  </p>
                                  <h3 className="mt-1 text-lg font-semibold">{proj.name[locale]}</h3>
                                </div>
                                <span className="font-mono text-xs font-semibold tabular-nums">
                                  {proj.constructionProgress}%
                                </span>
                              </div>

                              <div className="space-y-1.5">
                                <label className="block text-xs text-stone-500">
                                  {isAr ? 'تحديث نسبة الإنجاز' : 'Construction Progress'}
                                </label>
                                <input
                                  type="range"
                                  min={0}
                                  max={100}
                                  step={5}
                                  value={proj.constructionProgress}
                                  onChange={(e) =>
                                    updateProjectProgressMutation.mutate({
                                      id: proj.id,
                                      progress: Number(e.target.value),
                                    })
                                  }
                                  className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
                                />
                              </div>

                              <p className="text-xs font-mono text-stone-500 tabular-nums">
                                {isAr ? 'يبدأ من' : 'From'}{' '}
                                {formatCurrency(proj.startingPriceEgp, currency, locale, egpPerUsd)} ·{' '}
                                {isAr ? 'تسليم' : 'Delivery'} {proj.deliveryYear}
                              </p>
                            </div>
                          </MotionMagneticCard>
                        </MotionStaggerItem>
                      ))}
                    </MotionStagger>
                  )}
                </div>
              )}

              {/* 4. DEVELOPERS & LOCATIONS BENCHMARKS */}
              {adminTab === 'developers' && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-lg font-semibold">
                        {isAr ? 'المطورون العقاريون' : 'Master Developers'}
                      </h2>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setEditingDeveloper(null);
                          developerForm.reset({
                            nameEn: '',
                            nameAr: '',
                            headquartersEn: '',
                            headquartersAr: '',
                            summaryEn: '',
                            summaryAr: '',
                            foundedYear: 2012,
                            deliveredUnits: 0,
                            activeProjectsCount: 1,
                            landBankMillionSqm: 2.5,
                            flagshipDistricts: ['new-cairo'],
                            coverImage: IMG_HERO_CAIRO,
                          });
                          setShowDeveloperModal(true);
                        }}
                      >
                        <Plus className="h-4 w-4" />
                        {isAr ? 'إضافة مطور عقاري' : 'Add Developer'}
                      </Button>
                    </div>
                    {developersQuery.isLoading ? (
                      <SkeletonListRow count={4} />
                    ) : (
                      <MotionStagger className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {developers.map((dev) => (
                          <MotionStaggerItem key={dev.id}>
                            <MotionMagneticCard className="rounded-xl" lift={-2}>
                              <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex items-center justify-between gap-4 transition-colors duration-200 hover:border-amber-700/50 dark:hover:border-amber-500/40">
                                <div className="min-w-0">
                                  <h3 className="font-semibold truncate">{dev.name[locale]}</h3>
                                  <p className="text-xs text-stone-500 mt-0.5 truncate">
                                    {dev.headquarters[locale]} · {dev.deliveredUnits.toLocaleString()}{' '}
                                    {isAr ? 'وحدة' : 'delivered'}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                  <div className="text-end font-mono text-xs tabular-nums">
                                    <p className="font-semibold">{dev.activeProjectsCount} {isAr ? 'مشاريع' : 'projects'}</p>
                                    <p className="text-stone-500">{dev.landBankMillionSqm}M sqm</p>
                                  </div>
                                  <button
                                    type="button"
                                    aria-label={`Edit ${dev.name.en}`}
                                    onClick={() => {
                                      setEditingDeveloper(dev);
                                      developerForm.reset({
                                        nameEn: dev.name.en,
                                        nameAr: dev.name.ar,
                                        headquartersEn: dev.headquarters.en,
                                        headquartersAr: dev.headquarters.ar,
                                        summaryEn: dev.summary.en,
                                        summaryAr: dev.summary.ar,
                                        foundedYear: dev.foundedYear,
                                        deliveredUnits: dev.deliveredUnits,
                                        activeProjectsCount: dev.activeProjectsCount,
                                        landBankMillionSqm: dev.landBankMillionSqm,
                                        flagshipDistricts:
                                          dev.flagshipDistricts.length > 0
                                            ? dev.flagshipDistricts
                                            : ['new-cairo'],
                                        coverImage: dev.coverImage || IMG_HERO_CAIRO,
                                      });
                                      setShowDeveloperModal(true);
                                    }}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </MotionMagneticCard>
                          </MotionStaggerItem>
                        ))}
                      </MotionStagger>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold">
                      {isAr ? 'مؤشر أسعار المناطق (ج.م / م²)' : 'District Price-per-Sqm Benchmarks'}
                    </h2>
                    {locationsQuery.isLoading ? (
                      <SkeletonListRow count={4} />
                    ) : (
                      <MotionStagger className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {locations.map((loc) => {
                          const draftVal = benchmarkDrafts[loc.slug] ?? loc.avgPricePerSqmEgp;
                          return (
                            <MotionStaggerItem key={loc.slug}>
                              <MotionMagneticCard className="rounded-xl" lift={-2}>
                                <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3 transition-colors duration-200 hover:border-amber-700/50 dark:hover:border-amber-500/40">
                                  <div className="flex justify-between items-center gap-2">
                                    <h3 className="font-semibold">{loc.name[locale]}</h3>
                                    <span className="text-xs text-stone-500">{loc.activeProjectsCount} projects</span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <input
                                      type="number"
                                      value={draftVal}
                                      onChange={(e) =>
                                        setBenchmarkDrafts((s) => ({
                                          ...s,
                                          [loc.slug]: Number(e.target.value),
                                        }))
                                      }
                                      className="h-9 flex-1 rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm font-mono"
                                    />
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        updateBenchmarkMutation.mutate({
                                          slug: loc.slug,
                                          avg: draftVal,
                                        })
                                      }
                                    >
                                      {isAr ? 'حفظ' : 'Update'}
                                    </Button>
                                  </div>
                                </div>
                              </MotionMagneticCard>
                            </MotionStaggerItem>
                          );
                        })}
                      </MotionStagger>
                    )}
                  </div>
                </div>
              )}

              {/* 5. CRM LEAD PIPELINE (LIST + KANBAN) */}
              {adminTab === 'crm' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-semibold">
                        {isAr ? 'إدارة مسار العملاء (CRM)' : 'CRM Lead Pipeline'}
                      </h1>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {isAr
                          ? 'اضغط على أي عميل لتحديث الملاحظات والمستشار المسؤول'
                          : 'Click any inquiry to edit advisor notes, reassign owner, or advance stage'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={customers.length === 0}
                        onClick={exportQualifiedLeadsCsv}
                      >
                        <Download className="h-3.5 w-3.5" />
                        {isAr ? 'تصدير العملاء المؤهلين CSV' : 'Export Qualified Leads CSV'}
                      </Button>
                      <div className="inline-flex rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1">
                        <button
                          type="button"
                          onClick={() => setCrmView('list')}
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                            crmView === 'list'
                              ? 'bg-stone-900 text-white dark:bg-amber-600 dark:text-zinc-950'
                              : 'text-stone-600 dark:text-stone-400'
                          }`}
                        >
                          <List className="h-3.5 w-3.5" />
                          {isAr ? 'قائمة' : 'List'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCrmView('kanban')}
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                            crmView === 'kanban'
                              ? 'bg-stone-900 text-white dark:bg-amber-600 dark:text-zinc-950'
                              : 'text-stone-600 dark:text-stone-400'
                          }`}
                        >
                          <Kanban className="h-3.5 w-3.5" />
                          {isAr ? 'لوحة المراحل' : 'Board'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {leadsQuery.isLoading ? (
                    <SkeletonListRow count={4} />
                  ) : crmView === 'list' ? (
                    <MotionStagger className="space-y-3">
                      {leads.map((lead) => (
                        <MotionStaggerItem key={lead.id}>
                          <MotionMagneticCard className="rounded-xl" lift={-2}>
                            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-200 hover:border-amber-700/50 dark:hover:border-amber-500/40">
                              <button
                                type="button"
                                onClick={() => openLeadDrawer(lead)}
                                className="space-y-1 text-start flex-1 cursor-pointer"
                              >
                                <div className="flex flex-wrap items-center gap-3">
                                  <h3 className="font-semibold hover:text-amber-800 dark:hover:text-amber-400">
                                    {lead.fullName}
                                  </h3>
                                  <span className="text-xs text-stone-500">{lead.assignedAdvisor}</span>
                                </div>
                                <p className="text-xs text-stone-500">
                                  {lead.email} · {lead.phone} {lead.propertyTitle ? `· ${lead.propertyTitle}` : ''}
                                </p>
                                <p className="text-sm text-stone-600 dark:text-stone-300 pt-1">
                                  {lead.message}
                                </p>
                              </button>

                              <div className="sm:w-44 shrink-0">
                                <Dropdown
                                  size="sm"
                                  align="end"
                                  value={lead.status}
                                  options={leadStatusOptions}
                                  onChange={(status) =>
                                    updateLeadMutation.mutate({ id: lead.id, status })
                                  }
                                />
                              </div>
                            </div>
                          </MotionMagneticCard>
                        </MotionStaggerItem>
                      ))}
                    </MotionStagger>
                  ) : (
                    <MotionStagger className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 overflow-x-auto">
                      {pipelineStages.map((stage) => {
                        const stageLeads = leads.filter((l) => l.status === stage.status);
                        return (
                          <MotionStaggerItem key={stage.status}>
                            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-100/60 dark:bg-zinc-900/50 p-3 space-y-3 min-h-[260px]">
                              <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-semibold">{stage.label}</span>
                                <span className="font-mono text-xs text-stone-500">{stageLeads.length}</span>
                              </div>
                              <div className="space-y-2.5">
                                {stageLeads.map((lead) => (
                                  <motion.button
                                    key={lead.id}
                                    type="button"
                                    whileHover={{ y: -2 }}
                                    whileTap={{ scale: 0.99 }}
                                    transition={{ duration: 0.16, ease: EGY_EASE }}
                                    onClick={() => openLeadDrawer(lead)}
                                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 text-start hover:border-amber-700/60 dark:hover:border-amber-500/50 transition-colors cursor-pointer space-y-1"
                                  >
                                    <p className="text-xs font-semibold truncate">{lead.fullName}</p>
                                    <p className="text-[11px] text-stone-500 truncate">
                                      {lead.propertyTitle || lead.email}
                                    </p>
                                    <p className="text-[11px] font-mono text-stone-400">
                                      {lead.assignedAdvisor}
                                    </p>
                                  </motion.button>
                                ))}
                              </div>
                            </div>
                          </MotionStaggerItem>
                        );
                      })}
                    </MotionStagger>
                  )}
                </div>
              )}

              {/* 6. CUSTOMERS DIRECTORY */}
              {adminTab === 'customers' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-semibold">
                        {isAr ? 'دليل العملاء والمستثمرين' : 'Active Buyers & Investors'}
                      </h1>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {isAr
                          ? 'ملفات المشترين المؤهلين والميزانيات التقديرية والمستشار المسؤول'
                          : 'Qualified buyer profiles, indicative acquisition budgets, and assigned advisors'}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={customers.length === 0}
                      onClick={exportBuyerProfilesCsv}
                    >
                      <Download className="h-3.5 w-3.5" />
                      {isAr ? 'تصدير ملفات المشترين CSV' : 'Export Buyer Profiles CSV'}
                    </Button>
                  </div>
                  {leadsQuery.isLoading ? (
                    <SkeletonTable rows={5} cols={5} />
                  ) : (
                    <DataTable
                      rows={customers}
                    getRowKey={(c) => c.id}
                    columns={[
                      {
                        key: 'name',
                        header: isAr ? 'العميل' : 'Client',
                        render: (c) => (
                          <div>
                            <p className="font-medium">{c.fullName}</p>
                            <p className="text-xs text-stone-500">{c.email}</p>
                          </div>
                        ),
                      },
                      {
                        key: 'phone',
                        header: isAr ? 'الهاتف' : 'Phone',
                        render: (c) => <span className="font-mono text-xs">{c.phone}</span>,
                      },
                      {
                        key: 'budget',
                        header: isAr ? 'الميزانية التقديرية' : 'Budget',
                        align: 'end',
                        render: (c) => (
                          <span className="font-mono">
                            {c.budgetEgp
                              ? formatCurrency(c.budgetEgp, currency, locale, egpPerUsd)
                              : '—'}
                          </span>
                        ),
                      },
                      {
                        key: 'advisor',
                        header: isAr ? 'المستشار' : 'Advisor',
                        render: (c) => <span className="text-xs">{c.assignedAdvisor}</span>,
                      },
                      {
                        key: 'stage',
                        header: isAr ? 'المرحلة' : 'Stage',
                        align: 'end',
                        render: (c) => <span className="font-mono text-xs">{c.status}</span>,
                      },
                    ]}
                  />
                  )}
                </div>
              )}

              {/* 7. CONTENT & MEDIA CMS */}
              {adminTab === 'content' && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="text-lg font-semibold">
                        {isAr ? 'إدارة المقالات والتقارير' : 'Market Insights CMS'}
                      </h2>
                      <Button size="sm" onClick={() => setShowArticleModal(true)}>
                        <Plus className="h-4 w-4" />
                        {isAr ? 'مقال جديد' : 'Publish Article'}
                      </Button>
                    </div>
                    {articlesQuery.isLoading ? (
                      <SkeletonListRow count={3} />
                    ) : (
                      <MotionStagger className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {articles.map((art) => (
                          <MotionStaggerItem key={art.id}>
                            <MotionMagneticCard className="rounded-xl" lift={-2}>
                              <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex justify-between gap-4 transition-colors duration-200 hover:border-amber-700/50 dark:hover:border-amber-500/40">
                                <div className="space-y-1">
                                  <p className="text-xs text-stone-500">
                                    {art.category[locale]} · {art.publishedAt}
                                  </p>
                                  <h3 className="font-semibold">{art.title[locale]}</h3>
                                  <p className="text-xs text-stone-500 line-clamp-2">{art.excerpt[locale]}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => deleteArticleMutation.mutate(art.id)}
                                  aria-label="Delete article"
                                  className="text-stone-400 hover:text-red-600 self-start cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </MotionMagneticCard>
                          </MotionStaggerItem>
                        ))}
                      </MotionStagger>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold">
                      {isAr ? 'مكتبة الصور المعمارية' : 'Architectural Media Assets'}
                    </h2>
                    <MotionStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {MEDIA_LIBRARY.map((media) => (
                        <MotionStaggerItem key={media.id}>
                          <MotionMagneticCard className="rounded-xl" lift={-3}>
                            <div className="group overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-200 hover:border-amber-700/50 dark:hover:border-amber-500/40">
                              <div className="aspect-[16/10] w-full overflow-hidden bg-stone-200 dark:bg-zinc-800">
                                <img
                                  src={media.path}
                                  alt={media.name}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                                />
                              </div>
                          <div className="p-3.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-medium truncate">{media.name}</p>
                              <p className="text-[11px] font-mono text-stone-500">{media.ratio}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(media.path);
                                setCopiedMediaId(media.id);
                                setTimeout(() => setCopiedMediaId(null), 1500);
                              }}
                              className="inline-flex items-center gap-1 rounded border border-stone-300 dark:border-zinc-700 px-2.5 py-1 text-[11px] cursor-pointer shrink-0"
                            >
                              {copiedMediaId === media.id ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy URL
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </MotionMagneticCard>
                        </MotionStaggerItem>
                      ))}
                    </MotionStagger>
                  </div>
                </div>
              )}

              {/* 8. TEAM & RBAC */}
              {adminTab === 'team' && (
                <MotionReveal className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
                    <div className="px-5 py-4 border-b border-stone-200 dark:border-zinc-800">
                      <h2 className="text-sm font-semibold">
                        {isAr ? 'فريق العمل والصلاحيات' : 'Advisors & Account Status'}
                      </h2>
                    </div>
                    <div className="divide-y divide-stone-100 dark:divide-zinc-800">
                      {usersQuery.isLoading ? (
                        <div className="p-4">
                          <SkeletonListRow count={4} />
                        </div>
                      ) : (
                        users.map((u) => (
                          <div key={u.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                            <div className="min-w-0">
                              <p className="font-medium truncate">{u.fullName}</p>
                              <p className="text-xs text-stone-500 truncate">
                                {u.email} · {u.role}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleUserMutation.mutate(u.id)}
                              className={`rounded-md px-2.5 py-1 text-xs font-mono cursor-pointer shrink-0 ${
                                u.active
                                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : 'bg-stone-100 text-stone-500 dark:bg-zinc-800'
                              }`}
                            >
                              {u.active ? 'active' : 'paused'}
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
                    <h2 className="text-sm font-semibold">RBAC Permission Matrix & Monorepo Map</h2>
                    <ul className="space-y-2 text-xs text-stone-600 dark:text-stone-300">
                      <li><span className="font-mono font-semibold">super_admin</span> — Full inventory, CRM, RBAC, and currency config</li>
                      <li><span className="font-mono font-semibold">sales_director</span> — Pipeline oversight, advisor routing, analytics export</li>
                      <li><span className="font-mono font-semibold">senior_advisor</span> — Assigned leads, site viewings, and follow-up notes</li>
                      <li><span className="font-mono font-semibold">content_editor</span> — Bilingual insights CMS and district benchmarks</li>
                    </ul>
                  </div>
                </MotionReveal>
              )}

              {/* 9. PLATFORM SETTINGS */}
              {adminTab === 'settings' && (
                <MotionReveal className="max-w-2xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-6">
                  <div>
                    <h1 className="text-lg font-semibold">
                      {isAr ? 'إعدادات المنصة والعملة' : 'Platform & Currency Settings'}
                    </h1>
                    <p className="text-xs text-stone-500 mt-1">
                      {isAr
                        ? 'تحديث سعر الصرف ينعكس مباشرة على الموقع العام ولوحة الإدارة'
                        : 'Updates apply immediately across both the Public Website and Admin Console'}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        {isAr ? 'سعر الصرف (EGP لكل 1 USD)' : 'FX Conversion Rate (EGP per 1 USD)'}
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={egpPerUsd}
                        onChange={(e) => setEgpPerUsd(Number(e.target.value))}
                        className="h-10 w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 text-sm font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Dropdown
                        label={isAr ? 'اللغة الافتراضية' : 'Active Locale'}
                        value={locale}
                        options={[
                          { value: 'en', label: 'English (LTR)' },
                          { value: 'ar', label: 'العربية (RTL)' },
                        ]}
                        onChange={(v) => setLocale(v)}
                      />
                      <Dropdown
                        label={isAr ? 'العملة الافتراضية' : 'Display Currency'}
                        value={currency}
                        options={[
                          { value: 'EGP', label: 'EGP (ج.م)' },
                          { value: 'USD', label: 'USD ($)' },
                        ]}
                        onChange={(v) => setCurrency(v)}
                      />
                    </div>
                  </div>
                </MotionReveal>
              )}
              </motion.div>
        </main>
      </div>

      {/* Create / Edit Property Modal */}
      <Modal
        open={showPropertyModal}
        onClose={() => setShowPropertyModal(false)}
        title={
          editingProperty
            ? isAr
              ? 'تعديل بيانات الوحدة'
              : 'Edit Property Listing'
            : isAr
              ? 'إضافة وحدة عقارية جديدة'
              : 'Create Property Listing'
        }
        subtitle={
          isAr ? 'يتم التحقق عبر Zod ومزامنة القائمة فورياً' : 'Validated via shared Zod schemas'
        }
      >
        <form
          onSubmit={propertyForm.handleSubmit((values) => savePropertyMutation.mutate(values))}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">English Title</label>
              <input
                {...propertyForm.register('titleEn')}
                placeholder="Signature Courtyard Villa"
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
              {propertyForm.formState.errors.titleEn && (
                <p className="text-xs text-red-600 mt-1">
                  {propertyForm.formState.errors.titleEn.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Arabic Title</label>
              <input
                {...propertyForm.register('titleAr')}
                placeholder="فيلا فاخرة بفناء خاص"
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
              {propertyForm.formState.errors.titleAr && (
                <p className="text-xs text-red-600 mt-1">
                  {propertyForm.formState.errors.titleAr.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">English Summary</label>
              <input
                {...propertyForm.register('summaryEn')}
                placeholder="Sunlit 4-bedroom villa overlooking lagoons."
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Arabic Summary</label>
              <input
                {...propertyForm.register('summaryAr')}
                placeholder="فيلا مشمسة من ٤ غرف نوم مطلة على البحيرات."
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Controller
              control={propertyForm.control}
              name="district"
              render={({ field }) => (
                <Dropdown
                  size="sm"
                  label="District"
                  value={field.value}
                  options={SITE_CONFIG.districts.map((d) => ({ value: d.slug, label: d.label.en }))}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              control={propertyForm.control}
              name="type"
              render={({ field }) => (
                <Dropdown
                  size="sm"
                  label="Type"
                  value={field.value}
                  options={[
                    { value: 'villa', label: 'Villa' },
                    { value: 'penthouse', label: 'Penthouse' },
                    { value: 'chalet', label: 'Chalet' },
                    { value: 'duplex', label: 'Duplex' },
                    { value: 'townhouse', label: 'Townhouse' },
                    { value: 'apartment', label: 'Apartment' },
                  ]}
                  onChange={field.onChange}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Price (EGP)</label>
              <input
                type="number"
                {...propertyForm.register('priceEgp', { valueAsNumber: true })}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-2.5 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Area (sqm)</label>
              <input
                type="number"
                {...propertyForm.register('areaSqm', { valueAsNumber: true })}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-2.5 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Beds</label>
              <input
                type="number"
                {...propertyForm.register('bedrooms', { valueAsNumber: true })}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-2.5 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Years</label>
              <input
                type="number"
                {...propertyForm.register('installmentYears', { valueAsNumber: true })}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-2.5 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowPropertyModal(false)}>
              {isAr ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={savePropertyMutation.isPending}>
              {savePropertyMutation.isPending
                ? isAr
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : editingProperty
                  ? isAr
                    ? 'تحديث الوحدة'
                    : 'Save Changes'
                  : isAr
                    ? 'حفظ ونشر الوحدة'
                    : 'Publish Listing'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Project Modal */}
      <Modal
        open={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        title={isAr ? 'إضافة مشروع عقاري جديد' : 'Create Master Project'}
      >
        <form
          onSubmit={projectForm.handleSubmit((values) => createProjectMutation.mutate(values))}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              {...projectForm.register('nameEn')}
              placeholder="Project Name (EN)"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
            <input
              {...projectForm.register('nameAr')}
              placeholder="اسم المشروع (AR)"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              {...projectForm.register('taglineEn')}
              placeholder="Short English Tagline"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
            <input
              {...projectForm.register('taglineAr')}
              placeholder="وصف مختصر بالعربية"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              {...projectForm.register('startingPriceEgp', { valueAsNumber: true })}
              placeholder="Starting Price EGP"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm font-mono"
            />
            <input
              type="number"
              {...projectForm.register('deliveryYear', { valueAsNumber: true })}
              placeholder="Delivery Year"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowProjectModal(false)}>
              {isAr ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit">{isAr ? 'إنشاء المشروع' : 'Create Project'}</Button>
          </div>
        </form>
      </Modal>

      {/* Publish Article Modal */}
      <Modal
        open={showArticleModal}
        onClose={() => setShowArticleModal(false)}
        title={isAr ? 'نشر مقال تحليلي جديد' : 'Publish Market Insight'}
      >
        <form
          onSubmit={articleForm.handleSubmit((values) => createArticleMutation.mutate(values))}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              {...articleForm.register('titleEn')}
              placeholder="Article Title (EN)"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
            <input
              {...articleForm.register('titleAr')}
              placeholder="عنوان المقال (AR)"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              {...articleForm.register('excerptEn')}
              placeholder="Short English Excerpt"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
            <input
              {...articleForm.register('excerptAr')}
              placeholder="ملخص المقال بالعربية"
              className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={3}
            {...articleForm.register('bodyEn')}
            placeholder="Full English market analysis..."
            className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            {...articleForm.register('bodyAr')}
            placeholder="النص الكامل للتحليل العقاري بالعربية..."
            className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowArticleModal(false)}>
              {isAr ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit">{isAr ? 'نشر المقال' : 'Publish'}</Button>
          </div>
        </form>
      </Modal>

      {/* CRM Lead Detail & Follow-up Modal */}
      <Modal
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        title={selectedLead?.fullName ?? ''}
        subtitle={selectedLead ? `${selectedLead.email} · ${selectedLead.phone}` : undefined}
      >
        {selectedLead && (
          <div className="space-y-4">
            <div className="rounded-lg bg-stone-50 dark:bg-zinc-950 p-3.5 text-sm text-stone-600 dark:text-stone-300">
              {selectedLead.message}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Dropdown
                size="sm"
                label={isAr ? 'مرحلة العميل' : 'Pipeline Stage'}
                value={leadStatusDraft}
                options={leadStatusOptions}
                onChange={setLeadStatusDraft}
              />
              <Dropdown
                size="sm"
                label={isAr ? 'المستشار المسؤول' : 'Assigned Advisor'}
                value={leadAdvisorDraft}
                options={users.map((u) => ({ value: u.fullName, label: u.fullName }))}
                onChange={setLeadAdvisorDraft}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                {isAr ? 'ملاحظات المتابعة' : 'Advisor Follow-up Notes'}
              </label>
              <textarea
                rows={3}
                value={leadNotesDraft}
                onChange={(e) => setLeadNotesDraft(e.target.value)}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setSelectedLead(null)}>
                {isAr ? 'إغلاق' : 'Close'}
              </Button>
              <Button
                onClick={() =>
                  updateLeadMutation.mutate({
                    id: selectedLead.id,
                    status: leadStatusDraft,
                    assignedAdvisor: leadAdvisorDraft,
                    notes: leadNotesDraft,
                  })
                }
              >
                {isAr ? 'حفظ التحديثات' : 'Save CRM Update'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Master Developer Modal */}
      <Modal
        open={showDeveloperModal}
        onClose={() => setShowDeveloperModal(false)}
        size="xl"
        title={
          editingDeveloper
            ? isAr
              ? `تعديل المطور — ${editingDeveloper.name.ar}`
              : `Edit Master Developer — ${editingDeveloper.name.en}`
            : isAr
              ? 'إضافة مطور عقاري رئيسي'
              : 'Add Master Developer'
        }
        subtitle={
          isAr
            ? 'أدخل البيانات باللغتين العربية والإنجليزية مع مناطق التواجد ومؤشرات الأداء'
            : 'Provide synchronized English & Arabic details, land bank, and district coverage'
        }
      >
        <form
          onSubmit={developerForm.handleSubmit((values) => saveDeveloperMutation.mutate(values))}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Developer Name (EN)</label>
              <input
                {...developerForm.register('nameEn')}
                placeholder="Ora Developers"
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
              {developerForm.formState.errors.nameEn && (
                <p className="mt-1 text-xs text-red-600">{developerForm.formState.errors.nameEn.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-end">اسم المطور (AR)</label>
              <input
                dir="rtl"
                lang="ar"
                {...developerForm.register('nameAr')}
                placeholder="أورا للتطوير العقاري"
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
              {developerForm.formState.errors.nameAr && (
                <p className="mt-1 text-xs text-red-600 text-end">{developerForm.formState.errors.nameAr.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Headquarters (EN)</label>
              <input
                {...developerForm.register('headquartersEn')}
                placeholder="ZED East, New Cairo"
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-end">المقر الرئيسي (AR)</label>
              <input
                dir="rtl"
                lang="ar"
                {...developerForm.register('headquartersAr')}
                placeholder="زيد إيست، القاهرة الجديدة"
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Executive Summary (EN)</label>
              <textarea
                rows={3}
                {...developerForm.register('summaryEn')}
                placeholder="Integrated communities and urban landmarks..."
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-end">النبذة التعريفية (AR)</label>
              <textarea
                dir="rtl"
                lang="ar"
                rows={3}
                {...developerForm.register('summaryAr')}
                placeholder="المجتمعات العمرانية المتكاملة وسابقة الأعمال..."
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Founded Year</label>
              <input
                type="number"
                {...developerForm.register('foundedYear', { valueAsNumber: true })}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Delivered Units</label>
              <input
                type="number"
                {...developerForm.register('deliveredUnits', { valueAsNumber: true })}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Active Projects</label>
              <input
                type="number"
                {...developerForm.register('activeProjectsCount', { valueAsNumber: true })}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Land Bank (M sqm)</label>
              <input
                type="number"
                step="0.1"
                {...developerForm.register('landBankMillionSqm', { valueAsNumber: true })}
                className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <Controller
            control={developerForm.control}
            name="flagshipDistricts"
            render={({ field }) => (
              <div className="space-y-2">
                <span className="block text-xs font-medium">
                  {isAr ? 'المناطق الرئيسية' : 'Flagship Districts'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SITE_CONFIG.districts.map((dist) => {
                    const selected = field.value.includes(dist.slug);
                    return (
                      <button
                        key={dist.slug}
                        type="button"
                        onClick={() => {
                          const next = selected
                            ? field.value.filter((d) => d !== dist.slug)
                            : [...field.value, dist.slug];
                          field.onChange(next);
                        }}
                        className={`rounded-lg border px-3 py-2 text-xs text-start transition-colors cursor-pointer ${
                          selected
                            ? 'border-amber-700 bg-amber-50 dark:border-amber-500 dark:bg-amber-950/30 font-medium'
                            : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-stone-400'
                        }`}
                      >
                        {dist.label[locale]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          />

          <div>
            <label className="block text-xs font-medium mb-1">Cover Image Asset</label>
            <select
              {...developerForm.register('coverImage')}
              className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 px-3 py-2 text-xs font-mono"
            >
              {MEDIA_LIBRARY.map((m) => (
                <option key={m.id} value={m.path}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-stone-200 dark:border-zinc-800">
            <Button type="button" variant="outline" onClick={() => setShowDeveloperModal(false)}>
              {isAr ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" variant="primary" disabled={saveDeveloperMutation.isPending}>
              {editingDeveloper
                ? isAr
                  ? 'حفظ التعديلات'
                  : 'Save Changes'
                : isAr
                  ? 'إضافة المطور'
                  : 'Create Developer'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
