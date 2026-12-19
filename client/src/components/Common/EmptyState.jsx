export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h3 style={{ color: 'var(--text)', marginBottom: 6 }}>{title}</h3>
      <p style={{ marginBottom: action ? 14 : 0, fontSize: '0.88rem' }}>{description}</p>
      {action}
    </div>
  );
}
