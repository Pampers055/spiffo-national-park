
import { useEffect, useRef, useState } from 'react';

import './StaffPortal.css';
import { supabase } from './supabase';
import { ParkControl, StaffBulletin } from './ParkManagement';
import { PhotoArchive } from './PhotoGallery';
import { AdminMessageInbox } from './AdminMessages';
import { formatParkDate, formatActualDate } from './parkDates';
import StaffArchive from './StaffArchive';
import StaffTrainingVideo from './StaffTrainingVideo';
import Spiffo1991 from './Spiffo1991';
import ReviewModeration from './ReviewModeration';
function DutyReportForm({ onBack, onReportSent }) {
  const [form, setForm] = useState({
    ranger_name: '',
    report_date: new Date().toISOString().slice(0, 10),
    tower_number: '1',
    shift_start: '08:00',
    shift_end: '16:00',
    temperature_f: '',
    weather: '',
    wind: '',
    observations: '',
    incidents: '',
    equipment: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedReport, setSavedReport] = useState('');

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError('');

    const reportId = `SPNP-1993-${Date.now()}`;

    const report = {
      ...form,
      report_id: reportId,
      tower_number: Number(form.tower_number),
      temperature_f: form.temperature_f === ''
        ? null
        : Number(form.temperature_f),
    };

    const { error: submitError } = await supabase
      .from('duty_reports')
      .insert([report]);

    setLoading(false);

   if (submitError) {
  console.error('SUPABASE ERROR:', submitError);

  setError('Не удалось отправить отчёт. Проверьте подключение и повторите попытку.');

  return;
}


    setSavedReport(reportId);
    onReportSent?.();
  };

  if (savedReport) {
    return (
      <div className="terminal-module">
        <div className="terminal-label">
          СЛУЖЕБНЫЙ ТЕРМИНАЛ / ОТЧЁТ ОТПРАВЛЕН
        </div>

        <h1>ОТЧЁТ СОХРАНЁН!</h1>

        <div className="module-placeholder">
          <strong>{savedReport}</strong>
          <p>ОТЧЁТ О ДЕЖУРСТВЕ УСПЕШНО ОТПРАВЛЕН.</p>
        </div>

        <button className="terminal-submit" onClick={onBack}>
          ← ВЕРНУТЬСЯ НА РАБОЧИЙ СТОЛ
        </button>
      </div>
    );
  }

  return (
    <div className="terminal-module">
      <div className="terminal-label">
        СЛУЖЕБНЫЙ ТЕРМИНАЛ / НОВЫЙ ОТЧЁТ
      </div>

      <h1>НОВЫЙ ОТЧЁТ О ДЕЖУРСТВЕ</h1>

      <p>ЗАПОЛНИТЕ ВСЕ ОБЯЗАТЕЛЬНЫЕ ПОЛЯ.</p>

      <form className="report-form" onSubmit={handleSubmit}>

        <label>
          ИМЯ РЕЙНДЖЕРА *
          <input
            name="ranger_name"
            value={form.ranger_name}
            onChange={updateField}
            required
            placeholder="ИМЯ И ФАМИЛИЯ"
          />
        </label>

        <label>
          ДАТА *
          <input
            type="date"
            name="report_date"
            value={form.report_date}
            onChange={updateField}
            required
          />
        </label>

        <label>
          СМОТРОВАЯ ВЫШКА *
          <select
            name="tower_number"
            value={form.tower_number}
            onChange={updateField}
          >
            <option value="1">ВЫШКА 01</option>
            <option value="2">ВЫШКА 02</option>
          </select>
        </label>

        <div className="report-form-row">
          <label>
            НАЧАЛО СМЕНЫ *
            <input
              type="time"
              name="shift_start"
              value={form.shift_start}
              onChange={updateField}
              required
            />
          </label>

          <label>
            ОКОНЧАНИЕ СМЕНЫ *
            <input
              type="time"
              name="shift_end"
              value={form.shift_end}
              onChange={updateField}
              required
            />
          </label>
        </div>

        <label>
          ТЕМПЕРАТУРА (°F)
          <input
            type="number"
            name="temperature_f"
            value={form.temperature_f}
            onChange={updateField}
            placeholder="например, 76"
          />
        </label>

        <label>
          ПОГОДНЫЕ УСЛОВИЯ
          <select name="weather" value={form.weather} onChange={updateField}>
            <option value="">ВЫБЕРИТЕ ПОГОДУ</option>
            <option value="Ясно">ЯСНО</option>
            <option value="Переменная облачность">ПЕРЕМЕННАЯ ОБЛАЧНОСТЬ</option>
            <option value="Облачно">ОБЛАЧНО</option>
            <option value="Пасмурно">ПАСМУРНО</option>
            <option value="Небольшой дождь">НЕБОЛЬШОЙ ДОЖДЬ</option>
            <option value="Дождь">ДОЖДЬ</option>
            <option value="Гроза">ГРОЗА</option>
            <option value="Туман">ТУМАН</option>
            <option value="Снег">СНЕГ</option>
          </select>
        </label>

        <label>
          ВЕТЕР
          <input
            name="wind"
            value={form.wind}
            onChange={updateField}
            placeholder="НАПРАВЛЕНИЕ И СКОРОСТЬ"
          />
        </label>

        <label>
          НАБЛЮДЕНИЯ
          <textarea
            name="observations"
            value={form.observations}
            onChange={updateField}
            placeholder="ЗАМЕТКИ ЗА СМЕНУ..."
            rows="4"
          />
        </label>

        <label>
          ПРОИСШЕСТВИЯ
          <textarea
            name="incidents"
            value={form.incidents}
            onChange={updateField}
            placeholder="БЫЛИ ЛИ ПРОИСШЕСТВИЯ ЗА СМЕНУ..."
            rows="3"
          />
        </label>

        <label>
          СОСТОЯНИЕ ОБОРУДОВАНИЯ
          <textarea
            name="equipment"
            value={form.equipment}
            onChange={updateField}
            placeholder="ОПИШИТЕ СОСТОЯНИЕ ОБОРУДОВАНИЯ..."
            rows="3"
          />
        </label>

        {error && (
          <div className="access-denied">
            <strong>{error}</strong>
          </div>
        )}

        <button
          className="terminal-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? 'ОТПРАВКА ОТЧЁТА...' : 'ОТПРАВИТЬ ОТЧЁТ →'}
        </button>

        <button
          className="report-back-button"
          type="button"
          onClick={onBack}
        >
          ← ОТМЕНА
        </button>

      </form>
    </div>
  );
}

function ReportArchive({ onBack }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [towerFilter, setTowerFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);

  const loadReports = async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('duty_reports')
      .select('*')
      .order('report_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('ОШИБКА АРХИВА:', fetchError);
      setError('Не удалось загрузить данные. Проверьте подключение к базе данных.');
      setLoading(false);
      return;
    }

    setReports(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadReports();
  }, []);

  const filteredReports = reports.filter((report) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      report.ranger_name.toLowerCase().includes(searchText) ||
      report.report_id.toLowerCase().includes(searchText);

    const matchesTower =
      towerFilter === 'all' ||
      String(report.tower_number) === towerFilter;

    const matchesDate =
      !dateFilter || report.report_date === dateFilter;

    return matchesSearch && matchesTower && matchesDate;
  });

  if (selectedReport) {
    return (
      <div className="terminal-module archive-module">
        <div className="terminal-label">
          СЛУЖЕБНЫЙ ТЕРМИНАЛ / АРХИВ / ПОДРОБНОСТИ
        </div>

        <h1>ОТЧЁТ О ДЕЖУРСТВЕ</h1>

        <div className="archive-detail">
          <div className="archive-report-id">
            {selectedReport.report_id}
          </div>

          <div className="archive-detail-grid">
            <div>
              <span>РЕЙНДЖЕР</span>
              <strong>{selectedReport.ranger_name}</strong>
            </div>

            <div>
              <span>ДАТА</span>
              <strong>{formatParkDate(selectedReport.report_date)}</strong>
            </div>

            <div>
              <span>МЕСТО</span>
              <strong>
                ВЫШКА 0{selectedReport.tower_number}
              </strong>
            </div>

            <div>
              <span>СМЕНА</span>
              <strong>
                {selectedReport.shift_start} – {selectedReport.shift_end}
              </strong>
            </div>

            <div>
              <span>ТЕМПЕРАТУРА</span>
              <strong>
                {selectedReport.temperature_f == null
                  ? 'НЕ УКАЗАНО'
                  : `${selectedReport.temperature_f} °F`}
              </strong>
            </div>

            <div>
              <span>ПОГОДА</span>
              <strong>{selectedReport.weather || 'НЕ УКАЗАНО'}</strong>
            </div>
          </div>

          <div className="archive-detail-section">
            <span>ВЕТЕР</span>
            <p>{selectedReport.wind || 'НЕТ ДАННЫХ.'}</p>
          </div>

          <div className="archive-detail-section">
            <span>НАБЛЮДЕНИЯ</span>
            <p>{selectedReport.observations || 'НАБЛЮДЕНИЙ НЕТ.'}</p>
          </div>

          <div className="archive-detail-section">
            <span>ПРОИСШЕСТВИЯ</span>
            <p>{selectedReport.incidents || 'О ПРОИСШЕСТВИЯХ НЕ СООБЩАЛОСЬ.'}</p>
          </div>

          <div className="archive-detail-section">
            <span>СОСТОЯНИЕ ОБОРУДОВАНИЯ</span>
            <p>{selectedReport.equipment || 'НЕТ ДАННЫХ.'}</p>
          </div>
        </div>

        <button
          className="terminal-submit"
          onClick={() => setSelectedReport(null)}
        >
          ← НАЗАД К АРХИВУ
        </button>
      </div>
    );
  }

  return (
    <div className="terminal-module archive-module">
      <div className="terminal-label">
        СЛУЖЕБНЫЙ ТЕРМИНАЛ / АРХИВ ОТЧЁТОВ
      </div>

      <h1>АРХИВ ОТЧЁТОВ</h1>

      <p>ЗАПИСИ О ПРЕДЫДУЩИХ СМЕНАХ РЕЙНДЖЕРОВ.</p>

      <div className="archive-toolbar">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="ПОИСК ПО ИМЕНИ ИЛИ НОМЕРУ ОТЧЁТА..."
        />

        <select
          value={towerFilter}
          onChange={(event) => setTowerFilter(event.target.value)}
        >
          <option value="all">ВСЕ ВЫШКИ</option>
          <option value="1">ВЫШКА 01</option>
          <option value="2">ВЫШКА 02</option>
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
        />

        <button
          className="archive-refresh"
          onClick={loadReports}
          disabled={loading}
        >
          {loading ? 'ЗАГРУЗКА...' : '↻ ОБНОВИТЬ'}
        </button>
      </div>

      <div className="archive-count">
        НАЙДЕНО ЗАПИСЕЙ: {filteredReports.length}
      </div>

      {loading ? (
        <div className="module-placeholder">
          ЗАГРУЗКА БАЗЫ ДАННЫХ...
        </div>
      ) : error ? (
        <div className="access-denied">
          ОШИБКА АРХИВА: {error}
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="module-placeholder">
          <span>ЗАПИСИ НЕ НАЙДЕНЫ</span>
          <p>ПОПРОБУЙТЕ ИЗМЕНИТЬ ПАРАМЕТРЫ ПОИСКА.</p>
        </div>
      ) : (
        <div className="archive-list">
          {filteredReports.map((report) => (
            <button
              className="archive-report-card"
              key={report.id}
              onClick={() => setSelectedReport(report)}
            >
              <div>
                <strong>{report.report_id}</strong>
                <span>{report.ranger_name}</span>
              </div>

              <div className="archive-report-meta">
                <span>{formatParkDate(report.report_date)}</span>
                <span>ВЫШКА 0{report.tower_number}</span>
              </div>

              <span className="archive-arrow">→</span>
            </button>
          ))}
        </div>
      )}

      <button
        className="report-back-button"
        onClick={onBack}
      >
        ← ВЕРНУТЬСЯ НА РАБОЧИЙ СТОЛ
      </button>
    </div>
  );
}


function PersonnelDirectory({ onBack }) {
  console.log('PERSONNEL DIRECTORY COMPONENT LOADED');

  const [profiles, setProfiles] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [photo, setPhoto] = useState(null);

  const [ownerId] = useState(() => {
    let id = localStorage.getItem('spnp_owner_id');

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('spnp_owner_id', id);
    }

    return id;
  });

  const emptyForm = {
    first_name: '',
    last_name: '',
    date_of_birth: '',
    position: 'Park Ranger',
    employee_id: '',
    blood_type: '',
    employment_date: '',
    assigned_location: '',
    personal_notes: '',
    photo_url: '',
  };

  const [form, setForm] = useState(emptyForm);


 const loadProfiles = async () => {
  setLoading(true);
  setError('');

  try {
    console.log('SPNP: начинаем загрузку каталога');

    const { data: directoryData, error: directoryError } =
      await supabase
        .from('spnp_public_staff_directory')
        .select('*')
        .order('last_name', { ascending: true });

    if (directoryError) {
      throw directoryError;
    }

    console.log('SPNP: публичный каталог загружен');

    const { data: ownProfileData, error: ownProfileError } =
      await supabase.rpc('spnp_get_my_staff_profile', {
        _owner_id: ownerId
      });

    if (ownProfileError) {
      throw ownProfileError;
    }

    console.log('SPNP: личное дело проверено', ownProfileData);

    setProfiles(directoryData || []);
    setMyProfile(ownProfileData || null);

  } catch (err) {
    console.error('SPNP PROFILE LOADING ERROR:', err);

    setError(
      err.message || 'Ошибка подключения к базе сотрудников.'
    );

  } finally {
    setLoading(false);
  }
};
useEffect(() => {
  console.log('PERSONNEL USE EFFECT STARTED');
  loadProfiles();
}, []);



  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const startEditing = (profile = null) => {
  if (profile && (!myProfile || profile.id !== myProfile.id)) return;

    if (profile) {
      setForm({
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        date_of_birth: profile.date_of_birth || '',
        position: profile.position || 'Park Ranger',
        employee_id: profile.employee_id || '',
        blood_type: profile.blood_type || '',
        employment_date: profile.employment_date || '',
        assigned_location: profile.assigned_location || '',
        personal_notes: profile.personal_notes || '',
        photo_url: profile.photo_url || '',
      });
    } else {
      setForm({
        ...emptyForm,
        employee_id: `SPNP-${Date.now().toString().slice(-6)}`,
      });
    }

    setPhoto(null);
    setEditing(true);
    setSelectedProfile(null);
    setError('');
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError('');

    let photoUrl = form.photo_url;

    try {
      if (photo) {
        const extension = photo.name.split('.').pop();
        const fileName = `${ownerId}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from('staff-photos')
          .upload(fileName, photo);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from('staff-photos')
          .getPublicUrl(fileName);

        photoUrl = data.publicUrl;
      }

      const profileData = {
        ...form,
        photo_url: photoUrl,
        updated_at: new Date().toISOString(),
      };

      const { error: saveError } = await supabase.rpc('spnp_save_staff_profile', {
        _owner_id: ownerId,
        _profile_id: myProfile?.id ?? null,
        _profile: {
          ...profileData,
          profile_id: myProfile?.profile_id || `FILE-${Date.now()}`,
        },
      });

      if (saveError) throw saveError;

      await loadProfiles();
      setEditing(false);
      setSelectedProfile(null);
    } catch (saveError) {
      console.error('PROFILE SAVE ERROR:', saveError);
      setError(saveError.message || 'НЕ УДАЛОСЬ СОХРАНИТЬ ЛИЧНОЕ ДЕЛО.');
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <div className="terminal-module personnel-module">
        <div className="terminal-label">
          СЛУЖЕБНЫЙ ТЕРМИНАЛ / КАТАЛОГ
        </div>
        <h1>КАТАЛОГ СОТРУДНИКОВ</h1>
        <div className="module-placeholder">
          ПОДКЛЮЧЕНИЕ К БАЗЕ СОТРУДНИКОВ...
        </div>
      </div>
    );
  }
if (error && !editing) {
  return (
    <div className="terminal-module personnel-module">
      <div className="terminal-label">
        СЛУЖЕБНЫЙ ТЕРМИНАЛ / ОШИБКА
      </div>

      <h1>НЕ УДАЛОСЬ ПРОВЕРИТЬ ЛИЧНОЕ ДЕЛО</h1>

      <div className="access-denied">
        {error}
      </div>

      <button
        className="terminal-submit"
        onClick={loadProfiles}
      >
        ↻ ПОВТОРИТЬ ПРОВЕРКУ
      </button>

      <button
        className="report-back-button"
        onClick={onBack}
      >
        ← ВЕРНУТЬСЯ НА РАБОЧИЙ СТОЛ
      </button>
    </div>
  );
}

  // First access: the player must create their own profile.
  if (!myProfile && !editing) {
    return (
      <div className="terminal-module personnel-module">
        <div className="terminal-label">
          СЛУЖЕБНЫЙ ТЕРМИНАЛ / ПЕРВЫЙ ВХОД
        </div>

        <div className="personnel-intro">
          <span className="personnel-stamp">НОВЫЙ СОТРУДНИК</span>
          <h1>РЕГИСТРАЦИЯ СОТРУДНИКА</h1>
          <p>
            ЛИЧНОЕ ДЕЛО НЕ НАЙДЕНО.
            ЗАПОЛНИТЕ ДАННЫЕ СОТРУДНИКА
            ДЛЯ ДОСТУПА К КАТАЛОГУ.
          </p>
        </div>

        <button
          className="terminal-submit"
          onClick={() => startEditing()}
        >
          СОЗДАТЬ ЛИЧНОЕ ДЕЛО →
        </button>

        {error && <div className="access-denied">{error}</div>}

        <button className="report-back-button" onClick={onBack}>
          ← ВЕРНУТЬСЯ НА РАБОЧИЙ СТОЛ
        </button>
      </div>
    );
  }

  // Profile creation and editing form.
  if (editing) {
    return (
      <div className="terminal-module personnel-module">
        <div className="terminal-label">
          СЛУЖЕБНЫЙ ТЕРМИНАЛ / {myProfile ? 'РЕДАКТИРОВАНИЕ ЗАПИСИ' : 'НОВАЯ ЗАПИСЬ'}
        </div>

        <h1>{myProfile ? 'РЕДАКТИРОВАТЬ ЛИЧНОЕ ДЕЛО' : 'НОВОЕ ЛИЧНОЕ ДЕЛО'}</h1>

        <form className="personnel-form" onSubmit={saveProfile}>
          <div className="personnel-photo-upload">
            {photo ? (
              <img src={URL.createObjectURL(photo)} alt="Выбранный сотрудник" />
            ) : form.photo_url ? (
              <img src={form.photo_url} alt="Фото сотрудника" />
            ) : (
              <div className="personnel-photo-empty">
                НЕТ ФОТО
              </div>
            )}

            <label className="personnel-upload-button">
              ВЫБРАТЬ ФОТО
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setPhoto(event.target.files[0] || null)}
              />
            </label>
            <small>JPG ИЛИ PNG · ФОТО СОТРУДНИКА</small>
          </div>

          <div className="personnel-section-heading">
            01 / ЛИЧНЫЕ СВЕДЕНИЯ
          </div>

          <div className="personnel-fields-grid">
            <label>
              ИМЯ *
              <input
                name="first_name"
                value={form.first_name}
                onChange={updateField}
                required
                maxLength={50}
              />
            </label>

            <label>
              ФАМИЛИЯ *
              <input
                name="last_name"
                value={form.last_name}
                onChange={updateField}
                required
                maxLength={50}
              />
            </label>

            <label>
              ДАТА РОЖДЕНИЯ
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={updateField}
              />
            </label>

            <label>
              ГРУППА КРОВИ
              <select
                name="blood_type"
                value={form.blood_type}
                onChange={updateField}
              >
                <option value="">НЕ УКАЗАНО</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </label>
          </div>

          <div className="personnel-section-heading">
            02 / СЛУЖЕБНЫЕ СВЕДЕНИЯ
          </div>

          <div className="personnel-fields-grid">
            <label>
              ДОЛЖНОСТЬ
              <select
                name="position"
                value={form.position}
                onChange={updateField}
              >
                <option>Рейнджер парка</option>
                <option>Старший рейнджер</option>
                <option>Смотритель вышки</option>
                <option>Обслуживание парка</option>
                <option>Специалист по животному миру</option>
                <option>Управляющий парком</option>
                <option>Сезонный сотрудник</option>
              </select>
            </label>

            <label>
              ТАБЕЛЬНЫЙ НОМЕР
              <input
                value={form.employee_id}
                readOnly
                className="personnel-readonly"
              />
            </label>

            <label>
              ДАТА ПРИЁМА НА РАБОТУ
              <input
                type="date"
                name="employment_date"
                value={form.employment_date}
                onChange={updateField}
              />
            </label>

            <label>
              МЕСТО СЛУЖБЫ
              <select
                name="assigned_location"
                value={form.assigned_location}
                onChange={updateField}
              >
                <option value="">НЕ НАЗНАЧЕНО</option>
                <option>Смотровая вышка 01</option>
                <option>Смотровая вышка 02</option>
                <option>Станция рейнджеров</option>
                <option>Территория парка</option>
                <option>Служба посетителей</option>
              </select>
            </label>
          </div>

          <div className="personnel-section-heading">
            03 / ДОПОЛНИТЕЛЬНЫЕ СВЕДЕНИЯ
          </div>

          <label>
            СЛУЖЕБНЫЕ ЗАМЕТКИ
            <textarea
              name="personal_notes"
              value={form.personal_notes}
              onChange={updateField}
              rows="4"
              maxLength={1000}
              placeholder="ДОПОЛНИТЕЛЬНАЯ ИНФОРМАЦИЯ..."
            />
          </label>

          {error && (
            <div className="access-denied">
              ОШИБКА ПРОФИЛЯ: {error}
            </div>
          )}

          <button
            className="terminal-submit"
            type="submit"
            disabled={saving}
          >
            {saving ? 'СОХРАНЕНИЕ ЛИЧНОГО ДЕЛА...' : 'СОХРАНИТЬ ЛИЧНОЕ ДЕЛО →'}
          </button>

          {myProfile && (
            <button
              className="report-back-button"
              type="button"
              onClick={() => setEditing(false)}
            >
              ОТМЕНА
            </button>
          )}
        </form>
      </div>
    );
  }

  // Viewing an employee record.
  if (selectedProfile) {
    const isOwner = Boolean(
  myProfile && selectedProfile.id === myProfile.id
);

    return (
      <div className="terminal-module personnel-module">
        <div className="terminal-label">
          СЛУЖЕБНЫЙ ТЕРМИНАЛ / ЛИЧНОЕ ДЕЛО
        </div>

        <div className="personnel-record">
          <div className="personnel-record-top">
            <span>SPNP / ОТДЕЛ КАДРОВ</span>
            <span className="personnel-stamp">ДЕЙСТВУЮЩЕЕ ДЕЛО</span>
          </div>

          <div className="personnel-record-main">
            {selectedProfile.photo_url ? (
              <img
                className="personnel-record-photo"
                src={selectedProfile.photo_url}
                alt="Фото сотрудника"
              />
            ) : (
              <div className="personnel-record-photo personnel-photo-empty">
                НЕТ ФОТО
              </div>
            )}

            <div className="personnel-record-name">
              <small>ИМЯ СОТРУДНИКА</small>
              <h2>
                {selectedProfile.first_name} {selectedProfile.last_name}
              </h2>
              <span>{selectedProfile.position || 'ДОЛЖНОСТЬ НЕ УКАЗАНА'}</span>
            </div>
          </div>

          <div className="personnel-record-grid">
            <div><small>ТАБЕЛЬНЫЙ НОМЕР</small><strong>{selectedProfile.employee_id}</strong></div>
            <div><small>ДАТА РОЖДЕНИЯ</small><strong>{selectedProfile.date_of_birth ? formatActualDate(selectedProfile.date_of_birth) : 'НЕ УКАЗАНО'}</strong></div>
            <div><small>ГРУППА КРОВИ</small><strong>{selectedProfile.blood_type || 'НЕ УКАЗАНО'}</strong></div>
            <div><small>ДАТА ПРИЁМА НА РАБОТУ</small><strong>{selectedProfile.employment_date ? formatParkDate(selectedProfile.employment_date) : 'НЕ УКАЗАНО'}</strong></div>
            <div><small>МЕСТО СЛУЖБЫ</small><strong>{selectedProfile.assigned_location || 'НЕ НАЗНАЧЕНО'}</strong></div>
          </div>

          <div className="personnel-record-notes">
            <small>СЛУЖЕБНЫЕ ЗАМЕТКИ</small>
            <p>{selectedProfile.personal_notes || 'ДОПОЛНИТЕЛЬНЫЕ СВЕДЕНИЯ ОТСУТСТВУЮТ.'}</p>
          </div>

          <div className="personnel-record-footer">
            НАЦИОНАЛЬНЫЙ ПАРК СПИФФО · ВНУТРЕННЯЯ ЗАПИСЬ
          </div>
        </div>

        {isOwner && (
          <button
            className="terminal-submit"
            onClick={() => startEditing(selectedProfile)}
          >
            РЕДАКТИРОВАТЬ МОЁ ЛИЧНОЕ ДЕЛО →
          </button>
        )}

        <button
          className="report-back-button"
          onClick={() => setSelectedProfile(null)}
        >
          ← НАЗАД К КАТАЛОГУ
        </button>
      </div>
    );
  }

  // Main directory.
  return (
    <div className="terminal-module personnel-module">
      <div className="terminal-label">
        СЛУЖЕБНЫЙ ТЕРМИНАЛ / БАЗА СОТРУДНИКОВ
      </div>

      <div className="personnel-directory-heading">
        <div>
          <h1>КАТАЛОГ СОТРУДНИКОВ</h1>
          <p>СПИСОК СОТРУДНИКОВ ПАРКА.</p>
        </div>
        <div className="personnel-total">
          <strong>{profiles.length}</strong>
          <span>СОТРУДНИКИ</span>
        </div>
      </div>

      <button
        className="personnel-my-card"
        onClick={() => setSelectedProfile(myProfile)}
      >
        <span>ВАШЕ ЛИЧНОЕ ДЕЛО</span>
        <strong>{myProfile.first_name} {myProfile.last_name}</strong>
        <small>ПОСМОТРЕТЬ МОЁ ДЕЛО →</small>
      </button>

      <div className="personnel-section-heading">
        ЗАПИСИ СОТРУДНИКОВ / {profiles.length} ДЕЛ
      </div>

      <div className="personnel-directory-grid">
        {profiles.map((profile) => (
          <button
            className="personnel-employee-card"
            key={profile.id}
            onClick={() => setSelectedProfile(
  profile.id === myProfile?.id ? myProfile : profile
)}
          >
            {profile.photo_url ? (
              <img src={profile.photo_url} alt="" />
            ) : (
              <div className="personnel-card-no-photo">НЕТ ФОТО</div>
            )}

            <div>
              <strong>{profile.first_name} {profile.last_name}</strong>
              <span>{profile.position || 'СОТРУДНИК ПАРКА'}</span>
              <small>{profile.employee_id}</small>
            </div>

            {profile.id === myProfile?.id && (
  <span className="personnel-own-tag">МОЁ ДЕЛО</span>
)}
          </button>
        ))}
      </div>

      <button
        className="report-back-button"
        onClick={onBack}
      >
        ← ВЕРНУТЬСЯ НА РАБОЧИЙ СТОЛ
      </button>
    </div>
  );
}


function LookoutTowers({ onBack }) {
  const towers = [
    {
      number: '01',
      name: 'СЕВЕРНЫЙ ХРЕБЕТ',
      location: 'СЕВЕРНЫЙ ВХОД В ПАРК',
      image: '/images/buildings/lookout-tower-01.jpg',
      description:
        'Расположена неподалёку от главного входа и станции рейнджеров. Это основной наблюдательный пункт северной части национального парка Спиффо.',
      details:
        'Благодаря удобному расположению отсюда можно следить за посетителями, ближайшими тропами и окружающим лесом. Сотрудники вышки поддерживают связь с главной станцией.',
      features: [
        'Рядом с главной станцией рейнджеров',
        'Обзор территории северного входа',
        'Удобный доступ для обслуживания',
        'Рядом проходят посетительские маршруты',
      ],
    },
    {
      number: '02',
      name: 'ОЗЁРНАЯ ВЫШКА',
      location: 'ВОСТОЧНАЯ ЧАСТЬ ЛЕСА',
      image: '/images/buildings/lookout-tower-02.jpg',
      description:
        'Расположена в глубине восточной части леса, рядом с берегом паркового озера, вдали от главного входа и центральных объектов.',
      details:
        'С вышки открывается обзор леса и прилегающей акватории озера. Из-за удалённого расположения дорога сюда по лесным тропам занимает больше времени.',
      features: [
        'Расположена в глубине леса',
        'Находится рядом с парковым озером',
        'Удалена от центральных объектов',
        'Обзор удалённых лесных участков',
      ],
    },
  ];

  return (
    <div className="terminal-module towers-module">
      <div className="terminal-label">
        СЛУЖЕБНЫЙ ТЕРМИНАЛ / ОБЪЕКТЫ ПАРКА
      </div>

      <div className="towers-heading">
        <div>
          <span className="towers-eyebrow">ОБЪЕКТЫ ПАРКА / 1993</span>
          <h1>СМОТРОВЫЕ ВЫШКИ</h1>
          <p>
            НАБЛЮДАТЕЛЬНЫЕ ПУНКТЫ НА ТЕРРИТОРИИ
            НАЦИОНАЛЬНОГО ПАРКА СПИФФО.
          </p>
        </div>

        <div className="towers-count">
          <strong>02</strong>
          <span>ДЕЙСТВУЮЩИЕ ВЫШКИ</span>
        </div>
      </div>

      <div className="towers-intro">
        <p>
          В национальном парке Спиффо работают две смотровые
          вышки для наблюдения за лесом и контроля
          территории. Каждая отвечает за свой участок парка.
        </p>
      </div>

      <div className="towers-list">
        {towers.map((tower) => (
          <article className="tower-card" key={tower.number}>
            <div className="tower-card-image">
              <img src={tower.image} alt={tower.name} />

              <span className="tower-image-number">
                ВЫШКА {tower.number}
              </span>
            </div>

            <div className="tower-card-content">
              <div className="tower-location">
                {tower.location}
              </div>

              <h2>{tower.name}</h2>

              <p className="tower-description">
                {tower.description}
              </p>

              <p className="tower-details">
                {tower.details}
              </p>

              <div className="tower-features-heading">
                СВЕДЕНИЯ ОБ ОБЪЕКТЕ
              </div>

              <ul>
                {tower.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              <div className="tower-card-footer">
                <span>НАЦИОНАЛЬНЫЙ ПАРК СПИФФО</span>
                <span>ПОСТ № {tower.number}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="towers-notice">
        <strong>ПАМЯТКА РЕЙНДЖЕРА</strong>
        <p>
          Перед выходом на удалённые наблюдательные посты
          сотрудники должны проверить исправность
          оборудования и средств связи.
        </p>
      </div>

      <button
        className="report-back-button"
        onClick={onBack}
      >
        ← ВЕРНУТЬСЯ НА РАБОЧИЙ СТОЛ
      </button>
    </div>
  );
}

function ServerError({ onBack }) {
  return (
    <div className="server-error">
      <div className="server-error-top">
        ВНУТРЕННЯЯ СЕТЬ SPNP
        <span>УВЕДОМЛЕНИЕ О РЕМОНТЕ 04</span>
      </div>

      <div className="server-error-content">
        <p className="server-error-code">
          ВНИМАНИЕ — СОТРУДНИКИ ПАРКА
        </p>

        <h1>СЛУЖБА ОБЪЯВЛЕНИЙ НЕДОСТУПНА</h1>

        <div className="spiffo-maintenance">
          <img
            src="/images/mascot/spiffo-ranger.png"
            alt="Спиффо"
          />

          <div className="spiffo-maintenance-stamp">
            НА РЕМОНТЕ
          </div>
        </div>

        <div className="server-error-details">
          <strong>СООБЩЕНИЕ АДМИНИСТРАЦИИ ПАРКА</strong>

          <p>
            Внутренняя система объявлений временно не работает
            после неприятного происшествия с основными
            кабелями связи.
          </p>

          <p>
            Похоже, Спиффо проявил особый интерес к проводам.
            Сейчас наш талисман помогает сотрудникам
            технической службы разобраться с ситуацией.
          </p>

          <p>
            Просим сотрудников сохранять терпение, пока
            продолжаются ремонтные работы.
          </p>
        </div>

        <p className="spiffo-apology">
          «СПИФФО ГОВОРИТ: ПРОСТИТЕ ЗА НЕУДОБСТВА!»
        </p>

        <p className="server-error-note">
          Срок восстановления: НЕИЗВЕСТЕН.
          <br />
          Пожалуйста, зайдите позднее.
        </p>

        <button onClick={onBack} className="server-error-button">
          ВЕРНУТЬСЯ К ГЛАВНОМУ ТЕРМИНАЛУ
        </button>
      </div>

      <div className="server-error-footer">
        НАЦИОНАЛЬНЫЙ ПАРК СПИФФО — ТОЛЬКО ДЛЯ СОТРУДНИКОВ — 1993
      </div>
    </div>
  );
}

function StaffPortal({ onExit }) {
  const [password, setPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [screen, setScreen] = useState('boot');
  const [error, setError] = useState(false);
  const [activeModule, setActiveModule] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [infoPopup, setInfoPopup] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [spiffoBubble, setSpiffoBubble] = useState('');
  const [spiffoBounce, setSpiffoBounce] = useState(false);
  const [windowPosition, setWindowPosition] = useState(null);
  const [windowDrag, setWindowDrag] = useState(null);
  const [draggedIcon, setDraggedIcon] = useState(null);
  const [iconOrder, setIconOrder] = useState(null);
  const soundRefs = useRef({});
  const loadingTimer = useRef(null);

  const playSound = (name, volume = 0.22) => {
    const audio = soundRefs.current[name];
    if (!audio) return;
    audio.volume = volume;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  };

  useEffect(() => {
    playSound('startup', 0.32);
    const biosTimer = window.setTimeout(() => { setScreen('splash'); playSound('terminalOpen', 0.24); }, 3000);
    const splashTimer = window.setTimeout(() => setScreen('login'), 5100);
    return () => { window.clearTimeout(biosTimer); window.clearTimeout(splashTimer); };
  }, []);

  useEffect(() => () => window.clearInterval(loadingTimer.current), []);

  const handleLogin = async (event) => {
    event.preventDefault();
    const { data: accepted, error: loginError } = await supabase.rpc('spnp_admin_verify', { _password: password });
    if (!loginError && accepted === true) {
      setError(false);
      setAdminPassword(password);
      setPassword('');
      setScreen('loading');
      playSound('login', 0.32);
      let progress = 0;
      loadingTimer.current = window.setInterval(() => {
        progress += 10;
        setLoadingProgress(progress);
        if (progress >= 100) {
          window.clearInterval(loadingTimer.current);
          setTimeout(() => setScreen('desktop'), 260);
        }
      }, 105);
    } else {
      console.error('SPNP LOGIN ERROR:', loginError);
      setError(true);
      setPassword('');
      playSound('error', 0.3);
    }
  };

  const modules = [
    { number: '01', title: 'НОВЫЙ ОТЧЁТ', description: 'Создать новый отчёт о дежурстве', icon: 'reports.png' },
    { number: '02', title: 'АРХИВ ОТЧЁТОВ', description: 'Архив отчётов рейнджеров', icon: 'archives.png' },
    { number: '03', title: 'СМОТРОВЫЕ ВЫШКИ', description: 'Сведения о смотровых вышках', icon: 'map.png' },
    { number: '04', title: 'ОБЪЯВЛЕНИЯ', description: 'Объявления и архив публикаций', icon: 'messages.png' },
    { number: '05', title: 'КАТАЛОГ СОТРУДНИКОВ', description: 'Каталог сотрудников парка', icon: 'personnel.png' },
    { number: '06', title: 'УПРАВЛЕНИЕ ПАРКОМ', description: 'Управление состоянием объектов парка', icon: 'equipment.png' },
    { number: '07', title: 'ФОТОАРХИВ', description: 'Загрузка фотографий в публичную галерею', icon: 'archives.png' },
    { number: '08', title: 'ПОЧТА АДМИНИСТРАЦИИ', description: 'Сообщения от посетителей парка', icon: 'messages.png' },
    { number: '09', title: 'АРХИВ СОТРУДНИКОВ', description: 'Личные документы и записи персонала', icon: 'archives.png' },
    { number: '10', title: 'УЧЕБНОЕ ВИДЕО', description: 'Вводный курс для сотрудников', icon: 'training.png' },
    { number: '11', title: 'ИГРЫ', description: 'Игры, установленные на компьютере', icon: 'folder.png' },
    { number: '12', title: 'ЦЕНТР УПРАВЛЕНИЯ', description: 'Модерация отзывов, профилей и рекордов', icon: 'equipment.png' },
  ];
  const launch = (module) => {
    if (!module) return;
    setActiveModule(module);
    setGameOpen(false);
    setWindowPosition(null);
    setStartOpen(false);
    playSound('open', 0.22);
  };

  const baseIcons = [
    { label: 'Мой компьютер', icon: 'pc.png', action: () => setInfoPopup('КОМПЬЮТЕР SPNP-1993\nСистема администрации национального парка Спиффо. Все служебные приложения находятся на рабочем столе.') },
    { label: 'Отчёт о дежурстве', icon: 'reports.png', module: '01' },
    { label: 'Архив отчётов', icon: 'archives.png', module: '02' },
    { label: 'Смотровые вышки', icon: 'map.png', module: '03' },
    { label: 'Объявления', icon: 'messages.png', module: '04' },
    { label: 'Сотрудники', icon: 'personnel.png', module: '05' },
    { label: 'Управление парком', icon: 'equipment.png', module: '06' },
    { label: 'Фотоархив', icon: 'archives.png', module: '07' },
    { label: 'Почта администрации', icon: 'messages.png', module: '08' },
    { label: '1990x', icon: 'papka.png', module: '09' },
    { label: 'Учебный диск', icon: 'training.png', module: '10' },
    { label: 'Игры', icon: 'map.png', module: '11' },
    { label: 'Центр управления', icon: 'sss.png', module: '12' },
    { label: 'Корзина', icon: 'folder.png', action: () => setInfoPopup('КОРЗИНА\nВ корзине нет файлов.') },
  ];
  const desktopIcons = iconOrder || baseIcons;
  const activeTitle = activeModule?.title || 'РАБОЧАЯ СТАНЦИЯ SPNP';

  const tutorial = [
    'Привет! Я Спиффо. Сначала открой значок «Сотрудники» и создай своё личное дело. Без него каталог не сможет связать записи с тобой.',
    'Теперь отчёты. Открой «Отчёт о дежурстве»: выбери вышку, дату и время смены, укажи погоду, температуру и оставь заметки о состоянии территории.',
    'Все отправленные записи попадают в «Архив отчётов». Там можно искать отчёты по имени, номеру вышки и дате. Не забывай проверять записи предыдущей смены!',
    'В «Архиве сотрудников» лежат памятки, личные записки, черновики и документы прежних работников. Остальные программы отвечают за объявления, фотографии, состояние объектов и сообщения посетителей.',
  ];
  const randomTips = [
    'Проверь снаряжение перед выходом на маршрут. Особенно батарейки для рации.',
    'Бери фонарик, будь вежлив с посетителями и не забывай закрывать служебные двери.',
    'Если заметил повреждённый указатель, внеси это в отчёт.',
    'На второй вышке прохладнее, чем кажется. Возьми куртку.',
    'Пожалуйста, не оставляй кружку на столе администрации. Дэш всё видит.',
    'Проверь журнал предыдущей смены перед тем, как заступить на дежурство.',
    'Не забудь вернуть ключи на место. Мы уже искали их один раз. Этого достаточно.',
  ];
  const showSpiffoTip = () => {
    let step = 0;
    try { step = Number(localStorage.getItem('spnp_spiffo_tutorial_step') || 0); } catch { /* storage may be disabled */ }
    if (step < tutorial.length) {
      setSpiffoBubble(tutorial[step]);
      try { localStorage.setItem('spnp_spiffo_tutorial_step', String(step + 1)); } catch { /* storage may be disabled */ }
    } else {
      setSpiffoBubble(randomTips[Math.floor(Math.random() * randomTips.length)]);
    }
    setSpiffoBounce(true);
    playSound('notification', 0.24);
    window.setTimeout(() => setSpiffoBounce(false), 480);
  };

  const handleWindowPointerDown = (event) => {
    if (event.target.closest('button')) return;
    const rect = event.currentTarget.closest('.win95-app-window')?.getBoundingClientRect();
    if (!rect) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setWindowDrag({ x: event.clientX, y: event.clientY, left: rect.left, top: rect.top });
  };
  const handleDesktopPointerMove = (event) => {
    if (!windowDrag) return;
    setWindowPosition({ left: Math.max(0, windowDrag.left + event.clientX - windowDrag.x), top: Math.max(0, windowDrag.top + event.clientY - windowDrag.y) });
  };
  const reorderIcon = (targetLabel) => {
    if (!draggedIcon || draggedIcon === targetLabel) return;
    const next = [...desktopIcons];
    const from = next.findIndex((item) => item.label === draggedIcon);
    const to = next.findIndex((item) => item.label === targetLabel);
    if (from < 0 || to < 0) return;
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setIconOrder(next);
    setDraggedIcon(null);
  };

  return (
    <div className="terminal-page win95-page">
      {[
        ['startup', 'startup.wav'], ['terminalOpen', 'terminal-open.wav'], ['login', 'login.wav'],
        ['click', 'click.wav'], ['button', 'button-click.wav'], ['open', 'open.wav'],
        ['close', 'close.wav'], ['error', 'error.wav'], ['notification', 'notification.wav'],
        ['reportSent', 'report-sent.wav'],
      ].map(([key, file]) => <audio key={key} ref={(element) => { soundRefs.current[key] = element; }} src={`/audio/${file}`} preload="auto" />)}
      {screen === 'boot' && <div className="win95-boot-screen">
        <div className="win95-bios-brand">PHOENIXBIOS 4.0 RELEASE 6.0</div>
        <div className="win95-bios-copy">SPNP ADMINISTRATION WORKSTATION<br/>COPYRIGHT (C) 1985-1993 PHOENIX TECHNOLOGIES LTD.<br/><br/>CPU: INTEL 486 DX2<br/>MEMORY TEST: 16384K OK<br/>PRIMARY MASTER: SPNP SYSTEM DRIVE<br/>SECONDARY MASTER: NOT INSTALLED<br/><br/>SYSTEM CHECK ................. PASSED<br/>KEYBOARD ..................... OK<br/>SERIAL PORTS ................. OK<br/>RTC / CMOS ................... OK<br/>LOADING SPNP SYSTEM FILES .... OK</div>
        <div className="win95-bios-bottom">PRESS DEL TO ENTER SETUP <span>STARTING WINDOWS...</span></div>
      </div>}
      {screen === 'splash' && <div className="win95-splash-screen"><div className="win95-splash-logo"><span className="win95-splash-flag"><i/><i/><i/><i/></span><strong>Microsoft</strong><b>Windows 95</b></div><small>© 1981-1995 Microsoft Corporation</small><span className="win95-splash-status">Запуск системы...</span></div>}
      {screen === 'login' && <div className="win95-login-stage">
        <div className="win95-login-window">
          <div className="win95-titlebar"><span><img src="/images/desktop/personnel.png" alt=""/> Spiffo National Park - Доступ сотрудников</span><button onClick={onExit}>×</button></div>
          <div className="win95-login-body">
            <img className="win95-login-mascot" src="/images/mascot/spiffo-ranger.png" alt="Спиффо-рейнджер" />
            <div className="win95-login-copy"><h1>Добро пожаловать!</h1><p>Этот компьютер предназначен для сотрудников Spiffo National Park.</p><form onSubmit={handleLogin}><label htmlFor="access-password">Введите служебный код:</label><input id="access-password" type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError(false); }} placeholder="СЛУЖЕБНЫЙ КОД" autoComplete="off" autoFocus/><div className="win95-login-actions"><button type="submit">Войти в систему</button></div>{error && <p className="win95-error">Неверный код доступа. Попробуйте ещё раз.</p>}</form></div>
          </div>
          <div className="win95-login-foot"><span>ВНУТРЕННЯЯ СИСТЕМА SPNP</span><button onClick={onExit}>Отмена</button></div>
          {helpOpen && <div className="win95-help-popover"><button onClick={() => setHelpOpen(false)}>×</button><strong>СПРАВКА</strong><p>Спроси у Дэша.</p></div>}
        </div>
        <button className="win95-help-icon" type="button" aria-label="Подсказка" onClick={() => { setHelpOpen((value) => !value); playSound('button', 0.18); }}><span>?</span><small>Справка</small></button>
      </div>}
      {screen === 'loading' && <div className="win95-loading-screen"><img src="/images/mascot/spiffo.png" alt="Спиффо"/><strong>ЗАГРУЗКА РАБОЧЕГО СТОЛА</strong><span>ПОДГОТОВКА СЛУЖЕБНЫХ ПРИЛОЖЕНИЙ...</span><div className="win95-loading-track"><i style={{ width: `${loadingProgress}%` }}/></div><small>{loadingProgress}%</small></div>}
      {screen === 'desktop' && <div className="win95-desktop" style={{ backgroundImage: "url('/images/desktop/wallpaper.jpg')" }} onPointerMove={handleDesktopPointerMove} onPointerUp={() => setWindowDrag(null)} onPointerCancel={() => setWindowDrag(null)} onClick={(event) => { if (event.target === event.currentTarget) playSound('click', 0.12); }}>
        <div className="win95-desktop-icons">
          {desktopIcons.map((item) => <button draggable className="win95-desktop-icon" key={item.label} onDragStart={() => setDraggedIcon(item.label)} onDragOver={(event) => event.preventDefault()} onDrop={() => reorderIcon(item.label)} onDragEnd={() => setDraggedIcon(null)} onDoubleClick={() => { if (item.module) launch(modules.find((module) => module.number === item.module)); else { playSound('open', 0.2); item.action?.(); } }} onClick={() => playSound('click', 0.12)}>
            <img src={`/images/desktop/${item.icon}`} alt=""/><span>{item.label}</span>
          </button>)}
        </div>
        <div className="win95-desktop-caption"><strong>НАЦИОНАЛЬНЫЙ ПАРК СПИФФО</strong><span>РАБОЧАЯ СТАНЦИЯ АДМИНИСТРАЦИИ · 1993</span></div>
        {activeModule && <div className="win95-app-window" style={windowPosition ? { left: windowPosition.left, top: windowPosition.top, transform: 'none' } : undefined}>
          <div className="win95-titlebar" onPointerDown={handleWindowPointerDown} onPointerUp={() => setWindowDrag(null)}><span><img src={`/images/desktop/${activeModule.icon}`} alt=""/> {activeTitle}</span><div><button title="Свернуть" onClick={() => { setActiveModule(null); setWindowPosition(null); playSound('close', 0.2); }}>_</button><button title="Закрыть" onClick={() => { setActiveModule(null); setWindowPosition(null); setGameOpen(false); playSound('close', 0.2); }}>×</button></div></div>
          <div className="win95-app-content" onClick={(event) => { if (event.target.closest('button')) playSound('click', 0.1); }}>
            {activeModule.number === '01' ? <DutyReportForm onBack={() => setActiveModule(null)} onReportSent={() => playSound('reportSent', 0.28)} />
              : activeModule.number === '02' ? <ReportArchive onBack={() => setActiveModule(null)} />
              : activeModule.number === '03' ? <LookoutTowers onBack={() => setActiveModule(null)} />
              : activeModule.number === '04' ? <StaffBulletin onBack={() => setActiveModule(null)} />
              : activeModule.number === '05' ? <PersonnelDirectory onBack={() => setActiveModule(null)} />
              : activeModule.number === '06' ? <ParkControl onBack={() => setActiveModule(null)} />
              : activeModule.number === '07' ? <PhotoArchive onBack={() => setActiveModule(null)} />
              : activeModule.number === '08' ? <AdminMessageInbox onBack={() => setActiveModule(null)} />
              : activeModule.number === '09' ? <StaffArchive />
              : activeModule.number === '10' ? <StaffTrainingVideo onBack={() => setActiveModule(null)} />
              : activeModule.number === '11' ? (gameOpen ? <Spiffo1991 onExit={() => setGameOpen(false)} /> : <div className="spnp-games-folder">
                  <div className="terminal-label">C:\\SPNP\\GAMES</div>
                  <h1>ИГРЫ</h1>
                  <p>ПАПКА С ИГРАМИ, УСТАНОВЛЕННЫМИ НА ЭТОМ КОМПЬЮТЕРЕ.</p>
                  <button className="spnp-game-file" onDoubleClick={() => { setGameOpen(true); playSound('open', 0.2); }}>
                    <span className="spnp-game-file-icon">EXE</span>
                    <span><strong>SPIF​​FO1991.EXE</strong><small>АРКАДНАЯ ИГРА · 1991 · 148 КБ</small></span>
                  </button>
                  <p className="spnp-game-folder-note">ДВОЙНОЙ ЩЕЛЧОК ПО ФАЙЛУ ДЛЯ ЗАПУСКА.</p>
                </div>)
              : activeModule.number === '12' ? <ReviewModeration adminPassword={adminPassword} />
              : <StaffTrainingVideo onBack={() => setActiveModule(null)} />}
          </div>
        </div>}
        {infoPopup && <div className="win95-info-window"><div className="win95-titlebar"><span>Информация системы</span><button onClick={() => { setInfoPopup(''); playSound('close', 0.18); }}>×</button></div><p>{infoPopup}</p><button onClick={() => { setInfoPopup(''); playSound('close', 0.18); }}>ОК</button></div>}
        {startOpen && <div className="win95-start-menu"><div className="win95-start-brand">WINDOWS 95 <small>ВЕРСИЯ SPNP</small></div><div className="win95-start-items">{modules.map((module) => <button key={module.number} onClick={() => launch(module)}><img src={`/images/desktop/${module.icon}`} alt=""/><span>{module.title}</span></button>)}<hr/><button onClick={onExit}><img src="/images/desktop/spiffo.png" alt=""/><span>Вернуться на сайт парка</span></button></div></div>}
        <div className="win95-spiffo-helper">
          {spiffoBubble && <div className="win95-spiffo-bubble"><button onClick={() => setSpiffoBubble('')}>×</button>{spiffoBubble}</div>}
          <button className={`win95-spiffo-button ${spiffoBounce ? 'is-bouncing' : ''}`} onClick={showSpiffoTip} title="Спросить Спиффо"><img src="/images/mascot/spiffo.png" alt="Спиффо"/></button>
        </div>
        <div className="win95-taskbar"><button className="win95-start-button" onClick={() => { setStartOpen((value) => !value); playSound('button', 0.16); }}>Пуск</button>{activeModule && <button className="win95-task-item" onClick={() => { setActiveModule(null); playSound('close', 0.18); }}>{activeModule.title}</button>}<div className="win95-tray"><span>СЕТЬ SPNP</span><span>{formatParkDate(new Date().toISOString())}</span><span>09:42</span></div></div>
      </div>}
    </div>
  );
}
export default StaffPortal;

