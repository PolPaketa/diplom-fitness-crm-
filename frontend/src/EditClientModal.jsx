import { useEffect, useState } from "react";

function EditClientModal({ client, onClose, onSave }) {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    birth_date: "",
    gender: "male",
  });

  useEffect(() => {
    if (client) {
      setFormData({
        full_name: client.full_name || "",
        email: client.email || "",
        phone: client.phone || "",
        birth_date: client.birth_date || "",
        gender: client.gender || "male",
      });
    }
  }, [client]);

  if (!client) {
    return null;
  }

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave(client.id, formData);
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Редактирование клиента</h2>

        <form className="modal-form" onSubmit={handleSubmit}>
          <input
            name="full_name"
            placeholder="ФИО"
            value={formData.full_name}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            name="phone"
            placeholder="Телефон"
            value={formData.phone}
            onChange={handleChange}
          />

          <input
            name="birth_date"
            type="date"
            value={formData.birth_date}
            onChange={handleChange}
          />

          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
          >
            <option value="male">Мужской</option>
            <option value="female">Женский</option>
          </select>

          <div className="modal-actions">
            <button type="submit">Сохранить</button>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditClientModal;