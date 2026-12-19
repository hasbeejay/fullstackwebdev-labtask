import { useCallback, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  ChevronDownIcon,
  CloseIcon,
  SearchIcon,
  SparklesIcon,
} from './Icons';
import ProductCard from './ProductCard';
import ProductQuickView from './ProductQuickView';

const CATEGORY_ORDER = ['All', 'Audio', 'Tech', 'Home', 'Kitchen', 'Outdoor', 'Fashion'];

export default function ProductSection() {
  const { products } = useStore();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [category, setCategory] = useState('All');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const handleQuickView = useCallback((product) => {
    setQuickViewProduct(product);
  }, []);
  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  const categories = useMemo(() => {
    const present = new Set(products.map((product) => product.category));
    const known = CATEGORY_ORDER.filter(
      (item) => item === 'All' || present.has(item),
    );
    const extras = [...present]
      .filter((item) => !CATEGORY_ORDER.includes(item))
      .sort();
    return [...known, ...extras];
  }, [products]);

  const counts = useMemo(() => {
    const result = { All: products.length };
    products.forEach((product) => {
      result[product.category] = (result[product.category] || 0) + 1;
    });
    return result;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = products.filter((product) => {
      const categoryMatches =
        category === 'All' || product.category === category;
      const searchMatches =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return categoryMatches && searchMatches;
    });

    const sorted = [...list];
    switch (sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort(
          (a, b) =>
            b.rating - a.rating || (b.reviewsCount || 0) - (a.reviewsCount || 0),
        );
        break;
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        sorted.sort((a, b) => a.id - b.id);
    }
    return sorted;
  }, [category, products, search, sort]);

  const hasActiveFilters = category !== 'All' || search.trim().length > 0;

  const resetFilters = () => {
    setCategory('All');
    setSearch('');
    setSort('featured');
  };

  return (
    <section id="products" className="section products-section">
      <div className="container">
        <div className="section-head">
          <div className="section-head-copy">
            <span className="kicker">The collection</span>
            <h2 className="section-title">
              Curated for everyday <em>joy</em>
            </h2>
            <p className="section-sub">
              Twelve small-batch favourites for your desk, kitchen and next
              adventure — each one hand-picked and reviewed by real shoppers.
            </p>
          </div>

          <div className="section-controls">
            <div className="search-field">
              <SearchIcon size={17} className="search-icon" />
              <input
                type="search"
                className="input search-input"
                placeholder="Search products…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search products"
              />
              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <CloseIcon size={14} />
                </button>
              )}
            </div>

            <div className="select-wrap">
              <label htmlFor="product-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="product-sort"
                className="select"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Top rated</option>
                <option value="name">Name: A–Z</option>
              </select>
              <ChevronDownIcon size={16} className="select-chevron" />
            </div>
          </div>
        </div>

        <div className="products-toolbar">
          <div
            className="filter-pills"
            role="group"
            aria-label="Filter by category"
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-pill ${category === item ? 'is-active' : ''}`}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
              >
                {item}
                <span className="filter-count">{counts[item] || 0}</span>
              </button>
            ))}
          </div>

          <p className="results-count" aria-live="polite">
            Showing <strong>{filteredProducts.length}</strong> of{' '}
            <strong>{products.length}</strong> products
          </p>
        </div>

        {filteredProducts.length ? (
          <div className="products-grid">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onQuickView={handleQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="empty-products">
            <span className="empty-products-icon" aria-hidden="true">
              <SparklesIcon size={26} />
            </span>
            <h3>No matching products found</h3>
            <p>
              Try a different search term or clear your filters to see the full
              collection again.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetFilters}
            >
              Clear filters
            </button>
          </div>
        )}

        {hasActiveFilters && filteredProducts.length > 0 && (
          <div className="filters-footer">
            <span>
              Filtering by{' '}
              {category !== 'All' ? (
                <strong>{category}</strong>
              ) : (
                'all categories'
              )}
              {search.trim() ? (
                <>
                  {' '}
                  matching “<strong>{search.trim()}</strong>”
                </>
              ) : null}
            </span>
            <button
              type="button"
              className="text-btn"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={closeQuickView}
        />
      )}
    </section>
  );
}
