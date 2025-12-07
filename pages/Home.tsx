
import React, { useState, useEffect } from 'react';
import { Hero } from '../components/Hero';
import { submitContact, getSession, getServices, getPortfolio } from '../services/mockBackend';
import * as Icons from 'lucide-react';
import { 
  BarChart, Search, PenTool, Zap, CheckCircle, Mail, ExternalLink, Loader2, ArrowUpRight, ServerOff
} from 'lucide-react';
import { Plan, Service, PortfolioItem } from '../types';
import { PaymentModal } from '../components/PaymentModal';
import { useNavigate } from 'react-router-dom';
import { ClientsTicker } from '../components/ClientsTicker';

// Dynamic Icon Component
const DynamicIcon = ({ name, size = 24 }: { name: string, size?: number }) => {
  // @ts-ignore
  const IconComponent = Icons[name];
  if (!IconComponent) return <Zap size={size} />;
  return <IconComponent size={size} />;
};

const ServiceCard: React.FC<{ service: Service }> = ({ service }) => (
  <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl hover:border-primary/50 transition duration-300 group">
    <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors text-primary">
      <DynamicIcon name={service.icon} size={24} />
    </div>
    <h3 className="text-xl font-bold text-white mb-2">{service.title}</h3>
    <p className="text-slate-400">{service.description}</p>
  </div>
);

const PLANS: Plan[] = [
  { id: 'starter', name: 'Starter', price: 49, tier: 'STARTER', features: ['5 AI Generations/day', 'Basic SEO Tools', 'Email Support'] },
  { id: 'pro', name: 'Pro', price: 149, tier: 'PRO', features: ['Unlimited AI Content', 'Advanced SEO & Analytics', 'Ad Creative Suite', 'Priority Support'], popular: true },
  { id: 'agency', name: 'Agency', price: 499, tier: 'AGENCY', features: ['White-label Reports', 'API Access', 'Dedicated Account Manager', 'Custom Integrations'] }
];

export const Home: React.FC = () => {
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success'>('idle');
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loadingContent, setLoadingContent] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    setLoadingContent(true);
    try {
      const [sData, pData] = await Promise.all([getServices(), getPortfolio()]);
      setServices(sData);
      setPortfolio(pData);
    } catch (e) {
      console.error("Failed to load content");
    } finally {
      setLoadingContent(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('sending');
    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;

    await submitContact({ name, email, message });

    const mailtoLink = `mailto:youremail@nexus.com?subject=New Inquiry from ${name}&body=Name: ${name}%0D%0AEmail: ${email}%0D%0A%0D%0AMessage:%0D%0A${message}`;
    window.location.href = mailtoLink;

    setFormStatus('success');
    (e.target as HTMLFormElement).reset();
  };

  const handlePlanSelect = (plan: Plan) => {
    const session = getSession();
    if (!session) {
      navigate('/login');
      return;
    }
    setSelectedPlan(plan);
  };

  return (
    <div>
      <Hero />
      
      <ClientsTicker />

      {selectedPlan && (
        <PaymentModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} />
      )}
      
      {/* Services Section */}
      <section id="services" className="py-24 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Comprehensive Digital Solutions</h2>
            <p className="mt-4 text-slate-400">Everything you need to dominate your niche.</p>
          </div>
          
          {loadingContent ? (
            <div className="flex justify-center"><Loader2 className="animate-spin text-primary" size={48} /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.length > 0 ? services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              )) : (
                 <div className="col-span-full text-center text-slate-500 py-12">
                   <ServerOff size={24} className="mx-auto mb-2 text-slate-600" />
                   <p>No services found.</p>
                 </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Portfolio Section */}
      <section id="portfolio" className="py-24 bg-secondary border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white">Recent Success Stories</h2>
            <p className="mt-4 text-slate-400">See how we've helped brands scale to 7-figures.</p>
          </div>
          
          {loadingContent ? (
            <div className="flex justify-center"><Loader2 className="animate-spin text-primary" size={48} /></div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {portfolio.length > 0 ? portfolio.map((item) => (
                <div key={item.id} className="group rounded-2xl overflow-hidden bg-slate-900/50 border border-slate-800 hover:border-primary/50 transition duration-300 flex flex-col h-full hover:shadow-2xl hover:shadow-primary/5">
                  {/* Image Section - Top */}
                  <div className="aspect-video w-full overflow-hidden relative bg-slate-950">
                    <img 
                      src={item.imageUrl} 
                      alt={item.title} 
                      className="w-full h-full object-cover transition duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100" 
                      loading="lazy"
                    />
                    {/* Floating Result Badge */}
                    <div className="absolute top-4 right-4 z-10">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-900/90 text-primary border border-slate-700 backdrop-blur-md shadow-lg">
                        {item.result}
                      </span>
                    </div>
                  </div>
                  
                  {/* Content Section - Bottom */}
                  <div className="p-6 flex flex-col flex-grow relative">
                    <div className="mb-4">
                      <p className="text-xs font-bold text-accent uppercase tracking-wider mb-2">{item.client}</p>
                      <h3 className="text-xl font-bold text-white leading-tight group-hover:text-primary transition-colors">{item.title}</h3>
                    </div>
                    
                    <div className="mt-auto pt-4 border-t border-slate-800/50 flex items-center justify-between">
                      <span className="text-sm text-slate-500 group-hover:text-slate-300 transition-colors">Case Study</span>
                      <div className="bg-slate-800 p-2 rounded-full text-white group-hover:bg-primary transition-colors transform group-hover:-rotate-45 duration-300">
                        <ArrowUpRight size={16} />
                      </div>
                    </div>
                  </div>
                </div>
              )) : (
                 <div className="col-span-full text-center text-slate-500 py-12">
                   <ServerOff size={24} className="mx-auto mb-2 text-slate-600" />
                   <p>No portfolio items found.</p>
                 </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-slate-950 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white">Simple, Transparent Pricing</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {PLANS.map((plan) => (
              <div key={plan.id} className={`relative p-8 rounded-2xl border ${plan.popular ? 'border-primary bg-slate-900/80' : 'border-slate-800 bg-slate-900/30'} flex flex-col`}>
                {plan.popular && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                    MOST POPULAR
                  </span>
                )}
                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="text-4xl font-bold text-white mb-6">${plan.price}<span className="text-lg text-slate-500 font-normal">/mo</span></div>
                <ul className="space-y-4 mb-8 flex-grow">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center text-slate-400">
                      <CheckCircle size={16} className="text-primary mr-2 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button 
                  onClick={() => handlePlanSelect(plan)}
                  className={`w-full py-3 rounded-lg font-medium transition ${plan.popular ? 'bg-primary text-white hover:bg-indigo-500' : 'bg-slate-800 text-white hover:bg-slate-700'}`}
                >
                  Choose Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-secondary border-t border-slate-800">
        <div className="max-w-3xl mx-auto px-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-12">
            <h2 className="text-3xl font-bold text-white mb-8 text-center">Let's Grow Your Business</h2>
            {formStatus === 'success' ? (
              <div className="text-center p-8 bg-green-500/10 rounded-xl border border-green-500/20">
                <CheckCircle className="mx-auto text-green-500 mb-4" size={48} />
                <h3 className="text-xl text-white font-bold">Email Client Opened!</h3>
                <p className="text-slate-400 mb-4">Please click send in your email client to finish.</p>
                <button onClick={() => setFormStatus('idle')} className="mt-4 text-primary underline">Send another</button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Name</label>
                    <input name="name" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Email</label>
                    <input name="email" type="email" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none" placeholder="john@company.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Message</label>
                  <textarea name="message" required rows={4} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none" placeholder="How can we help you?" />
                </div>
                <button disabled={formStatus === 'sending'} type="submit" className="w-full bg-primary hover:bg-indigo-500 text-white font-bold py-3 rounded-lg transition disabled:opacity-50">
                  {formStatus === 'sending' ? 'Opening Email...' : 'Send Message'}
                </button>
                <p className="text-xs text-center text-slate-500 mt-2">This will open your default email app.</p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
