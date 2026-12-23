import React from 'react';
import { FiAlertTriangle, FiRefreshCw, FiHome } from 'react-icons/fi';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          aria-live="assertive"
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: '#080B16',
            color: '#FFFFFF',
          }}
        >
          <div
            className="glass-card"
            style={{
              maxWidth: '520px',
              width: '100%',
              padding: '36px 28px',
              textAlign: 'center',
              border: '1px solid rgba(248, 113, 113, 0.35)',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                margin: '0 auto 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(248, 113, 113, 0.14)',
                color: '#F87171',
                fontSize: '1.6rem',
              }}
            >
              <FiAlertTriangle aria-hidden="true" />
            </div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>
              Something went wrong
            </h1>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '0.95rem',
                marginBottom: '22px',
              }}
            >
              {this.state.errorMessage}
            </p>
            <div
              style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn btn-primary"
                onClick={this.handleReload}
              >
                <FiRefreshCw aria-hidden="true" /> Reload Page
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={this.handleGoHome}
              >
                <FiHome aria-hidden="true" /> Go Home
              </button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
