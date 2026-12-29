import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

const MENU_ITEMS = ['Work', 'About', 'Services', 'Ideas', 'Careers', 'Contact'];

export default function App() {
  // --- 1. Header Scroll & Parallax State ---
  const [showHeader, setShowHeader] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [offsetY, setOffsetY] = useState(0);
  const lastScrollY = useRef(0);
  const activeMenu = 'Ideas';

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setOffsetY(currentScrollY);
      setIsScrolled(currentScrollY > 50);

      // Hide on scroll down, show on scroll up
      if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
        setShowHeader(false);
      } else {
        setShowHeader(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- 2. List Post State (Persist via URL Search Params) ---
  const getInitialParams = () => {
    const params = new URLSearchParams(window.location.search);
    return {
      page: parseInt(params.get('page'), 10) || 1,
      size: [10, 20, 50].includes(parseInt(params.get('size'), 10))
        ? parseInt(params.get('size'), 10)
        : 10,
      sort: params.get('sort') === 'published_at' ? 'published_at' : '-published_at',
    };
  };

  const initial = getInitialParams();
  const [page, setPage] = useState(initial.page);
  const [size, setSize] = useState(initial.size);
  const [sort, setSort] = useState(initial.sort);

  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, last_page: 1, from: 0, to: 0 });
  const [loading, setLoading] = useState(true);

  // Sinkronisasi state ke URL agar tidak reset saat di-refresh
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('page', page);
    params.set('size', size);
    params.set('sort', sort);
    window.history.replaceState(null, '', `?${params.toString()}`);
  }, [page, size, sort]);

  // --- 3. Fetch API ---
  useEffect(() => {
    const fetchIdeas = async () => {
      setLoading(true);
      try {
        const url = `/api/ideas?page[number]=${page}&page[size]=${size}&append[]=small_image&append[]=medium_image&sort=${sort}`;
        const res = await fetch(url, {
          headers: { Accept: 'application/json' },
        });
        const json = await res.json();
        setPosts(json.data || []);
        setMeta(
          json.meta || {
            total: 0,
            last_page: 1,
            from: 0,
            to: 0,
          }
        );
      } catch (err) {
        console.error('Gagal mengambil data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchIdeas();
  }, [page, size, sort]);

  // Format Tanggal
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Helper Pagination Range
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - 2);
    let end = Math.min(meta.last_page, start + maxVisible - 1);
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans">
      {/* 1. HEADER */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          showHeader ? 'translate-y-0' : '-translate-y-full'
        } ${
          isScrolled
            ? 'bg-[#FF6600]/85 backdrop-blur-md shadow-md'
            : 'bg-[#FF6600]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center">
            <img
              src="/logo.png"
              alt="Suitmedia Logo"
              className="h-10 w-auto object-contain"
            />
          </a>

          {/* Navigation Menu */}
          <nav className="hidden md:flex items-center gap-8 text-white text-sm font-medium">
            {MENU_ITEMS.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className={`relative py-2 transition-opacity hover:opacity-100 ${
                  activeMenu === item ? 'opacity-100 font-semibold' : 'opacity-80'
                }`}
              >
                {item}
                {activeMenu === item && (
                  <span className="absolute bottom-0 left-0 right-0 h-1 bg-white rounded-full" />
                )}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* 2. BANNER (Slanted Bottom via clip-path + Parallax) */}
      <section
        className="relative w-full h-[450px] overflow-hidden mt-20 bg-gray-900"
        style={{
          clipPath: 'polygon(0 0, 100% 0, 100% 75%, 0 100%)',
        }}
      >
        {/* Background Image (CMS-ready) */}
        <img
          src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1920&q=80"
          alt="Ideas Banner"
          className="absolute inset-0 w-full h-full object-cover opacity-50 will-change-transform"
          style={{
            transform: `translateY(${offsetY * 0.4}px)`,
          }}
        />
        <div className="absolute inset-0 bg-black/40" />

        {/* Banner Text */}
        <div
          className="relative z-10 h-full flex flex-col items-center justify-center text-white text-center px-4 pb-12 will-change-transform"
          style={{
            transform: `translateY(${offsetY * 0.15}px)`,
          }}
        >
          <h1 className="text-5xl font-semibold mb-2">Ideas</h1>
          <p className="text-lg opacity-90">Where all our great things begin</p>
        </div>
      </section>

      {/* 3. LIST POST */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 text-sm">
          <div className="text-gray-600">
            Showing <span className="font-medium text-gray-900">{meta.from || 0}</span> -{' '}
            <span className="font-medium text-gray-900">{meta.to || 0}</span> of{' '}
            <span className="font-medium text-gray-900">{meta.total}</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {/* Show per page */}
            <div className="flex items-center gap-2">
              <label htmlFor="perPage" className="text-gray-600">
                Show per page:
              </label>
              <select
                id="perPage"
                value={size}
                onChange={(e) => {
                  setSize(Number(e.target.value));
                  setPage(1);
                }}
                className="border border-gray-300 rounded-full px-4 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6600]"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            {/* Sort by */}
            <div className="flex items-center gap-2">
              <label htmlFor="sortBy" className="text-gray-600">
                Sort by:
              </label>
              <select
                id="sortBy"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="border border-gray-300 rounded-full px-4 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6600]"
              >
                <option value="-published_at">Newest</option>
                <option value="published_at">Oldest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: size > 8 ? 8 : size }).map((_, i) => (
              <div key={i} className="rounded-xl overflow-hidden shadow-md animate-pulse bg-gray-100 h-72" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {posts.map((post) => {
              const thumbnail =
                post.medium_image?.[0]?.url ||
                post.small_image?.[0]?.url ||
                'https://via.placeholder.com/400x260?text=No+Image';

              return (
                <article
                  key={post.id}
                  className="bg-white rounded-xl overflow-hidden shadow-[0_4px_15px_rgba(0,0,0,0.08)] hover:shadow-lg transition-shadow flex flex-col"
                >
                  {/* Thumbnail dengan ratio konsisten 16:10, lazy loading & anti-hotlink */}
                  <div className="w-full aspect-[16/10] overflow-hidden bg-gray-200">
                    <img
                      src={thumbnail}
                      alt={post.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = 'https://via.placeholder.com/400x260?text=No+Image';
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col">
                    <time className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                      {formatDate(post.published_at)}
                    </time>
                    {/* Max 3 baris dengan ellipsis */}
                    <h2
                      className="text-base font-semibold text-gray-900 leading-snug line-clamp-3"
                      title={post.title}
                    >
                      {post.title}
                    </h2>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && meta.last_page > 1 && (
          <div className="flex items-center justify-center gap-2 mt-14">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-30"
              aria-label="First page"
            >
              <ChevronsLeft size={18} />
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            {getPageNumbers().map((num) => (
              <button
                key={num}
                onClick={() => setPage(num)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                  page === num
                    ? 'bg-[#FF6600] text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {num}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              disabled={page === meta.last_page}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
            <button
              onClick={() => setPage(meta.last_page)}
              disabled={page === meta.last_page}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-30"
              aria-label="Last page"
            >
              <ChevronsRight size={18} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}