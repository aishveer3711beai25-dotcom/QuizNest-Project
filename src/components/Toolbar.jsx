
function Toolbar({
  selectedFilter,
  onFilterChange,
  favouritesOnly,
  onFavouriteToggle,
  sortBy,
  onSortChange,
  categories
}) {
  return (
    <div className="toolbar">

      <div className="sort-wrap">
        <label htmlFor="filter-select">Filters</label>

        <select
          id="filter-select"
          className="sort-select"
          value={selectedFilter}
          onChange={(e) => onFilterChange(e.target.value)}
        >
          <option value="all">All quizzes</option>

          {Object.entries(categories).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="toolbar-controls">

        <button
          type="button"
          className={`clear-btn fav-filter ${favouritesOnly ? "is-active" : ""}`}
          id="fav-filter"
          aria-pressed={favouritesOnly}
          onClick={onFavouriteToggle}
        >
          <i className={`${favouritesOnly ? "fa-solid" : "fa-regular"} fa-heart`}></i>
          Favourites
        </button>

        <div className="sort-wrap">
          <label htmlFor="sort-select">Sort by</label>

          <select
            id="sort-select"
            className="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="default">Default order</option>
            <option value="rating-desc">Highest rating</option>
            <option value="rating-asc">Lowest rating</option>
            <option value="title-asc">A – Z</option>
            <option value="newest">Newest first</option>
          </select>
        </div>

      </div>
    </div>
  );
}

export default Toolbar;
