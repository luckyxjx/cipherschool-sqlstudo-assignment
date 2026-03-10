import { DifficultyBadge } from '../ui/DifficultyBadge';

export const AssignmentListPage = ({ assignments, error, loading, onSelectAssignment }) => (
  <main className="page page--listing">
    <section className="hero">
      <p className="hero__eyebrow">SQL practice</p>
      <h1 className="hero__title">Pick an assignment and start writing queries.</h1>
      <p className="hero__copy">Each task comes with sample tables and a query runner.</p>
    </section>

    <section className="assignment-grid">
      {loading && <div className="empty-state">Loading assignments...</div>}
      {!loading && error && <div className="empty-state empty-state--error">{error}</div>}
      {!loading && !error && assignments.length === 0 && (
        <div className="empty-state">No assignments are available yet.</div>
      )}
      {!loading &&
        !error &&
        assignments.map((assignment) => (
          <article className="assignment-card" key={assignment._id}>
            <div className="assignment-card__topline">
              <DifficultyBadge difficulty={assignment.difficulty} />
            </div>
            <h2 className="assignment-card__title">{assignment.title}</h2>
            <p className="assignment-card__brief">{assignment.brief}</p>
            <p className="assignment-card__description">{assignment.description}</p>
            <button className="button button--primary" onClick={() => onSelectAssignment(assignment._id)} type="button">
              Open assignment
            </button>
          </article>
        ))}
    </section>
  </main>
);
