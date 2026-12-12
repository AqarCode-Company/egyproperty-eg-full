import { notFound } from 'next/navigation';
import { egyPropertyClient } from '@egy-property/api-client';
import type { Locale } from '@egy-property/types';
import { LeadInquiryForm } from '../../../../components/LeadInquiryForm';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const project = await egyPropertyClient.projects.getBySlug(slug);
  if (!project) notFound();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-7 space-y-6">
        <img src={project.heroImage} alt={project.name[locale]} className="aspect-[16/9] w-full rounded-xl object-cover" />
        <p className="text-xs text-stone-500">{project.developerName[locale]} · {project.districtLabel[locale]}</p>
        <h1 className="text-3xl font-semibold">{project.name[locale]}</h1>
        <p className="text-base text-stone-600 dark:text-stone-300">{project.description[locale]}</p>
      </div>
      <div className="lg:col-span-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 h-fit">
        <LeadInquiryForm locale={locale} projectId={project.id} source="project_inquiry" />
      </div>
    </main>
  );
}
