import { Component } from 'react';
import Button from '../ui/Button';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary:', error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-bg-light p-6">
          <div className="text-center max-w-md">
            <div className="text-6xl mb-4" aria-hidden="true">😵</div>
            <h1 className="text-2xl font-display font-bold text-gray-900 mb-2">
              Oops ! Quelque chose s'est mal passé
            </h1>
            <p className="text-gray-600 mb-6">
              Une erreur inattendue s'est produite. Rechargez la page pour continuer.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <pre className="text-left text-xs bg-gray-100 p-3 rounded mb-4 overflow-auto max-h-32">
                {this.state.error.message}
              </pre>
            )}
            <Button onClick={() => window.location.reload()} size="lg">
              Recharger la page
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
