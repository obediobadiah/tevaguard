import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './features.css';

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
    <div className="education-page">
      <div className="education-header">
        <h1>Educational Resources</h1>
        <p>Learn about ecosystems, biodiversity, and conservation</p>
      </div>

      <div className="category-navigation">
        {categories.map(category => (
          <button
            key={category.id}
            className={`category-button ${activeCategory === category.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(category.id)}
          >
            <span className="category-icon">{category.icon}</span>
            <span className="category-label">{category.label}</span>
          </button>
        ))}
      </div>

      <div className="education-content">
        <div className="content-header">
          <h2>{activeContent.title}</h2>
          <p>{activeContent.description}</p>
        </div>

        <div className="content-image">
          <img src={activeContent.image} alt={activeContent.title} />
        </div>

        <div className="articles-section">
          <h3>Articles & Resources</h3>
          <div className="articles-grid">
            {activeContent.articles.map(article => (
              <div key={article.id} className="article-card">
                <h4>{article.title}</h4>
                <p>{article.summary}</p>
                <div className="article-meta">
                  <span className="read-time">{article.readTime} read</span>
                  <Link to={`/education/article/${article.id}`} className="read-more">
                    Read More →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="education-cta">
          <h3>Ready to Take Action?</h3>
          <p>Use your knowledge to help protect ecosystems and biodiversity.</p>
          <div className="cta-buttons">
            <Link to="/reports" className="cta-button">
              Report Threats
            </Link>
            <Link to="/map" className="cta-button secondary">
              Explore Map
            </Link>
          </div>
        </div>
      </div>

      <div className="resources-section">
        <h3>External Resources</h3>
        <div className="resource-links">
          <a href="https://www.iucn.org/" target="_blank" rel="noopener noreferrer" className="resource-link">
            <span className="resource-icon">🌐</span>
            <span className="resource-name">IUCN</span>
          </a>
          <a href="https://www.unep.org/" target="_blank" rel="noopener noreferrer" className="resource-link">
            <span className="resource-icon">🌐</span>
            <span className="resource-name">UNEP</span>
          </a>
          <a href="https://www.worldwildlife.org/" target="_blank" rel="noopener noreferrer" className="resource-link">
            <span className="resource-icon">🌐</span>
            <span className="resource-name">WWF</span>
          </a>
          <a href="https://www.conservation.org/" target="_blank" rel="noopener noreferrer" className="resource-link">
            <span className="resource-icon">🌐</span>
            <span className="resource-name">Conservation International</span>
          </a>
          <a href="https://www.globalforestwatch.org/" target="_blank" rel="noopener noreferrer" className="resource-link">
            <span className="resource-icon">🌐</span>
            <span className="resource-name">Global Forest Watch</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Education; 