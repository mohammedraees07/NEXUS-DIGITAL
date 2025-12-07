

import React, { useState } from 'react';
import { generateMarketingContent, analyzeSEO, generateAdVariations, chatWithBot } from '../services/geminiService';
import { PenTool, Search, Layout, MessageSquare, Loader2, Copy } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

type ToolTab = 'content' | 'seo' | 'ads' | 'chat';

export const AITools: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ToolTab>('content');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  
  // Chat State
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    alert('Copied to clipboard!');
  };

  const ContentGen = () => {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.target as HTMLFormElement);
      const res = await generateMarketingContent(
        formData.get('type') as any,
        formData.get('topic') as string,
        formData.get('tone') as string
      );
      setResult(res);
      setLoading(false);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Content Type</label>
            <select name="type" className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white">
              <option value="blog">Blog Post</option>
              <option value="caption">Social Caption</option>
              <option value="email">Email Newsletter</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Tone</label>
            <select name="tone" className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white">
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="persuasive">Persuasive</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Topic / Keywords</label>
          <input name="topic" required className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white" placeholder="e.g. Benefits of Vegan Diet" />
        </div>
        <button disabled={loading} className="w-full bg-primary hover:bg-indigo-500 p-2 rounded text-white font-medium flex justify-center items-center">
          {loading && <Loader2 className="animate-spin mr-2" size={18} />} Generate Content
        </button>
      </form>
    );
  };

  const SEOOptimizer = () => {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.target as HTMLFormElement);
      const res = await analyzeSEO(formData.get('content') as string);
      setResult(res);
      setLoading(false);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">URL or Content to Analyze</label>
          <textarea name="content" required rows={4} className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white" placeholder="Paste text or URL here..." />
        </div>
        <button disabled={loading} className="w-full bg-primary hover:bg-indigo-500 p-2 rounded text-white font-medium flex justify-center items-center">
          {loading && <Loader2 className="animate-spin mr-2" size={18} />} Analyze SEO
        </button>
      </form>
    );
  };

  const AdHelper = () => {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.target as HTMLFormElement);
      const res = await generateAdVariations(
        formData.get('product') as string,
        formData.get('audience') as string
      );
      setResult(res);
      setLoading(false);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">Product Name</label>
          <input name="product" required className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white" />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Target Audience</label>
          <input name="audience" required className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white" placeholder="e.g. Stay-at-home moms interested in fitness" />
        </div>
        <button disabled={loading} className="w-full bg-primary hover:bg-indigo-500 p-2 rounded text-white font-medium flex justify-center items-center">
          {loading && <Loader2 className="animate-spin mr-2" size={18} />} Generate Ads
        </button>
      </form>
    );
  };

  const ChatBot = () => {
    const sendMessage = async () => {
      if (!chatInput.trim()) return;
      const userMsg = chatInput;
      setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
      setChatInput('');
      setLoading(true);
      
      const res = await chatWithBot(chatHistory, userMsg);
      
      setChatHistory(prev => [...prev, { role: 'model', text: res }]);
      setLoading(false);
    };

    return (
      <div className="h-[500px] flex flex-col">
        <div className="flex-grow overflow-y-auto space-y-4 p-4 bg-slate-800 rounded mb-4 border border-slate-700">
          {chatHistory.length === 0 && <p className="text-slate-500 text-center mt-10">Ask me anything about marketing!</p>}
          {chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-lg ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-slate-700 text-slate-200'}`}>
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            </div>
          ))}
          {loading && <div className="text-slate-500 text-sm animate-pulse">Bot is thinking...</div>}
        </div>
        <div className="flex gap-2">
          <input 
            value={chatInput} 
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            className="flex-grow bg-slate-800 border border-slate-700 rounded p-2 text-white" 
            placeholder="Type your question..." 
          />
          <button onClick={sendMessage} disabled={loading} className="bg-primary px-4 rounded text-white hover:bg-indigo-500">Send</button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-secondary py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Nexus AI Studio</h1>
          <p className="text-slate-400">Generate high-converting assets powered by Gemini 2.5 Flash.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar / Tabs */}
          <div className="lg:col-span-3 space-y-2">
            {[
              { id: 'content', label: 'Content Generator', icon: PenTool },
              { id: 'seo', label: 'SEO Optimizer', icon: Search },
              { id: 'ads', label: 'Ad Creative Helper', icon: Layout },
              { id: 'chat', label: 'Marketing Assistant', icon: MessageSquare },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as ToolTab); setResult(''); }}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition ${activeTab === tab.id ? 'bg-primary text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <tab.icon size={20} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Main Area */}
          <div className="lg:col-span-9">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 min-h-[600px]">
              {activeTab === 'chat' ? (
                <ChatBot />
              ) : (
                <>
                  <div className="mb-8 pb-8 border-b border-slate-800">
                    {activeTab === 'content' && <ContentGen />}
                    {activeTab === 'seo' && <SEOOptimizer />}
                    {activeTab === 'ads' && <AdHelper />}
                  </div>

                  <div className="relative">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-white">Output</h3>
                      {result && (
                        <button onClick={handleCopy} className="text-xs flex items-center text-slate-400 hover:text-white">
                          <Copy size={14} className="mr-1" /> Copy
                        </button>
                      )}
                    </div>
                    {/* Fixed overflow issue for SEO/JSON outputs */}
                    <div className="bg-slate-950 rounded-lg p-6 border border-slate-800 min-h-[300px] prose prose-invert max-w-none overflow-x-auto break-words whitespace-pre-wrap">
                      {result ? <ReactMarkdown>{result}</ReactMarkdown> : <span className="text-slate-600 italic">Generated results will appear here...</span>}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
