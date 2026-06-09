function MembershipFilter({ value, onChange }) {
  return (
    <div className="filter-buttons">
      <button
        type="button"
        className={value === "all" ? "filter-btn active" : "filter-btn"}
        onClick={() => onChange("all")}
      >
        Все
      </button>

      <button
        type="button"
        className={value === "active" ? "filter-btn active" : "filter-btn"}
        onClick={() => onChange("active")}
      >
        Активные
      </button>

      <button
        type="button"
        className={value === "expired" ? "filter-btn active" : "filter-btn"}
        onClick={() => onChange("expired")}
      >
        Истёкшие
      </button>

      <button
        type="button"
        className={value === "frozen" ? "filter-btn active" : "filter-btn"}
        onClick={() => onChange("frozen")}
      >
        Замороженные
      </button>

      <button
        type="button"
        className={value === "cancelled" ? "filter-btn active" : "filter-btn"}
        onClick={() => onChange("cancelled")}
      >
        Отменённые
      </button>
    </div>
  );
}

export default MembershipFilter;