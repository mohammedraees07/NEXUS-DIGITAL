

import { User, UserRole, BlogPost, ContactSubmission, AuthResponse, SubscriptionTier, Service, PortfolioItem } from '../types';

const API_URL = 'http://localhost:5000/api';
const SESSION_KEY = 'nexus_session';

// --- FALLBACK DATA (For Offline/Demo Mode) ---
const FALLBACK_SERVICES: Service[] = [
  { id: '1', title: 'SEO Optimization', description: 'Rank #1 on Google with our AI-driven keyword strategies and technical audits.', icon: 'Search' },
  { id: '2', title: 'Content Marketing', description: 'Generate months of high-quality blog posts and social captions in minutes.', icon: 'PenTool' },
  { id: '3', title: 'Paid Advertising', description: 'Maximize ROI with automated ad creative generation and audience targeting.', icon: 'BarChart' },
  { id: '4', title: 'Marketing Automation', description: 'Streamline your workflows with intelligent bot sequences and email drips.', icon: 'Zap' },
];

const FALLBACK_PORTFOLIO: PortfolioItem[] = [
  { id: '1', title: 'AI-Powered Shipment Tracking Dashboard', client: 'Compass Logistics', imageUrl: 'https://picsum.photos/id/20/800/600', result: 'Reduced manual tracking time by 60%' },
  { id: '2', title: 'Digital Marketing Revamp + Automation', client: 'Novigo Solutions', imageUrl: 'https://picsum.photos/id/180/800/600', result: 'Organic traffic improved by 180%' },
  { id: '3', title: 'EdTech Lead Generation Campaign', client: 'GD Edutech', imageUrl: 'https://picsum.photos/id/60/800/600', result: '3.5x ROAS on Facebook Ads' },
];

const FALLBACK_BLOGS: BlogPost[] = [
  { id: '1', title: 'The Future of AI in Digital Marketing', excerpt: 'How generative AI is reshaping the landscape of SEO and content creation.', content: '', author: 'Mohammed Raees', imageUrl: 'https://picsum.photos/id/1/800/400', date: new Date().toISOString() },
  { id: '2', title: '5 Strategies to Scale Your Agency', excerpt: 'Proven tactics to grow your client base without increasing headcount.', content: '', author: 'Team Nexus', imageUrl: 'https://picsum.photos/id/3/800/400', date: new Date(Date.now() - 86400000).toISOString() },
  { id: '3', title: 'Why SEO is Not Dead in 2024', excerpt: 'Adapting your search strategy for the era of AI overviews.', content: '', author: 'Sarah Connor', imageUrl: 'https://picsum.photos/id/6/800/400', date: new Date(Date.now() - 172800000).toISOString() },
];

// --- Helper Functions ---

const getAuthHeader = () => {
  const session = getSession();
  return session ? { 'Authorization': `Bearer ${session.token}` } : {};
};

// Wrapper to timeout fetch requests quickly if backend is down
const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeout = 4000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

// --- Auth Services ---

export const register = async (name: string, email: string, password: string): Promise<void> => {
  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Registration failed');
    }
  } catch (error) {
    throw error; // No fallback
  }
};

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Login failed');
    }

    return await res.json();
  } catch (error: any) {
    if (error.message === 'Failed to fetch' || error.name === 'AbortError') {
      throw new Error("Backend server is unreachable. Please ensure it is running.");
    }
    throw error;
  }
};

export const saveSession = (auth: AuthResponse, remember: boolean) => {
  try {
    if (remember) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(auth));
      sessionStorage.removeItem(SESSION_KEY); // Clear other storage to avoid conflicts
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(auth));
      localStorage.removeItem(SESSION_KEY); // Clear other storage to avoid conflicts
    }
  } catch (e) {
    console.error("Failed to save session", e);
  }
};

export const logout = () => {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
};

export const getSession = (): AuthResponse | null => {
  try {
    // Check localStorage first (Persistent)
    const local = localStorage.getItem(SESSION_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed && parsed.token && parsed.user) return parsed;
    }
    
    // Check sessionStorage second (Tab only)
    const session = sessionStorage.getItem(SESSION_KEY);
    if (session) {
      const parsed = JSON.parse(session);
      if (parsed && parsed.token && parsed.user) return parsed;
    }
  } catch (e) {
    console.warn("Corrupted session data detected. Clearing storage.");
    logout();
    return null;
  }
  
  return null;
};

export const validateToken = async (): Promise<User | null> => {
  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: getAuthHeader()
    });
    
    if (!res.ok) {
      throw new Error('Token invalid');
    }
    
    const user = await res.json();
    return user;
  } catch (error) {
    // If token validation fails, clear the session
    logout();
    return null;
  }
};

// --- User & Admin Services ---

export const updateUserSubscription = async (userId: string, tier: SubscriptionTier): Promise<User> => {
  try {
    const res = await fetch(`${API_URL}/users/subscribe`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ tier }),
    });

    if (!res.ok) throw new Error('Subscription update failed');
    
    const updatedUser = await res.json();
    
    // Update local session
    const session = getSession();
    if (session) {
      session.user = updatedUser;
      // Re-save to the correct storage medium
      const isLocal = localStorage.getItem(SESSION_KEY);
      saveSession(session, !!isLocal);
    }

    return updatedUser;
  } catch (error) {
    throw new Error("Failed to update subscription.");
  }
};

export const createPaymentIntent = async (amount: number): Promise<string> => {
  try {
    const res = await fetch(`${API_URL}/payments/create-payment-intent`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        ...getAuthHeader() 
      },
      body: JSON.stringify({ amount }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || errData.message || 'Failed to initialize payment');
    }
    const data = await res.json();
    return data.clientSecret;
  } catch (error: any) {
    if (error.message === 'Failed to fetch') {
      throw new Error("Cannot connect to payment server. Is Backend running?");
    }
    throw error;
  }
};

export const getUsers = async (): Promise<User[]> => {
  try {
    const res = await fetchWithTimeout(`${API_URL}/users`, {
      headers: getAuthHeader()
    });
    if (!res.ok) throw new Error('Failed to fetch users');
    return await res.json();
  } catch (error) {
    return [];
  }
};

export const adminCreateUser = async (data: any): Promise<User> => {
  const res = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create user');
  return res.json();
};

export const deleteUser = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/users/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
};

// --- Content Services ---

export const getBlogs = async (): Promise<BlogPost[]> => {
  try {
    const res = await fetchWithTimeout(`${API_URL}/content/blogs`, {}, 4000);
    if (!res.ok) throw new Error('Failed to fetch blogs');
    const data = await res.json();
    return Array.isArray(data) ? data : FALLBACK_BLOGS;
  } catch (error) {
    return FALLBACK_BLOGS;
  }
};

export const createBlog = async (post: any): Promise<BlogPost> => {
  const res = await fetch(`${API_URL}/content/blogs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(post)
  });
  
  if (!res.ok) {
    if (res.status === 413) {
      throw new Error("Image is too large. Please use a smaller image.");
    }
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Failed to create blog post');
  }
  
  return res.json();
};

export const deleteBlog = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/content/blogs/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
};

export const getServices = async (): Promise<Service[]> => {
  try {
    const res = await fetchWithTimeout(`${API_URL}/content/services`, {}, 4000);
    if (!res.ok) throw new Error('Failed to fetch services');
    const data = await res.json();
    return Array.isArray(data) && data.length > 0 ? data : FALLBACK_SERVICES;
  } catch (error) {
    return FALLBACK_SERVICES;
  }
};

export const createService = async (service: any): Promise<Service> => {
  const res = await fetch(`${API_URL}/content/services`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(service)
  });
  if (!res.ok) throw new Error('Failed to create service');
  return res.json();
};

export const deleteService = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/content/services/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
};

export const getPortfolio = async (): Promise<PortfolioItem[]> => {
  try {
    const res = await fetchWithTimeout(`${API_URL}/content/portfolio`, {}, 4000);
    if (!res.ok) throw new Error('Failed to fetch portfolio');
    const data = await res.json();
    return Array.isArray(data) && data.length > 0 ? data : FALLBACK_PORTFOLIO;
  } catch (error) {
    return FALLBACK_PORTFOLIO;
  }
};

export const createPortfolioItem = async (item: any): Promise<PortfolioItem> => {
  const res = await fetch(`${API_URL}/content/portfolio`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(item)
  });
  if (!res.ok) {
     if (res.status === 413) {
      throw new Error("Image is too large. Please use a smaller image.");
    }
    throw new Error('Failed to create portfolio item');
  }
  return res.json();
};

export const deletePortfolioItem = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/content/portfolio/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
};

export const submitContact = async (data: any): Promise<void> => {
  try {
    await fetch(`${API_URL}/content/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  } catch (error) {
    console.error("Backend unreachable. Message not saved.");
  }
};

export const getContacts = async (): Promise<ContactSubmission[]> => {
  try {
    const res = await fetchWithTimeout(`${API_URL}/content/contact`, { headers: getAuthHeader() }, 2000);
    return res.json();
  } catch (error) {
    return [];
  }
};

export const deleteContact = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/content/contact/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
};
