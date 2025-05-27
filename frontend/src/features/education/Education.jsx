import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Education = () => {
  const [activeCategory, setActiveCategory] = useState('biodiversity');

  const categories = [
    { id: 'biodiversity', label: 'Biodiversity', icon: '🌱' },
    { id: 'ecosystems', label: 'Ecosystems', icon: '🌍' },
    { id: 'threats', label: 'Threats', icon: '⚠️' },
    { id: 'conservation', label: 'Conservation', icon: '🛡️' },
    { id: 'getInvolved', label: 'Get Involved', icon: '🤝' }
  ];

  // Mock educational content
  const educationalContent = {
    biodiversity: {
      title: 'Biodiversity',
      description: 'Biodiversity is the variety of life on Earth, including the diversity within species, between species, and of ecosystems.',
      image: 'https://via.placeholder.com/800x400?text=Biodiversity',
      articles: [
        {
          id: 1,
          title: 'Why Biodiversity Matters',
          summary: 'Biodiversity provides essential ecosystem services and supports all life on Earth.',
          readTime: '5 min'
        },
        {
          id: 2,
          title: 'Hotspots of Biodiversity',
          summary: 'Explore the world\'s most biodiverse regions and why they\'re critical for conservation.',
          readTime: '8 min'
        },
        {
          id: 3,
          title: 'Measuring Biodiversity',
          summary: 'How scientists quantify and monitor biodiversity across different ecosystems.',
          readTime: '6 min'
        }
      ]
    },
    ecosystems: {
      title: 'Ecosystems',
      description: 'Ecosystems are communities of living organisms interacting with each other and their physical environment.',
      image: 'https://via.placeholder.com/800x400?text=Ecosystems',
      articles: [
        {
          id: 4,
          title: 'Forest Ecosystems',
          summary: 'The structure, function, and importance of forest ecosystems worldwide.',
          readTime: '7 min'
        },
        {
          id: 5,
          title: 'Freshwater Ecosystems',
          summary: 'Rivers, lakes, and wetlands: critical resources under threat.',
          readTime: '6 min'
        },
        {
          id: 6,
          title: 'Ecosystem Services',
          summary: 'How healthy ecosystems provide essential services for human wellbeing.',
          readTime: '9 min'
        }
      ]
    },
    threats: {
      title: 'Environmental Threats',
      description: 'Human activities and natural processes that threaten ecosystem health and biodiversity.',
      image: 'https://via.placeholder.com/800x400?text=Environmental+Threats',
      articles: [
        {
          id: 7,
          title: 'Deforestation: Causes and Impacts',
          summary: 'How forest loss affects biodiversity, climate, and human communities.',
          readTime: '8 min'
        },
        {
          id: 8,
          title: 'Climate Change and Ecosystems',
          summary: 'How rising temperatures and changing precipitation patterns affect wildlife and habitats.',
          readTime: '10 min'
        },
        {
          id: 9,
          title: 'Pollution in Natural Systems',
          summary: 'Types of pollution and their effects on ecosystem health.',
          readTime: '7 min'
        }
      ]
    },
    conservation: {
      title: 'Conservation Strategies',
      description: 'Approaches to protecting and restoring ecosystems and biodiversity.',
      image: 'https://via.placeholder.com/800x400?text=Conservation',
      articles: [
        {
          id: 10,
          title: 'Protected Areas',
          summary: 'The role of parks, reserves, and other protected areas in conservation.',
          readTime: '6 min'
        },
        {
          id: 11,
          title: 'Community-Based Conservation',
          summary: 'How local communities can lead effective conservation efforts.',
          readTime: '9 min'
        },
        {
          id: 12,
          title: 'Restoration Ecology',
          summary: 'Principles and practices for restoring damaged ecosystems.',
          readTime: '8 min'
        }
      ]
    },
    getInvolved: {
      title: 'Get Involved',
      description: 'Ways to contribute to ecosystem protection and biodiversity conservation.',
      image: 'https://via.placeholder.com/800x400?text=Get+Involved',
      articles: [
        {
          id: 13,
          title: 'Citizen Science',
          summary: 'How anyone can contribute to scientific research and monitoring.',
          readTime: '5 min'
        },
        {
          id: 14,
          title: 'Sustainable Lifestyle Choices',
          summary: 'Personal actions that can reduce your environmental footprint.',
          readTime: '7 min'
        },
        {
          id: 15,
          title: 'Advocacy and Policy',
          summary: 'How to advocate for stronger environmental protection policies.',
          readTime: '8 min'
        }
      ]
    }
  };

  const activeContent = educationalContent[activeCategory];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">Educational Resources</h1>
        <p className="text-lg text-gray-600">Learn about ecosystems, biodiversity, and conservation</p>
      </div>

      <div className="flex flex-wrap gap-2 justify-center mb-10">
        {categories.map(category => (
          <button
            key={category.id}
            className={`px-4 py-2 rounded-full flex items-center transition-all duration-300 ${
              activeCategory === category.id 
                ? 'bg-primary text-white shadow-md' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => setActiveCategory(category.id)}
          >
            <span className="mr-2 text-lg">{category.icon}</span>
            <span className="font-medium">{category.label}</span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-10">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-primary mb-2">{activeContent.title}</h2>
          <p className="text-gray-600">{activeContent.description}</p>
        </div>

        <div className="mb-8">
          <img 
            src={activeContent.image} 
            alt={activeContent.title} 
            className="w-full h-64 object-cover rounded-lg"
          />
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Articles & Resources</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeContent.articles.map(article => (
              <div key={article.id} className="bg-gray-50 p-5 rounded-lg hover:shadow-md transition-shadow duration-300">
                <h4 className="text-lg font-semibold mb-2 text-primary">{article.title}</h4>
                <p className="text-gray-600 mb-4">{article.summary}</p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">{article.readTime} read</span>
                  <Link to={`/education/article/${article.id}`} className="text-secondary hover:text-secondary-dark font-medium text-sm">
                    Read More →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-2 text-gray-800">Ready to Take Action?</h3>
          <p className="text-gray-600 mb-4">Use your knowledge to help protect ecosystems and biodiversity.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/reports" className="bg-primary text-white py-2 px-4 rounded-md hover:bg-primary-dark transition-colors duration-300">
              Report Threats
            </Link>
            <Link to="/map" className="bg-white text-primary border border-primary py-2 px-4 rounded-md hover:bg-primary/10 transition-colors duration-300">
              Explore Map
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">External Resources</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <a href="https://www.iucn.org/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <span className="text-2xl mb-2">🌐</span>
            <span className="text-sm text-center font-medium text-gray-700">IUCN</span>
          </a>
          <a href="https://www.unep.org/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <span className="text-2xl mb-2">🌐</span>
            <span className="text-sm text-center font-medium text-gray-700">UNEP</span>
          </a>
          <a href="https://www.worldwildlife.org/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <span className="text-2xl mb-2">🌐</span>
            <span className="text-sm text-center font-medium text-gray-700">WWF</span>
          </a>
          <a href="https://www.conservation.org/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <span className="text-2xl mb-2">🌐</span>
            <span className="text-sm text-center font-medium text-gray-700">Conservation International</span>
          </a>
          <a href="https://www.globalforestwatch.org/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <span className="text-2xl mb-2">🌐</span>
            <span className="text-sm text-center font-medium text-gray-700">Global Forest Watch</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Education; 