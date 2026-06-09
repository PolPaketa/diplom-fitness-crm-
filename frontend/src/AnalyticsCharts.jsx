import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const API_URL = "http://127.0.0.1:8000";

const COLORS = ["#ec4899", "#f472b6", "#fb7185", "#f9a8d4"];

function AnalyticsCharts() {
  const [visitsByDay, setVisitsByDay] = useState([]);
  const [popularClasses, setPopularClasses] = useState([]);
  const [revenueByPlan, setRevenueByPlan] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/analytics/visits-by-day`)
      .then((res) => res.json())
      .then((data) => setVisitsByDay(data));

    fetch(`${API_URL}/analytics/popular-classes`)
      .then((res) => res.json())
      .then((data) => setPopularClasses(data));

    fetch(`${API_URL}/analytics/revenue-by-plan`)
      .then((res) => res.json())
      .then((data) =>
        setRevenueByPlan(
          data.map((item) => ({
            ...item,
            total_revenue: Number(item.total_revenue),
          }))
        )
      );
  }, []);

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Аналитика</h2>
          <p>Графики посещаемости, популярности занятий и структуры выручки</p>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Посещения по дням</h3>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={visitsByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3d3e2" />
              <XAxis dataKey="visit_date" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="visits_count"
                name="Посещения"
                fill="#ec4899"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Популярные занятия</h3>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={popularClasses}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3d3e2" />
              <XAxis
                dataKey="title"
                angle={-10}
                textAnchor="end"
                height={60}
                interval={0}
                tick={{ fontSize: 11 }}
              />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="visits_count"
                name="Посещения"
                fill="#f472b6"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card chart-wide">
          <h3>Структура выручки по абонементам</h3>

          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={revenueByPlan}
                dataKey="total_revenue"
                nameKey="plan_title"
                cx="50%"
                cy="50%"
                outerRadius={110}
                innerRadius={55}
                paddingAngle={4}
                label={({ plan_title, total_revenue }) =>
                  `${plan_title}: ${total_revenue} ₽`
                }
              >
                {revenueByPlan.map((entry, index) => (
                  <Cell
                    key={entry.plan_title}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip formatter={(value) => [`${value} ₽`, "Выручка"]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

export default AnalyticsCharts;