export default function OfflineBanner({ isOnline }) {
  if (isOnline) return null;

  return (
    <div
      className="bg-status-danger text-white text-center py-2 px-4 text-sm font-medium animate-pulse"
      role="alert"
    >
      Vous êtes hors ligne — les modifications seront synchronisées à la reconnexion
    </div>
  );
}
