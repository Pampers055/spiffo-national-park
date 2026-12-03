import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { formatParkDate } from './parkDates';
import './PhotoGallery.css';

export function PublicPhotoGallery() {
  const [photos, setPhotos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error } = await supabase.from('park_photos').select('*').eq('is_public', true).order('created_at', { ascending: false }).limit(40);
      if (alive && !error) setPhotos((data || []).map((photo) => ({ ...photo, imageUrl: supabase.storage.from('park-gallery').getPublicUrl(photo.storage_path).data.publicUrl })));
      if (alive) setLoading(false);
    };
    load();
    const channel = supabase.channel('public-park-photos').on('postgres_changes', { event: '*', schema: 'public', table: 'park_photos' }, load).subscribe();
    return () => { alive = false; supabase.removeChannel(channel); };
  }, []);
  const openAt = (photo) => { setSelected(photo); setIndex(photos.findIndex((item) => item.id === photo.id)); };
  const move = (step) => { const next = (index + step + photos.length) % photos.length; setIndex(next); setSelected(photos[next]); };
  return <section className="old-panel public-gallery" id="gallery">
    <div className="gallery-heading"><div><h2>Фотографии парка</h2><p className="panel-lead">Снимки, переданные сотрудниками и посетителями Spiffo National Park.</p></div><span>АРХИВ ИЗОБРАЖЕНИЙ · 1993</span></div>
    {loading ? <p>Загрузка фотогалереи...</p> : photos.length ? <div className="gallery-strip-wrap">
      <button className="gallery-arrow" aria-label="Предыдущие фотографии" onClick={() => document.getElementById('spiffo-gallery-strip')?.scrollBy({ left: -300, behavior: 'smooth' })}>‹</button>
      <div className="gallery-strip" id="spiffo-gallery-strip">{photos.map((photo) => <button className="gallery-photo" key={photo.id} onClick={() => openAt(photo)}><img src={photo.imageUrl} alt={photo.title}/><span><strong>{photo.title}</strong>{photo.description && <small>{photo.description}</small>}</span></button>)}</div>
      <button className="gallery-arrow" aria-label="Следующие фотографии" onClick={() => document.getElementById('spiffo-gallery-strip')?.scrollBy({ left: 300, behavior: 'smooth' })}>›</button>
    </div> : <div className="gallery-empty"><span>▧</span><p>Фотографии пока не опубликованы.</p><small>Новые снимки появятся здесь после загрузки в служебном разделе.</small></div>}
    {selected && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={selected.title} onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
      <button className="gallery-lightbox-close" onClick={() => setSelected(null)} aria-label="Закрыть">×</button>
      {photos.length > 1 && <button className="gallery-lightbox-arrow left" onClick={() => move(-1)} aria-label="Предыдущее фото">‹</button>}
      <figure><img src={selected.imageUrl} alt={selected.title}/><figcaption><strong>{selected.title}</strong>{selected.description && <p>{selected.description}</p>}</figcaption></figure>
      {photos.length > 1 && <button className="gallery-lightbox-arrow right" onClick={() => move(1)} aria-label="Следующее фото">›</button>}
    </div>}
  </section>;
}

export function PhotoArchive({ onBack }) {
  const [photos, setPhotos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const load = async () => {
    const { data, error } = await supabase.from('park_photos').select('*').order('created_at', { ascending: false });
    if (error) setMessage(`Не удалось загрузить архив: ${error.message}`);
    else setPhotos((data || []).map((p) => ({ ...p, imageUrl: supabase.storage.from('park-gallery').getPublicUrl(p.storage_path).data.publicUrl })));
  };
  useEffect(() => { load(); }, []);
  const upload = async (event) => {
    event.preventDefault();
    if (!file) { setMessage('Сначала выберите изображение.'); return; }
    setBusy(true); setMessage('Загрузка изображения...');
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('park-gallery').upload(path, file, { upsert: false, contentType: file.type || 'image/jpeg' });
    if (uploadError) { setMessage(`Ошибка загрузки: ${uploadError.message}`); setBusy(false); return; }
    const { error: insertError } = await supabase.from('park_photos').insert({ title: title.trim(), description: description.trim(), storage_path: path, is_public: true });
    if (insertError) { await supabase.storage.from('park-gallery').remove([path]); setMessage(`Не удалось сохранить запись: ${insertError.message}`); }
    else { setTitle(''); setDescription(''); setFile(null); event.target.reset(); setMessage('Фотография добавлена в публичную галерею.'); await load(); }
    setBusy(false);
  };
  const togglePublic = async (photo) => {
    const { error } = await supabase.from('park_photos').update({ is_public: !photo.is_public }).eq('id', photo.id);
    setMessage(error ? `Ошибка: ${error.message}` : 'Статус публикации изменён.'); if (!error) load();
  };
  const remove = async (photo) => {
    if (!window.confirm(`Удалить фотографию «${photo.title}»?`)) return;
    const { error } = await supabase.from('park_photos').delete().eq('id', photo.id);
    if (error) { setMessage(`Ошибка удаления: ${error.message}`); return; }
    await supabase.storage.from('park-gallery').remove([photo.storage_path]); setMessage('Фотография удалена.'); load();
  };
  return <section className="pm-module photo-admin">
    <div className="pm-titlebar"><span>АРХИВ ФОТОГРАФИЙ / ФОТОТЕКА ПАРКА</span><button onClick={onBack}>×</button></div>
    <div className="pm-content"><h2>Добавить фотографию</h2><p>Снимок появится в публичной галерее на главной странице.</p>
      <form className="pm-form" onSubmit={upload}>
        <label>Название фотографии<input required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Утро у озера"/></label>
        <label>Краткое описание<textarea rows="2" maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Где и когда сделан снимок..."/></label>
        <label>Файл изображения<input required type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)}/></label>
        <div className="pm-actions"><button disabled={busy}>{busy ? 'ЗАГРУЗКА...' : 'ЗАГРУЗИТЬ И ОПУБЛИКОВАТЬ'}</button></div>
      </form>
      {message && <p className="pm-message">{message}</p>}
      <h2 className="pm-archive-title">Архив фотографий ({photos.length})</h2>
      <div className="photo-admin-list">{photos.map((photo) => <article key={photo.id}><img src={photo.imageUrl} alt=""/><div><strong>{photo.title}</strong><p>{photo.description || 'Без описания'}</p><small>{photo.is_public ? 'ОПУБЛИКОВАНО' : 'СКРЫТО'} · {formatParkDate(photo.created_at)}</small><div className="pm-actions"><button type="button" onClick={() => togglePublic(photo)}>{photo.is_public ? 'СКРЫТЬ' : 'ОПУБЛИКОВАТЬ'}</button><button type="button" onClick={() => remove(photo)}>УДАЛИТЬ</button></div></div></article>)}</div>
      <button className="pm-back" onClick={onBack}>← НАЗАД НА РАБОЧИЙ СТОЛ</button>
    </div>
  </section>;
}
