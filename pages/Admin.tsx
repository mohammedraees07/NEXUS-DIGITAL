

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  getSession, getContacts, getBlogs, deleteBlog, createBlog, 
  getUsers, adminCreateUser, deleteUser,
  getServices, createService, deleteService,
  getPortfolio, createPortfolioItem, deletePortfolioItem,
  deleteContact
} from '../services/mockBackend';
import { ContactSubmission, BlogPost, UserRole, User, Service, PortfolioItem } from '../types';
import { Trash2, Plus, Mail, Users, Shield, UserCheck, Lock, Briefcase, Zap, Image as ImageIcon, Upload, X, Loader2 } from 'lucide-react';
import * as Icons from 'lucide-react';

export const Admin: React.FC = () => {
  const navigate = useNavigate();
  const activeTabState = useState<'contacts' | 'blogs' | 'users' | 'services' | 'portfolio'>('contacts');
  const activeTab = activeTabState[0];
  const setActiveTab = activeTabState[1];
  
  // Data State
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  
  // Loading State for Actions
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forms State
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [newBlog, setNewBlog] = useState({ title: '', excerpt: '', content: '', author: 'Admin', imageUrl: '' });

  const [showUserForm, setShowUserForm] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: UserRole.USER });

  const [showServiceForm, setShowServiceForm] = useState(false);
  const [newService, setNewService] = useState({ title: '', description: '', icon: 'Zap' });

  const [showPortfolioForm, setShowPortfolioForm] = useState(false);
  const [newPortfolio, setNewPortfolio] = useState({ title: '', client: '', imageUrl: '', result: '' });

  useEffect(() => {
    const session = getSession();
    
    // Not logged in -> Redirect to Login
    if (!session) {
      navigate('/login');
      return;
    }

    // Logged in but not Admin -> Redirect to Home
    if (session.user.role !== UserRole.ADMIN) {
      navigate('/');
      return;
    }

    loadData();
  }, [navigate]);

  const loadData = async () => {
    const c = await getContacts();
    const b = await getBlogs();
    const u = await getUsers();
    const s = await getServices();
    const p = await getPortfolio();
    setContacts(c);
    setBlogs(b);
    setUsers(u);
    setServices(s);
    setPortfolio(p);
  };

  // --- Helpers ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'blog' | 'portfolio') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Optional: Warn if file is absolutely massive (>20MB)
    if (file.size > 20 * 1024 * 1024) {
      alert("File is too large. Please select an image under 20MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      
      img.onload = () => {
        // Create canvas for resizing
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Target dimensions (HD Web Standard)
        const MAX_WIDTH = 1200; 
        const MAX_HEIGHT = 1200;
        
        let width = img.width;
        let height = img.height;

        // Calculate aspect ratio
        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        
        // Draw resized image
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Export as compressed JPEG (0.8 quality is usually sufficient for web)
        const optimizedImage = canvas.toDataURL('image/jpeg', 0.8);

        if (type === 'blog') {
          setNewBlog({ ...newBlog, imageUrl: optimizedImage });
        } else {
          setNewPortfolio({ ...newPortfolio, imageUrl: optimizedImage });
        }
      };
    };
    reader.readAsDataURL(file);
  };

  // --- Handlers ---

  const handleDeleteContact = async (id: string) => {
    if (window.confirm('Delete this message?')) { 
      await deleteContact(id); 
      loadData(); 
    }
  };

  const handleDeleteBlog = async (id: string) => {
    if (window.confirm('Delete this post?')) { await deleteBlog(id); loadData(); }
  };
  const handleCreateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Use fallback image if none uploaded
      const finalImage = newBlog.imageUrl || 'https://picsum.photos/800/400';
      await createBlog({ ...newBlog, imageUrl: finalImage });
      setShowBlogForm(false);
      setNewBlog({ title: '', excerpt: '', content: '', author: 'Admin', imageUrl: '' });
      loadData();
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Failed to publish blog post.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (id === 'admin-1') return alert("Cannot delete the main admin account.");
    if (window.confirm('Revoke access?')) { await deleteUser(id); loadData(); }
  };
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminCreateUser(newUser);
      setShowUserForm(false);
      setNewUser({ name: '', email: '', password: '', role: UserRole.USER });
      loadData();
    } catch (err) { alert("Failed to create user."); }
  };

  const handleDeleteService = async (id: string) => {
    if (window.confirm('Delete service?')) { await deleteService(id); loadData(); }
  };
  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    await createService(newService);
    setShowServiceForm(false);
    setNewService({ title: '', description: '', icon: 'Zap' });
    loadData();
  };

  const handleDeletePortfolio = async (id: string) => {
    if (window.confirm('Delete item?')) { await deletePortfolioItem(id); loadData(); }
  };
  const handleCreatePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const finalImage = newPortfolio.imageUrl || 'https://picsum.photos/600/400';
      await createPortfolioItem({ ...newPortfolio, imageUrl: finalImage });
      setShowPortfolioForm(false);
      setNewPortfolio({ title: '', client: '', imageUrl: '', result: '' });
      loadData();
    } catch (error: any) {
      alert(error.message || "Failed to create portfolio item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Icon Selector
  const iconOptions = ['Zap', 'Search', 'PenTool', 'BarChart', 'CheckCircle', 'Mail', 'Globe', 'Smartphone', 'Code'];

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-white flex items-center">
          <Shield className="mr-3 text-primary" size={32} />
          Admin Dashboard
        </h1>
        <div className="flex flex-wrap gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800">
          <button onClick={() => setActiveTab('contacts')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'contacts' ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'}`}>Messages</button>
          <button onClick={() => setActiveTab('blogs')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'blogs' ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'}`}>Blog</button>
          <button onClick={() => setActiveTab('services')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'services' ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'}`}>Services</button>
          <button onClick={() => setActiveTab('portfolio')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'portfolio' ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'}`}>Portfolio</button>
          <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'users' ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'}`}>Team</button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden min-h-[500px]">
        
        {/* CONTACTS */}
        {activeTab === 'contacts' && (
          <div className="p-6">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center"><Mail className="mr-2" /> Recent Messages</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-400">
                <thead className="bg-slate-950 text-white uppercase font-medium">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Message</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {contacts.map((c) => (
                    <tr key={c.id}>
                      <td className="p-4">{new Date(c.date).toLocaleDateString()}</td>
                      <td className="p-4 text-white font-medium">{c.name}</td>
                      <td className="p-4">{c.email}</td>
                      <td className="p-4 truncate max-w-xs">{c.message}</td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleDeleteContact(c.id)} 
                          className="text-red-500 hover:bg-red-500/10 p-2 rounded transition"
                          title="Delete Message"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {contacts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 italic">No messages found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SERVICES */}
        {activeTab === 'services' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white flex items-center"><Zap className="mr-2" /> Services Management</h2>
              <button onClick={() => setShowServiceForm(true)} className="bg-primary hover:bg-indigo-500 text-white px-3 py-2 rounded text-sm font-medium flex items-center"><Plus size={16} className="mr-1" /> Add Service</button>
            </div>

            {showServiceForm && (
              <div className="mb-8 bg-slate-950 p-6 rounded-lg border border-slate-800">
                <form onSubmit={handleCreateService} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input required placeholder="Service Title" value={newService.title} onChange={e => setNewService({...newService, title: e.target.value})} className="bg-slate-900 border border-slate-800 p-2 rounded text-white" />
                    <select value={newService.icon} onChange={e => setNewService({...newService, icon: e.target.value})} className="bg-slate-900 border border-slate-800 p-2 rounded text-white">
                      {iconOptions.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                    </select>
                  </div>
                  <textarea required placeholder="Description" value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white" rows={3} />
                  <div className="flex gap-2">
                    <button type="submit" className="bg-green-600 px-4 py-2 rounded text-white text-sm">Save Service</button>
                    <button type="button" onClick={() => setShowServiceForm(false)} className="bg-slate-800 px-4 py-2 rounded text-white text-sm">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((s) => {
                // @ts-ignore
                const Icon = Icons[s.icon] || Zap;
                return (
                  <div key={s.id} className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className="p-2 bg-slate-900 rounded text-primary"><Icon size={20} /></div>
                      <div>
                        <h3 className="font-bold text-white">{s.title}</h3>
                        <p className="text-xs text-slate-500 mt-1">{s.description}</p>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteService(s.id)} className="text-red-500 hover:bg-red-500/10 p-2 rounded"><Trash2 size={16} /></button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PORTFOLIO */}
        {activeTab === 'portfolio' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white flex items-center"><ImageIcon className="mr-2" /> Portfolio Management</h2>
              <button onClick={() => setShowPortfolioForm(true)} className="bg-primary hover:bg-indigo-500 text-white px-3 py-2 rounded text-sm font-medium flex items-center"><Plus size={16} className="mr-1" /> Add Item</button>
            </div>

            {showPortfolioForm && (
              <div className="mb-8 bg-slate-950 p-6 rounded-lg border border-slate-800">
                <form onSubmit={handleCreatePortfolio} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input required placeholder="Project Title" value={newPortfolio.title} onChange={e => setNewPortfolio({...newPortfolio, title: e.target.value})} className="bg-slate-900 border border-slate-800 p-2 rounded text-white" />
                    <input required placeholder="Client Name" value={newPortfolio.client} onChange={e => setNewPortfolio({...newPortfolio, client: e.target.value})} className="bg-slate-900 border border-slate-800 p-2 rounded text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="relative">
                      {newPortfolio.imageUrl ? (
                        <div className="relative w-full h-48 overflow-hidden rounded border border-slate-700 group bg-slate-900">
                           <img src={newPortfolio.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                           <button 
                            type="button" 
                            onClick={() => setNewPortfolio({...newPortfolio, imageUrl: ''})}
                            className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition"
                           >
                            <X size={24} />
                           </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-full h-48 bg-slate-900 border border-slate-800 border-dashed rounded cursor-pointer hover:bg-slate-800 text-slate-400 text-sm transition">
                          <Upload size={32} className="mb-2" /> 
                          <span>Upload Cover Image</span>
                          <span className="text-xs text-slate-500 mt-1">Images will be optimized automatically</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'portfolio')} />
                        </label>
                      )}
                    </div>
                    <div className="flex flex-col gap-4">
                      <input required placeholder="Result (e.g. '200% Growth')" value={newPortfolio.result} onChange={e => setNewPortfolio({...newPortfolio, result: e.target.value})} className="bg-slate-900 border border-slate-800 p-2 rounded text-white" />
                      <div className="text-xs text-slate-500 bg-slate-900/50 p-3 rounded border border-slate-800">
                        <p className="mb-1 font-bold">Optimization Active:</p>
                        <p>Uploaded images are automatically compressed to ensure fast loading and database compatibility.</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button disabled={isSubmitting} type="submit" className="bg-green-600 px-4 py-2 rounded text-white text-sm flex items-center">
                      {isSubmitting ? <><Loader2 className="animate-spin mr-2" size={16} /> Saving...</> : 'Save Project'}
                    </button>
                    <button type="button" onClick={() => setShowPortfolioForm(false)} className="bg-slate-800 px-4 py-2 rounded text-white text-sm">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {portfolio.map((p) => (
                <div key={p.id} className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden group relative">
                  <div className="h-32 w-full overflow-hidden bg-slate-900">
                    <img src={p.imageUrl} className="h-full w-full object-cover opacity-70 group-hover:opacity-100 transition duration-300" alt="" />
                  </div>
                  <div className="p-3">
                    <h4 className="text-white font-bold">{p.title}</h4>
                    <p className="text-xs text-slate-500">{p.client}</p>
                    <div className="mt-2 text-xs font-bold text-primary">{p.result}</div>
                  </div>
                  <button onClick={() => handleDeletePortfolio(p.id)} className="absolute top-2 right-2 bg-black/50 text-red-500 hover:bg-red-500 hover:text-white p-1.5 rounded-full transition"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BLOGS */}
        {activeTab === 'blogs' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Blog Management</h2>
              <button onClick={() => setShowBlogForm(true)} className="bg-primary hover:bg-indigo-500 text-white px-3 py-2 rounded text-sm font-medium flex items-center"><Plus size={16} className="mr-1" /> New Post</button>
            </div>
            {showBlogForm && (
              <div className="mb-8 bg-slate-950 p-6 rounded-lg border border-slate-800">
                <form onSubmit={handleCreateBlog} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                       <input required placeholder="Title" value={newBlog.title} onChange={e => setNewBlog({...newBlog, title: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white mb-4" />
                       {/* ADDED MISSING EXCERPT FIELD */}
                       <input required placeholder="Short Excerpt" value={newBlog.excerpt} onChange={e => setNewBlog({...newBlog, excerpt: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white mb-4" />
                       <textarea required placeholder="Content" rows={5} value={newBlog.content} onChange={e => setNewBlog({...newBlog, content: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white" />
                    </div>
                    <div className="relative">
                      {newBlog.imageUrl ? (
                        <div className="relative w-full h-48 overflow-hidden rounded border border-slate-700 group bg-slate-900">
                           <img src={newBlog.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                           <button 
                            type="button" 
                            onClick={() => setNewBlog({...newBlog, imageUrl: ''})}
                            className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition"
                           >
                            <X size={24} />
                           </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-full h-48 bg-slate-900 border border-slate-800 border-dashed rounded cursor-pointer hover:bg-slate-800 text-slate-400 text-sm transition">
                          <Upload size={32} className="mb-2" /> 
                          <span>Cover Image</span>
                          <span className="text-xs text-slate-500 mt-1">Optimized for Web</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'blog')} />
                        </label>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button disabled={isSubmitting} type="submit" className="bg-green-600 px-4 py-2 rounded text-white flex items-center">
                       {isSubmitting ? <><Loader2 className="animate-spin mr-2" size={16} /> Publishing...</> : 'Publish'}
                    </button>
                    <button type="button" onClick={() => setShowBlogForm(false)} className="bg-slate-800 px-4 py-2 rounded text-white">Cancel</button>
                  </div>
                </form>
              </div>
            )}
            <div className="space-y-3">
              {blogs.map((b) => (
                <div key={b.id} className="flex justify-between items-center bg-slate-950 p-4 rounded-lg border border-slate-800">
                  <div className="flex items-center space-x-4">
                    <img src={b.imageUrl} alt="" className="w-12 h-12 rounded object-cover border border-slate-800" />
                    <span className="text-white font-medium">{b.title}</span>
                  </div>
                  <button onClick={() => handleDeleteBlog(b.id)} className="text-red-500 hover:bg-red-500/10 p-2 rounded"><Trash2 size={18} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USERS */}
        {activeTab === 'users' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Team Access</h2>
              <button onClick={() => setShowUserForm(true)} className="bg-primary hover:bg-indigo-500 text-white px-3 py-2 rounded text-sm font-medium flex items-center"><UserCheck size={16} className="mr-1" /> Add User</button>
            </div>
            {showUserForm && (
              <div className="mb-8 bg-slate-950 p-6 rounded-lg border border-slate-800">
                <form onSubmit={handleCreateUser} className="space-y-4">
                   <input required placeholder="Name" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white" />
                   <input required placeholder="Email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white" />
                   <input required placeholder="Password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white" />
                   <div className="flex gap-2">
                    <button type="submit" className="bg-green-600 px-4 py-2 rounded text-white">Generate</button>
                    <button type="button" onClick={() => setShowUserForm(false)} className="bg-slate-800 px-4 py-2 rounded text-white">Cancel</button>
                   </div>
                </form>
              </div>
            )}
            <table className="w-full text-left text-sm text-slate-400">
              <tbody className="divide-y divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3 text-white">{u.name}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3 text-right">
                      {u.email !== 'admin@nexus.com' && <button onClick={() => handleDeleteUser(u.id)} className="text-red-500"><Trash2 size={16} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
};
