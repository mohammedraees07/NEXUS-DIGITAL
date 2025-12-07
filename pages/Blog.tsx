import React, { useEffect, useState } from 'react';
import { BlogPost } from '../types';
import { getBlogs } from '../services/mockBackend';
import { Calendar, User } from 'lucide-react';

export const Blog: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);

  useEffect(() => {
    const fetchBlogs = async () => {
      const data = await getBlogs();
      setBlogs(data);
    };
    fetchBlogs();
  }, []);

  return (
    <div className="py-20 bg-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-white mb-4">Latest Insights</h1>
          <p className="text-slate-400">Trends, strategies, and news from the digital world.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.map((post) => (
            <div key={post.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-primary transition group">
              <div className="h-48 overflow-hidden">
                <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div className="p-6">
                <div className="flex items-center text-xs text-slate-500 mb-4 space-x-4">
                  <span className="flex items-center"><Calendar size={12} className="mr-1" /> {new Date(post.date).toLocaleDateString()}</span>
                  <span className="flex items-center"><User size={12} className="mr-1" /> {post.author}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition">{post.title}</h3>
                <p className="text-slate-400 text-sm mb-4 line-clamp-3">{post.excerpt}</p>
                <button className="text-primary text-sm font-medium hover:text-indigo-400">Read Article &rarr;</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};