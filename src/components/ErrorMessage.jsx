import './ErrorMessage.css';

export default function ErrorMessage({ 
  message, 
  onRetry, 
  fullScreen = false 
}) {
  const errorContent = (
    <div className="error-message">
      <div className="error-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>
      <h3 className="error-title">Oops! Terjadi Kesalahan</h3>
      <p className="error-description">{message || 'Terjadi kesalahan saat memuat data. Silakan coba lagi.'}</p>
      {onRetry && (
        <button className="btn-retry" onClick={onRetry}>
          Coba Lagi
        </button>
      )}
    </div>
  );

  if (fullScreen) {
    return <div className="error-message-fullscreen">{errorContent}</div>;
  }

  return errorContent;
}