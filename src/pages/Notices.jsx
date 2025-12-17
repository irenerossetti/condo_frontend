import { useEffect, useState } from "react";
import { listNotices, createNotice, updateNotice, deleteNotice, listNoticeCategories, markNoticeAsViewed } from "../services/notices";
import { fetchMe } from "../services/me";
import { toast } from "react-hot-toast";

const toDateTimeLocal = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

export default function Notices() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ id: null, title: "", body: "", publish_date: "", category: "" });
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [me, setMe] = useState(null);

  const isAdmin = me?.profile?.role === 'ADMIN';

  async function load() {
    try {
      const [noticesData, meData, categoriesData] = await Promise.all([
        listNotices(),
        fetchMe(),
        listNoticeCategories()
      ]);
      setRows(noticesData.results || noticesData);
      setMe(meData);
      setCategories(categoriesData.results || categoriesData);
    } catch (error) {
      toast.error("No se pudieron cargar los datos.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // ESTE BLOQUE AHORA ES MÁS SEGURO
  useEffect(() => {
    if (rows.length > 0 && me?.profile?.role === 'RESIDENT') {
      rows.forEach(notice => {
        // CORRECCIÓN: Usamos (notice.viewed_by || []) para evitar el error si es undefined
        const alreadyViewed = (notice.viewed_by || []).some(user => user.id === me.id);
        if (!alreadyViewed) {
          markNoticeAsViewed(notice.id).catch(err => console.error("Failed to mark as viewed", err));
        }
      });
    }
  }, [rows, me]);

  async function onSubmit(e) {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.publish_date) delete payload.publish_date;
    if (!payload.category) delete payload.category;

    try {
      if (form.id) {
        await updateNotice(form.id, payload);
        toast.success("Aviso actualizado.");
      } else {
        await createNotice(payload);
        toast.success("Aviso publicado.");
      }
      setForm({ id: null, title: "", body: "", publish_date: "", category: "" });
      await load();
    } catch (e) {
      toast.error("No tienes permiso para realizar esta acción.");
    }
  }

  function handleEdit(notice) {
    setForm({ id: notice.id, title: notice.title, body: notice.body, publish_date: toDateTimeLocal(notice.publish_date), category: notice.category || "" });
    window.scrollTo(0, 0);
  }

  function cancelEdit() {
    setForm({ id: null, title: "", body: "", publish_date: "", category: "" });
  }

  async function handleDelete(noticeId) {
    if (window.confirm("¿Seguro que quieres eliminar este aviso?")) {
      try {
        await deleteNotice(noticeId);
        toast.success("Aviso eliminado.");
        await load();
      } catch (error) {
        toast.error("No se pudo eliminar el aviso.");
      }
    }
  }

  return (
    <div style={{ padding: 24, display: "grid", gap: 24 }}>
      <h1>{isAdmin && form.id ? "Editando Aviso" : "Avisos"}</h1>

      {isAdmin && (
        <form onSubmit={onSubmit} className="card" style={{ display: "grid", gap: 12 }}>
            <input placeholder="Título" required value={form.title} onChange={e=>setForm({...form, title:e.target.value})}/>
            <textarea placeholder="Contenido" rows={4} required value={form.body} onChange={e=>setForm({...form, body:e.target.value})}/>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'}}>
                <label>
                Categoría
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    <option value="">-- Sin categoría --</option>
                    {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
                </label>
                <label>
                Fecha de Publicación (opcional)
                <input type="datetime-local" value={form.publish_date} onChange={e => setForm({...form, publish_date: e.target.value})}/>
                </label>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
                <button type="submit">{form.id ? "Guardar Cambios" : "Publicar Aviso"}</button>
                {form.id && <button type="button" onClick={cancelEdit} style={{ background: "var(--silver-500)"}}>Cancelar</button>}
            </div>
        </form>
      )}

      {isLoading ? <p>Cargando avisos...</p> : (
        <div style={{ display: "grid", gap: 16 }}>
          {(rows || []).map(n => (
            <article key={n.id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: '16px' }}>
                <div>
                  <h3 style={{ margin: "0 0 6px" }}>
                    {n.category_name && (
                      <span className="badge" style={{backgroundColor: n.category_color, color: 'white', marginRight: '8px'}}>
                        {n.category_name}
                      </span>
                    )}
                    {n.title}
                  </h3>
                  <small>por {n.created_by_username} — {new Date(n.publish_date).toLocaleString()}</small>
                </div>
                {isAdmin && (
                  <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                    <button onClick={() => handleEdit(n)} style={{ padding: '6px 10px', fontSize: '14px' }}>Editar</button>
                    <button onClick={() => handleDelete(n.id)} style={{ padding: '6px 10px', fontSize: '14px', background: '#dc2626' }}>Eliminar</button>
                  </div>
                )}
              </div>
              <div dangerouslySetInnerHTML={{ __html: n.body }} style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #eee' }} />

              {/* ESTE BLOQUE AHORA ES MÁS SEGURO */}
              {isAdmin && (
                <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f0f0f0' }}>
                  <h5 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--muted)' }}>
                    Visto por ({(n.viewed_by || []).length}):
                  </h5>
                  {(n.viewed_by || []).length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(n.viewed_by || []).map(user => (
                        <span key={user.id} className="badge gray">{user.username}</span>
                      ))}
                    </div>
                  ) : (
                    <p style={{ margin: 0, fontSize: '13px', color: '#999' }}>Nadie ha visto este aviso aún.</p>
                  )}
                </div>
              )}
            </article>
          ))}
          {!rows.length && <p>No hay avisos publicados.</p>}
        </div>
      )}
    </div>
  );
}