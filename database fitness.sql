
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('admin', 'client', 'trainer')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    phone VARCHAR(30),
    birth_date DATE,
    gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'other')),
    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive', 'blocked')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trainers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    specialization VARCHAR(120) NOT NULL,
    experience_years INTEGER NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE membership_plans (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    duration_days INTEGER NOT NULL CHECK (duration_days > 0),
    visits_limit INTEGER CHECK (visits_limit IS NULL OR visits_limit > 0),
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE memberships (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    plan_id INTEGER NOT NULL REFERENCES membership_plans(id) ON DELETE RESTRICT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    visits_used INTEGER NOT NULL DEFAULT 0 CHECK (visits_used >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'expired', 'frozen', 'cancelled')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_date >= start_date)
);

CREATE TABLE workout_classes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    trainer_id INTEGER REFERENCES trainers(id) ON DELETE SET NULL,
    class_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'scheduled'
        CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    workout_class_id INTEGER NOT NULL REFERENCES workout_classes(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'booked'
        CHECK (status IN ('booked', 'cancelled', 'attended', 'missed')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (client_id, workout_class_id)
);

CREATE TABLE visits (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    workout_class_id INTEGER REFERENCES workout_classes(id) ON DELETE SET NULL,
    membership_id INTEGER REFERENCES memberships(id) ON DELETE SET NULL,
    visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    check_in_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    source VARCHAR(30) NOT NULL DEFAULT 'admin'
        CHECK (source IN ('admin', 'booking', 'manual'))
);

CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    membership_id INTEGER REFERENCES memberships(id) ON DELETE SET NULL,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
    payment_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(30) NOT NULL
        CHECK (payment_method IN ('cash', 'card', 'online')),
    status VARCHAR(30) NOT NULL DEFAULT 'paid'
        CHECK (status IN ('paid', 'pending', 'cancelled', 'refunded'))
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_clients_status ON clients(status);
CREATE INDEX idx_memberships_client_id ON memberships(client_id);
CREATE INDEX idx_memberships_status ON memberships(status);
CREATE INDEX idx_workout_classes_date ON workout_classes(class_date);
CREATE INDEX idx_bookings_client_id ON bookings(client_id);
CREATE INDEX idx_bookings_class_id ON bookings(workout_class_id);
CREATE INDEX idx_visits_client_id ON visits(client_id);
CREATE INDEX idx_visits_date ON visits(visit_date);
CREATE INDEX idx_payments_client_id ON payments(client_id);
CREATE INDEX idx_payments_date ON payments(payment_date);




INSERT INTO users (full_name, email, password_hash, role) VALUES
('Администратор системы', 'admin@fitness.local', 'admin123', 'admin'),
('Иван Петров', 'ivan.petrov@mail.ru', 'client123', 'client'),
('Анна Смирнова', 'anna.smirnova@mail.ru', 'client123', 'client'),
('Дмитрий Кузнецов', 'dmitry.kuznetsov@mail.ru', 'client123', 'client'),
('Екатерина Орлова', 'ekaterina.orlova@mail.ru', 'trainer123', 'trainer'),
('Сергей Волков', 'sergey.volkov@mail.ru', 'trainer123', 'trainer');

INSERT INTO clients (user_id, phone, birth_date, gender, status) VALUES
(2, '+7 900 111-22-33', '2002-04-15', 'male', 'active'),
(3, '+7 900 222-33-44', '2001-09-21', 'female', 'active'),
(4, '+7 900 333-44-55', '2003-01-10', 'male', 'inactive');

INSERT INTO trainers (user_id, specialization, experience_years) VALUES
(5, 'Силовые тренировки', 5),
(6, 'Кардио и функциональный тренинг', 4);

INSERT INTO membership_plans (title, price, duration_days, visits_limit, description) VALUES
('Разовое посещение', 700.00, 1, 1, 'Одно посещение фитнес-клуба'),
('Абонемент на 8 посещений', 4500.00, 30, 8, 'Абонемент на 8 тренировок в течение месяца'),
('Безлимит на месяц', 6500.00, 30, NULL, 'Неограниченное количество посещений в течение месяца');

INSERT INTO memberships (client_id, plan_id, start_date, end_date, visits_used, status) VALUES
(1, 3, CURRENT_DATE - INTERVAL '10 days', CURRENT_DATE + INTERVAL '20 days', 4, 'active'),
(2, 2, CURRENT_DATE - INTERVAL '5 days', CURRENT_DATE + INTERVAL '25 days', 2, 'active'),
(3, 1, CURRENT_DATE - INTERVAL '20 days', CURRENT_DATE - INTERVAL '19 days', 1, 'expired');

INSERT INTO workout_classes (title, trainer_id, class_date, start_time, duration_minutes, capacity, description, status) VALUES
('Силовая тренировка', 1, CURRENT_DATE, '12:00', 60, 10, 'Тренировка для развития силы и мышечной выносливости', 'scheduled'),
('Кардио тренировка', 2, CURRENT_DATE, '15:00', 45, 12, 'Интенсивная кардио-тренировка', 'scheduled'),
('Функциональный тренинг', 2, CURRENT_DATE + INTERVAL '1 day', '18:00', 50, 15, 'Комплексная тренировка на всё тело', 'scheduled'),
('Растяжка', 1, CURRENT_DATE - INTERVAL '1 day', '19:00', 40, 8, 'Тренировка на гибкость и восстановление', 'completed');

INSERT INTO bookings (client_id, workout_class_id, status) VALUES
(1, 1, 'booked'),
(2, 1, 'booked'),
(1, 2, 'booked'),
(2, 4, 'attended'),
(3, 4, 'missed');

INSERT INTO visits (client_id, workout_class_id, membership_id, visit_date, source) VALUES
(1, 4, 1, CURRENT_DATE - INTERVAL '6 days', 'admin'),
(1, 4, 1, CURRENT_DATE - INTERVAL '4 days', 'admin'),
(1, 2, 1, CURRENT_DATE - INTERVAL '2 days', 'admin'),
(1, 1, 1, CURRENT_DATE, 'booking'),
(2, 4, 2, CURRENT_DATE - INTERVAL '3 days', 'booking'),
(2, 1, 2, CURRENT_DATE, 'booking'),
(3, 4, 3, CURRENT_DATE - INTERVAL '19 days', 'admin');

INSERT INTO payments (client_id, membership_id, amount, payment_method, status) VALUES
(1, 1, 6500.00, 'card', 'paid'),
(2, 2, 4500.00, 'online', 'paid'),
(3, 3, 700.00, 'cash', 'paid');


