import React from 'react';

const partners = [
  {
    id: 1,
    name: "World Wildlife Fund",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/WWF_logo.svg/150px-WWF_logo.svg.png",
  },
  {
    id: 2,
    name: "Conservation International",
    logo: "https://www.conservation.org/content/style-assets/images/ci-logo-horizontal.png",
  },
  {
    id: 3,
    name: "The Nature Conservancy",
    logo: "https://www.nature.org/content/dam/tnc/nature/en/logos/tnc-logo.svg",
  },
  {
    id: 4,
    name: "Rainforest Alliance",
    logo: "https://www.rainforest-alliance.org/wp-content/uploads/2021/06/rainforest-alliance-logo-header.svg",
  },
  {
    id: 5,
    name: "Greenpeace",
    logo: "https://www.greenpeace.org/static/planet4-international-stateless/2019/07/GP-logo-2019-851x1024.png",
  },
  {
    id: 6,
    name: "Ocean Conservancy",
    logo: "https://oceanconservancy.org/wp-content/uploads/2016/11/OceanConservancy_BLogo_Design.png",
  }
];

const Partners = () => {
  return (
    <section className="py-24 px-[5%] relative">
      {/* Background image with overlay */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-5" 
          style={{backgroundImage: "url('/images/landing/ecosystem-network.jpg')"}}
        ></div>
      </div>
      
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-primary">Trusted by Leading Organizations</h2>
          <p className="text-xl text-text-light max-w-3xl mx-auto">
            TevaGuard powers conservation efforts for organizations around the world
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-10 items-center">
          {partners.map((partner) => (
            <div 
              key={partner.id} 
              className="flex justify-center items-center p-6 grayscale hover:grayscale-0 transition-all duration-300 hover:scale-110"
            >
              <img 
                src={partner.logo} 
                alt={partner.name} 
                className="max-h-16 max-w-full object-contain" 
              />
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-text-light mb-6">Join hundreds of organizations making a difference with TevaGuard</p>
          <a 
            href="#" 
            className="inline-flex items-center text-primary font-medium hover:underline"
          >
            Become a Partner
            <svg className="ml-2 w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd"></path>
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Partners; 