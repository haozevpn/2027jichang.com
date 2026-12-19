import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X, ArrowUpRight, Server, BookOpen, Calculator, Laptop } from 'lucide-react';

export interface SearchIndexItem {
  type: 'provider' | 'article' | 'tool' | 'client' | 'nav';
  title: string;
  subtitle: string;
  url: string;
  tags?: string[];
}

interface Props {
  items?: SearchIndexItem[];
}

declare global {
  interface Window {
    __lwSearchDialogOpen?: () => void;
  }
}

export default function CommandSearchModal({ items = [] }: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [catalogItems, setCatalogItems] = useState<SearchIndexItem[]>(items);
  const catalogLoadedRef = useRef(items.length > 0);
  const [pagefindResults, setPagefindResults] = useState<SearchIndexItem[] | null>(null);

  const ensureCatalogLoaded = () => {
    if (catalogLoadedRef.current) return;
    catalogLoadedRef.current = true;
    fetch('/search-items.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data)) {
          setCatalogItems(data);
        }
      })
      .catch(() => {
        catalogLoadedRef.current = false;
      });
  };

  const openModal = () => {
    ensureCatalogLoaded();
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (!dlg.open) {
      dlg.showModal();
    }
    setIsOpen(true);
    setTimeout(() => inputRef.current?.focus(), 20);
  };

  const closeModal = () => {
    const dlg = dialogRef.current;
    if (dlg && dlg.open) {
      dlg.close();
    }
    setIsOpen(false);
  };

  useEffect(() => {
    window.__lwSearchDialogOpen = openModal;

    const idleTimer = window.setTimeout(ensureCatalogLoaded, 400);
    const controller = new AbortController();
    const { signal } = controller;

    document.addEventListener(
      'keydown',
      (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          if (dialogRef.current?.open) closeModal();
          else openModal();
        }
      },
      { signal }
    );

    const handleTriggerClick = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-open-search]')) {
        e.preventDefault();
        openModal();
      }
    };
    document.addEventListener('click', handleTriggerClick, { signal });

    // Light dismiss fallback for browsers without <dialog closedby="any">
    const dlg = dialogRef.current;
    if (dlg) {
      let pressedOutside = false;
      const isOutside = (ev: PointerEvent) => {
        const rect = dlg.getBoundingClientRect();
        return (
          ev.clientX < rect.left ||
          ev.clientX > rect.right ||
          ev.clientY < rect.top ||
          ev.clientY > rect.bottom
        );
      };
      dlg.addEventListener(
        'pointerdown',
        (ev) => {
          pressedOutside = isOutside(ev);
        },
        { signal }
      );
      dlg.addEventListener(
        'pointerup',
        (ev) => {
          if (pressedOutside && isOutside(ev)) {
            closeModal();
          }
        },
        { signal }
      );
      dlg.addEventListener(
        'close',
        () => {
          setIsOpen(false);
        },
        { signal }
      );
    }

    return () => {
      window.clearTimeout(idleTimer);
      controller.abort();
    };
  }, []);

  // Optional Pagefind progressive enhancement in production static builds
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setPagefindResults(null);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const pfPath = '/pagefind/pagefind.js';
        const pf = await import(/* @vite-ignore */ pfPath);
        if (typeof pf.init === 'function') await pf.init();
        const search = await pf.search(trimmed);
        const top = await Promise.all(search.results.slice(0, 6).map((r: any) => r.data()));
        if (!cancelled) {
          setPagefindResults(
            top.map((d: any) => ({
              type: 'article',
              title: d.meta?.title || d.url,
              subtitle: (d.excerpt || '').replace(/<[^>]+>/g, ''),
              url: d.url,
            }))
          );
        }
      } catch {
        // Dev mode or pre-index state falls back cleanly to structured client index
        if (!cancelled) setPagefindResults(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [query]);

  const localResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return catalogItems.slice(0, 12);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return catalogItems
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${(item.tags || []).join(' ')}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      })
      .slice(0, 16);
  }, [catalogItems, query]);

  const typeBadge = (type: SearchIndexItem['type']) => {
    switch (type) {
      case 'provider':
        return { label: '机场品牌', Icon: Server };
      case 'tool':
        return { label: '在线工具', Icon: Calculator };
      case 'client':
        return { label: '客户端', Icon: Laptop };
      case 'nav':
        return { label: '专题入口', Icon: ArrowUpRight };
      default:
        return { label: '深度指南', Icon: BookOpen };
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="lw-dialog"
      aria-labelledby="lw-search-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="flex flex-col max-h-[82dvh]">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
          <Search className="w-5 h-5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <h2 id="lw-search-title" className="sr-only">
              LINKWISE 全站检索
            </h2>
            <input
              ref={inputRef}
              type="text"
              role="searchbox"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  closeModal();
                }
              }}
              placeholder="搜索机场品牌、月付套餐、优惠码、客户端或排查问题..."
              aria-label="输入关键词检索站内机场、套餐与文章"
              className="w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] cursor-pointer hover:bg-[var(--bg-subtle)]"
            aria-label="关闭搜索窗口"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Esc</span>
          </button>
        </div>

        <div className="overflow-y-auto p-3 sm:p-4 space-y-4">
          {pagefindResults && pagefindResults.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-mono-num uppercase tracking-wider text-[var(--accent-forest)] font-bold">
                Pagefind 全文正文索引匹配 ({pagefindResults.length})
              </div>
              <div className="space-y-1.5">
                {pagefindResults.map((res) => (
                  <a
                    key={`pf-${res.url}`}
                    href={res.url}
                    onClick={closeModal}
                    className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-decoration-none hover:border-[var(--accent-amber)]"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[var(--text-primary)] truncate">
                        {res.title}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-0.5 m-0">
                        {res.subtitle}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0 mt-0.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="px-2 pb-1.5 flex items-center justify-between text-[11px] font-mono-num uppercase tracking-wider text-[var(--text-secondary)]">
              <span>{query.trim() ? `结构化快速索引 (${localResults.length})` : '核心入口与重点服务直达'}</span>
              <span>{isOpen ? '↑↓ / Tab 浏览' : ''}</span>
            </div>

            {localResults.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border-strong)] p-6 text-center text-sm text-[var(--text-secondary)]">
                未找到与“{query}”直接匹配的条目，可尝试“极连云”、“按量”、“Shadowrocket”或前往
                <a href="/providers/" className="underline ml-1 text-[var(--accent-forest)] font-semibold">
                  机场大全
                </a>
                查看全部 57 家建档服务。
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                <div className="space-y-1.5">
                  {localResults.map((item) => {
                    const { label, Icon } = typeBadge(item.type);
                    return (
                      <motion.a
                        key={`${item.type}-${item.url}-${item.title}`}
                        href={item.url}
                        onClick={closeModal}
                        layout
                        initial={{ opacity: 0.7, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 text-decoration-none hover:border-[var(--accent-amber)] hover:bg-[var(--bg-elevated)]"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="mt-0.5 inline-flex items-center justify-center rounded bg-[var(--bg-subtle)] p-1.5 text-[var(--text-primary)] shrink-0">
                            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-sm text-[var(--text-primary)]">
                                {item.title}
                              </span>
                              <span className="text-[10px] font-mono-num rounded px-1.5 py-0.5 bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                                {label}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] line-clamp-1 mt-0.5 m-0">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                      </motion.a>
                    );
                  })}
                </div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
