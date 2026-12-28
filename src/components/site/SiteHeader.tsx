'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useAtelier } from '@/context/AtelierContext';
import { BUSINESS } from '@/lib/catalog';
import { CURRENCY_ORDER } from '@/lib/whatsapp';
import styles from './site.module.css';

const NAV_ITEMS = [
  { href: '/tailoring', label: 'Tailoring' },
  { href: '/fabrics', label: 'Fabrics' },
  { href: '/his-and-hers', label: 'His & Hers' },
  { href: '/gallery', label: '3D Gallery' },
  { href: '/lookbook', label: 'Lookbook' },
  { href: '/about', label: 'About' }
];

interface SiteHeaderProps {
  theme?: 'light' | 'dark';
  transparentTop?: boolean;
}

export function SiteHeader({ theme = 'light', transparentTop = false }: SiteHeaderProps) {
  const pathname = usePathname();
  const { currency, setCurrency, bagCount, setBagOpen } = useAtelier();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const isDark = theme === 'dark';
  const showTransparent = isDark && transparentTop && !scrolled;

  return (
    <>
      <header
        className={`${styles.header} ${isDark ? styles.headerDark : styles.headerLight} ${
          scrolled ? styles.headerScrolled : ''
        } ${showTransparent ? styles.headerTransparent : ''}`}
      >
        <Link href="/" className={styles.brandLink} aria-label={`${BUSINESS.name} Home`}>
          <span className={styles.logoDesktop}>
            <Image
              src={isDark ? '/assets/logos/logo-horizontal-light.png' : '/assets/logos/logo-horizontal-dark.png'}
              alt={BUSINESS.name}
              fill
              priority
              sizes="148px"
              style={{ objectFit: 'contain', objectPosition: 'left center' }}
            />
          </span>
          <span className={styles.logoMobileIcon}>
            <Image
              src={isDark ? '/assets/logos/logo-icon-light.png' : '/assets/logos/logo-icon-dark.png'}
              alt={BUSINESS.name}
              fill
              priority
              sizes="32px"
              style={{ objectFit: 'contain', objectPosition: 'center' }}
            />
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.actions}>
          <div className={styles.curPill} role="group" aria-label="Currency selector">
            {CURRENCY_ORDER.map((c) => (
              <button
                key={c}
                type="button"
                className={currency === c ? styles.curActive : ''}
                onClick={() => setCurrency(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Open Atelier Bag"
            onClick={() => {
              setMenuOpen(false);
              setBagOpen(true);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 8h14l1 13H4Z" />
              <path d="M9 10V6a3 3 0 0 1 6 0v4" />
            </svg>
            {bagCount > 0 ? <span className={styles.bagBadge}>{bagCount}</span> : null}
          </button>

          <Link href="/book" className={styles.ctaBtn}>
            Book Fitting
          </Link>

          <button
            type="button"
            className={`${styles.iconBtn} ${styles.menuBtn}`}
            aria-label="Open navigation menu"
            onClick={() => setMenuOpen(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>

      {menuOpen ? (
        <>
          <div className={styles.backdrop} onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside className={styles.mobilePanel} aria-label="Mobile navigation">
            <div className={styles.panelTop}>
              <div style={{ position: 'relative', height: 32, width: 140 }}>
                <Image
                  src="/assets/logos/logo-horizontal-dark.png"
                  alt={BUSINESS.name}
                  fill
                  sizes="140px"
                  style={{ objectFit: 'contain', objectPosition: 'left center' }}
                />
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav className={styles.mobileNav}>
              <Link
                href="/"
                className={`${styles.mobileLink} ${pathname === '/' ? styles.mobileLinkActive : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Home <span>↗</span>
              </Link>
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.mobileLink} ${active ? styles.mobileLinkActive : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label} <span>↗</span>
                  </Link>
                );
              })}
              <Link
                href="/book"
                className={`${styles.mobileLink} ${pathname === '/book' ? styles.mobileLinkActive : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Book Fitting <span>↗</span>
              </Link>
            </nav>

            <div className={styles.mobileCurRow}>
              <span>Currency</span>
              <div className={styles.mobileCurGroup} role="group" aria-label="Currency selector">
                {CURRENCY_ORDER.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={currency === c ? styles.mobileCurActive : ''}
                    onClick={() => setCurrency(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.mobileFooterActions}>
              <Link href="/book" className={styles.drawerBtnPrimary} onClick={() => setMenuOpen(false)}>
                Book Custom Fitting →
              </Link>
              <a
                href={`https://wa.me/${BUSINESS.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.drawerBtnOutline}
              >
                WhatsApp {BUSINESS.displayPhone}
              </a>
            </div>
          </aside>
        </>
      ) : null}
    </>
  );
}
