import type { Metadata } from 'next';
import { egyPropertyClient } from '@egy-property/api-client';
import { DeveloperManager } from '../../../components/DeveloperManager';

export const metadata: Metadata = {
  title: 'Manage Master Developers',
};

interface ManageDevelopersPageProps {
  searchParams?: Promise<{ edit?: string }>;
}

export default async function ManageDevelopersPage({
  searchParams,
}: ManageDevelopersPageProps) {
  const [developers, resolvedSearch] = await Promise.all([
    egyPropertyClient.developers.list(),
    searchParams ? searchParams : Promise.resolve<{ edit?: string }>({}),
  ]);

  return (
    <DeveloperManager
      initialDevelopers={developers}
      initialEditId={resolvedSearch.edit}
    />
  );
}
