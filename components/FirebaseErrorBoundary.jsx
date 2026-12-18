'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';

export default class FirebaseErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado no painel administrativo.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cinza-escuro flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-light-surface rounded-md border border-light-outline-variant/40 p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center gap-2 text-light-error">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h2 className="font-headline text-title-lg">
                Erro de Acesso ou Ligação Firebase
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-secondary cursor-pointer self-start"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
