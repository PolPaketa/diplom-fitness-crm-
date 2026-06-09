import { useEffect, useState } from "react";
import "./App.css";
import AnalyticsCharts from "./AnalyticsCharts";
import ClientSearch from "./ClientSearch";
import MembershipFilter from "./MembershipFilter";
import EditClientModal from "./EditClientModal";
import MembershipActions from "./MembershipActions";
import ClientProfile from "./ClientProfile";
import ReportsPanel from "./ReportsPanel";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [summary, setSummary] = useState(null);
  const [clients, setClients] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [classes, setClasses] = useState([]);
  const [visits, setVisits] = useState([]);
  const [clientSearch, setClientSearch] = useState("");
  const [membershipFilter, setMembershipFilter] = useState("all");
  const [editingClient, setEditingClient] = useState(null);

  const [newClient, setNewClient] = useState({
    full_name: "",
    email: "",
    phone: "",
    birth_date: "",
    gender: "male",
    status: "active",
  });

  const [newMembership, setNewMembership] = useState({
    client_id: "",
    plan_id: 1,
    start_date: "",
    payment_method: "card",
  });

  const [newVisit, setNewVisit] = useState({
    client_id: "",
    class_id: "",
  });

  function loadSummary() {
    fetch(`${API_URL}/analytics/summary`)
      .then((res) => res.json())
      .then((data) => setSummary(data));
  }

  function loadClients() {
    fetch(`${API_URL}/clients`)
      .then((res) => res.json())
      .then((data) => setClients(data));
  }

  function loadData() {
    loadSummary();
    loadClients();

    fetch(`${API_URL}/memberships`)
      .then((res) => res.json())
      .then((data) => setMemberships(data));

    fetch(`${API_URL}/classes`)
      .then((res) => res.json())
      .then((data) => setClasses(data));

    fetch(`${API_URL}/visits`)
      .then((res) => res.json())
      .then((data) => setVisits(data));
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleClientChange(event) {
    setNewClient({
      ...newClient,
      [event.target.name]: event.target.value,
    });
  }

  function addClient(event) {
    event.preventDefault();

    fetch(`${API_URL}/clients`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newClient),
    })
      .then((res) => res.json())
      .then(() => {
        loadData();
        setNewClient({
          full_name: "",
          email: "",
          phone: "",
          birth_date: "",
          gender: "male",
          status: "active",
        });
      });
  }

  function deleteClient(id) {
    if (!confirm("Удалить клиента?")) {
      return;
    }

    fetch(`${API_URL}/clients/${id}`, {
      method: "DELETE",
    }).then(() => loadData());
  }

  function handleMembershipChange(event) {
    setNewMembership({
      ...newMembership,
      [event.target.name]: event.target.value,
    });
  }

  function addMembership(event) {
    event.preventDefault();

    fetch(`${API_URL}/memberships`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...newMembership,
        client_id: Number(newMembership.client_id),
        plan_id: Number(newMembership.plan_id),
      }),
    })
      .then((res) => res.json())
      .then(() => {
        loadData();
        setNewMembership({
          client_id: "",
          plan_id: 1,
          start_date: "",
          payment_method: "card",
        });
      });
  }

  function handleVisitChange(event) {
    setNewVisit({
      ...newVisit,
      [event.target.name]: event.target.value,
    });
  }

  function addVisit(event) {
    event.preventDefault();

    fetch(`${API_URL}/visits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: Number(newVisit.client_id),
        class_id: Number(newVisit.class_id),
      }),
    })
      .then((res) => res.json())
      .then(() => {
        loadData();
        setNewVisit({
          client_id: "",
          class_id: "",
        });
      });
  }

  const filteredClients = clients.filter((client) =>
   client.full_name.toLowerCase().includes(clientSearch.toLowerCase()) ||
   client.email.toLowerCase().includes(clientSearch.toLowerCase()) ||
   String(client.phone || "").includes(clientSearch)
  );

  const filteredMemberships = memberships.filter((item) => {
   if (membershipFilter === "all") {
    return true;
   }

   return item.status === membershipFilter;
 });

 function updateClient(id, data) {
   fetch(`${API_URL}/clients/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
   })
    .then((res) => res.json())
    .then(() => {
      loadData();
      setEditingClient(null);
    });
  }

  return (
    <div className="app">
      <header className="header">
        <h1>CRM фитнес-клуба</h1>
        <p>Панель администратора информационной системы</p>
      </header>

      <section className="cards">
        <div className="card">
          <span>Клиенты</span>
          <strong>{summary?.clients_count ?? 0}</strong>
        </div>

        <div className="card">
          <span>Тренеры</span>
          <strong>{summary?.trainers_count ?? 0}</strong>
        </div>

        <div className="card">
          <span>Активные абонементы</span>
          <strong>{summary?.active_memberships_count ?? 0}</strong>
        </div>

        <div className="card">
          <span>Посещения</span>
          <strong>{summary?.visits_count ?? 0}</strong>
        </div>

        <div className="card">
          <span>Выручка</span>
          <strong>{summary?.total_revenue ?? 0} ₽</strong>
        </div>
      </section>
      <AnalyticsCharts /> 
      <ReportsPanel
        clients={clients}
        memberships={memberships}
        visits={visits}
      />     
       <ClientProfile
         clients={clients}
         memberships={memberships}
         visits={visits}
        />
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Клиенты</h2>
            <p>Добавление, просмотр и удаление клиентов фитнес-клуба</p>
          </div>
        </div>
        <ClientSearch
          value={clientSearch}
          onChange={setClientSearch}
        />

        <form className="form" onSubmit={addClient}>
          <input
            name="full_name"
            placeholder="ФИО"
            value={newClient.full_name}
            onChange={handleClientChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            value={newClient.email}
            onChange={handleClientChange}
            required
          />

          <input
            name="phone"
            placeholder="Телефон"
            value={newClient.phone}
            onChange={handleClientChange}
          />

          <input
            name="birth_date"
            type="date"
            value={newClient.birth_date}
            onChange={handleClientChange}
          />

          <select
            name="gender"
            value={newClient.gender}
            onChange={handleClientChange}
          >
            <option value="male">Мужской</option>
            <option value="female">Женский</option>
          </select>

          <button type="submit">Добавить клиента</button>
        </form>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>ФИО</th>
              <th>Email</th>
              <th>Телефон</th>
              <th>Дата рождения</th>
              <th>Пол</th>
              <th>Статус</th>
              <th>Действия</th>
            </tr>
          </thead>

          <tbody>
            {filteredClients.map((client) => (
              <tr key={client.id}>
                <td>{client.id}</td>
                <td>{client.full_name}</td>
                <td>{client.email}</td>
                <td>{client.phone || "—"}</td>
                <td>{client.birth_date || "—"}</td>
                <td>
                  {client.gender === "male"
                    ? "Мужской"
                    : client.gender === "female"
                    ? "Женский"
                    : "—"}
                </td>
                <td>{client.status}</td>
                <td>
                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => setEditingClient(client)}
                  >
                    Изменить
                  </button>
                  
                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => deleteClient(client.id)}
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Абонементы</h2>
            <p>Выдача абонементов клиентам и автоматический учёт оплаты</p>
          </div>
        </div>
        <MembershipFilter
         value={membershipFilter}
         onChange={setMembershipFilter}
        />

        <form className="form" onSubmit={addMembership}>
          <select
            name="client_id"
            value={newMembership.client_id}
            onChange={handleMembershipChange}
            required
          >
            <option value="">Выберите клиента</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.full_name}
              </option>
            ))}
          </select>

          <select
            name="plan_id"
            value={newMembership.plan_id}
            onChange={handleMembershipChange}
          >
            <option value="1">Разовое посещение</option>
            <option value="2">8 посещений</option>
            <option value="3">Безлимит на месяц</option>
          </select>

          <input
            type="date"
            name="start_date"
            value={newMembership.start_date}
            onChange={handleMembershipChange}
            required
          />

          <select
            name="payment_method"
            value={newMembership.payment_method}
            onChange={handleMembershipChange}
          >
            <option value="card">Карта</option>
            <option value="cash">Наличные</option>
            <option value="online">Онлайн</option>
          </select>

          <button type="submit">Выдать абонемент</button>
        </form>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Клиент</th>
              <th>Тип</th>
              <th>Начало</th>
              <th>Окончание</th>
              <th>Использовано</th>
              <th>Статус</th>
              <th>Действия</th>
            </tr>
          </thead>

          <tbody>
            {filteredMemberships.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.client_name}</td>
                <td>{item.plan_title}</td>
                <td>{item.start_date}</td>
                <td>{item.end_date}</td>
                <td>{item.visits_used}</td>
                <td>{item.status}</td>
                <td>
                  <MembershipActions
                    membership={item}
                    onUpdated={loadData}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Расписание занятий</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Занятие</th>
              <th>Тренер</th>
              <th>Дата</th>
              <th>Время</th>
              <th>Длительность</th>
              <th>Мест</th>
              <th>Статус</th>
            </tr>
          </thead>

          <tbody>
            {classes.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.title}</td>
                <td>{item.trainer_name}</td>
                <td>{item.class_date}</td>
                <td>{item.start_time}</td>
                <td>{item.duration_minutes} мин.</td>
                <td>{item.capacity}</td>
                <td>{item.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Посещения</h2>
            <p>Отметка посещений клиентов и автоматическое обновление абонемента</p>
          </div>
        </div>

        <form className="form" onSubmit={addVisit}>
          <select
            name="client_id"
            value={newVisit.client_id}
            onChange={handleVisitChange}
            required
          >
            <option value="">Выберите клиента</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.full_name}
              </option>
            ))}
          </select>

          <select
            name="class_id"
            value={newVisit.class_id}
            onChange={handleVisitChange}
            required
          >
            <option value="">Выберите тренировку</option>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} — {item.class_date} {item.start_time}
              </option>
            ))}
          </select>

          <button type="submit">Отметить посещение</button>
        </form>
         
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Клиент</th>
              <th>Занятие</th>
              <th>Дата посещения</th>
              <th>Источник</th>
            </tr>
          </thead>

          <tbody>
            {visits.map((visit) => (
              <tr key={visit.id}>
                <td>{visit.id}</td>
                <td>{visit.client_name}</td>
                <td>{visit.class_title}</td>
                <td>{visit.visit_date}</td>
                <td>{visit.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>


         <EditClientModal
           client={editingClient}
           onClose={() => setEditingClient(null)}
           onSave={updateClient}
          />
    </div>
  );
}

export default App;