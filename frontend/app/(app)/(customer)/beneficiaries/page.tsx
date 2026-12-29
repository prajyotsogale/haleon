import type { Metadata } from 'next';
import { getContent } from '@/data';
import { BeneficiariesPage } from '@/features/beneficiaries/BeneficiariesPage';

export const metadata: Metadata = { title: 'Beneficiaries' };

export default async function Page() {
  return <BeneficiariesPage intro={(await getContent('pages')).beneficiaries} />;
}
