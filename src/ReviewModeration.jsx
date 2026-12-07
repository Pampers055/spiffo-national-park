import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

const TABS = [
  { id: 'reviews', label: 'ОТЗЫВЫ' },
  { id: 'profiles', label: 'ПРОФИЛИ' },
  { id: 'players', label: 'SPIF​​FO RUN' },
];

export default function ReviewModeration({ adminPassword }) {
  const [tab, setTab] = useState('reviews');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const rpc = tab === 'reviews'
      ? 'spnp_admin_list_reviews'
      : tab === 'profiles'
        ? 'spnp_admin_list_profiles'
        : 'spnp_admin_list_players';
    const { data, error: loadError } = await supabase.rpc(rpc, { _password: adminPassword });
    if (loadError) {
      setError(`Не удалось загрузить данные: ${loadError.message}`);
      setRows([]);
    } else {
      setRows(data || []);
    }
    setLoading(false);
  }, [adminPassword, tab]);

  useEffect(() => { load(); }, [load]);

  const runAction = async (label, rpc, args) => {
    setBusy(label);
    setError('');
    setNotice('');
    const { data, error: actionError } = await supabase.rpc(rpc, {
      _password: adminPassword,
      ...args,
    });
    if (actionError || data !== true) {
      setError(actionError?.message || 'Операция не выполнена. Проверьте пароль и права доступа.');
    } else {
      setNotice('ИЗМЕНЕНИЯ СОХРАНЕНЫ.');
      await load();
    }
    setBusy('');
  };

  return (
    <div className="terminal-module spnp-moderation">
      <div className="terminal-label">СЛУЖЕБНЫЙ ТЕРМИНАЛ / АДМИНИСТРИРОВАНИЕ</div>
      <h1>ЦЕНТР УПРАВЛЕНИЯ</h1>
      <p>МОДЕРАЦИЯ ОТЗЫВОВ, ЛИЧНЫЕ ДЕЛА И РЕЗУЛЬТАТЫ ИГРОКОВ.</p>
      <div className="spnp-moderation-tabs">
        {TABS.map((item) => <button key={item.id} className={tab === item.id ? 'is-active' : ''} onClick={() => setTab(item.id)}>{item.label}</button>)}
        <button className="spnp-moderation-refresh" onClick={load}>↻ ОБНОВИТЬ</button>
      </div>
      {error && <div className="access-denied">{error}</div>}
      {notice && <div className="spnp-moderation-notice">{notice}</div>}
      {loading ? <div className="module-placeholder">ЗАГРУЗКА ДАННЫХ...</div> : rows.length === 0 ? <div className="module-placeholder">ЗАПИСЕЙ НЕТ.</div> : (
        <div className="spnp-moderation-list">
          {tab === 'reviews' && rows.map((row) => (
            <article className="spnp-moderation-row" key={row.id}>
              <div className="spnp-moderation-row-main">
                <strong>{row.nickname} · {'★'.repeat(row.rating || 0)}</strong>
                <span>{row.status?.toUpperCase() || 'PENDING'} · №{row.id}</span>
                <p>{row.review}</p>
              </div>
              <div className="spnp-moderation-actions">
                <button disabled={busy === `publish-${row.id}`} onClick={() => runAction(`publish-${row.id}`, 'spnp_admin_set_review_status', { _review_id: row.id, _status: 'published' })}>ОПУБЛИКОВАТЬ</button>
                <button disabled={busy === `hide-${row.id}`} onClick={() => runAction(`hide-${row.id}`, 'spnp_admin_set_review_status', { _review_id: row.id, _status: 'hidden' })}>СКРЫТЬ</button>
                <button className="is-danger" disabled={busy === `delete-${row.id}`} onClick={() => { if (window.confirm('Удалить этот отзыв без возможности восстановления?')) runAction(`delete-${row.id}`, 'spnp_admin_delete_review', { _review_id: row.id }); }}>УДАЛИТЬ</button>
              </div>
            </article>
          ))}
          {tab === 'profiles' && rows.map((row) => (
            <article className="spnp-moderation-row" key={row.id}>
              <div className="spnp-moderation-row-main">
                <strong>{row.first_name} {row.last_name}</strong>
                <span>{row.position || 'ДОЛЖНОСТЬ НЕ УКАЗАНА'} · {row.employee_id || row.profile_id}</span>
                <p>{row.assigned_location || 'МЕСТО НАЗНАЧЕНИЯ НЕ УКАЗАНО'}</p>
              </div>
              <div className="spnp-moderation-actions">
                <button className="is-danger" disabled={busy === `profile-${row.id}`} onClick={() => { if (window.confirm(`Удалить личное дело ${row.first_name} ${row.last_name}?`)) runAction(`profile-${row.id}`, 'spnp_admin_delete_profile', { _profile_id: row.id }); }}>УДАЛИТЬ ПРОФИЛЬ</button>
              </div>
            </article>
          ))}
          {tab === 'players' && rows.map((row) => (
            <article className="spnp-moderation-row" key={row.player_uuid}>
              <div className="spnp-moderation-row-main">
                <strong>{row.nickname}</strong>
                <span>ЛУЧШИЙ РЕЗУЛЬТАТ: {row.best_score || 0}</span>
                <p>{row.player_uuid}</p>
              </div>
              <div className="spnp-moderation-actions">
                <button className="is-danger" disabled={busy === `player-${row.player_uuid}`} onClick={() => { if (window.confirm(`Удалить игрока ${row.nickname} и его рекорд?`)) runAction(`player-${row.player_uuid}`, 'spnp_admin_delete_player', { _player_uuid: row.player_uuid }); }}>УДАЛИТЬ ИГРОКА</button>
              </div>
            </article>
          ))}
        </div>
      )}
      <button className="report-back-button" onClick={load}>ОБНОВИТЬ СПИСОК</button>
    </div>
  );
}
