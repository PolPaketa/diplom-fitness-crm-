from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import SessionLocal
from sqlalchemy import text

app = FastAPI(title="Fitness Club API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ClientCreate(BaseModel):
    full_name: str
    email: str
    phone: str | None = None
    birth_date: str | None = None
    gender: str | None = None
    status: str = "active"

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    full_name: str
    email: str
    password: str
    phone: str | None = None
    birth_date: str | None = None
    gender: str | None = None


class ClientUpdate(BaseModel):
    full_name: str
    email: str
    phone: str | None = None
    birth_date: str | None = None
    gender: str | None = None

class MembershipCreate(BaseModel):
    client_id: int
    plan_id: int
    start_date: str
    payment_method: str = "card"

class MembershipStatusUpdate(BaseModel):
    status: str



class VisitCreate(BaseModel):
    client_id: int
    class_id: int


@app.get("/")
def home():
    return {"message": "Fitness Club API работает"}


@app.get("/clients")
def get_clients():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT 
            clients.id,
            users.full_name,
            users.email,
            clients.phone,
            clients.birth_date,
            clients.gender,
            clients.status
        FROM clients
        JOIN users ON clients.user_id = users.id
        ORDER BY clients.id;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data

@app.post("/clients")
def create_client(client: ClientCreate):
    db = SessionLocal()

    result = db.execute(text("""
        INSERT INTO users (full_name, email, password_hash, role)
        VALUES (:full_name, :email, 'client123', 'client')
        RETURNING id;
    """), {
        "full_name": client.full_name,
        "email": client.email
    })

    user_id = result.fetchone()[0]

    db.execute(text("""
        INSERT INTO clients (user_id, phone, birth_date, gender, status)
        VALUES (:user_id, :phone, :birth_date, :gender, :status);
    """), {
        "user_id": user_id,
        "phone": client.phone,
        "birth_date": client.birth_date if client.birth_date else None,
        "gender": client.gender if client.gender else None,
        "status": client.status
    })

    db.commit()
    db.close()

    return {"message": "Клиент успешно добавлен"}


@app.delete("/clients/{client_id}")
def delete_client(client_id: int):
    db = SessionLocal()

    db.execute(text("""
        DELETE FROM clients
        WHERE id = :client_id;
    """), {
        "client_id": client_id
    })

    db.commit()
    db.close()

    return {"message": "Клиент успешно удалён"}


@app.get("/trainers")
def get_trainers():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            trainers.id,
            users.full_name,
            users.email,
            trainers.specialization,
            trainers.experience_years
        FROM trainers
        JOIN users ON trainers.user_id = users.id
        ORDER BY trainers.id;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/membership-plans")
def get_membership_plans():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            id,
            title,
            price,
            duration_days,
            visits_limit,
            description,
            is_active
        FROM membership_plans
        ORDER BY id;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/memberships")
def get_memberships():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            memberships.id,
            clients.id AS client_id,
            users.full_name AS client_name,
            membership_plans.title AS plan_title,
            memberships.start_date,
            memberships.end_date,
            memberships.visits_used,
            memberships.status
        FROM memberships
        JOIN clients ON memberships.client_id = clients.id
        JOIN users ON clients.user_id = users.id
        JOIN membership_plans ON memberships.plan_id = membership_plans.id
        ORDER BY memberships.id;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data



@app.post("/memberships")
def create_membership(membership: MembershipCreate):
    db = SessionLocal()

    plan_result = db.execute(text("""
        SELECT price, duration_days
        FROM membership_plans
        WHERE id = :plan_id;
    """), {
        "plan_id": membership.plan_id
    })

    plan = plan_result.fetchone()

    if not plan:
        db.close()
        return {"error": "Абонементный план не найден"}

    price = plan.price
    duration_days = plan.duration_days

    membership_result = db.execute(text("""
        INSERT INTO memberships (
            client_id,
            plan_id,
            start_date,
            end_date,
            visits_used,
            status
        )
        VALUES (
            :client_id,
            :plan_id,
            CAST(:start_date AS DATE),
            CAST(:start_date AS DATE) + (:duration_days * INTERVAL '1 day'),
            0,
            'active'
        )
        RETURNING id;
    """), {
        "client_id": membership.client_id,
        "plan_id": membership.plan_id,
        "start_date": membership.start_date,
        "duration_days": duration_days
    })

    membership_id = membership_result.fetchone()[0]

    db.execute(text("""
        INSERT INTO payments (
            client_id,
            membership_id,
            amount,
            payment_method,
            status
        )
        VALUES (
            :client_id,
            :membership_id,
            :amount,
            :payment_method,
            'paid'
        );
    """), {
        "client_id": membership.client_id,
        "membership_id": membership_id,
        "amount": price,
        "payment_method": membership.payment_method
    })

    db.commit()
    db.close()

    return {"message": "Абонемент успешно выдан"}


@app.get("/classes")
def get_classes():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            workout_classes.id,
            workout_classes.title,
            trainer_users.full_name AS trainer_name,
            workout_classes.class_date,
            workout_classes.start_time,
            workout_classes.duration_minutes,
            workout_classes.capacity,
            workout_classes.status,
            workout_classes.description
        FROM workout_classes
        LEFT JOIN trainers ON workout_classes.trainer_id = trainers.id
        LEFT JOIN users AS trainer_users ON trainers.user_id = trainer_users.id
        ORDER BY workout_classes.class_date, workout_classes.start_time;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/bookings")
def get_bookings():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            bookings.id,
            client_users.full_name AS client_name,
            workout_classes.title AS class_title,
            workout_classes.class_date,
            workout_classes.start_time,
            bookings.status,
            bookings.created_at
        FROM bookings
        JOIN clients ON bookings.client_id = clients.id
        JOIN users AS client_users ON clients.user_id = client_users.id
        JOIN workout_classes ON bookings.workout_class_id = workout_classes.id
        ORDER BY bookings.id;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/visits")
def get_visits():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            visits.id,
            clients.id AS client_id,
            client_users.full_name AS client_name,
            workout_classes.title AS class_title,
            visits.visit_date,
            visits.check_in_time,
            visits.source
        FROM visits
        JOIN clients ON visits.client_id = clients.id
        JOIN users AS client_users ON clients.user_id = client_users.id
        LEFT JOIN workout_classes ON visits.workout_class_id = workout_classes.id
        ORDER BY visits.visit_date DESC, visits.id DESC;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/payments")
def get_payments():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            payments.id,
            client_users.full_name AS client_name,
            membership_plans.title AS plan_title,
            payments.amount,
            payments.payment_method,
            payments.status,
            payments.payment_date
        FROM payments
        JOIN clients ON payments.client_id = clients.id
        JOIN users AS client_users ON clients.user_id = client_users.id
        LEFT JOIN memberships ON payments.membership_id = memberships.id
        LEFT JOIN membership_plans ON memberships.plan_id = membership_plans.id
        ORDER BY payments.payment_date DESC;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/analytics/visits-by-day")
def get_visits_by_day():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            visit_date,
            COUNT(*) AS visits_count
        FROM visits
        GROUP BY visit_date
        ORDER BY visit_date;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/analytics/popular-classes")
def get_popular_classes():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            workout_classes.title,
            COUNT(visits.id) AS visits_count
        FROM workout_classes
        LEFT JOIN visits ON workout_classes.id = visits.workout_class_id
        GROUP BY workout_classes.title
        ORDER BY visits_count DESC;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/analytics/revenue")
def get_revenue():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            DATE(payment_date) AS payment_day,
            SUM(amount) AS total_revenue
        FROM payments
        WHERE status = 'paid'
        GROUP BY DATE(payment_date)
        ORDER BY payment_day;
    """))

    data = [dict(row._mapping) for row in result]
    db.close()

    return data


@app.get("/analytics/summary")
def get_summary():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            (SELECT COUNT(*) FROM clients) AS clients_count,
            (SELECT COUNT(*) FROM trainers) AS trainers_count,
            (SELECT COUNT(*) FROM memberships WHERE status = 'active') AS active_memberships_count,
            (SELECT COUNT(*) FROM visits) AS visits_count,
            (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'paid') AS total_revenue;
    """))

    data = dict(result.fetchone()._mapping)
    db.close()

    return data


@app.post("/visits")
def create_visit(visit: VisitCreate):
    db = SessionLocal()

    active_membership = db.execute(text("""
        SELECT id
        FROM memberships
        WHERE client_id = :client_id
          AND status = 'active'
        ORDER BY end_date DESC
        LIMIT 1;
    """), {
        "client_id": visit.client_id
    }).fetchone()

    membership_id = active_membership[0] if active_membership else None

    db.execute(text("""
        INSERT INTO visits (
            client_id,
            workout_class_id,
            membership_id,
            visit_date,
            source
        )
        VALUES (
            :client_id,
            :workout_class_id,
            :membership_id,
            CURRENT_DATE,
            'admin'
        );
    """), {
        "client_id": visit.client_id,
        "workout_class_id": visit.class_id,
        "membership_id": membership_id
    })

    if membership_id:
        db.execute(text("""
            UPDATE memberships
            SET visits_used = visits_used + 1
            WHERE id = :membership_id;
        """), {
            "membership_id": membership_id
        })

    db.commit()
    db.close()

    return {"message": "Посещение зарегистрировано"}

@app.put("/clients/{client_id}")
def update_client(client_id: int, client: ClientUpdate):
    db = SessionLocal()

    user_result = db.execute(text("""
        SELECT user_id
        FROM clients
        WHERE id = :client_id;
    """), {
        "client_id": client_id
    })

    user = user_result.fetchone()

    if not user:
        db.close()
        return {"error": "Клиент не найден"}

    user_id = user[0]

    db.execute(text("""
        UPDATE users
        SET
            full_name = :full_name,
            email = :email,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = :user_id;
    """), {
        "user_id": user_id,
        "full_name": client.full_name,
        "email": client.email
    })

    db.execute(text("""
        UPDATE clients
        SET
            phone = :phone,
            birth_date = :birth_date,
            gender = :gender
        WHERE id = :client_id;
    """), {
        "client_id": client_id,
        "phone": client.phone,
        "birth_date": client.birth_date if client.birth_date else None,
        "gender": client.gender
    })

    db.commit()
    db.close()

    return {"message": "Клиент успешно обновлён"}

@app.get("/analytics/revenue-by-plan")
def get_revenue_by_plan():
    db = SessionLocal()

    result = db.execute(text("""
        SELECT
            membership_plans.title AS plan_title,
            SUM(payments.amount) AS total_revenue
        FROM payments
        JOIN memberships ON payments.membership_id = memberships.id
        JOIN membership_plans ON memberships.plan_id = membership_plans.id
        WHERE payments.status = 'paid'
        GROUP BY membership_plans.title
        ORDER BY total_revenue DESC;
    """))

    data = [dict(row._mapping) for row in result]

    db.close()

    return data

@app.patch("/memberships/{membership_id}/status")
def update_membership_status(membership_id: int, data: MembershipStatusUpdate):
    db = SessionLocal()

    db.execute(text("""
        UPDATE memberships
        SET status = :status
        WHERE id = :membership_id;
    """), {
        "membership_id": membership_id,
        "status": data.status
    })

    db.commit()
    db.close()

    return {"message": "Статус абонемента обновлён"}

@app.post("/auth/login")
def login(data: LoginRequest):
    db = SessionLocal()

    result = db.execute(text("""
        SELECT 
            users.id AS user_id,
            users.full_name,
            users.email,
            users.role,
            clients.id AS client_id
        FROM users
        LEFT JOIN clients ON users.id = clients.user_id
        WHERE users.email = :email
          AND users.password_hash = :password;
    """), {
        "email": data.email,
        "password": data.password
    })

    user = result.fetchone()
    db.close()

    if not user:
        return {"success": False, "message": "Неверный email или пароль"}

    if user.role != "client":
        return {"success": False, "message": "В мобильную версию может войти только клиент"}

    return {
        "success": True,
        "user_id": user.user_id,
        "client_id": user.client_id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role
    }

@app.post("/auth/register")
def register(data: RegisterRequest):
    db = SessionLocal()

    existing_user = db.execute(text("""
        SELECT id
        FROM users
        WHERE email = :email;
    """), {
        "email": data.email
    }).fetchone()

    if existing_user:
        db.close()
        return {
            "success": False,
            "message": "Пользователь с таким email уже существует"
        }

    user_result = db.execute(text("""
        INSERT INTO users (
            full_name,
            email,
            password_hash,
            role,
            created_at,
            updated_at
        )
        VALUES (
            :full_name,
            :email,
            :password,
            'client',
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        RETURNING id;
    """), {
        "full_name": data.full_name,
        "email": data.email,
        "password": data.password
    })

    user_id = user_result.fetchone()[0]

    db.execute(text("""
        INSERT INTO clients (
            user_id,
            phone,
            birth_date,
            gender,
            status
        )
        VALUES (
            :user_id,
            :phone,
            :birth_date,
            :gender,
            'active'
        );
    """), {
        "user_id": user_id,
        "phone": data.phone,
        "birth_date": data.birth_date if data.birth_date else None,
        "gender": data.gender
    })

    db.commit()
    db.close()

    return {
        "success": True,
        "message": "Регистрация успешно выполнена"
    }