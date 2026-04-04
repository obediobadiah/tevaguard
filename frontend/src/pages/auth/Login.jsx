import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useTranslation } from 'react-i18next';
import { MdLock, MdLogin, MdPerson } from 'react-icons/md';

const Login = () => {
  const { t } = useTranslation();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login(usernameOrEmail, password);

      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || t('login.error_default'));
      }
    } catch (err) {
      setError(t('login.error_unexpected'));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-primary py-6 px-8 text-center">
          <div className="flex justify-center mb-2">
            <img src="/images/tevaguard-logo-white.svg" alt="TevaGuard Logo" className="h-10 mr-3" />
          </div>
          <h2 className="text-2xl font-bold text-white uppercase">TEVAGUARD</h2>
          <p className="text-primary-light mt-1">{t('login.subtitle')}</p>
        </div>

        <div className="p-8">
          <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">{t('login.title')}</h1>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="usernameOrEmail">
                {t('login.username_label')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MdPerson className="text-gray-500" />
                </div>
                <input
                  id="usernameOrEmail"
                  type="text"
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder={t('login.username_placeholder')}
                  required
                />
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between">
                <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="password">
                  {t('login.password_label')}
                </label>
                <Link to="/forgot-password" className="text-sm text-primary hover:text-primary-dark">
                  {t('login.forgot_password')}
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MdLock className="text-gray-500" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary-dark text-white font-medium py-2 px-4 rounded-md transition-colors duration-300 flex items-center justify-center"
            >
              {isLoading ? (
                <span className="inline-block h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
              ) : (
                <MdLogin className="mr-2" />
              )}
              {isLoading ? t('login.signing_in') : t('login.submit')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {t('login.no_account')}{' '}
              <Link to="/register" className="text-primary hover:text-primary-dark font-medium">
                {t('login.sign_up')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;