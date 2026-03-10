import { useEffect, useState } from 'react';
import { fetchAssignmentById, fetchAssignments } from './services/api';
import { AssignmentAttemptPage } from './pages/AssignmentAttemptPage';
import { AssignmentListPage } from './pages/AssignmentListPage';

const App = () => {
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAssignments = async () => {
      try {
        setLoading(true);
        const data = await fetchAssignments();
        setAssignments(data.assignments);
        setError('');
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    };

    loadAssignments();
  }, []);

  const openAssignment = async (assignmentId) => {
    try {
      setLoading(true);
      const data = await fetchAssignmentById(assignmentId);
      setSelectedAssignment(data.assignment);
      setProgress(data.progress);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  if (selectedAssignment) {
    return (
      <AssignmentAttemptPage
        assignment={selectedAssignment}
        initialProgress={progress}
        onBack={() => setSelectedAssignment(null)}
      />
    );
  }

  return (
    <AssignmentListPage
      assignments={assignments}
      error={error}
      loading={loading}
      onSelectAssignment={openAssignment}
    />
  );
};

export default App;
