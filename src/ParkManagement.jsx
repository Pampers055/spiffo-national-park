import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { formatParkDate } from './parkDates';
import './ParkManagement.css';

export const DEFAULT_PARK_STATUS = [
  { id: 'main-entrance', label: 'Главный вход', is_open: true, note: 'Обычный режим работы' },
  { id: 'ranger-station', label: 'Станция рейнджеров', is_open: true, note: 'Обычный режим работы' },
  { id: 'tower-one', label: 'Смотровая вышка № 1', is_open: true, note: 'Обычный режим работы' },
  { id: 'tower-two', label: 'Смотровая вышка № 2', is_open: true, note: 'Обычный режим работы' },
  { id: 'picnic-area', label: 'Пикниковая площадка', is_open: true, note: 'Обычный режим работы' },
  { id: 'north-trail', label: 'Северная тропа', is_open: true, note: 'Обычный режим работы' },
  { id: 'lakeside-trail', label: 'Озёрная тропа', is_open: true, note: 'Обычный режим работы' },
];

export function useParkStatus() {
  const [statuses, setStatuses] = useState(DEFAULT_PARK_STATUS);
  const [updatedAt, setUpdatedAt] = useState(null);
  useEffect(() => {
    let alive = true;
    supabase.from('park_status').select('*').then(({ data, error }) => {
      if (!alive || error || !data?.length) return;
      setStatuses(DEFAULT_PARK_STATUS.map((item) => data.find((row) => row.id === item.id) || item));
      setUpdatedAt(data.reduce((latest, row) => !latest || new Date(row.updated_at) > new Date(latest) ? row.updated_at : latest, null));
    });
    const channel = supabase.channel('public-park-status').on('postgres_changes', { event: '*', schema: 'public', table: 'park_status' }, (payload) => {
      if (!alive) return;
      setStatuses((current) => current.map((item) => item.id === payload.new?.id ? payload.new : item));
      setUpdatedAt(payload.new?.updated_at || new Date().toISOString());
    }).subscribe();
    return () => { alive = false; supabase.removeChannel(channel); };
  }, []);
  return { statuses, updatedAt };
}

export function usePublicAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase.from('park_announcements').select('*').eq('published', true).eq('internal', false).order('notice_date', { ascending: false }).order('created_at', { ascending: false }).limit(3);
      if (alive && data) setAnnouncements(data);
    };
    load();
    const channel = supabase.channel('public-park-announcements').on('postgres_changes', { event: '*', schema: 'public', table: 'park_announcements' }, load).subscribe();
    return () => { alive = false; supabase.removeChannel(channel); };
  }, []);
  return announcements;
}

export function ParkControl({ onBack }) {
  const [rows, setRows] = useState(DEFAULT_PARK_STATUS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    supabase.from('park_status').select('*').then(({ data }) => {
      if (data?.length) setRows(DEFAULT_PARK_STATUS.map((item) => data.find((row) => row.id === item.id) || item));
      setLoading(false);
    });
  }, []);
  const update = async (item, changes) => {
    setSaving(item.id); setMessage('');
    const current = rows.find((row) => row.id === item.id) || item;
    const next = { ...current, ...changes, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('park_status').upsert(next, { onConflict: 'id' });
    if (error) setMessage(`Не удалось сохранить: ${error.message}`);
    else { setRows((current) => current.map((row) => row.id === item.id ? next : row)); setMessage('Изменения опубликованы на сайте.'); }
    setSaving('');
  };
  return <section className="pm-module">
    <div className="pm-titlebar"><span>ПАНЕЛЬ УПРАВЛЕНИЯ / СОСТОЯНИЕ ПАРКА</span><button onClick={onBack}>×</button></div>
    <div className="pm-content"><h2>Состояние объектов парка</h2><p>Изменения сразу отображаются на публичной странице.</p>
      {loading ? <p>Загрузка...</p> : rows.map((item) => <div className="pm-status-row" key={item.id}>
        <div className="pm-status-name"><strong>{item.label}</strong><input value={item.note || ''} aria-label={`Примечание: ${item.label}`} onChange={(e) => setRows((current) => current.map((row) => row.id === item.id ? { ...row, note: e.target.value } : row))} onBlur={() => update(item, { note: rows.find((row) => row.id === item.id)?.note || '' })} /></div>
        <span className={item.is_open ? 'pm-open' : 'pm-closed'}>{item.is_open ? 'ОТКРЫТО' : 'ЗАКРЫТО'}</span>
        <button disabled={saving === item.id} onClick={() => update(item, { is_open: !item.is_open })}>{saving === item.id ? '...' : item.is_open ? 'ЗАКРЫТЬ' : 'ОТКРЫТЬ'}</button>
      </div>)}
      {message && <p className="pm-message">{message}</p>}
      <button className="pm-back" onClick={onBack}>← НАЗАД НА РАБОЧИЙ СТОЛ</button>
    </div>
  </section>;
}

export function StaffBulletin({ onBack }) {
  const blank = { title: '', category: 'ОБЪЯВЛЕНИЕ', body: '', video_url: '', notice_date: new Date().toISOString().slice(0, 10), published: true, internal: false };
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const load = async () => { const { data, error } = await supabase.from('park_announcements').select('*').order('notice_date', { ascending: false }).order('created_at', { ascending: false }); if (!error && data) setItems(data); else if (error) setMessage(`Ошибка загрузки: ${error.message}`); };
  useEffect(() => { load(); }, []);
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setMessage('');
    const payload = { ...form, title: form.title.trim(), body: form.body.trim() };
    const result = editing ? await supabase.from('park_announcements').update(payload).eq('id', editing) : await supabase.from('park_announcements').insert(payload);
    if (result.error) setMessage(`Не удалось сохранить: ${result.error.message}`);
    else { setMessage('Запись сохранена.'); setForm(blank); setEditing(null); await load(); }
    setBusy(false);
  };
  const edit = (item) => { setEditing(item.id); setForm({ title: item.title, category: item.category, body: item.body, video_url: item.video_url || '', notice_date: item.notice_date, published: item.published, internal: item.internal }); };
  const remove = async (id) => { if (!window.confirm('Удалить эту запись без возможности восстановления?')) return; const { error } = await supabase.from('park_announcements').delete().eq('id', id); setMessage(error ? error.message : 'Запись удалена.'); if (!error) load(); };
  return <section className="pm-module">
    <div className="pm-titlebar"><span>БЛОКНОТ / РЕДАКТОР ОБЪЯВЛЕНИЙ</span><button onClick={onBack}>×</button></div>
    <div className="pm-content"><h2>{editing ? 'Редактирование объявления' : 'Новое объявление'}</h2>
      <form className="pm-form" onSubmit={save}>
        <label>Заголовок<input required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}/></label>
        <div className="pm-form-grid"><label>Категория<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>ОБЪЯВЛЕНИЕ</option><option>ВАЖНО</option><option>ПРИРОДА</option><option>МЕРОПРИЯТИЕ</option><option>РАБОТА ПАРКА</option></select></label><label>Дата<input type="date" required value={form.notice_date} onChange={(e) => setForm({ ...form, notice_date: e.target.value })}/></label></div>
        <label>Текст<textarea required rows="4" maxLength={3000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })}/></label>
        <label>Ссылка на видео или YouTube<input type="url" maxLength={500} value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://www.youtube.com/watch?v=..."/><small>Если указать ссылку YouTube, видео появится прямо в объявлении.</small></label>
        <div className="pm-checks"><label><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })}/> Опубликовано</label><label><input type="checkbox" checked={form.internal} onChange={(e) => setForm({ ...form, internal: e.target.checked })}/> Только для сотрудников</label></div>
        <div className="pm-actions"><button disabled={busy}>{busy ? 'СОХРАНЕНИЕ...' : editing ? 'СОХРАНИТЬ ИЗМЕНЕНИЯ' : 'ОПУБЛИКОВАТЬ'}</button><button type="button" onClick={() => { setEditing(null); setForm(blank); }}>СБРОСИТЬ</button></div>
      </form>
      {message && <p className="pm-message">{message}</p>}
      <h2 className="pm-archive-title">Архив объявлений ({items.length})</h2>
      <div className="pm-archive">{items.map((item) => <article key={item.id}><div><small>{formatParkDate(item.notice_date)} · {item.category} · {item.internal ? 'ВНУТРЕННЕЕ' : item.published ? 'ОПУБЛИКОВАНО' : 'ЧЕРНОВИК'}</small><strong>{item.title}</strong><p>{item.body}</p>{item.video_url && <p><a href={item.video_url} target="_blank" rel="noreferrer">ОТКРЫТЬ ВИДЕО</a></p>}</div><div className="pm-archive-actions"><button onClick={() => edit(item)}>ИЗМЕНИТЬ</button><button onClick={() => remove(item.id)}>УДАЛИТЬ</button></div></article>)}</div>
      <button className="pm-back" onClick={onBack}>← НАЗАД НА РАБОЧИЙ СТОЛ</button>
    </div>
  </section>;
}
