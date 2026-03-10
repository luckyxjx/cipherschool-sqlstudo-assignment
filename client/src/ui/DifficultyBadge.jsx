export const DifficultyBadge = ({ difficulty }) => (
  <span className={`difficulty-badge difficulty-badge--${difficulty.toLowerCase()}`}>{difficulty}</span>
);
