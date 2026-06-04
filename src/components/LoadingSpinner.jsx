import './LoadingSpinner.css';

export default function LoadingSpinner({ fullScreen = false }) {
  const spinner = (
    <div className="loading-spinner">
      <div className="spinner-circle"></div>
      <p className="spinner-text">Loading...</p>
    </div>
  );

  if (fullScreen) {
    return <div className="loading-spinner-fullscreen">{spinner}</div>;
  }

  return spinner;
}