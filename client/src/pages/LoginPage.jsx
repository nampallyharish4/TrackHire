import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Form, Button, Alert, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login, error } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      await login(formData);
      navigate('/dashboard');
    } catch (error) {
      setErrors({ email: 'Invalid email or password' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center">
      <div className="row w-100">
        <div className="col-md-6 col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body p-5">
              <h3 className="card-title mb-4 text-center">Welcome Back</h3>

              {error && <Alert variant="danger">{error.message}</Alert>}

              {Object.keys(errors).length > 0 && (
                <div className="mb-3">
                  {Object.values(errors).map((msg) => (
                    <p key={msg} className="text-danger small">{msg}</p>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="pt-3">
                <InputGroup className="mb-3">
                  <InputGroup.Prepend>
                    <InputGroup.Text>email</InputGroup.Text>
                  </InputGroup.Prepend>
                  <InputGroup.Control
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </InputGroup>

                <InputGroup className="mb-4">
                  <InputGroup.Prepend>
                    <InputGroup.Text>password</InputGroup.Text>
                  </InputGroup.Prepend>
                  <InputGroup.Control
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </InputGroup>

                <Button type="submit" disabled={isLoading} className="w-100">
                  {isLoading ? 'Logging in...' : 'Login'}
                </Button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-4">
          {/* Placeholder for illustration */}
          <div className="p-5 border-start border-primary border-3 bg-light">
            <h4 className="fs-4 fw-bold">TrackHire</h4>
            <p className="mb-0">
              Track your job applications in one place. Sign in to get started or
              <a href="/register" className="text-primary fw-bold">register</a> for an account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;