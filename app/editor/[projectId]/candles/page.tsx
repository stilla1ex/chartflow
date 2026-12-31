import React from 'react';
import { CandlesPageClient } from './CandlesPageClient';

export const metadata = {
  title: 'Candlestick Builder | ChartFlow',
};

interface CandlesPageProps {
  params: { projectId: string };
}

export default function CandlesPage({ params }: CandlesPageProps) {
  return <CandlesPageClient projectId={params.projectId} />;
}
