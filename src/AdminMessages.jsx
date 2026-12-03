import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { formatParkDateTime } from './parkDates';

export function PublicMessageForm() {
  const [form, setForm] = useState({ sender_name: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setStatus('');
    const payload = {
      sender_name: form.sender_name.trim().slice(0, 60),
      subject: form.subject.trim().slice(0, 120),
      message: form.message.trim().slice(0, 3000),
    };
    const { error } = await supabase.from('park_messages').insert(payload);
    if (error) setStatus(`Не удалось отправить сообщение: ${error.message}`);
    else { setForm({ sender_name: '', subject: '', message: '' }); setStatus('Сообщение отправлено администрации. Спасибо!'); }
    setBusy(false);
  };
  return <section className="old-panel contact-panel" id="contact-admin">
    <h2>Связаться с администрацией</h2>
    <p className="panel-lead">Есть вопрос или хотите сообщить администрации парка о чём-то важном? Напишите нам.</p>
    <form className="public-message-form" onSubmit={submit}>
      <label>Ваше имя или никнейм<input required maxLength={60} value={form.sender_name} onChange={(e) => setForm({ ...form, sender_name: e.target.value })} placeholder="Как к вам обращаться" /></label>
      <label>Тема сообщения<input required maxLength={120} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Тема обращения" /></label>
      <label>Сообщение<textarea required rows="4" maxLength={3000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Напишите ваше сообщение администрации..." /></label>
      <button className="old-button" disabled={busy}>{busy ? 'ОТПРАВКА...' : 'ОТПРАВИТЬ СООБЩЕНИЕ'}</button>
    </form>
    {status && <p className="contact-status" role="status">{status}</p>}
  </section>;
}

export function AdminMessageInbox({ onBack }) {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('Загрузка сообщений...');
  const load = async () => {
    const { data, error } = await supabase.from('park_messages').select('*').order('created_at', { ascending: false });
    if (error) setMessage(`Не удалось загрузить сообщения: ${error.message}`);
    else { setItems(data || []); setMessage(data?.length ? '' : 'Входящих сообщений пока нет.'); }
  };
  useEffect(() => { load(); }, []);
  const markRead = async (item) => {
    if (!item.is_read) {
      const { error } = await supabase.from('park_messages').update({ is_read: true }).eq('id', item.id);
      if (error) { setMessage(`Не удалось отметить сообщение: ${error.message}`); return; }
      setItems((current) => current.map((row) => row.id === item.id ? { ...row, is_read: true } : row));
    }
    setSelected(item);
  };
  const remove = async (id) => {
    if (!window.confirm('Удалить выбранное сообщение?')) return;
    const { error } = await supabase.from('park_messages').delete().eq('id', id);
    if (error) setMessage(`Не удалось удалить сообщение: ${error.message}`);
    else { setSelected(null); await load(); }
  };
  return <section className="pm-module message-inbox">
    <div className="pm-titlebar"><span>ПОЧТА / СООБЩЕНИЯ ПОСЕТИТЕЛЕЙ</span><button onClick={onBack}>×</button></div>
    <div className="pm-content">
      <div className="inbox-toolbar"><h2>Входящие сообщения ({items.filter((item) => !item.is_read).length} непрочитанных)</h2><button type="button" onClick={load}>ОБНОВИТЬ</button></div>
      {selected ? <article className="inbox-open-message">
        <small>{formatParkDateTime(selected.created_at)} · {selected.sender_name}</small>
        <h3>{selected.subject}</h3><p>{selected.message}</p>
        <div className="pm-actions"><button type="button" onClick={() => setSelected(null)}>К СПИСКУ</button><button type="button" onClick={() => remove(selected.id)}>УДАЛИТЬ</button></div>
      </article> : <div className="inbox-list">{items.map((item) => <button type="button" key={item.id} className={`inbox-row ${item.is_read ? 'is-read' : 'is-unread'}`} onClick={() => markRead(item)}><span className="inbox-envelope">{item.is_read ? '✉' : '✉'}</span><span className="inbox-row-copy"><strong>{item.subject}</strong><small>{item.sender_name} · {formatParkDateTime(item.created_at)}</small><span>{item.message}</span></span><b>{item.is_read ? 'ПРОЧИТАНО' : 'НОВОЕ'}</b></button>)}</div>}
      {message && <p className="pm-message">{message}</p>}
      <button className="pm-back" onClick={onBack}>← НАЗАД НА РАБОЧИЙ СТОЛ</button>
    </div>
  </section>;
}
