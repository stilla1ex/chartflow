import React from 'react';
import { EditorProjectPageClient } from './EditorProjectPageClient';

export const metadata = {
  title: 'Animation Editor | ChartFlow',
};

export const instant = false;

interface EditorPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function EditorProjectPage({ params }: EditorPageProps) {
  const { projectId } = await params;
  return <EditorProjectPageClient projectId={projectId} />;
}
