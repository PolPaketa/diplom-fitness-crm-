function ClientSearch({ value, onChange }) {
  return (
    <input
      className="search-input"
      type="text"
      placeholder="🔍 Поиск клиента по ФИО, email или телефону"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export default ClientSearch;