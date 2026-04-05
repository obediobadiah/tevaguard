import React from 'react';
import {
  MdChevronRight,
} from 'react-icons/md';
import { useTranslation } from 'react-i18next';

const Partners = () => {
  const { t } = useTranslation();

  const partners = [
    {
      id: 1,
      name: t('landing.partner1_name'),
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/WWF_logo.svg/150px-WWF_logo.svg.png",
    },
    {
      id: 2,
      name: t('landing.partner2_name'),
      logo: "https://www.conservation.org/content/style-assets/images/ci-logo-horizontal.png",
    },
    {
      id: 3,
      name: t('landing.partner3_name'),
      logo: "https://www.nature.org/content/dam/tnc/nature/en/logos/tnc-logo.svg",
    },
    {
      id: 4,
      name: t('landing.partner4_name'),
      logo: "https://www.rainforest-alliance.org/wp-content/uploads/2021/06/rainforest-alliance-logo-header.svg",
    },
    {
      id: 5,
      name: t('landing.partner5_name'),
      logo: "https://www.greenpeace.org/static/planet4-international-stateless/2019/07/GP-logo-2019-851x1024.png",
    },
    {
      id: 6,
      name: t('landing.partner6_name'),
      logo: "https://oceanconservancy.org/wp-content/uploads/2016/11/OceanConservancy_BLogo_Design.png",
    }
  ];
  return (
    <section className="py-48 px-[8%] relative bg-white overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-[40%] h-[40%] bg-primary/5 rounded-full blur-[140px] -ml-[20%] -mt-[10%] opacity-50"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-32 animate-on-scroll">
          <div className="flex items-center justify-center gap-3 mb-6 opacity-60">
            <div className="w-1.5 h-4 bg-primary rounded-full"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-foreground italic">{t('landing.partners_badge')}</span>
          </div>
          <h2 className="text-5xl md:text-8xl font-black mb-8 text-foreground font-display tracking-tight uppercase leading-none">{t('landing.partners_title_line1')} <span className="text-primary italic">{t('landing.partners_title_line2')}</span></h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed italic opacity-70">
            {t('landing.partners_subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-16 items-center">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="group relative flex justify-center items-center p-8 transition-all duration-700 hover:scale-110"
            >
              <div className="absolute inset-0 bg-primary/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
              <img
                src={partner.logo}
                alt={partner.name}
                className="max-h-12 max-w-full object-contain grayscale opacity-30 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 relative z-10"
              />
            </div>
          ))}
        </div>

        <div className="mt-32 text-center animate-on-scroll">
          <button className="px-10 py-5 rounded-2xl bg-slate-900 text-white hover:bg-primary transition-all shadow-2xl active:scale-95 text-[11px] font-black uppercase tracking-[0.3em] flex items-center gap-3 mx-auto">
            {t('landing.partners_button')}
            <MdChevronRight className="text-xl" />
          </button>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-8 opacity-40 italic">{t('landing.partners_priority')}</p>
        </div>
      </div>
    </section>
  );
};

export default Partners; 