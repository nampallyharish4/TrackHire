import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from 'react-bootstrap'; // or use a custom spinner

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  // Wait for auth state to be ready
  if (loading && !hasCheckedAuth) {
    return null; // or a loading spinner
  }

  if (!user) {
    navigate('/login');
    return null;
  }

  return children;
};

export default ProtectedRoute;