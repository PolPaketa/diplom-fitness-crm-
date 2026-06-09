import { useState } from "react";

const API_URL = "http://127.0.0.1:8000";

function MobileClientApp({ memberships, classes, visits }) {
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [currentClient, setCurrentClient] = useState(null);
  const [error, setError] = useState("");

  function handleLoginChange(event) {
    setLoginData({
      ...loginData,
      [event.target.name]: event.target.value,
    });
  }

  function login(event) {
    event.preventDefault();
    setError("");

    fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loginData),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          setError(data.message || "Ошибка входа");
          return;
        }

        setCurrentClient(data);
      });
  }

  function logout() {
    setCurrentClient(null);
    setLoginData({
      email: "",
      password: "",
    });
  }

  const clientMemberships = memberships.filter(
    (membership) => String(membership.client_id) === String(currentClient?.client_id)
  );

  const activeMembership = clientMemberships.find(
    (membership) => membership.status === "active"
  );

  const clientVisits = visits.filter(
    (visit) => String(visit.client_id) === String(currentClient?.client_id)
  );

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Мобильная версия клиента</h2>
          <p>Адаптивный клиентский кабинет с авторизацией</p>
        </div>
      </div>

      <div className="mobile-app-preview">
        <div className="mobile-phone">
          <div className="mobile-topbar">
            <span>Fitness Club</span>
            <small>mobile</small>
          </div>

          {!currentClient ? (
            <form className="mobile-login-form" onSubmit={login}>
              <h3>Вход клиента</h3>

              <input
                name="email"
                type="email"
                placeholder="Email"
                value={loginData.email}
                onChange={handleLoginChange}
                required
              />

              <input
                name="password"
                type="password"
                placeholder="Пароль"
                value={loginData.password}
                onChange={handleLoginChange}
                required
              />

              {error && <p className="mobile-error">{error}</p>}

              <button type="submit">Войти</button>

              <p className="mobile-hint">
                Тест: ivan.petrov@mail.ru / client123
              </p>
            </form>
          ) : (
            <>
              <div className="mobile-card profile">
                <h3>{currentClient.full_name}</h3>
                <p>{currentClient.email}</p>

                <button className="mobile-logout" onClick={logout}>
                  Выйти
                </button>
              </div>

              <div className="mobile-card">
                <span>Активный абонемент</span>
                <strong>{activeMembership?.plan_title || "Нет активного"}</strong>
                <p>Окончание: {activeMembership?.end_date || "—"}</p>
                <p>Использовано посещений: {activeMembership?.visits_used ?? "—"}</p>
              </div>

              <div className="mobile-card">
                <span>Ближайшие занятия</span>

                {classes.slice(0, 3).map((item) => (
                  <div className="mobile-list-item" key={item.id}>
                    <strong>{item.title}</strong>
                    <small>
                      {item.class_date} · {item.start_time}
                    </small>
                  </div>
                ))}
              </div>

              <div className="mobile-card">
                <span>История посещений</span>

                {clientVisits.length > 0 ? (
                  clientVisits.slice(0, 4).map((visit) => (
                    <div className="mobile-list-item" key={visit.id}>
                      <strong>{visit.class_title}</strong>
                      <small>{visit.visit_date}</small>
                    </div>
                  ))
                ) : (
                  <p>Посещений пока нет</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default MobileClientApp;