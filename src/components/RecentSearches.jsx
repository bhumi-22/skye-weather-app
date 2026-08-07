function RecentSearches({ searches, onSelect, onRemove }) {
  if (!searches.length) return null;

  return (
    <section className="recent-card">
      <h3>Recent Searches</h3>
      <div className="recent-chips">
        {searches.map((item) => (
          <div key={item} className="chip-wrapper">
            <button className="chip" type="button" onClick={() => onSelect(item)}>
              {item}
            </button>
            <button className="chip-remove" type="button" onClick={() => onRemove(item)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default RecentSearches;
