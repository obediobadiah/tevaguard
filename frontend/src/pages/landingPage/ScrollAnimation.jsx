import { useEffect } from 'react';

// A simple implementation of scroll-triggered animations
const ScrollAnimation = () => {
  useEffect(() => {
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    const checkScroll = () => {
      const triggerBottom = window.innerHeight * 0.9;

      animatedElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;

        if (elementTop < triggerBottom) {
          element.classList.add('animate-active');
        }
      });
    };

    // Initial check on load
    checkScroll();

    // Add scroll event listener
    window.addEventListener('scroll', checkScroll);

    // Cleanup
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  useEffect(() => {
    // Add style tag for animations that can't be easily done with Tailwind
    const style = document.createElement('style');
    style.textContent = `
      .animate-on-scroll {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1), transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
        will-change: opacity, transform;
      }
      
      .animate-active {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }
      
      .bg-pattern-dots {
        background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
        background-size: 20px 20px;
      }

      .animate-visible {
        animation: premiumReveal 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      @keyframes premiumReveal {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // This component doesn't render anything visually
  return null;
};

export default ScrollAnimation; 