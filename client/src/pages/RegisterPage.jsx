import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Form, Button, Alert, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      await register(formData);
      navigate('/login');
    } catch (error) {
      setErrors({ name: error.message || 'Registration failed', email: error.message || 'Registration failed', password: error.message || 'Registration failed' });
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
              <h3 className="card-title mb-4 text-center">Create Account</h3>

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
                    <InputGroup.Text>name</InputGroup.Text>
                  </InputGroup.Prepend>
                  <InputGroup.Control
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </InputGroup>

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
                  {isLoading ? 'Creating account...' : 'Register'}
                </Button>
              </form>

              <div className="mt-3 text-center">
                <p className="mb-0">
                  Already have an account? <a href="/login" className="text-primary fw-bold">Login</a>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-4">
          {/* Placeholder for illustration */}
          <div className="p-5 border-start border-primary border-3 bg-light">
            <h4 className="fs-4 fw-bold">TrackHire</h4>
            <p className="mb-0">
              Track your job applications in one place. Sign up to get started or
              <a href="/login" className="text-primary fw-bold">login</a> for an account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;