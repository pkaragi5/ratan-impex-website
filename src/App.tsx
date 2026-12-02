import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { BrandsPage } from './pages/BrandsPage';
import { BrandDetailPage } from './pages/BrandDetailPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { DistributionPage } from './pages/DistributionPage';
import { AboutPage } from './pages/AboutPage';
import { EnquirePage } from './pages/EnquirePage';
import {
  initGA4,
  trackBrandShortlistToggle,
  trackPageView,
} from './utils/analytics';

interface LocationState {
  pathname: string;
  search: string;
}

function normalizePath(rawPath: string): string {
  const clean = rawPath.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

function readLocation(): LocationState {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  return {
    pathname: normalizePath(window.location.pathname || '/'),
    search: window.location.search || '',
  };
}

export default function App() {
  const [location, setLocation] = useState<LocationState>(() => readLocation());
  const [shortlistedBrands, setShortlistedBrands] = useState<string[]>([]);

  useEffect(() => {
    initGA4();
    const onPopState = () => {
      setLocation(readLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  const navigate = (targetUrl: string) => {
    const [rawPath, rawQuery = ''] = targetUrl.split('?');
    const nextPath = normalizePath(rawPath || '/');
    const nextSearch = rawQuery ? `?${rawQuery}` : '';
    const fullUrl = `${nextPath}${nextSearch}`;

    if (nextPath === location.pathname && nextSearch === location.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    window.history.pushState({}, '', fullUrl);
    setLocation({ pathname: nextPath, search: nextSearch });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const toggleShortlist = (brandName: string) => {
    setShortlistedBrands((prev) => {
      const exists = prev.includes(brandName);
      const next = exists
        ? prev.filter((item) => item !== brandName)
        : [...prev, brandName];
      trackBrandShortlistToggle(
        brandName,
        exists ? 'removed' : 'added',
        next.length,
      );
      return next;
    });
  };

  const path = location.pathname;

  const renderPage = () => {
    if (path === '/') {
      return (
        <HomePage
          onNavigate={navigate}
          shortlistedBrands={shortlistedBrands}
          onToggleShortlist={toggleShortlist}
        />
      );
    }

    if (path === '/brands') {
      return (
        <BrandsPage
          onNavigate={navigate}
          shortlistedBrands={shortlistedBrands}
          onToggleShortlist={toggleShortlist}
        />
      );
    }

    if (path.startsWith('/brands/')) {
      const parts = path.replace('/brands/', '').split('/').filter(Boolean);
      if (parts.length >= 2) {
        return (
          <ProductDetailPage
            brandSlug={parts[0]}
            productSlug={parts[1]}
            onNavigate={navigate}
            shortlistedBrands={shortlistedBrands}
            onToggleShortlist={toggleShortlist}
          />
        );
      }
      if (parts.length === 1) {
        return (
          <BrandDetailPage
            slug={parts[0]}
            onNavigate={navigate}
            shortlistedBrands={shortlistedBrands}
            onToggleShortlist={toggleShortlist}
          />
        );
      }
    }

    if (path === '/distribution') {
      return <DistributionPage onNavigate={navigate} />;
    }

    if (path === '/about' || path === '/about-us') {
      return <AboutPage onNavigate={navigate} />;
    }

    if (path === '/enquire' || path === '/contact') {
      const params = new URLSearchParams(location.search);
      return (
        <EnquirePage
          shortlistedBrands={shortlistedBrands}
          onClearShortlist={() => setShortlistedBrands([])}
          initialBrand={params.get('brand')}
          initialProduct={params.get('product')}
        />
      );
    }

    return (
      <HomePage
        onNavigate={navigate}
        shortlistedBrands={shortlistedBrands}
        onToggleShortlist={toggleShortlist}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#260B13] overflow-x-clip">
      <Navbar
        currentPath={path}
        onNavigate={navigate}
        shortlistCount={shortlistedBrands.length}
      />
      <main className={path === '/' ? 'flex-1' : 'flex-1 pt-16'}>
        {renderPage()}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}
