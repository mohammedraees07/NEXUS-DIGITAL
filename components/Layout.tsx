

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, UserRole } from '../types';
import { getSession, logout, validateToken } from '../services/mockBackend';
import { Menu, X, Cpu, LogOut, Shield } from 'lucide-react';
import { ChatWidget } from './ChatWidget';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Handle Session Check & Token Validation
  useEffect(() => {
    const checkSession = async () => {
      const session = getSession();
      if (session) {
        // Optimistically set user first
        setUser(session.user);
        
        // Verify token with backend
        const validUser = await validateToken();
        if (validUser) {
          // Sync latest user data (e.g. subscription updates)
          setUser(validUser);
        } else {
          // Token invalid/expired - Force logout
          setUser(null);
          navigate('/login');
        }
      } else {
        setUser(null);
      }
    };
    
    checkSession();
  }, [location.pathname]); // Re-check on route change to be safe

  // Handle Scroll to Top on Route Change
  useEffect(() => {
    // If the path changes and there is no hash (anchor), scroll to top
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setUser(null);
    navigate('/');
  };

  const navLinks = [
    { name: 'Services', path: '/#services', type: 'anchor' },
    { name: 'Portfolio', path: '/#portfolio', type: 'anchor' },
    { name: 'Pricing', path: '/#pricing', type: 'anchor' },
    { name: 'Blog', path: '/blog', type: 'route' },
  ];

  const handleNavigation = (e: React.MouseEvent, path: string, type: string) => {
    e.preventDefault();
    setIsMenuOpen(false);

    if (type === 'anchor') {
      const sectionId = path.replace('/#', '');
      
      if (location.pathname !== '/') {
        // If not on home page, go there first then scroll
        navigate('/');
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        // If already on home page, just scroll
        const element = document.getElementById(sectionId);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // Standard route navigation
      navigate(path);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-secondary text-slate-100 font-sans">
      <nav className="sticky top-0 z-50 bg-secondary/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 text-primary hover:text-indigo-400 transition">
              <Cpu size={32} />
              <span className="text-xl font-bold tracking-tight text-white">NEXUS<span className="text-primary">DIGITAL</span></span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex space-x-8 items-center">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.path}
                  onClick={(e) => handleNavigation(e, link.path, link.type)}
                  className="text-slate-300 hover:text-white text-sm font-medium transition cursor-pointer"
                >
                  {link.name}
                </a>
              ))}
              
              {user ? (
                <div className="flex items-center space-x-4 ml-4">
                  <Link to="/ai-tools" className="text-sm font-medium text-accent hover:text-sky-300">
                    AI Tools
                  </Link>
                  {user.role === UserRole.ADMIN && (
                    <Link to="/admin" className="flex items-center text-sm font-medium text-amber-400 hover:text-amber-300">
                      <Shield size={16} className="mr-1" /> Dashboard
                    </Link>
                  )}
                  <div className="flex items-center space-x-2 pl-4 border-l border-slate-700">
                    <div className="flex flex-col items-end">
                      <span className="text-xs font-bold text-white">{user.name}</span>
                      <span className="text-[10px] text-primary uppercase tracking-wider">{user.subscriptionTier}</span>
                    </div>
                    <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 ml-2">
                      <LogOut size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login" className="text-slate-300 hover:text-white text-sm font-medium">Log in</Link>
                  <Link to="/register" className="bg-primary hover:bg-indigo-500 text-white px-4 py-2 rounded-full text-sm font-medium transition shadow-lg shadow-primary/25">
                    Get Started
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-slate-300 hover:text-white">
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden bg-slate-900 border-b border-slate-800">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.path}
                  onClick={(e) => handleNavigation(e, link.path, link.type)}
                  className="block px-3 py-2 text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md"
                >
                  {link.name}
                </a>
              ))}
              {user ? (
                <>
                  <Link to="/ai-tools" className="block px-3 py-2 text-base font-medium text-accent hover:bg-slate-800 rounded-md">AI Studio</Link>
                  {user.role === UserRole.ADMIN && (
                    <Link to="/admin" className="block px-3 py-2 text-base font-medium text-amber-400 hover:bg-slate-800 rounded-md">Admin Dashboard</Link>
                  )}
                  <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-base font-medium text-red-400 hover:bg-slate-800 rounded-md">Log out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2 text-base font-medium text-slate-300 hover:bg-slate-800 rounded-md">Log in</Link>
                  <Link to="/register" className="block px-3 py-2 text-base font-medium text-primary hover:bg-slate-800 rounded-md">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <main className="flex-grow">
        {children}
      </main>
      
      <ChatWidget key={user ? user.id : 'guest'} />

      <footer className="bg-slate-950 border-t border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 text-primary mb-4">
                <Cpu size={24} />
                <span className="text-lg font-bold text-white">NEXUS DIGITAL</span>
              </div>
              <p className="text-slate-400 max-w-sm">
                Elevating brands through data-driven strategies and next-generation AI tools. 
                Experience the future of digital marketing.
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Services</h3>
              <ul className="space-y-2 text-slate-400">
                <li><a href="/#services" onClick={(e) => handleNavigation(e, '/#services', 'anchor')} className="hover:text-primary">SEO Optimization</a></li>
                <li><a href="/#services" onClick={(e) => handleNavigation(e, '/#services', 'anchor')} className="hover:text-primary">Content Marketing</a></li>
                <li><a href="/#services" onClick={(e) => handleNavigation(e, '/#services', 'anchor')} className="hover:text-primary">Paid Advertising</a></li>
                <li><a href="/#services" onClick={(e) => handleNavigation(e, '/#services', 'anchor')} className="hover:text-primary">AI Automation</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-slate-400">
                <li><Link to="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-primary">Terms of Service</Link></li>
                <li><a href="mailto:support@nexus.com" className="hover:text-primary">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
            © {new Date().getFullYear()} Nexus Digital. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
