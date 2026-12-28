'use client';

import React from 'react';
import { GlobalBagDrawer } from './GlobalBagDrawer';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import styles from './site.module.css';

interface SiteShellProps {
  children: React.ReactNode;
  headerTheme?: 'light' | 'dark';
  transparentTop?: boolean;
  offsetHeader?: boolean;
}

export function SiteShell({
  children,
  headerTheme = 'light',
  transparentTop = false,
  offsetHeader = true
}: SiteShellProps) {
  return (
    <div className={styles.shell}>
      <SiteHeader theme={headerTheme} transparentTop={transparentTop} />
      <main className={`${styles.main} ${offsetHeader ? styles.mainOffset : ''}`}>{children}</main>
      <SiteFooter />
      <GlobalBagDrawer />
    </div>
  );
}
