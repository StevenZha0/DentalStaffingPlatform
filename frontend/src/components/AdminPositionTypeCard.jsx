// This file is generated with cursor.

import { useNavigate } from 'react-router-dom';

export default function AdminPositionTypeCard({ item }) {
  const navigate = useNavigate();

  return (
    <article
      className="admin-card admin-card-clickable"
      onClick={() => navigate(`/admin/position-types/${item.id}`)}
    >
      <div className="admin-card-row">
        <div className="admin-card-main">
          <h3 className="admin-card-title">{item.name}</h3>
          <span className="admin-card-subtitle">{item.description}</span>
        </div>
        <div className="admin-card-badges">
          <span className={`badge ${item.hidden ? 'badge-warning' : 'badge-success'}`}>
            {item.hidden ? 'Hidden' : 'Visible'}
          </span>
          <span className="badge badge-muted">
            Qualified: {item.num_qualified}
          </span>
        </div>
      </div>
    </article>
  );
}
