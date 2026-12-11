import s from './ProgressBar.module.css'

function ProgressBar({ count }) {
  if (count === null) return null;
  const seconds = count === 1 ? 'секунду' : count >= 2 && count <= 4 ? 'секунды' : 'секунд';

  return (
    <div className={s.barContainer} role="status" aria-live="polite">
      <progress
        className={s.barProgress}
        aria-label="Обратный отсчёт до вывода изменений"
        value={10 - count}
        max="10"
      />
      <span className={s.barText}>
        Отправка данных через {count} {seconds}
      </span>
    </div>
  )
}

export default ProgressBar
