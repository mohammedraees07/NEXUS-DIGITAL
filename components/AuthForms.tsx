import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, register, saveSession } from '../services/mockBackend';
import { Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const auth = await login(email, password);
      
      // Save session based on user preference
      saveSession(auth, rememberMe);
      
      // Redirect based on Role (Single Entry Point Logic)
      if (auth.user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/ai-tools');
      }
    } catch (err: any) {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
        <h2 className="text-2xl font-bold text-white mb-2 text-center">
          Welcome Back
        </h2>
        <p className="text-slate-400 text-center mb-6 text-sm">
          Login to access your dashboard and tools.
        </p>

        {error && <div className="bg-red-500/10 text-red-500 p-3 rounded flex items-center mb-4 text-sm"><AlertCircle size={16} className="mr-2" />{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Email</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none"
              placeholder="name@company.com"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none pr-10"
                placeholder="••••••••"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-primary bg-slate-950 border-slate-800 rounded focus:ring-primary focus:ring-2 cursor-pointer"
              />
              <label htmlFor="remember-me" className="ml-2 text-sm text-slate-400 cursor-pointer select-none">Remember me</label>
            </div>
            <a href="#" className="text-sm text-primary hover:text-indigo-400">Forgot password?</a>
          </div>

          <button disabled={loading} className="w-full bg-primary hover:bg-indigo-500 text-white font-bold py-3 rounded-lg transition disabled:opacity-50 flex justify-center">
            {loading ? <Loader2 className="animate-spin" /> : 'Log In'}
          </button>
        </form>
        
        <div className="mt-6 text-center space-y-2">
          <p className="text-slate-400 text-sm">
            Don't have an account? <Link to="/register" className="text-primary hover:text-indigo-400 font-medium">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
      // Redirect to login page after successful registration
      navigate('/login');
    } catch (err: any) {
      setError('Registration failed. Email might be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Start Your Free Trial</h2>
        {error && <div className="bg-red-500/10 text-red-500 p-3 rounded flex items-center mb-4 text-sm"><AlertCircle size={16} className="mr-2" />{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Full Name</label>
            <input 
              type="text" 
              required 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Email</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none"
              placeholder="john@example.com"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none pr-10"
                placeholder="Create a strong password"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button disabled={loading} className="w-full bg-primary hover:bg-indigo-500 text-white font-bold py-3 rounded-lg transition disabled:opacity-50 flex justify-center">
            {loading ? <Loader2 className="animate-spin" /> : 'Create Account'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-slate-400 text-sm">
            Already have an account? <Link to="/login" className="text-primary hover:text-indigo-400 font-medium">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};