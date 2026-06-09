
import React from "react";

function ClientProfile({ clients, memberships, visits }) {
  const [selectedClientId, setSelectedClientId] = React.useState("");

  const selectedClient = clients.find(
    (client) => String(client.id) === String(selectedClientId)
  );

  const clientMemberships = memberships.filter(
    (membership) => String(membership.client_id) === String(selectedClientId)
  );

  const activeMembership = clientMemberships.find(
    (membership) => membership.status === "active"
  );

  const clientVisits = visits.filter(
    (visit) => String(visit.client_id) === String(selectedClientId)
  );

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Личный кабинет клиента</h2>
          <p>Просмотр данных клиента, абонемента и истории посещений</p>
        </div>
      </div>

      <div className="profile-select">
        <select
          value={selectedClientId}
          onChange={(e) => setSelectedClientId(e.target.value)}
        >
          <option value="">Выберите клиента</option>

          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.full_name}
            </option>
          ))}
        </select>
      </div>

      {selectedClient && (
        <div className="profile-card">
          <div className="profile-main">
            <h3>{selectedClient.full_name}</h3>
            <p>{selectedClient.email}</p>
            <p>{selectedClient.phone || "Телефон не указан"}</p>
          </div>

          <div className="profile-info-grid">
            <div className="profile-info">
              <span>Активный абонемент</span>
              <strong>{activeMembership?.plan_title || "Нет активного"}</strong>
            </div>

            <div className="profile-info">
              <span>Дата окончания</span>
              <strong>{activeMembership?.end_date || "—"}</strong>
            </div>

            <div className="profile-info">
              <span>Использовано посещений</span>
              <strong>{activeMembership?.visits_used ?? "—"}</strong>
            </div>

            <div className="profile-info">
              <span>Статус клиента</span>
              <strong>{selectedClient.status}</strong>
            </div>
          </div>

          <h3 className="profile-subtitle">История посещений</h3>

          {clientVisits.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Занятие</th>
                  <th>Дата посещения</th>
                  <th>Источник</th>
                </tr>
              </thead>

              <tbody>
                {clientVisits.map((visit) => (
                  <tr key={visit.id}>
                    <td>{visit.id}</td>
                    <td>{visit.class_title}</td>
                    <td>{visit.visit_date}</td>
                    <td>{visit.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="empty-text">У клиента пока нет посещений</p>
          )}
        </div>
      )}
    </section>
  );
}

export default ClientProfile;