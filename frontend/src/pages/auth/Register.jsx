import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useTranslation } from 'react-i18next';
import { MdEmail, MdLock, MdPerson, MdAppRegistration } from 'react-icons/md';
import { geographyAPI } from '../../utils/api';

const Register = () => {
  const { t } = useTranslation();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [receiveUpdates, setReceiveUpdates] = useState(false);
  const [sector, setSector] = useState('No Affiliation');
  const [jobTitle, setJobTitle] = useState('');
  const [organization, setOrganization] = useState('');

  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [provinces, setProvinces] = useState([]);
  const [stateProvince, setStateProvince] = useState('');

  const [reason, setReason] = useState(''); // "What area are you most interested in?"
  const [topicsInterested, setTopicsInterested] = useState([]);
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [usageType, setUsageType] = useState('');
  const [testFeatures, setTestFeatures] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const getTranslated = (val, langCode = window?.localStorage?.getItem('i18nextLng')?.split('-')[0] || 'en') => {
    if (!val || val === 'null' || val === 'undefined') return '';
    if (typeof val === 'string') {
      if (val === '{"en": "", "fr": ""}' || val === '{"en":"","fr":""}') return '';
      try {
        const parsed = JSON.parse(val);
        if (!parsed) return '';
        if (typeof parsed === 'object') {
          const translated = parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
          return (translated && translated.trim && translated.trim() !== '') ? translated : '';
        }
        return parsed;
      } catch (e) {
        return val.trim() !== '' ? val : '';
      }
    }
    if (typeof val === 'object') {
      const translated = val[langCode] || val['en'] || Object.values(val)[0];
      return (translated && translated.trim && translated.trim() !== '') ? translated : '';
    }
    return val;
  };

  // Fetch active African countries for the dropdown
  React.useEffect(() => {
    geographyAPI.getCountries(true)
      .then(res => setCountries(res.data))
      .catch(err => console.error('Error fetching countries:', err));
  }, []);

  // Fetch provinces when country changes
  React.useEffect(() => {
    if (selectedCountry) {
      geographyAPI.getProvinces(selectedCountry)
        .then(res => {
          setProvinces(res.data);
          setStateProvince(''); // Reset selected province when country changes
        })
        .catch(err => console.error('Error fetching provinces:', err));
    } else {
      setProvinces([]);
      setStateProvince('');
    }
  }, [selectedCountry]);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleTopicChange = (topic) => {
    setTopicsInterested(prev =>
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      return setError(t('registration.password_mismatch', 'Passwords do not match'));
    }

    setIsLoading(true);

    try {
      const registerResult = await register({
        first_name: firstName,
        last_name: lastName,
        username,
        email,
        full_name: `${firstName} ${lastName}`,
        receive_updates: receiveUpdates,
        sector,
        job_title: jobTitle,
        organization,
        country_id: selectedCountry ? parseInt(selectedCountry, 10) : null,
        state_province: stateProvince,
        reason,
        topics_interested: topicsInterested,
        preferred_language: preferredLanguage,
        usage_type: usageType,
        test_features: testFeatures,
        password,
      });

      if (registerResult.success) {
        setIsSuccess(true);
      } else {
        setError(registerResult.error || t('registration.error', 'Failed to create an account. Please try again.'));
      }
    } catch (err) {
      setError(t('common.error'));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const topicOptions = [
    { id: "fire", label: t('registration.topics.fire') },
    { id: "mining", label: t('registration.topics.mining') },
    { id: "deforestation", label: t('registration.topics.deforestation') },
    { id: "pollution", label: t('registration.topics.pollution') },
    { id: "inland_fishing", label: t('registration.topics.inland_fishing') },
    { id: "coastal_fishing", label: t('registration.topics.coastal_fishing') }
  ];

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-primary py-6 px-8 text-center">
          <div className="flex justify-center mb-2">
            <img src="/images/tevaguard-logo-white.svg" alt="TevaGuard Logo" className="h-10 mr-3" />
          </div>
          <h2 className="text-2xl font-bold text-white uppercase">{t('registration.subtitle')}</h2>
          <p className="text-primary-light mt-1">Nature Monitoring Platform</p>
        </div>

        <div className="p-8">
          {isSuccess ? (
            <div className="text-center py-10 space-y-8 animate-visible">
              <div className="w-24 h-24 bg-success/10 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <MdAppRegistration className="text-5xl text-success animate-pulse" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-black uppercase tracking-tight text-gray-800">{t('registration.received_title')}</h2>
                <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
                  {t('registration.received_msg')}
                </p>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-sm italic text-slate-500">
                  {t('registration.approval_notice')}
                </div>
              </div>
              <div className="pt-4">
                <button
                  onClick={() => navigate('/login')}
                  className="px-12 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 active:scale-95 transition-all"
                >
                  {t('registration.go_to_login')}
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-center mb-2 text-gray-800">{t('registration.create_profile')}</h1>
              <p className="text-sm text-center text-gray-600 mb-8">
                {t('registration.privacy_notice')}
              </p>

              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">

                {/* -- Basic Profile -- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.first_name')}</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MdPerson className="text-gray-500" />
                      </div>
                      <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder={t('common.first_name')} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.last_name')} *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MdPerson className="text-gray-500" />
                      </div>
                      <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder={t('common.last_name')} required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.username')} *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MdPerson className="text-gray-500" />
                      </div>
                      <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder="johndoe" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.email')} *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MdEmail className="text-gray-500" />
                      </div>
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder="you@example.com" required />
                    </div>
                  </div>
                </div>

                <div className="flex items-start">
                  <input type="checkbox" id="updates" checked={receiveUpdates} onChange={(e) => setReceiveUpdates(e.target.checked)} className="mt-1 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded" />
                  <label htmlFor="updates" className="ml-2 block text-sm text-gray-700">
                    {t('registration.receive_updates')}
                  </label>
                </div>

                {/* -- Professional Details -- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.sector', 'Sector')} *</label>
                    <input type="text" value={sector} onChange={(e) => setSector(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. NGO, Government" required />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.job_title', 'Job Title')}</label>
                    <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Analyst" />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.organization')} *</label>
                    <input type="text" value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Organization" required />
                  </div>
                </div>

                {/* -- Location Details -- */}
                <div>
                  <h3 className="text-lg font-medium text-gray-800 mb-4 border-b pb-2">{t('registration.location_title')}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.country')} *</label>
                      <select value={selectedCountry} onChange={(e) => setSelectedCountry(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" required>
                        <option value="">Select country</option>
                        {countries.map(c => (
                          <option key={c.id} value={c.id}>{getTranslated(c.name)}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.province', 'Province')}</label>
                      <select
                        value={stateProvince}
                        onChange={(e) => setStateProvince(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                        disabled={!selectedCountry || provinces.length === 0}
                      >
                        <option value="">{provinces.length > 0 ? "Select province" : "Select a country first"}</option>
                        {provinces.map(p => (
                          <option key={p.id} value={p.name}>{getTranslated(p.name)}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* -- Interests -- */}
                <div>
                  <h3 className="text-lg font-medium text-gray-800 mb-4 border-b pb-2">{t('registration.area_interested')}</h3>
                  <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary mb-6" placeholder="Specific regions, ecosystems, etc." />

                  <label className="block text-gray-700 text-sm font-medium mb-3">{t('registration.topics_interested')} *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {topicOptions.map(topic => (
                      <div key={topic.id} className="flex items-center">
                        <input type="checkbox" id={`topic-${topic.id}`} checked={topicsInterested.includes(topic.id)} onChange={() => handleTopicChange(topic.id)} className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded" />
                        <label htmlFor={`topic-${topic.id}`} className="ml-2 text-sm text-gray-700">{topic.label}</label>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">{t('registration.preferred_language')}</label>
                      <p className="text-xs text-gray-500 mb-2">{t('registration.lang_notice')}</p>
                      <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary">
                        <option value="English">English</option>
                        <option value="French">French</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">{t('registration.how_to_use')} *</label>
                      <select value={usageType} onChange={(e) => setUsageType(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" required>
                        <option value="">Select option</option>
                        <option value="Stop illegal activities">Stop illegal activities</option>
                        <option value="Plan field visits and checks">Plan field visits and checks</option>
                        <option value="Monitor protected areas">Monitor protected areas</option>
                        <option value="Gather evidence">Gather evidence</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* -- Security Details -- */}
                <div>
                  <h3 className="text-lg font-medium text-gray-800 mb-4 border-b pb-2">{t('registration.security_title')}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.password')} *</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MdLock className="text-gray-500" />
                        </div>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder="••••••••" required minLength={8} />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{t('registration.password_hint')}</p>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">{t('common.confirm_password', 'Confirm Password')} *</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MdLock className="text-gray-500" />
                        </div>
                        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder="••••••••" required />
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary hover:bg-primary-dark text-white font-medium py-3 px-4 rounded-md transition-colors duration-300 flex items-center justify-center text-lg mt-4"
                >
                  {isLoading ? (
                    <span className="inline-block h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                  ) : (
                    <MdAppRegistration className="mr-2" />
                  )}
                  {t('registration.create_account')}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-gray-600">
                  {t('registration.already_have')}{' '}
                  <Link to="/login" className="text-primary hover:text-primary-dark font-medium">
                    {t('registration.sign_in')}
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;