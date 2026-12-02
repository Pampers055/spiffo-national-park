
import { useEffect, useRef, useState } from 'react';

import './StaffPortal.css';
import { supabase } from './supabase';
import { ParkControl, StaffBulletin } from './ParkManagement';
const ACCESS_PASSWORD = 'spiffo0000';
function DutyReportForm({ onBack }) {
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

  setError(
    `${submitError.message} | CODE: ${submitError.code || 'UNKNOWN'}`
  );

  return;
}


    setSavedReport(reportId);
  };

  if (savedReport) {
    return (
      <div className="terminal-module">
        <div className="terminal-label">
          PERSONNEL TERMINAL / REPORT SUBMITTED
        </div>

        <h1>REPORT SAVED!</h1>

        <div className="module-placeholder">
          <strong>{savedReport}</strong>
          <p>YOUR DUTY REPORT HAS BEEN SUCCESSFULLY SUBMITTED.</p>
        </div>

        <button className="terminal-submit" onClick={onBack}>
          ← RETURN TO MAIN MENU
        </button>
      </div>
    );
  }

  return (
    <div className="terminal-module">
      <div className="terminal-label">
        PERSONNEL TERMINAL / NEW DUTY REPORT
      </div>

      <h1>NEW DUTY REPORT</h1>

      <p>PLEASE COMPLETE ALL REQUIRED FIELDS.</p>

      <form className="report-form" onSubmit={handleSubmit}>

        <label>
          RANGER NAME *
          <input
            name="ranger_name"
            value={form.ranger_name}
            onChange={updateField}
            required
            placeholder="FIRST AND LAST NAME"
          />
        </label>

        <label>
          DATE *
          <input
            type="date"
            name="report_date"
            value={form.report_date}
            onChange={updateField}
            required
          />
        </label>

        <label>
          LOOKOUT TOWER *
          <select
            name="tower_number"
            value={form.tower_number}
            onChange={updateField}
          >
            <option value="1">TOWER 01</option>
            <option value="2">TOWER 02</option>
          </select>
        </label>

        <div className="report-form-row">
          <label>
            SHIFT START *
            <input
              type="time"
              name="shift_start"
              value={form.shift_start}
              onChange={updateField}
              required
            />
          </label>

          <label>
            SHIFT END *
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
          TEMPERATURE (°F)
          <input
            type="number"
            name="temperature_f"
            value={form.temperature_f}
            onChange={updateField}
            placeholder="e.g. 76"
          />
        </label>

        <label>
          WEATHER CONDITIONS
          <input
            name="weather"
            value={form.weather}
            onChange={updateField}
            placeholder="CLEAR, CLOUDY, RAIN..."
          />
        </label>

        <label>
          WIND
          <input
            name="wind"
            value={form.wind}
            onChange={updateField}
            placeholder="DIRECTION AND SPEED"
          />
        </label>

        <label>
          OBSERVATIONS
          <textarea
            name="observations"
            value={form.observations}
            onChange={updateField}
            placeholder="NOTES FROM YOUR SHIFT..."
            rows="4"
          />
        </label>

        <label>
          INCIDENTS
          <textarea
            name="incidents"
            value={form.incidents}
            onChange={updateField}
            placeholder="ANY INCIDENTS DURING THE SHIFT..."
            rows="3"
          />
        </label>

        <label>
          EQUIPMENT CONDITION
          <textarea
            name="equipment"
            value={form.equipment}
            onChange={updateField}
            placeholder="REPORT EQUIPMENT CONDITION..."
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
          {loading ? 'SUBMITTING REPORT...' : 'SUBMIT REPORT →'}
        </button>

        <button
          className="report-back-button"
          type="button"
          onClick={onBack}
        >
          ← CANCEL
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
      console.error('ARCHIVE ERROR:', fetchError);
      setError(fetchError.message);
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
          PERSONNEL TERMINAL / ARCHIVE / REPORT DETAILS
        </div>

        <h1>DUTY REPORT</h1>

        <div className="archive-detail">
          <div className="archive-report-id">
            {selectedReport.report_id}
          </div>

          <div className="archive-detail-grid">
            <div>
              <span>RANGER</span>
              <strong>{selectedReport.ranger_name}</strong>
            </div>

            <div>
              <span>DATE</span>
              <strong>{selectedReport.report_date}</strong>
            </div>

            <div>
              <span>LOCATION</span>
              <strong>
                TOWER 0{selectedReport.tower_number}
              </strong>
            </div>

            <div>
              <span>SHIFT</span>
              <strong>
                {selectedReport.shift_start} – {selectedReport.shift_end}
              </strong>
            </div>

            <div>
              <span>TEMPERATURE</span>
              <strong>
                {selectedReport.temperature_f == null
                  ? 'NOT RECORDED'
                  : `${selectedReport.temperature_f} °F`}
              </strong>
            </div>

            <div>
              <span>WEATHER</span>
              <strong>{selectedReport.weather || 'NOT RECORDED'}</strong>
            </div>
          </div>

          <div className="archive-detail-section">
            <span>WIND</span>
            <p>{selectedReport.wind || 'NO INFORMATION.'}</p>
          </div>

          <div className="archive-detail-section">
            <span>OBSERVATIONS</span>
            <p>{selectedReport.observations || 'NO OBSERVATIONS.'}</p>
          </div>

          <div className="archive-detail-section">
            <span>INCIDENTS</span>
            <p>{selectedReport.incidents || 'NO INCIDENTS REPORTED.'}</p>
          </div>

          <div className="archive-detail-section">
            <span>EQUIPMENT CONDITION</span>
            <p>{selectedReport.equipment || 'NO INFORMATION.'}</p>
          </div>
        </div>

        <button
          className="terminal-submit"
          onClick={() => setSelectedReport(null)}
        >
          ← BACK TO ARCHIVE
        </button>
      </div>
    );
  }

  return (
    <div className="terminal-module archive-module">
      <div className="terminal-label">
        PERSONNEL TERMINAL / REPORT ARCHIVE
      </div>

      <h1>REPORT ARCHIVE</h1>

      <p>RECORDS OF PREVIOUS RANGER DUTY SHIFTS.</p>

      <div className="archive-toolbar">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="SEARCH NAME OR REPORT ID..."
        />

        <select
          value={towerFilter}
          onChange={(event) => setTowerFilter(event.target.value)}
        >
          <option value="all">ALL TOWERS</option>
          <option value="1">TOWER 01</option>
          <option value="2">TOWER 02</option>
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
          {loading ? 'LOADING...' : '↻ REFRESH'}
        </button>
      </div>

      <div className="archive-count">
        RECORDS FOUND: {filteredReports.length}
      </div>

      {loading ? (
        <div className="module-placeholder">
          LOADING DATABASE...
        </div>
      ) : error ? (
        <div className="access-denied">
          ARCHIVE ERROR: {error}
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="module-placeholder">
          <span>NO RECORDS FOUND</span>
          <p>TRY CHANGING YOUR SEARCH FILTERS.</p>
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
                <span>{report.report_date}</span>
                <span>TOWER 0{report.tower_number}</span>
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
        ← RETURN TO MAIN MENU
      </button>
    </div>
  );
}


function PersonnelDirectory({ onBack }) {
  const [profiles, setProfiles] = useState([]);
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

  const myProfile = profiles.find(
    (profile) => profile.owner_id === ownerId
  );

  const loadProfiles = async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('staff_profiles')
      .select('*')
      .order('last_name', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    setProfiles(data || []);
    setLoading(false);
  };

  useEffect(() => {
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
    if (profile && profile.owner_id !== ownerId) return;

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

      let result;

      if (myProfile) {
        result = await supabase
          .from('staff_profiles')
          .update(profileData)
          .eq('id', myProfile.id)
          .eq('owner_id', ownerId);
      } else {
        result = await supabase
          .from('staff_profiles')
          .insert([{
            ...profileData,
            profile_id: `FILE-${Date.now()}`,
            owner_id: ownerId,
          }]);
      }

      if (result.error) throw result.error;

      await loadProfiles();
      setEditing(false);
      setSelectedProfile(null);
    } catch (saveError) {
      console.error('PROFILE SAVE ERROR:', saveError);
      setError(saveError.message || 'COULD NOT SAVE PROFILE.');
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <div className="terminal-module personnel-module">
        <div className="terminal-label">
          PERSONNEL TERMINAL / DIRECTORY
        </div>
        <h1>PERSONNEL DIRECTORY</h1>
        <div className="module-placeholder">
          ACCESSING EMPLOYEE DATABASE...
        </div>
      </div>
    );
  }

  // First access: the player must create their own profile.
  if (!myProfile && !editing) {
    return (
      <div className="terminal-module personnel-module">
        <div className="terminal-label">
          PERSONNEL TERMINAL / FIRST ACCESS
        </div>

        <div className="personnel-intro">
          <span className="personnel-stamp">NEW EMPLOYEE</span>
          <h1>EMPLOYEE REGISTRATION</h1>
          <p>
            NO PERSONNEL RECORD FOUND.
            PLEASE REGISTER YOUR EMPLOYEE INFORMATION
            TO ACCESS THE DIRECTORY.
          </p>
        </div>

        <button
          className="terminal-submit"
          onClick={() => startEditing()}
        >
          CREATE PERSONNEL FILE →
        </button>

        {error && <div className="access-denied">{error}</div>}

        <button className="report-back-button" onClick={onBack}>
          ← RETURN TO MAIN MENU
        </button>
      </div>
    );
  }

  // Profile creation and editing form.
  if (editing) {
    return (
      <div className="terminal-module personnel-module">
        <div className="terminal-label">
          PERSONNEL TERMINAL / {myProfile ? 'EDIT RECORD' : 'NEW RECORD'}
        </div>

        <h1>{myProfile ? 'EDIT PERSONNEL FILE' : 'NEW EMPLOYEE FILE'}</h1>

        <form className="personnel-form" onSubmit={saveProfile}>
          <div className="personnel-photo-upload">
            {photo ? (
              <img src={URL.createObjectURL(photo)} alt="Selected employee" />
            ) : form.photo_url ? (
              <img src={form.photo_url} alt="Employee portrait" />
            ) : (
              <div className="personnel-photo-empty">
                NO PHOTO
              </div>
            )}

            <label className="personnel-upload-button">
              SELECT PHOTOGRAPH
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setPhoto(event.target.files[0] || null)}
              />
            </label>
            <small>JPG OR PNG · EMPLOYEE PORTRAIT</small>
          </div>

          <div className="personnel-section-heading">
            01 / PERSONAL INFORMATION
          </div>

          <div className="personnel-fields-grid">
            <label>
              FIRST NAME *
              <input
                name="first_name"
                value={form.first_name}
                onChange={updateField}
                required
                maxLength={50}
              />
            </label>

            <label>
              LAST NAME *
              <input
                name="last_name"
                value={form.last_name}
                onChange={updateField}
                required
                maxLength={50}
              />
            </label>

            <label>
              DATE OF BIRTH
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={updateField}
              />
            </label>

            <label>
              BLOOD TYPE
              <select
                name="blood_type"
                value={form.blood_type}
                onChange={updateField}
              >
                <option value="">NOT SPECIFIED</option>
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
            02 / EMPLOYMENT INFORMATION
          </div>

          <div className="personnel-fields-grid">
            <label>
              POSITION
              <select
                name="position"
                value={form.position}
                onChange={updateField}
              >
                <option>Park Ranger</option>
                <option>Senior Park Ranger</option>
                <option>Lookout Tower Operator</option>
                <option>Park Maintenance</option>
                <option>Wildlife Specialist</option>
                <option>Park Manager</option>
                <option>Seasonal Staff</option>
              </select>
            </label>

            <label>
              EMPLOYEE ID
              <input
                value={form.employee_id}
                readOnly
                className="personnel-readonly"
              />
            </label>

            <label>
              EMPLOYMENT DATE
              <input
                type="date"
                name="employment_date"
                value={form.employment_date}
                onChange={updateField}
              />
            </label>

            <label>
              ASSIGNED LOCATION
              <select
                name="assigned_location"
                value={form.assigned_location}
                onChange={updateField}
              >
                <option value="">NOT ASSIGNED</option>
                <option>Lookout Tower 01</option>
                <option>Lookout Tower 02</option>
                <option>Ranger Station</option>
                <option>Park Grounds</option>
                <option>Visitor Services</option>
              </select>
            </label>
          </div>

          <div className="personnel-section-heading">
            03 / ADDITIONAL INFORMATION
          </div>

          <label>
            PERSONNEL NOTES
            <textarea
              name="personal_notes"
              value={form.personal_notes}
              onChange={updateField}
              rows="4"
              maxLength={1000}
              placeholder="ADDITIONAL INFORMATION..."
            />
          </label>

          {error && (
            <div className="access-denied">
              PROFILE ERROR: {error}
            </div>
          )}

          <button
            className="terminal-submit"
            type="submit"
            disabled={saving}
          >
            {saving ? 'SAVING PERSONNEL FILE...' : 'SAVE PERSONNEL FILE →'}
          </button>

          {myProfile && (
            <button
              className="report-back-button"
              type="button"
              onClick={() => setEditing(false)}
            >
              CANCEL
            </button>
          )}
        </form>
      </div>
    );
  }

  // Viewing an employee record.
  if (selectedProfile) {
    const isOwner = selectedProfile.owner_id === ownerId;

    return (
      <div className="terminal-module personnel-module">
        <div className="terminal-label">
          PERSONNEL TERMINAL / EMPLOYEE RECORD
        </div>

        <div className="personnel-record">
          <div className="personnel-record-top">
            <span>SPNP / PERSONNEL DIVISION</span>
            <span className="personnel-stamp">ACTIVE FILE</span>
          </div>

          <div className="personnel-record-main">
            {selectedProfile.photo_url ? (
              <img
                className="personnel-record-photo"
                src={selectedProfile.photo_url}
                alt="Employee portrait"
              />
            ) : (
              <div className="personnel-record-photo personnel-photo-empty">
                NO PHOTO
              </div>
            )}

            <div className="personnel-record-name">
              <small>EMPLOYEE NAME</small>
              <h2>
                {selectedProfile.first_name} {selectedProfile.last_name}
              </h2>
              <span>{selectedProfile.position || 'POSITION NOT LISTED'}</span>
            </div>
          </div>

          <div className="personnel-record-grid">
            <div><small>EMPLOYEE ID</small><strong>{selectedProfile.employee_id}</strong></div>
            <div><small>DATE OF BIRTH</small><strong>{selectedProfile.date_of_birth || 'NOT RECORDED'}</strong></div>
            <div><small>BLOOD TYPE</small><strong>{selectedProfile.blood_type || 'NOT RECORDED'}</strong></div>
            <div><small>EMPLOYMENT DATE</small><strong>{selectedProfile.employment_date || 'NOT RECORDED'}</strong></div>
            <div><small>ASSIGNED LOCATION</small><strong>{selectedProfile.assigned_location || 'NOT ASSIGNED'}</strong></div>
          </div>

          <div className="personnel-record-notes">
            <small>PERSONNEL NOTES</small>
            <p>{selectedProfile.personal_notes || 'NO ADDITIONAL INFORMATION.'}</p>
          </div>

          <div className="personnel-record-footer">
            SPIFfo NATIONAL PARK · INTERNAL PERSONNEL RECORD
          </div>
        </div>

        {isOwner && (
          <button
            className="terminal-submit"
            onClick={() => startEditing(selectedProfile)}
          >
            EDIT MY PERSONNEL FILE →
          </button>
        )}

        <button
          className="report-back-button"
          onClick={() => setSelectedProfile(null)}
        >
          ← BACK TO DIRECTORY
        </button>
      </div>
    );
  }

  // Main directory.
  return (
    <div className="terminal-module personnel-module">
      <div className="terminal-label">
        PERSONNEL TERMINAL / EMPLOYEE DATABASE
      </div>

      <div className="personnel-directory-heading">
        <div>
          <h1>PERSONNEL DIRECTORY</h1>
          <p>AUTHORIZED PARK EMPLOYEES.</p>
        </div>
        <div className="personnel-total">
          <strong>{profiles.length}</strong>
          <span>EMPLOYEES</span>
        </div>
      </div>

      <button
        className="personnel-my-card"
        onClick={() => setSelectedProfile(myProfile)}
      >
        <span>YOUR PERSONNEL FILE</span>
        <strong>{myProfile.first_name} {myProfile.last_name}</strong>
        <small>VIEW MY RECORD →</small>
      </button>

      <div className="personnel-section-heading">
        EMPLOYEE RECORDS / {profiles.length} FILES
      </div>

      <div className="personnel-directory-grid">
        {profiles.map((profile) => (
          <button
            className="personnel-employee-card"
            key={profile.id}
            onClick={() => setSelectedProfile(profile)}
          >
            {profile.photo_url ? (
              <img src={profile.photo_url} alt="" />
            ) : (
              <div className="personnel-card-no-photo">NO PHOTO</div>
            )}

            <div>
              <strong>{profile.first_name} {profile.last_name}</strong>
              <span>{profile.position || 'PARK PERSONNEL'}</span>
              <small>{profile.employee_id}</small>
            </div>

            {profile.owner_id === ownerId && (
              <span className="personnel-own-tag">MY FILE</span>
            )}
          </button>
        ))}
      </div>

      <button
        className="report-back-button"
        onClick={onBack}
      >
        ← RETURN TO MAIN MENU
      </button>
    </div>
  );
}


function LookoutTowers({ onBack }) {
  const towers = [
    {
      number: '01',
      name: 'NORTH RIDGE LOOKOUT',
      location: 'NORTHERN PARK ENTRANCE',
      image: '/images/buildings/lookout-tower-01.jpg',
      description:
        'Located near the main park entrance and ranger station, North Ridge Lookout serves as the primary observation point for the northern section of Spiffo National Park.',
      details:
        'Its relatively accessible location makes it an important post for monitoring visitor activity, nearby trails and the surrounding woodland. Rangers stationed here can maintain regular contact with the main station.',
      features: [
        'Close to the main ranger station',
        'Overlooks the northern entrance area',
        'Convenient access for maintenance',
        'Regular visitor activity nearby',
      ],
    },
    {
      number: '02',
      name: 'LAKESIDE LOOKOUT',
      location: 'EASTERN WOODLANDS',
      image: '/images/buildings/lookout-tower-02.jpg',
      description:
        'Situated deep within the eastern woodland, Lakeside Lookout stands near the shores of the park lake, far from the main entrance and central facilities.',
      details:
        'The tower provides an observation point over the surrounding forest and nearby lake. Due to its remote location, reaching the post requires a longer journey along the woodland trails.',
      features: [
        'Located deep within the forest',
        'Near the park lake',
        'Limited access to central facilities',
        'Overlooks remote woodland areas',
      ],
    },
  ];

  return (
    <div className="terminal-module towers-module">
      <div className="terminal-label">
        PERSONNEL TERMINAL / PARK FACILITIES
      </div>

      <div className="towers-heading">
        <div>
          <span className="towers-eyebrow">FIELD FACILITIES / 1993</span>
          <h1>LOOKOUT TOWERS</h1>
          <p>
            OBSERVATION POSTS LOCATED THROUGHOUT
            SPIFFO NATIONAL PARK.
          </p>
        </div>

        <div className="towers-count">
          <strong>02</strong>
          <span>ACTIVE POSTS</span>
        </div>
      </div>

      <div className="towers-intro">
        <p>
          Spiffo National Park maintains two lookout
          towers for woodland observation and general
          park monitoring. Each post serves a different
          section of the park.
        </p>
      </div>

      <div className="towers-list">
        {towers.map((tower) => (
          <article className="tower-card" key={tower.number}>
            <div className="tower-card-image">
              <img src={tower.image} alt={tower.name} />

              <span className="tower-image-number">
                TOWER {tower.number}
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
                FACILITY INFORMATION
              </div>

              <ul>
                {tower.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              <div className="tower-card-footer">
                <span>SPIFFO NATIONAL PARK</span>
                <span>POST NO. {tower.number}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="towers-notice">
        <strong>RANGER NOTICE</strong>
        <p>
          Personnel assigned to remote observation
          posts should ensure that their equipment
          and communication devices are in working
          condition before departure.
        </p>
      </div>

      <button
        className="report-back-button"
        onClick={onBack}
      >
        ← RETURN TO MAIN MENU
      </button>
    </div>
  );
}

function ServerError({ onBack }) {
  return (
    <div className="server-error">
      <div className="server-error-top">
        SPNP INTERNAL NETWORK
        <span>MAINTENANCE NOTICE 04</span>
      </div>

      <div className="server-error-content">
        <p className="server-error-code">
          ATTENTION — PARK PERSONNEL
        </p>

        <h1>BULLETIN SERVICE UNAVAILABLE</h1>

        <div className="spiffo-maintenance">
          <img
            src="/images/mascot/spiffo-ranger.png"
            alt="Spiffo"
          />

          <div className="spiffo-maintenance-stamp">
            UNDER REPAIR
          </div>
        </div>

        <div className="server-error-details">
          <strong>NOTICE FROM PARK ADMINISTRATION</strong>

          <p>
            The internal bulletin system is temporarily out of service
            following an unfortunate incident involving the main
            communication cables.
          </p>

          <p>
            It appears that Spiffo has taken a particular interest
            in the wiring. Our mascot is currently assisting
            maintenance personnel with the situation.
          </p>

          <p>
            We ask all staff members to remain patient while repairs
            are underway.
          </p>
        </div>

        <p className="spiffo-apology">
          "SPIFFO SAYS: SORRY ABOUT THAT!"
        </p>

        <p className="server-error-note">
          Estimated restoration time: UNKNOWN.
          <br />
          Please check back later.
        </p>

        <button onClick={onBack} className="server-error-button">
          RETURN TO MAIN TERMINAL
        </button>
      </div>

      <div className="server-error-footer">
        SPIFFO NATIONAL PARK — INTERNAL USE ONLY — 1993
      </div>
    </div>
  );
}

function StaffPortal({ onExit }) {
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState(false);
  const [activeModule, setActiveModule] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [infoPopup, setInfoPopup] = useState('');
  const terminalAudio = useRef(null);
  const clickAudio = useRef(null);
  const playSound = (audioRef) => {
    if (!audioRef.current) return;
    audioRef.current.volume = 0.18;
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
  };
  const handleLogin = (event) => {
    event.preventDefault();
    if (password === ACCESS_PASSWORD) {
      setAuthenticated(true); setError(false); setPassword(''); playSound(terminalAudio);
    } else { setError(true); setPassword(''); playSound(clickAudio); }
  };
  const modules = [
    { number: '01', title: 'NEW DUTY REPORT', description: 'Создать новый отчёт о дежурстве', icon: 'notepad.png' },
    { number: '02', title: 'REPORT ARCHIVE', description: 'Архив отчётов рейнджеров', icon: 'folder.png' },
    { number: '03', title: 'LOOKOUT TOWERS', description: 'Сведения о смотровых вышках', icon: 'my-computer.png' },
    { number: '04', title: 'STAFF BULLETIN', description: 'Объявления и архив публикаций', icon: 'notepad.png' },
    { number: '05', title: 'PERSONNEL DIRECTORY', description: 'Каталог сотрудников парка', icon: 'folder.png' },
    { number: '06', title: 'PARK CONTROL', description: 'Управление состоянием объектов парка', icon: 'control-panel.png' },
  ];
  const launch = (module) => { setActiveModule(module); setStartOpen(false); playSound(clickAudio); };
  const desktopIcons = [
    { label: 'My Computer', icon: 'my-computer.png', action: () => setInfoPopup('КОМПЬЮТЕР SPNP-1993\nСистема администрации национального парка Спиффо. Все служебные приложения находятся на рабочем столе.') },
    { label: 'Duty Report', icon: 'notepad.png', module: '01' },
    { label: 'Report Archive', icon: 'folder.png', module: '02' },
    { label: 'Lookout Towers', icon: 'my-computer.png', module: '03' },
    { label: 'Staff Bulletin', icon: 'notepad.png', module: '04' },
    { label: 'Personnel', icon: 'folder.png', module: '05' },
    { label: 'Park Control', icon: 'control-panel.png', module: '06' },
    { label: 'Internet Explorer', icon: 'internet-explorer.png', action: () => setInfoPopup('СЕТЕВОЕ ПОДКЛЮЧЕНИЕ\nВнутренняя сеть SPNP подключена. Внешний доступ не настроен.') },
    { label: 'Calendar', icon: 'calendar.png', action: () => setInfoPopup('КАЛЕНДАРЬ ПАРКА\nРасписание мероприятий будет опубликовано в разделе объявлений.') },
    { label: 'MS-DOS Prompt', icon: 'ms-dos.png', action: () => setInfoPopup('MS-DOS PROMPT\nSPNP> Система готова к работе. Служебные команды недоступны в демонстрационном режиме.') },
    { label: 'Paint', icon: 'paint.png', action: () => setInfoPopup('PAINT\nГрафический редактор пока не подключён к архиву изображений.') },
    { label: 'Printer', icon: 'printer.png', action: () => setInfoPopup('ПРИНТЕР ГОТОВ\nОчередь печати пуста.') },
    { label: 'Recycle Bin', icon: 'recycle-bin.png', action: () => setInfoPopup('Корзина пуста.') },
  ];
  const activeTitle = activeModule?.title || 'SPNP WORKSTATION';

  return (
    <div className="terminal-page win95-page">
      <audio ref={terminalAudio} src="/audio/terminal-open.wav" preload="auto" />
      <audio ref={clickAudio} src="/audio/button-click.wav" preload="auto" />
      {!authenticated ? (
        <div className="win95-login-window">
          <div className="win95-titlebar"><span><img src="/images/desktop/my-computer.png" alt=""/> Spiffo National Park — Personnel Access</span><button onClick={onExit}>×</button></div>
          <div className="win95-login-body">
            <img className="win95-login-mascot" src="/images/mascot/spiffo-ranger.png" alt="Спиффо-рейнджер" />
            <div className="win95-login-copy"><h1>Добро пожаловать!</h1><p>Этот компьютер предназначен для сотрудников Spiffo National Park.</p><form onSubmit={handleLogin}><label htmlFor="access-password">Введите служебный код:</label><input id="access-password" type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError(false); }} placeholder="ACCESS CODE" autoComplete="off" autoFocus/>{error && <p className="win95-error">Неверный код доступа. Попробуйте ещё раз.</p>}<button type="submit">Войти в систему</button></form></div>
          </div>
          <div className="win95-login-foot"><span>SPNP INTERNAL COMPUTER SYSTEM</span><button onClick={onExit}>Отмена</button></div>
        </div>
      ) : (
        <div className="win95-desktop" style={{ backgroundImage: "url('/images/desktop/wallpaper.jpg')" }}>
          <div className="win95-desktop-icons">
            {desktopIcons.map((item) => <button className="win95-desktop-icon" key={item.label} onDoubleClick={() => item.module ? launch(modules.find((module) => module.number === item.module)) : item.action?.()} onClick={() => playSound(clickAudio)}>
              <img src={`/images/desktop/${item.icon}`} alt=""/><span>{item.label}</span>
            </button>)}
          </div>
          <div className="win95-desktop-caption"><strong>SPIFFO NATIONAL PARK</strong><span>ADMINISTRATIVE WORKSTATION · 1993</span></div>
          {activeModule && <div className="win95-app-window">
            <div className="win95-titlebar"><span><img src={`/images/desktop/${activeModule.icon}`} alt=""/> {activeTitle}</span><div><button title="Свернуть" onClick={() => setActiveModule(null)}>_</button><button title="Закрыть" onClick={() => { setActiveModule(null); playSound(clickAudio); }}>×</button></div></div>
            <div className="win95-app-content">
              {activeModule.number === '01' ? <DutyReportForm onBack={() => setActiveModule(null)} />
                : activeModule.number === '02' ? <ReportArchive onBack={() => setActiveModule(null)} />
                : activeModule.number === '03' ? <LookoutTowers onBack={() => setActiveModule(null)} />
                : activeModule.number === '04' ? <StaffBulletin onBack={() => setActiveModule(null)} />
                : activeModule.number === '05' ? <PersonnelDirectory onBack={() => setActiveModule(null)} />
                : <ParkControl onBack={() => setActiveModule(null)} />}
            </div>
          </div>}
          {infoPopup && <div className="win95-info-window"><div className="win95-titlebar"><span>Информация системы</span><button onClick={() => setInfoPopup('')}>×</button></div><p>{infoPopup}</p><button onClick={() => setInfoPopup('')}>OK</button></div>}
          {startOpen && <div className="win95-start-menu"><div className="win95-start-brand">WINDOWS 95 <small>SPNP EDITION</small></div><div className="win95-start-items">{modules.map((module) => <button key={module.number} onClick={() => launch(module)}><img src={`/images/desktop/${module.icon}`} alt=""/><span>{module.title}</span></button>)}<hr/><button onClick={onExit}><img src="/images/desktop/recycle-bin.png" alt=""/><span>Exit to Public Website</span></button></div></div>}
          <div className="win95-taskbar"><button className="win95-start-button" onClick={() => setStartOpen((value) => !value)}><img src="/images/desktop/my-computer.png" alt=""/> Start</button>{activeModule && <button className="win95-task-item" onClick={() => setActiveModule(null)}>{activeModule.title}</button>}<div className="win95-tray"><span>SPNP LAN</span><span>{new Date().toLocaleDateString('ru-RU')}</span><span>09:42 AM</span></div></div>
        </div>
      )}
    </div>
  );
}

export default StaffPortal;

