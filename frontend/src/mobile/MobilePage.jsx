import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

function MobilePage() {
  const [mode, setMode] = useState("login");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [memberships, setMemberships] = useState([]);
  const [classes, setClasses] = useState([]);
  const [visits, setVisits] = useState([]);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    birth_date: "",
    gender: "male",
  });

  useEffect(() => {
    fetch(`${API_URL}/memberships`)
      .then((res) => res.json())
      .then((data) => setMemberships(data));

    fetch(`${API_URL}/classes`)
      .then((res) => res.json())
      .then((data) => setClasses(data));

    fetch(`${API_URL}/visits`)
      .then((res) => res.json())
      .then((data) => setVisits(data));
  }, []);

  function handleLoginChange(event) {
    setLoginData({
      ...loginData,
      [event.target.name]: event.target.value,
    });
  }

  function handleRegisterChange(event) {
    setRegisterData({
      ...registerData,
      [event.target.name]: event.target.value,
    });
  }

  function login(event) {
    event.preventDefault();
    setError("");
    setMessage("");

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

        setUser(data);
      })
      .catch(() => {
        setError("Ошибка соединения с сервером");
      });
  }

  function register(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(registerData),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          setError(data.message || "Ошибка регистрации");
          return;
        }

        setMessage("Регистрация успешна. Теперь войдите в аккаунт.");
        setMode("login");

        setLoginData({
          email: registerData.email,
          password: registerData.password,
        });

        setRegisterData({
          full_name: "",
          email: "",
          password: "",
          phone: "",
          birth_date: "",
          gender: "male",
        });
      })
      .catch(() => {
        setError("Ошибка соединения с сервером");
      });
  }

  function logout() {
    setUser(null);
    setError("");
    setMessage("");
    setLoginData({
      email: "",
      password: "",
    });
  }

  const clientMemberships = memberships.filter(
    (membership) => String(membership.client_id) === String(user?.client_id)
  );

  const activeMembership = clientMemberships.find(
    (membership) => membership.status === "active"
  );

  const clientVisits = visits.filter(
    (visit) => String(visit.client_id) === String(user?.client_id)
  );

  return (
    <div className="mobile-page">
      <div className="phone-frame">
        <div className="phone-header">
          <span>Fitness Club</span>
          <small>client app</small>
        </div>

        {!user ? (
          <>
            <div className="mobile-tabs">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setError("");
                  setMessage("");
                }}
              >
                Вход
              </button>

              <button
                type="button"
                className={mode === "register" ? "active" : ""}
                onClick={() => {
                  setMode("register");
                  setError("");
                  setMessage("");
                }}
              >
                Регистрация
              </button>
            </div>

            {mode === "login" ? (
              <form className="mobile-login" onSubmit={login}>
                <h2>Вход клиента</h2>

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
                {message && <p className="mobile-success">{message}</p>}

                <button type="submit">Войти</button>

                <p className="mobile-hint">
                  Тест: ivan.petrov@mail.ru / client123
                </p>
              </form>
            ) : (
              <form className="mobile-login" onSubmit={register}>
                <h2>Регистрация</h2>

                <input
                  name="full_name"
                  type="text"
                  placeholder="ФИО"
                  value={registerData.full_name}
                  onChange={handleRegisterChange}
                  required
                />

                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={registerData.email}
                  onChange={handleRegisterChange}
                  required
                />

                <input
                  name="password"
                  type="password"
                  placeholder="Пароль"
                  value={registerData.password}
                  onChange={handleRegisterChange}
                  required
                />

                <input
                  name="phone"
                  type="text"
                  placeholder="Телефон"
                  value={registerData.phone}
                  onChange={handleRegisterChange}
                />

                <input
                  name="birth_date"
                  type="date"
                  value={registerData.birth_date}
                  onChange={handleRegisterChange}
                />

                <select
                  name="gender"
                  value={registerData.gender}
                  onChange={handleRegisterChange}
                >
                  <option value="male">Мужской</option>
                  <option value="female">Женский</option>
                </select>

                {error && <p className="mobile-error">{error}</p>}

                <button type="submit">Зарегистрироваться</button>
              </form>
            )}
          </>
        ) : (
          <div className="mobile-cabinet">
            <div className="mobile-card profile">
              <h2>{user.full_name}</h2>
              <p>{user.email}</p>
              <button type="button" onClick={logout}>
                Выйти
              </button>
            </div>

            <div className="mobile-card">
              <strong>Активный абонемент</strong>
              <span>{activeMembership?.plan_title || "Нет активного"}</span>
              <p>Дата окончания: {activeMembership?.end_date || "—"}</p>
              <p>
                Использовано посещений:{" "}
                {activeMembership?.visits_used ?? "—"}
              </p>
              <p>Статус: {activeMembership?.status || "—"}</p>
            </div>

            <div className="mobile-card">
              <strong>Ближайшие занятия</strong>

              {classes.length > 0 ? (
                classes.slice(0, 4).map((item) => (
                  <div className="mobile-list-item" key={item.id}>
                    <span>{item.title}</span>
                    <small>
                      {item.class_date} · {item.start_time}
                    </small>
                  </div>
                ))
              ) : (
                <p>Занятий пока нет</p>
              )}
            </div>

            <div className="mobile-card">
              <strong>История посещений</strong>

              {clientVisits.length > 0 ? (
                clientVisits.slice(0, 5).map((visit) => (
                  <div className="mobile-list-item" key={visit.id}>
                    <span>{visit.class_title || "Посещение клуба"}</span>
                    <small>{visit.visit_date}</small>
                  </div>
                ))
              ) : (
                <p>Посещений пока нет</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MobilePage;