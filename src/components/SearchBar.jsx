import { FiSearch, FiMapPin } from 'react-icons/fi';

function SearchBar({ query, onQueryChange, onSubmit, onUseLocation }) {
  return (
    <section className="search-card">
      <form onSubmit={onSubmit}>
        <input
          className="search-input"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search any city..."
        />
        <button className="search-btn" type="submit">
          <FiSearch />
        </button>
        <button className="location-btn" type="button" onClick={onUseLocation}>
          <FiMapPin />
        </button>
      </form>
    </section>
  );
}

export default SearchBar;
