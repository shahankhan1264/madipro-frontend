import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { fetchProducts } from "../redux/slices/productSlice";
import { getCategories } from "../services/api";
import ProductList from "../components/product/ProductList";
import ProductFilter from "../components/product/ProductFilter";
import ProductFilterBar from "../components/product/ProductFilterBar";
import NearbyToggle from "../components/product/NearbyToggle";
import { getSavedLocation } from "../utils/location";

const PAGE_SIZE = 12;
const FILTER_KEYS = ["minPrice", "maxPrice", "minRating", "inStock", "sort"];

// placeholder card shown while products are loading
function ProductSkeleton() {
  return (
    <div className="card animate-pulse overflow-hidden" aria-hidden="true">
      <div className="aspect-square bg-primary-soft" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-1/3 rounded bg-sky-100" />
        <div className="h-4 w-3/4 rounded bg-sky-100" />
        <div className="h-4 w-1/2 rounded bg-sky-100" />
        <div className="mt-3 h-8 rounded-md bg-sky-100" />
      </div>
    </div>
  );
}

function SkeletonGrid({ count }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}

export default function Products() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const sentinelRef = useRef(null);
  const [location, setLocation] = useState(getSavedLocation);

  const { products, total, page, hasMore, loading, loadingMore, error } = useSelector((state) => state.product);

  // everything the user picked lives in the URL, so a page can be shared or reloaded
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const filters = {
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minRating: searchParams.get("minRating") || "",
    inStock: searchParams.get("inStock") || "",
    sort: searchParams.get("sort") || "",
  };

  // only send the filters that have a value
  const buildParams = (pageNo) => {
    const params = { limit: PAGE_SIZE, page: pageNo };
    if (search) params.search = search;
    if (category) params.category = category;
    if (location) Object.assign(params, location);
    FILTER_KEYS.forEach((k) => {
      if (filters[k]) params[k] = filters[k];
    });
    return params;
  };

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  // a new search or filter: start again from page 1
  const queryString = searchParams.toString();
  useEffect(() => {
    dispatch(fetchProducts(buildParams(1)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, queryString, location]);

  // infinite scroll: when the marker at the bottom comes into view, load the next page
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || loading || loadingMore || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) dispatch(fetchProducts(buildParams(page + 1)));
      },
      { rootMargin: "300px" } // start a bit before the user reaches the end
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, loading, loadingMore, hasMore, page, queryString, location]);

  // change some URL params (an empty value removes the param)
  const update = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    setSearchParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams(searchParams);
    FILTER_KEYS.forEach((k) => next.delete(k));
    setSearchParams(next);
  };

  const hasFilters = FILTER_KEYS.some((k) => k !== "sort" && filters[k]);

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">
        {search ? `Search results for "${search}"` : "All Products"}
      </h1>

      <NearbyToggle value={location} onChange={setLocation} />
      <ProductFilter categories={categories} selected={category} onChange={(id) => update({ category: id })} />
      <ProductFilterBar
        values={filters}
        onChange={update}
        onClear={clearFilters}
        total={loading ? undefined : total}
        nearby={Boolean(location)}
      />

      {error && <p className="text-red-600">{error}</p>}

      {loading ? (
        <SkeletonGrid count={8} />
      ) : (
        !error &&
        (products.length === 0 ? (
          <div className="card mx-auto max-w-md p-8 text-center">
            <p className="text-4xl">🔍</p>
            <p className="mt-2 font-semibold text-gray-800">No products found</p>
            <p className="mt-1 text-sm text-gray-500">Try a different word, or remove some filters.</p>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 rounded-full border border-primary px-5 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <ProductList products={products} />

            {/* more products are on the way */}
            {hasMore && (
              <div ref={sentinelRef} className="mt-4">
                {loadingMore && <SkeletonGrid count={4} />}
              </div>
            )}

            {!hasMore && products.length > PAGE_SIZE && (
              <p className="mt-8 text-center text-sm text-gray-400">You have seen all {total} products 🎉</p>
            )}
          </>
        ))
      )}
    </div>
  );
}