import styles from './HeroCredentials.module.css';

export function HeroCredentials({ className }: { className: string }) {
  return (
    <a
      className={`${className} ${styles.badge}`}
      href="#export-status"
      aria-label="AEO Certified and Two Star Export House. View trade credentials"
    >
      <span className={styles.credential}>
        <span className={styles.icon} aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" focusable="false">
            <circle cx="16" cy="16" r="12" />
            <circle className={styles.orbit} cx="16" cy="16" r="14.5" />
            <ellipse cx="16" cy="16" rx="5.5" ry="12" />
            <path d="M5 12h22M5 20h22M4 16h24" />
          </svg>
        </span>
        <span>AEO Certified</span>
      </span>
      <span className={styles.divider} aria-hidden="true" />
      <span className={styles.credential}>
        <span className={styles.icon} aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" focusable="false">
            <path className={styles.star} d="m9 8 2.1 4.3 4.8.7-3.5 3.4.8 4.8L9 18.9l-4.2 2.3.8-4.8L2 13l4.9-.7L9 8Z" />
            <path className={styles.star} d="m23 8 2.1 4.3 4.8.7-3.5 3.4.8 4.8-4.2-2.3-4.2 2.3.8-4.8-3.6-3.4 4.9-.7L23 8Z" />
          </svg>
        </span>
        <span>Two Star Export House</span>
      </span>
    </a>
  );
}
