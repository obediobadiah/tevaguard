import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MdLocalFireDepartment, 
  MdOutlineForest, 
  MdWater, 
  MdPets,
  MdLocationOn,
  MdPhotoCamera,
  MdDeleteOutline,
  MdSend,
  MdArrowBack,
  MdInfo
} from 'react-icons/md';

const ReportForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    location: {
      lat: '',
      lng: '',
      name: ''
    },
    images: [],
    contact: {
      name: '',
      email: '',
      phone: ''
    }
  });

  const [errors, setErrors] = useState({});

  const reportTypes = [
    { id: 'fire', name: 'Forest Fire', icon: <MdLocalFireDepartment className="text-2xl" /> },
    { id: 'deforestation', name: 'Illegal Deforestation', icon: <MdOutlineForest className="text-2xl" /> },
    { id: 'pollution', name: 'Water Pollution', icon: <MdWater className="text-2xl" /> },
    { id: 'poaching', name: 'Wildlife Poaching', icon: <MdPets className="text-2xl" /> }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Handle map click to select location
  // This is currently disabled but will be implemented in future
  // eslint-disable-next-line no-unused-vars
  const handleLocationSelection = (coords) => {
    setFormData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        lat: coords.lat,
        lng: coords.lng
      }
    }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // For demo purposes, we'll just use file info, not actual uploads
    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      preview: URL.createObjectURL(file)
    }));
    
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...newImages]
    }));
  };

  const removeImage = (id) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter(img => img.id !== id)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.type) newErrors.type = 'Please select an incident type';
    if (!formData.description) newErrors.description = 'Please provide a description';
    if (!formData.location.lat || !formData.location.lng) {
      newErrors['location'] = 'Please select a location on the map';
    }
    if (!formData.contact.name) newErrors['contact.name'] = 'Please provide your name';
    
    // Validate email if provided
    if (formData.contact.email && !/\S+@\S+\.\S+/.test(formData.contact.email)) {
      newErrors['contact.email'] = 'Please provide a valid email';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real app, we would send the data to the server here
      // await axios.post('/api/reports', formData);
      
      setSuccess(true);
      
      // Reset form after 3 seconds and redirect
      setTimeout(() => {
        navigate('/reports');
      }, 3000);
      
    } catch (error) {
      console.error('Error submitting report:', error);
      setErrors({ submit: 'Failed to submit report. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-3xl mx-auto p-4 md:p-6">
        <div className="bg-success/10 rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-success text-white rounded-full flex items-center justify-center mx-auto mb-4">
            <MdSend className="text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-success mb-2">Report Submitted Successfully!</h2>
          <p className="text-text mb-6">Thank you for contributing to ecosystem protection. Your report has been received and will be reviewed shortly.</p>
          <p className="text-text-light mb-8">You will be redirected to the reports page automatically...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <button 
          onClick={() => navigate('/reports')}
          className="flex items-center text-primary hover:underline"
        >
          <MdArrowBack className="mr-1" /> Back to Reports
        </button>
        <h1 className="text-2xl font-semibold mt-4 mb-1">Submit Environmental Incident Report</h1>
        <p className="text-text-light">Report environmental threats to help protect our ecosystems</p>
      </div>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
        {/* Info Box */}
        <div className="bg-info/10 rounded p-4 mb-6 flex">
          <MdInfo className="text-info text-xl mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-text mb-1">Your report helps us monitor and protect natural habitats. Please provide as much detail as possible.</p>
            <p className="text-text-light text-sm">All reports are verified before being displayed on the public map.</p>
          </div>
        </div>
        
        {/* Incident Type */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-text-light mb-2">Incident Type*</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {reportTypes.map(type => (
              <button
                type="button"
                key={type.id}
                className={`p-4 rounded-lg flex flex-col items-center justify-center border ${
                  formData.type === type.id 
                    ? 'bg-primary/10 border-primary text-primary' 
                    : 'border-border hover:bg-background'
                }`}
                onClick={() => setFormData(prev => ({ ...prev, type: type.id }))}
              >
                <div className={`mb-2 ${formData.type === type.id ? 'text-primary' : 'text-text-light'}`}>
                  {type.icon}
                </div>
                <span className="text-sm font-medium">{type.name}</span>
              </button>
            ))}
          </div>
          {errors.type && <p className="mt-1 text-sm text-error">{errors.type}</p>}
        </div>
        
        {/* Description */}
        <div className="mb-6">
          <label htmlFor="description" className="block text-sm font-medium text-text-light mb-2">
            Description*
          </label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe what you observed, including any details about the severity and extent of the incident..."
            className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
          ></textarea>
          {errors.description && <p className="mt-1 text-sm text-error">{errors.description}</p>}
        </div>
        
        {/* Location */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-text-light mb-2">
            Location*
          </label>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                name="location.name"
                value={formData.location.name}
                onChange={handleInputChange}
                placeholder="Location name or description"
                className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                name="location.lat"
                value={formData.location.lat}
                onChange={handleInputChange}
                placeholder="Latitude"
                className="w-24 p-3 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <input
                type="text"
                name="location.lng"
                value={formData.location.lng}
                onChange={handleInputChange}
                placeholder="Longitude"
                className="w-24 p-3 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
          <div className="mt-2 flex items-center text-primary text-sm">
            <MdLocationOn className="mr-1" />
            <span>Click on the map to set coordinates (coming soon)</span>
          </div>
          {errors.location && <p className="mt-1 text-sm text-error">{errors.location}</p>}
        </div>
        
        {/* Images */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-text-light mb-2">
            Upload Images (Optional)
          </label>
          <div className="border-2 border-dashed border-border rounded-md p-4 text-center">
            <input
              type="file"
              id="image-upload"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center">
              <MdPhotoCamera className="text-4xl text-text-light mb-2" />
              <span className="text-text-light">Click to upload photos</span>
              <span className="text-xs text-text-light mt-1">JPEG, PNG, up to 10MB each</span>
            </label>
          </div>
          
          {formData.images.length > 0 && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {formData.images.map(image => (
                <div key={image.id} className="relative group">
                  <img 
                    src={image.preview} 
                    alt={image.name} 
                    className="w-full h-24 object-cover rounded border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    className="absolute top-1 right-1 bg-white rounded-full p-1 shadow opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <MdDeleteOutline className="text-error" />
                  </button>
                  <p className="text-xs truncate mt-1">{image.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Contact Information */}
        <div className="mb-6 border-t border-border pt-6">
          <h3 className="text-lg font-medium mb-4">Contact Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-text-light mb-2">
                Your Name*
              </label>
              <input
                id="contact-name"
                type="text"
                name="contact.name"
                value={formData.contact.name}
                onChange={handleInputChange}
                className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors['contact.name'] && <p className="mt-1 text-sm text-error">{errors['contact.name']}</p>}
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-text-light mb-2">
                Email (Optional)
              </label>
              <input
                id="contact-email"
                type="email"
                name="contact.email"
                value={formData.contact.email}
                onChange={handleInputChange}
                className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors['contact.email'] && <p className="mt-1 text-sm text-error">{errors['contact.email']}</p>}
            </div>
            <div className="md:col-span-2">
              <label htmlFor="contact-phone" className="block text-sm font-medium text-text-light mb-2">
                Phone Number (Optional)
              </label>
              <input
                id="contact-phone"
                type="tel"
                name="contact.phone"
                value={formData.contact.phone}
                onChange={handleInputChange}
                className="w-full p-3 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
          <p className="mt-2 text-sm text-text-light">
            Your contact information will not be shared publicly and will only be used to follow up on your report if necessary.
          </p>
        </div>
        
        {errors.submit && (
          <div className="mb-6 p-4 bg-error/10 text-error rounded">
            {errors.submit}
          </div>
        )}
        
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary hover:bg-primary-dark text-white py-3 px-6 rounded-md transition-colors flex items-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span className="mr-2">Submitting...</span>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
              </>
            ) : (
              <>
                <MdSend className="mr-2" />
                Submit Report
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportForm; 