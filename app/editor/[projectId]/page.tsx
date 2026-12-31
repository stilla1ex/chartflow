import React from 'react';
import { EditorProjectPageClient } from './EditorProjectPageClient';

export const metadata = {
  title: 'Animation Editor | ChartFlow',
};

interface EditorPageProps {
  params: { projectId: string };
}

export default function EditorProjectPage({ params }: EditorPageProps) {
  return <EditorProjectPageClient projectId={params.projectId} />;
}
