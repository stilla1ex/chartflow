import React from 'react';
import { ExportProjectPageClient } from './ExportProjectPageClient';

export const metadata = {
  title: 'Export Studio | ChartFlow',
};

interface ExportProjectPageProps {
  params: { projectId: string };
}

export default function ExportProjectPage({ params }: ExportProjectPageProps) {
  return <ExportProjectPageClient projectId={params.projectId} />;
}
