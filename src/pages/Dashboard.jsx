// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listNotices } from "../services/notices";
import { listMyFees } from "../services/fees";
import { listMaintenanceRequests } from "../services/maintenance";
import { getDashboardStats, financeReport } from "../services/reports";
import { fetchMe } from "../services/me";
import {
  FeesStatusChart,
  UsersDistributionChart,
  MaintenanceChart,
  VisitorsChart,
  SecurityIncidentsChart
} from "../components/DashboardCharts";
import "./Dashboard.css";

function formatRelativeTime(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.round((now - date) / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);

  if (seconds < 60) return `Hace ${seconds} segundos`;
  if (minutes < 60) return `Hace ${minutes} minutos`;
  if (hours < 24) return `Hace ${hours} horas`;
  return `Hace ${days} días`;
}

function QuickAction({ icon, title, desc, to }) {
  return (
    <Link to={to} className="quick-action-link">
      <div className="quick-action-icon">{icon}</div>
      <div>
        <div style={{ fontWeight: 800 }}>{title}</div>
        <div className="muted" style={{ fontSize: 13 }}>{desc}</div>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const [isAdmin, setIsAdmin] = useState(false);        // ✅ para usar en el return
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const me = await fetchMe();
        const userIsAdmin = me?.profile?.role === "ADMIN";
        setIsAdmin(userIsAdmin);

        // Últimos 6 meses para el reporte financiero
        const today = new Date();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(today.getMonth() - 6);

        const reportParams = {
          from: sixMonthsAgo.toISOString().slice(0, 7), // "YYYY-MM"
          to: today.toISOString().slice(0, 7),          // "YYYY-MM"
        };

        // ✅ Un solo Promise.all, en orden claro
        const [statsData, noticesData, feesData, maintenanceData, reportData] =
          await Promise.all([
            userIsAdmin ? getDashboardStats() : Promise.resolve(null),
            listNotices({ limit: 5 }),
            listMyFees(),
            listMaintenanceRequests(),
            userIsAdmin ? financeReport(reportParams) : Promise.resolve(null),
          ]);

        if (userIsAdmin) {
          console.log('📊 Stats Data:', statsData);
          console.log('📈 Charts Data:', statsData?.charts);
          setStats(statsData);
          setChartData(reportData);
        }

        const notices = (noticesData.results || []).map((item) => ({
          id: `n-${item.id}`,
          icon: "🔔",
          title: item.title,
          detail: `Por ${item.created_by_username}`,
          status: "Información",
          date: new Date(item.publish_date),
          link: "/notices",
        }));

        const fees = (feesData.results || [])
          .filter((f) => f.status !== "PAID")
          .map((item) => ({
            id: `f-${item.id}`,
            icon: "💳",
            title: `Cuota Vencida (${item.expense_type_name || "General"})`,
            detail: `Monto: $${Number(item.amount).toFixed(2)}`,
            status: item.status,
            date: new Date(item.issued_at),
            link: "/fees",
          }));

        const maintenance = (maintenanceData.results || [])
          .filter((r) => r.status !== "COMPLETED")
          .map((item) => ({
            id: `m-${item.id}`,
            icon: "🛠️",
            title: item.title,
            detail: `Reportado por ${item.reported_by_username}`,
            status: item.status,
            date: new Date(item.created_at),
            link: "/maintenance",
          }));

        const combined = [...notices, ...fees, ...maintenance]
          .sort((a, b) => b.date - a.date)
          .slice(0, 5);

        setRecentActivity(combined);
      } catch (error) {
        console.error("Error al cargar el dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div>
        <div className="skeleton skeleton-title"></div>
        <div className="skeleton skeleton-text" style={{ width: "70%" }}></div>
        <section className="kpis" style={{ marginTop: 12 }}>
          <div className="kpi skeleton" style={{ height: 80 }}></div>
          <div className="kpi skeleton" style={{ height: 80 }}></div>
          <div className="kpi skeleton" style={{ height: 80 }}></div>
          <div className="kpi skeleton" style={{ height: 80 }}></div>
        </section>
        <section className="columns" style={{ marginTop: 16 }}>
          <div className="section skeleton" style={{ height: 300 }}></div>
          <div className="section skeleton" style={{ height: 300 }}></div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="muted">Bienvenido al sistema de gestión Smart Condominium</p>

      {/* 👇 Sección de KPIs con nuevas tarjetas 👇 */}
      <section
        className="kpis"
        style={{ marginTop: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}
      >
        {/* Tarjetas existentes */}
        <div className="kpi">
          <h4>Total Usuarios</h4>
          <div className="big">{stats?.total_users ?? 0}</div>
        </div>
        <div className="kpi">
          <h4>Unidades Activas</h4>
          <div className="big">{stats?.active_units ?? 0}</div>
        </div>
        <div className="kpi">
          <h4>Cuotas Pendientes</h4>
          <div className="big">
            ${(stats?.pending_fees_total ?? 0).toLocaleString()}
          </div>
        </div>
        <div className="kpi">
          <h4>Reportes Abiertos</h4>
          <div className="big">{stats?.open_maintenance_requests ?? 0}</div>
        </div>

        {/* --- Nuevas tarjetas --- */}
        <div className="kpi" style={{ background: "linear-gradient(135deg, #fff1f2, #ffe4e6)" }}>
          <h4 style={{ color: "#9f1239" }}>Tasa de Morosidad</h4>
          <div className="big" style={{ color: "#be123c" }}>
            {stats?.delinquency_rate ?? 0}%
          </div>
          <small className="muted">Del total emitido, este % está pendiente de pago.</small>
        </div>
        <div className="kpi" style={{ background: "linear-gradient(135deg, #f0fdf4, #dcfce7)" }}>
          <h4 style={{ color: "#166534" }}>Tasa de Cobranza</h4>
          <div className="big" style={{ color: "#16a34a" }}>
            {stats?.collection_rate ?? 0}%
          </div>
          <small className="muted">Del total emitido, este % ya ha sido cobrado.</small>
        </div>
      </section>

      {/* 📈 GRÁFICAS (solo ADMIN) */}
      {isAdmin && (
        <div className="dashboard-charts-section">
          <h2>📊 Estadísticas y Gráficas</h2>
          {!stats?.charts ? (
            <div className="chart-loading">
              <p>Cargando datos de gráficas...</p>
              <p className="debug-info">
                Debug: isAdmin={isAdmin.toString()}, hasStats={!!stats}, hasCharts={!!stats?.charts}
              </p>
            </div>
          ) : (
            <>
              {/* Fila 1: Cuotas y Usuarios */}
              <section className="columns" style={{ marginTop: 16 }}>
                <div className="chart-container">
                  <h3>📊 Cuotas por Estado</h3>
                  <FeesStatusChart data={stats.charts.fees_by_status} />
                </div>
                <div className="chart-container">
                  <h3>👥 Distribución de Usuarios</h3>
                  <UsersDistributionChart data={stats.charts.users_by_role} />
                </div>
              </section>

              {/* Fila 2: Mantenimiento y Visitantes */}
              <section className="columns" style={{ marginTop: 16 }}>
                <div className="chart-container">
                  <h3>🔧 Mantenimiento por Categoría</h3>
                  <MaintenanceChart data={stats.charts.maintenance_by_category} />
                </div>
                <div className="chart-container">
                  <h3>🚶 Visitantes (Últimos 6 Meses)</h3>
                  <VisitorsChart data={stats.charts.visitors_by_month} />
                </div>
              </section>

              {/* Fila 3: Incidentes de Seguridad */}
              <section style={{ marginTop: 16 }}>
                <div className="chart-container">
                  <h3>🚨 Incidentes de Seguridad por Tipo</h3>
                  <SecurityIncidentsChart data={stats.charts.incidents_by_type} />
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* ACCIONES RÁPIDAS + ACTIVIDAD RECIENTE */}
      <section className="columns" style={{ marginTop: 24 }}>
        <div className="section">
          <h3>Acciones Rápidas</h3>
          <div className="grid-1" style={{ display: "grid", gap: 12 }}>
            <QuickAction icon="🔔" title="Avisos" to="/notices" desc="Ver comunicados" />
            <QuickAction icon="📅" title="Reservas" to="/reservations" desc="Agendar áreas comunes" />
            <QuickAction icon="🛠️" title="Mantenimiento" to="/maintenance" desc="Reportar incidentes" />
            <QuickAction icon="💳" title="Cuotas" to="/fees" desc="Consultar estado de cuenta" />
            <QuickAction icon="👥" title="Usuarios" to="/users" desc="Gestionar residentes" />
            <QuickAction icon="🏢" title="Unidades" to="/units" desc="Administrar propiedades" />
            <QuickAction icon="📄" title="Reportes" to="/reports" desc="Generar informes" />
            <QuickAction icon="📋" title="Bitácora" to="/activity-log" desc="Ver actividad del sistema" />
          </div>
        </div>

        <div className="section">
          <h3>Actividad Reciente</h3>
          <div style={{ display: "grid", gap: 12 }}>
            {recentActivity.length > 0 ? (
              recentActivity.map((a) => (
                <Link to={a.link} key={a.id} className="activity-item-link">
                  <div className="activity-item">
                    <div className="quick-action-icon" style={{ width: 36, height: 36 }}>
                      {a.icon}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700 }}>
                        {a.title}{" "}
                        <span
                          className={`badge ${a.status === "Información" ? "gray" : "warn"}`}
                          style={{ marginLeft: 6 }}
                        >
                          {a.status}
                        </span>
                      </div>
                      <div className="muted">{a.detail}</div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        ⏰ {formatRelativeTime(a.date)}
                      </div>
                    </div>
                    <div style={{ opacity: 0.4 }}>⋮</div>
                  </div>
                </Link>
              ))
            ) : (
              <p>No hay actividad reciente.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
