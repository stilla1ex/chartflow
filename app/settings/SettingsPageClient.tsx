'use client';

import React from 'react';
import { SettingsView } from '@/src/components/views/SettingsView';
import { useRouter } from 'next/navigation';

export function SettingsPageClient() {
  const router = useRouter();

  const handleClose = () => {
    router.back();
  };

  return (
    <SettingsView onClose={handleClose} />
  );
}
