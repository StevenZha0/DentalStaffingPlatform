// This file is generated with cursor.

export default function PathCard({ title, description, actionLabel, onAction }) {
  return (
    <article className="path-card">
      <h3>{title}</h3>
      <p>{description}</p>
      <button type="button" className="btn btn-secondary" onClick={onAction}>
        {actionLabel}
      </button>
    </article>
  )
}
