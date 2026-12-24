import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCategories, getProducts } from "../../services/api";
import { assetUrl, formatPrice } from "../../utils/assetUrl";

const HISTORY_KEY = "madipro_recent_searches";
const MAX_HISTORY = 6;
const MIN_CHARS = 2;
const DEBOUNCE_MS = 300;
const DEFAULT_POPULAR = ["Paracetamol", "Vitamin C", "Baby lotion", "Glucose strips", "Sunscreen"];

// ---------- helpers ----------

const readHistory = () => {
  try {
    const v = JSON.parse(localStorage.getItem(HISTORY_KEY));
    return Array.isArray(v) ? v.slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
};
const writeHistory = (list) => {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    /* private mode: ignore */
  }
};

// categories are fetched once and shared by every SearchBar on the page
let categoriesPromise = null;
const loadCategories = () => {
  if (!categoriesPromise) {
    categoriesPromise = getCategories()
      .then((r) => r.data.categories)
      .catch(() => {
        categoriesPromise = null;
        return [];
      });
  }
  return categoriesPromise;
};

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function Highlight({ text = "", term }) {
  const i = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1;
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-bold text-primary-dark">{text.slice(i, i + term.length)}</mark>
      {text.slice(i + term.length)}
    </>
  );
}

const Icon = ({ d, className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d={d} />
  </svg>
);
const SEARCH = "M21 21l-4.3-4.3M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z";
const CLOCK = "M12 8v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z";
const TREND = "M3 17l6-6 4 4 8-8M15 7h6v6";
const CLOSE = "M6 6l12 12M18 6L6 18";
const CHEVRON = "M6 9l6 6 6-6";     // ← nayi line
const CHECK = "M5 13l4 4L19 7";     // ← nayi line
// ---------- component ----------
function CategoryPicker({ value, onChange, categories, onOpen }) {
  const id = useId();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const options = useMemo(() => [{ _id: "", name: "All categories" }, ...categories], [categories]);
  const selected = options.find((o) => o._id === value) || options[0];

  // close when clicking / tapping outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, []);

  // keep the highlighted option visible
  useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const openList = () => {
    setActive(Math.max(0, options.findIndex((o) => o._id === value)));
    setOpen(true);
    onOpen?.(); // lets the search bar close its suggestions panel
  };

  const pick = (opt) => {
    onChange(opt._id);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        openList();
      }
      return; // Enter / Space open it through the normal button click
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(options[active]);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={ref} className="relative flex shrink-0">
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => e.key === " " && e.preventDefault()}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        aria-label={`Category: ${selected.name}`}
        className={`flex h-full max-w-[6.5rem] items-center gap-1 rounded-l-full border-r border-sky-100 py-2 pl-3 pr-2 text-xs font-medium transition-colors sm:max-w-[10rem] sm:gap-2 sm:pl-4 sm:text-sm ${open ? "bg-primary-light text-primary-dark" : "bg-primary-soft text-gray-700 hover:bg-primary-light"
          }`}
      >
        <span className="truncate">{selected._id ? selected.name : "All"}</span>
        <Icon
          d={CHEVRON}
          className={`h-3.5 w-3.5 shrink-0 text-primary transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label="Categories"
          className="absolute left-0 top-full z-50 mt-3 max-h-64 w-56 overflow-y-auto rounded-2xl border border-sky-100 bg-white p-1.5 shadow-2xl shadow-sky-900/10 ring-1 ring-black/5 no-scrollbar"
        >
          {options.map((opt, i) => {
            const isSelected = opt._id === value;
            return (
              <li
                key={opt._id || "all"}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(opt)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${isSelected ? "bg-primary-light font-semibold text-primary-dark" : "text-gray-700"
                  } ${active === i && !isSelected ? "bg-primary-soft" : ""}`}
              >
                <span className="truncate">{opt.name}</span>
                {isSelected && <Icon d={CHECK} className="h-4 w-4 shrink-0 text-primary" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function SearchBar({
  onSearch,
  placeholder = "Search medicines, products...",
  popular = DEFAULT_POPULAR,
}) {
  const navigate = useNavigate();
  const { pathname, search: locationSearch } = useLocation();
  const urlSearch = new URLSearchParams(locationSearch).get("search") || "";
  const listId = useId();
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState(readHistory);
  const [suggestions, setSuggestions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [active, setActive] = useState(-1);

  const trimmed = query.trim();
  const debounced = useDebounce(trimmed, DEBOUNCE_MS);
  const typing = trimmed.length >= MIN_CHARS;
  // loading = waiting for the debounce timer OR waiting for the server
  const isLoading = typing && (debounced !== trimmed || fetching);

  useEffect(() => {
    const refresh = () => loadCategories().then(setCategories);
    const onChanged = () => {
      categoriesPromise = null;
      refresh();
    };
    refresh();
    window.addEventListener("categories:changed", onChanged);
    return () => window.removeEventListener("categories:changed", onChanged);
  }, []);

  // show the current search in the box (after reload, back button, Home page search)
  useEffect(() => {
    setQuery(urlSearch);
  }, [urlSearch]);

  // close when clicking / tapping outside
  useEffect(() => {
    const handler = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, []);

  // fetch suggestions (debounced; stale responses are ignored)
  useEffect(() => {
    if (debounced.length < MIN_CHARS) {
      setSuggestions([]);
      setFetching(false);
      return;
    }
    let ignore = false;
    setFetching(true);
    getProducts({ search: debounced, category: category || undefined, limit: 5 })
      .then((r) => !ignore && setSuggestions(r.data.products))
      .catch(() => !ignore && setSuggestions([]))
      .finally(() => !ignore && setFetching(false));
    return () => {
      ignore = true;
    };
  }, [debounced, category]);

  // ----- history -----
  const saveHistory = (q) => {
    if (!q) return;
    const next = [q, ...history.filter((h) => h.toLowerCase() !== q.toLowerCase())].slice(0, MAX_HISTORY);
    setHistory(next);
    writeHistory(next);
  };
  const removeHistory = (q) => {
    const next = history.filter((h) => h !== q);
    setHistory(next);
    writeHistory(next);
  };
  const clearHistory = () => {
    setHistory([]);
    writeHistory([]);
  };

  // ----- flat list of selectable rows (drives keyboard navigation) -----
  const items = useMemo(() => {
    if (typing) {
      if (isLoading) return [];
      const rows = suggestions.map((p) => ({ type: "product", key: p._id, product: p }));
      if (rows.length) rows.push({ type: "all", key: "all" });
      return rows;
    }
    return [
      ...history.map((h) => ({ type: "recent", key: `r-${h}`, text: h })),
      ...popular.map((p) => ({ type: "popular", key: `p-${p}`, text: p })),
    ];
  }, [typing, isLoading, suggestions, history, popular]);

  // keep the highlighted row visible while using arrow keys
  useEffect(() => {
    if (active >= 0) document.getElementById(`${listId}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  // ----- actions -----
  const close = () => {
    setOpen(false);
    setActive(-1);
    inputRef.current?.blur();
  };

  // box emptied on the results page: go back to all products
  const showAllIfEmpty = (value) => {
    if (value.trim() || pathname !== "/products" || !urlSearch) return;
    const params = new URLSearchParams(locationSearch);
    params.delete("search");
    const rest = params.toString();
    navigate(`/products${rest ? `?${rest}` : ""}`, { replace: true });
  };

  const submit = (text = query, cat = category) => {
    const q = text.trim();
    if (!q && !cat) return;
    saveHistory(q);
    setQuery(q);
    close();
    if (onSearch) onSearch(q, cat);
    else {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (cat) params.set("category", cat);
      navigate(`/products?${params}`);
    }
  };

  const choose = (item) => {
    if (item.type === "product") {
      saveHistory(trimmed);
      close();
      navigate(`/products/${item.product._id}`);
    } else if (item.type === "all") {
      submit();
    } else {
      submit(item.text); // recent or popular
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (items.length ? (i + 1) % items.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (items.length ? (i <= 0 ? items.length - 1 : i - 1) : -1));
    } else if (e.key === "Enter" && open && active >= 0 && items[active]) {
      e.preventDefault(); // choose the highlighted row instead of submitting the form
      choose(items[active]);
    } else if (e.key === "Escape") {
      close();
    }
  };

  // ----- rendering helpers -----
  const rowClass = (idx) =>
    `flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-sm ${active === idx ? "bg-primary-light" : "hover:bg-primary-soft"
    }`;

  const optionProps = (idx, item) => ({
    id: `${listId}-opt-${idx}`,
    role: "option",
    "aria-selected": active === idx,
    onMouseEnter: () => setActive(idx),
    onClick: () => choose(item),
  });

  const sectionTitle = "px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-gray-400";

  return (
    <div ref={rootRef} className="relative w-full max-w-2xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex items-stretch rounded-full border border-sky-200 bg-white shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
      >
        {/* category filter */}
        <CategoryPicker                  // iski jagah ye daalo
        value={category}
        onChange={setCategory}
        categories={categories}
        onOpen={() => setOpen(false)}
  />

        {/* input with icon + clear button */}
        <div className="relative flex min-w-0 flex-1 items-center">
          <Icon d={SEARCH} className="pointer-events-none absolute left-3 h-4 w-4 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            placeholder={placeholder}
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(-1);
              setOpen(true);
              showAllIfEmpty(e.target.value);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
            className="w-full min-w-0 bg-transparent py-2 pl-9 pr-8 text-base outline-none sm:text-sm"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                setSuggestions([]);
                setActive(-1);
                setOpen(true);
                showAllIfEmpty("");
                inputRef.current?.focus();
              }}
              className="absolute right-2 flex h-6 w-6 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <Icon d={CLOSE} className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="rounded-r-full bg-primary px-4 text-sm font-medium text-white hover:bg-primary-dark sm:px-5"
        >
          Search
        </button>
      </form>

      {/* dropdown */}
      {open && (
        <div
          id={listId}
          role="listbox"
          className="no-scrollbar absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-sky-100 bg-white py-2 shadow-xl "
        >
          {typing ? (
            isLoading ? (
              /* loading state */
              <div className="flex items-center gap-3 px-4 py-4 text-sm text-gray-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                Searching…
              </div>
            ) : suggestions.length === 0 ? (
              /* empty state */
              <div className="px-4 py-6 text-center">
                <p className="text-2xl">🔍</p>
                <p className="mt-1 text-sm font-medium text-gray-700">No products found for “{trimmed}”</p>
                <p className="mt-1 text-xs text-gray-400">Check the spelling or try a different word.</p>
                {category && (
                  <button
                    type="button"
                    onClick={() => setCategory("")}
                    className="mt-3 rounded-full border border-primary px-4 py-1 text-xs font-medium text-primary hover:bg-primary-soft"
                  >
                    Search in all categories
                  </button>
                )}
              </div>
            ) : (
              /* auto suggestions */
              <>
                <p className={sectionTitle}>Suggestions</p>
                {items.map((item, idx) =>
                  item.type === "product" ? (
                    <div key={item.key} {...optionProps(idx, item)} className={rowClass(idx)}>
                      <img
                        src={assetUrl(item.product.image)}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-md bg-primary-soft object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-gray-800">
                          <Highlight text={item.product.name} term={trimmed} />
                        </p>
                        <p className="truncate text-xs text-gray-400">{item.product.category?.name}</p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-primary-dark">
                        {formatPrice(item.product.price)}
                      </span>
                    </div>
                  ) : (
                    <div
                      key={item.key}
                      {...optionProps(idx, item)}
                      className={`${rowClass(idx)} border-t border-sky-50 font-medium text-primary`}
                    >
                      <Icon d={SEARCH} /> See all results for “{trimmed}”
                    </div>
                  )
                )}
              </>
            )
          ) : (
            /* nothing typed: recent + popular */
            <>
              {history.length > 0 && (
                <>
                  <div className="flex items-center justify-between pr-4">
                    <p className={sectionTitle}>Recent searches</p>
                    <button type="button" onClick={clearHistory} className="text-xs text-primary hover:underline">
                      Clear all
                    </button>
                  </div>
                  {history.map((h, i) => (
                    <div key={`r-${h}`} {...optionProps(i, items[i])} className={rowClass(i)}>
                      <Icon d={CLOCK} className="h-4 w-4 shrink-0 text-gray-400" />
                      <span className="min-w-0 flex-1 truncate text-gray-700">{h}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${h} from history`}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeHistory(h);
                        }}
                        className="shrink-0 rounded-full p-1 text-gray-300 hover:bg-white hover:text-red-500"
                      >
                        <Icon d={CLOSE} className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </>
              )}

              <p className={sectionTitle}>Popular searches</p>
              {popular.map((p, j) => {
                const idx = history.length + j;
                return (
                  <div key={`p-${p}`} {...optionProps(idx, items[idx])} className={rowClass(idx)}>
                    <Icon d={TREND} className="h-4 w-4 shrink-0 text-primary" />
                    <span className="text-gray-700">{p}</span>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
