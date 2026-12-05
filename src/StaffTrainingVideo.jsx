import { useRef, useState } from 'react';

export default function StaffTrainingVideo({ onBack }) {
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);
  return <div className="terminal-module staff-video-module">
    <div className="terminal-label">СЛУЖЕБНЫЙ ТЕРМИНАЛ / МЕДИА / КАССЕТА № 02</div>
    <h1>ВВОДНЫЙ КУРС ДЛЯ СОТРУДНИКОВ</h1>
    <p>Учебная запись Spiffo National Park. Перед просмотром убедитесь, что звук включён.</p>
    <div className="staff-video-frame">
      <video ref={videoRef} controls preload="metadata" playsInline onError={() => setFailed(true)}>
        <source src="/videos/employee-training.mp4" type="video/mp4" />
        Ваш браузер не поддерживает воспроизведение видео.
      </video>
      {failed && <div className="staff-video-error">НЕ УДАЛОСЬ ОТКРЫТЬ КАССЕТУ. ПРОВЕРЬТЕ НАЛИЧИЕ ФАЙЛА employee-training.mp4.</div>}
    </div>
    <div className="staff-video-instructions"><strong>ПАМЯТКА ПЕРЕД ПРОСМОТРОМ</strong><ul><li>Просмотрите запись до конца.</li><li>Обратите внимание на порядок проверки оборудования и заполнения журнала.</li><li>После просмотра обратитесь к старшему рейнджеру, если остались вопросы.</li></ul></div>
    <button className="report-back-button" onClick={onBack}>← ВЕРНУТЬСЯ НА РАБОЧИЙ СТОЛ</button>
  </div>;
}
