import { useEffect, useState } from "react";
import { financeReport, occupancyReport } from "../services/reports"; // Importa el nuevo servicio
import FeesChart from '../components/FeesChart';

function money(n){ return `$${(n??0).toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}`; }

export default function Reports(){
  const [activeReport, setActiveReport] = useState('finance'); // 'finance' u 'occupancy'

  // Estados para el reporte financiero
  const [financeData, setFinanceData] = useState(null);
  const [finLoading, setFinLoading] = useState(true);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // Estados para el nuevo reporte de ocupación
  const [occupancyData, setOccupancyData] = useState([]);
  const [occLoading, setOccLoading] = useState(true);

  async function loadFinance(){
    setFinLoading(true);
    try{
      const params = { from: from || undefined, to: to || undefined };
      const d = await financeReport(params);
      setFinanceData(d);
    } finally {
      setFinLoading(false);
    }
  }

  async function loadOccupancy(){
    setOccLoading(true);
    try {
      const data = await occupancyReport();
      setOccupancyData(data);
    } finally {
      setOccLoading(false);
    }
  }

  useEffect(() => {
    loadFinance();
    loadOccupancy();
  }, []);

  return (
    <div style={{ padding: 24, display:"grid", gap:24 }}>
      <h1>Reportes</h1>

      {/* Botones para cambiar de reporte */}
      <div className="card" style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems: "center" }}>
        <button onClick={() => setActiveReport('finance')} style={{background: activeReport === 'finance' ? '' : 'var(--silver-500)'}}>Reporte Financiero</button>
        <button onClick={() => setActiveReport('occupancy')} style={{background: activeReport === 'occupancy' ? '' : 'var(--silver-500)'}}>Reporte de Ocupación</button>
      </div>

      {/* --- SECCIÓN DEL REPORTE FINANCIERO --- */}
      {activeReport === 'finance' && (
        <>
          <h2>Reporte Financiero</h2>
          {/* Filtros de fecha */}
          <div className="card" style={{ display:"flex", gap:12, alignItems: "center" }}>
            <input type="month" value={from} onChange={e=>setFrom(e.target.value)} />
            <span>hasta</span>
            <input type="month" value={to} onChange={e=>setTo(e.target.value)} />
            <button onClick={loadFinance} disabled={finLoading}>{finLoading ? "Generando..." : "Generar"}</button>
          </div>

          {finLoading ? <p>Cargando reporte financiero...</p> : !financeData ? <p>No hay datos.</p> : (
            <>
              <section className="card">
                <h3>Resumen General</h3>
                <div style={{ display: 'flex', gap: '2rem' }}>
                  <div><h4>Emitido:</h4><p style={{fontSize: 24, margin: 0}}>{money(financeData.overall?.issued)}</p></div>
                  <div><h4>Pagado:</h4><p style={{fontSize: 24, margin: 0, color: 'var(--brand-500)'}}>{money(financeData.overall?.paid)}</p></div>
                  <div><h4>Pendiente:</h4><p style={{fontSize: 24, margin: 0, color: '#ef4444'}}>{money(financeData.overall?.outstanding)}</p></div>
                </div>
              </section>

              <section className="card">
                <h3>Desglose por Período</h3>
                <div style={{ position: 'relative', height: '40vh', maxWidth: '800px', margin: 'auto' }}>
                  <FeesChart reportData={financeData} />
                </div>
              </section>

              {/* >>>> Sección agregada: Desglose por Tipo de Expensa <<<< */}
              <section className="card">
                <h3>Desglose por Tipo de Expensa</h3>
                {financeData.by_type?.length ? (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Tipo de Expensa</th>
                        <th># Cuotas Emitidas</th>
                        <th>Total Emitido</th>
                        <th>Total Pagado</th>
                        <th style={{ color: '#ef4444' }}>Total Pendiente</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financeData.by_type.map((typeData, index) => (
                        <tr key={index}>
                          <td><strong>{typeData.type}</strong></td>
                          <td>{typeData.count}</td>
                          <td>{money(typeData.issued)}</td>
                          <td style={{ color: 'var(--brand-500)' }}>{money(typeData.paid)}</td>
                          <td style={{ color: '#ef4444', fontWeight: 'bold' }}>{money(typeData.outstanding)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>No hay datos para mostrar en el desglose por tipo.</p>
                )}
              </section>
            </>
          )}
        </>
      )}

      {/* --- NUEVA SECCIÓN DEL REPORTE DE OCUPACIÓN --- */}
      {activeReport === 'occupancy' && (
        <>
          <h2>Reporte de Ocupación y Residentes</h2>
          <div className="card">
            {occLoading ? <p>Cargando reporte de ocupación...</p> : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Unidad</th>
                    <th>Propietario</th>
                    <th>Contacto</th>
                    <th>Vehículos</th>
                    <th>Mascotas</th>
                  </tr>
                </thead>
                <tbody>
                  {occupancyData.map(row => (
                    <tr key={row.unit_code}>
                      <td><strong>{row.unit_code}</strong></td>
                      <td>{row.owner_full_name}<br/><small className="muted">@{row.owner_username}</small></td>
                      <td>{row.owner_email}<br/><small className="muted">{row.owner_phone}</small></td>
                      <td>{row.vehicle_count}</td>
                      <td>{row.pet_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
