import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from './store';
import { setSearchQuery } from './slices/searchSlice';
import { useSearchProductsQuery } from './services/productsApi';
import './App.css';

function App() {
  const dispatch = useDispatch();
  const searchQuery = useSelector((state: RootState) => state.search.searchQuery);
  const [localInput, setLocalInput] = useState(searchQuery);

  // Trim whitespace and check if we should skip API call
  const trimmedQuery = searchQuery.trim();
  const shouldSkip = trimmedQuery === '';

  // RTK Query hook with skip option
  const { data, error, isLoading, isFetching } = useSearchProductsQuery(trimmedQuery, {
    skip: shouldSkip,
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(setSearchQuery(localInput));
  };

  const handleClear = () => {
    setLocalInput('');
    dispatch(setSearchQuery(''));
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Product Search Engine</h1>
        <p className="app-subtitle">Bài tập 5: Đồng bộ Client State (Redux Slice) & Server State (RTK Query)</p>
      </header>

      <main className="app-main">
        {/* Search Bar section */}
        <section className="search-section">
          <form onSubmit={handleSearchSubmit} className="search-form">
            <input
              type="text"
              placeholder="Search products (e.g. Laptop, iPhone...)"
              value={localInput}
              onChange={(e) => setLocalInput(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-button">
              Search
            </button>
            {localInput && (
              <button type="button" onClick={handleClear} className="clear-button">
                Clear
              </button>
            )}
          </form>

          {/* Client State status */}
          <div className="client-state-info">
            <span className="badge-client">Client State (searchQuery):</span>
            <code className="state-display">
              {searchQuery === '' ? '"" (Empty)' : `"${searchQuery}"`}
            </code>
            {searchQuery !== trimmedQuery && searchQuery.trim() === '' && (
              <span className="warning-text">⚠️ Whitespace detected. API Query skipped.</span>
            )}
          </div>
        </section>

        {/* Server State display section */}
        <section className="results-section">
          {shouldSkip ? (
            <div className="alert-box info-box">
              <p>Please enter a valid keyword to search products.</p>
              <p className="hint-text">(API requests are skipped for empty values or only whitespace to save server resources)</p>
            </div>
          ) : isLoading || isFetching ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Fetching products for "{trimmedQuery}"...</p>
            </div>
          ) : error ? (
            <div className="alert-box error-box">
              <p>Error loading products from server.</p>
              <p className="error-detail">{JSON.stringify(error)}</p>
            </div>
          ) : data && data.products ? (
            <div className="products-container">
              <div className="results-meta">
                Found <strong>{data.products.length}</strong> results for "<strong>{trimmedQuery}</strong>" (Total: {data.total})
              </div>

              {data.products.length === 0 ? (
                <div className="alert-box empty-box">
                  <p>No products found matching "{trimmedQuery}".</p>
                </div>
              ) : (
                <div className="products-grid">
                  {data.products.map((product) => (
                    <div key={product.id} className="product-card">
                      <div className="product-image-wrapper">
                        <img
                          src={product.thumbnail}
                          alt={product.title}
                          className="product-image"
                        />
                      </div>
                      <div className="product-info">
                        <span className="product-category">{product.category}</span>
                        <h3 className="product-title">{product.title}</h3>
                        {product.brand && <p className="product-brand">Brand: {product.brand}</p>}
                        <p className="product-description">{product.description}</p>
                        <div className="product-footer">
                          <span className="product-price">${product.price}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}

export default App;
