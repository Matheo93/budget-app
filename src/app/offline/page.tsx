"use client";

import { WifiOff, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 rounded-full bg-card flex items-center justify-center mx-auto mb-6">
          <WifiOff className="w-10 h-10 text-muted" />
        </div>

        <h1 className="text-2xl font-bold mb-2">Hors ligne</h1>

        <p className="text-muted mb-6">
          Vous n&apos;êtes pas connecté à Internet. Vos données sont sauvegardées
          localement et seront synchronisées dès que vous serez de retour en
          ligne.
        </p>

        <div className="bg-card rounded-xl p-4 mb-6">
          <p className="text-sm text-accent font-medium">
            Ka$h fonctionne hors ligne
          </p>
          <p className="text-xs text-muted mt-1">
            Vos dépenses sont stockées sur votre appareil
          </p>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-accent
            hover:bg-accent/90 text-background font-medium rounded-xl transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Réessayer
        </button>
      </div>
    </div>
  );
}
