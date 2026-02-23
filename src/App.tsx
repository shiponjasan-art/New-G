import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Download, 
  Trash2, 
  RefreshCw, 
  Mail, 
  Shield, 
  User, 
  Calendar, 
  Phone,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Search,
  Inbox,
  Send,
  Settings,
  LayoutDashboard,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Account {
  id: number;
  email: string;
  password: string;
  recovery_email: string;
  phone: string;
  birthdate: string;
  first_name: string;
  last_name: string;
  created_at: string;
  status: string;
}

interface Message {
  id: string;
  snippet: string;
  from: string;
  subject: string;
  date: string;
}

type View = 'dashboard' | 'generator';

export default function App() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentView, setCurrentView] = useState<View>('dashboard');
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    recovery_email: '',
    phone: '',
    birthdate: ''
  });

  const [generatedList, setGeneratedList] = useState<{
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    birthdate: string;
  }[]>([]);

  const [activeAssistant, setActiveAssistant] = useState<typeof generatedList[0] | null>(null);
  const [assistantStep, setAssistantStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const assistantSteps = [
    { label: 'Name', fields: ['first_name', 'last_name'], desc: 'Paste First & Last Name in Google form' },
    { label: 'Birthday', fields: ['birthdate'], desc: 'Select the generated birthday' },
    { label: 'Username', fields: ['email'], desc: 'Paste the Gmail address' },
    { label: 'Password', fields: ['password'], desc: 'Paste Password in both fields' },
    { label: 'Finalize', fields: [], desc: 'Complete the remaining Google steps' }
  ];

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await fetch('/api/accounts');
      const data = await res.json();
      setAccounts(data);
    } catch (err) {
      console.error('Failed to fetch accounts', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkGenerate = () => {
    const firstNames = ['Abir', 'Rahat', 'Siam', 'Nabil', 'Tanvir', 'Sabbir', 'Arif', 'Mahmud', 'Sajid', 'Fahim', 'Zayan', 'Irfan', 'Kamal', 'Jamal', 'Hasan', 'Nasir', 'Rashed', 'Sumon', 'Mithu', 'Rony'];
    const lastNames = ['Hossain', 'Ahmed', 'Islam', 'Rahman', 'Khan', 'Chowdhury', 'Miah', 'Talukder', 'Sarker', 'Bhuiyan', 'Patwary', 'Munshi'];
    
    const newList = Array.from({ length: 12 }).map(() => {
      const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const randomNum = Math.floor(1000 + Math.random() * 89999);
      const email = `${fName.toLowerCase()}${lName.toLowerCase()}${randomNum}@gmail.com`;
      const password = Math.random().toString(36).slice(-4) + Math.random().toString(36).slice(-4).toUpperCase() + Math.floor(10 + Math.random() * 89) + '!';
      const birthdate = `${1985 + Math.floor(Math.random() * 20)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`;
      return { first_name: fName, last_name: lName, email, password, birthdate };
    });
    
    setGeneratedList(newList);
  };

  const handleSaveGenerated = async (item: typeof generatedList[0]) => {
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (res.ok) {
        fetchAccounts();
        setGeneratedList(prev => prev.filter(i => i.email !== item.email));
      }
    } catch (err) {
      console.error('Failed to save account', err);
    }
  };

  const handleGenerate = () => {
    const firstNames = ['Abir', 'Rahat', 'Siam', 'Nabil', 'Tanvir', 'Sabbir', 'Arif', 'Mahmud'];
    const lastNames = ['Hossain', 'Ahmed', 'Islam', 'Rahman', 'Khan', 'Chowdhury', 'Miah'];
    const domains = ['gmail.com'];
    
    const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const email = `${fName.toLowerCase()}.${lName.toLowerCase()}${randomNum}@${domains[0]}`;
    const password = Math.random().toString(36).slice(-10) + 'A1!';
    
    setFormData({
      ...formData,
      first_name: fName,
      last_name: lName,
      email: email,
      password: password,
      birthdate: `199${Math.floor(Math.random() * 9)}-0${Math.floor(Math.random() * 9) + 1}-${Math.floor(Math.random() * 28) + 1}`
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        fetchAccounts();
        setShowForm(false);
        setFormData({
          first_name: '',
          last_name: '',
          email: '',
          password: '',
          recovery_email: '',
          phone: '',
          birthdate: ''
        });
      }
    } catch (err) {
      console.error('Failed to save account', err);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/accounts/${id}`, { method: 'DELETE' });
      fetchAccounts();
    } catch (err) {
      console.error('Failed to delete account', err);
    }
  };

  const handleExport = () => {
    window.location.href = '/api/export';
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleToggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'Success' ? 'Pending' : 'Success';
    try {
      await fetch(`/api/accounts/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      fetchAccounts();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const filteredAccounts = accounts.filter(acc => 
    acc.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    acc.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    acc.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateOnGoogle = () => {
    if (!formData.first_name || !formData.email) {
      alert('Please generate or enter details first!');
      return;
    }
    window.open('https://accounts.google.com/signup', '_blank');
  };

  const handleNextStep = async () => {
    setIsProcessing(true);
    // Simulate slow processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (assistantStep < assistantSteps.length - 1) {
      const nextStep = assistantStep + 1;
      setAssistantStep(nextStep);
      
      // Auto-copy the first field of the next step
      const nextFields = assistantSteps[nextStep].fields;
      if (nextFields.length > 0 && activeAssistant) {
        copyToClipboard((activeAssistant as any)[nextFields[0]]);
      }
    } else {
      if (activeAssistant) handleSaveGenerated(activeAssistant);
      setActiveAssistant(null);
    }
    setIsProcessing(false);
  };

  const handleAutoCreate = (item: typeof generatedList[0]) => {
    setActiveAssistant(item);
    setAssistantStep(0);
    copyToClipboard(item.first_name); // Copy first name immediately
    window.open('https://accounts.google.com/signup', 'google_signup', 'width=600,height=800');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans flex">
      {/* Creation Assistant Overlay */}
      <AnimatePresence>
        {activeAssistant && (
          <motion.div 
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed bottom-8 right-8 z-[100] w-80 bg-white rounded-[32px] shadow-2xl border border-indigo-100 overflow-hidden"
          >
            <div className="bg-indigo-600 p-6 text-white">
              <div className="flex justify-between items-center mb-2">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Creation Assistant</p>
                <button onClick={() => setActiveAssistant(null)} className="p-1 hover:bg-white/20 rounded-lg transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h4 className="text-lg font-black leading-tight">Step {assistantStep + 1}: {assistantSteps[assistantStep].label}</h4>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                <CheckCircle2 className="w-4 h-4" />
                <p className="text-[10px] font-bold uppercase tracking-wider">Auto-Copy Active</p>
              </div>

              <p className="text-xs font-bold text-slate-500">{assistantSteps[assistantStep].desc}</p>
              
              <div className="space-y-2">
                {assistantSteps[assistantStep].fields.map(field => (
                  <div key={field} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase">{field.replace('_', ' ')}</span>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-slate-900">{(activeAssistant as any)[field]}</p>
                      <button 
                        onClick={() => copyToClipboard((activeAssistant as any)[field])}
                        className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 transition-all"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  disabled={assistantStep === 0 || isProcessing}
                  onClick={() => setAssistantStep(prev => prev - 1)}
                  className="flex-1 py-3 text-xs font-bold text-slate-400 hover:bg-slate-50 rounded-xl disabled:opacity-30"
                >
                  Back
                </button>
                <button 
                  disabled={isProcessing}
                  onClick={handleNextStep}
                  className="flex-[2] py-3 bg-indigo-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    assistantStep === assistantSteps.length - 1 ? 'Finish & Save' : 'Next Step'
                  )}
                </button>
              </div>
            </div>
            
            <div className="px-6 pb-6">
              <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-emerald-500"
                  animate={{ width: `${((assistantStep + 1) / assistantSteps.length) * 100}%` }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200">
            <Mail className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">MailPro</h1>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${currentView === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          <button 
            onClick={() => {
              setCurrentView('generator');
              if (generatedList.length === 0) handleBulkGenerate();
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${currentView === 'generator' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <RefreshCw className="w-5 h-5" />
            Auto Gmail Gen
          </button>
          <button 
            onClick={() => setShowForm(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Account
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-xs font-bold text-slate-700">Generator Active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <h2 className="text-lg font-bold text-slate-800 capitalize">{currentView}</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search..."
                className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 w-64 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={handleExport}
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
              title="Export Data"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {currentView === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { label: 'Total Accounts', value: accounts.length, icon: User, color: 'indigo' },
                    { label: 'Generated Suggestions', value: generatedList.length, icon: RefreshCw, color: 'emerald' },
                    { label: 'Database Status', value: 'Active', icon: Shield, color: 'blue' },
                    { label: 'Storage Used', value: '1.2 GB', icon: Settings, color: 'slate' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
                      <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-50 flex items-center justify-center mb-4`}>
                        <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                      </div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                      <h3 className="text-2xl font-black text-slate-900 mt-1">{stat.value}</h3>
                    </div>
                  ))}
                </div>

                {/* Table */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">Managed Accounts</h3>
                    <button onClick={fetchAccounts} className="p-2 hover:bg-slate-50 rounded-lg transition-all">
                      <RefreshCw className={`w-4 h-4 text-slate-400 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <th className="px-6 py-4">Identity</th>
                          <th className="px-6 py-4">Security</th>
                          <th className="px-6 py-4">Meta</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredAccounts.map((acc) => (
                          <tr key={acc.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm">
                                  {acc.first_name[0]}{acc.last_name[0]}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-slate-900">{acc.first_name} {acc.last_name}</p>
                                  <p className="text-xs text-slate-400">{acc.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2 font-mono text-xs text-slate-600">
                                <Shield className="w-3.5 h-3.5 text-slate-300" />
                                {acc.password}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <Calendar className="w-3.5 h-3.5 text-slate-300" />
                                {acc.birthdate}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <button 
                                onClick={() => handleToggleStatus(acc.id, acc.status)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                                  acc.status === 'Success' 
                                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                                    : 'bg-amber-50 text-amber-600 border border-amber-100'
                                }`}
                              >
                                {acc.status === 'Success' ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                                {acc.status}
                              </button>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button 
                              onClick={() => window.open(`https://accounts.google.com/ServiceLogin?Email=${acc.email}`, '_blank')}
                              className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                              title="Login to Google"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => copyToClipboard(acc.email)} 
                                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                  title="Copy Email"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleDelete(acc.id)} 
                                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                  title="Delete Account"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {currentView === 'generator' && (
              <motion.div 
                key="generator"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-black text-slate-800">Authentic Gmail Generator</h3>
                    <p className="text-sm text-slate-500">Generate high-quality Gmail identities for manual creation.</p>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={async () => {
                        for (const item of generatedList) {
                          await handleSaveGenerated(item);
                        }
                      }}
                      className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Save All to DB
                    </button>
                    <button 
                      onClick={handleBulkGenerate}
                      className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Generate New List
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {generatedList.map((item, idx) => (
                    <motion.div 
                      key={idx}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-all group"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-lg">
                          {item.first_name[0]}{item.last_name[0]}
                        </div>
                        <button 
                          onClick={() => handleSaveGenerated(item)}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                          title="Save to Database"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Full Name</p>
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-slate-900">{item.first_name} {item.last_name}</p>
                            <button onClick={() => copyToClipboard(`${item.first_name} ${item.last_name}`)} className="p-1 hover:bg-slate-100 rounded text-slate-400"><Copy className="w-3 h-3" /></button>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Gmail Address</p>
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-indigo-600 truncate mr-2">{item.email}</p>
                            <button onClick={() => copyToClipboard(item.email)} className="p-1 hover:bg-slate-100 rounded text-slate-400"><Copy className="w-3 h-3" /></button>
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Password</p>
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-mono font-bold text-slate-700">{item.password}</p>
                            <button onClick={() => copyToClipboard(item.password)} className="p-1 hover:bg-slate-100 rounded text-slate-400"><Copy className="w-3 h-3" /></button>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleAutoCreate(item)}
                            className="flex-1 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                          >
                            Auto Create
                          </button>
                          <button 
                            onClick={() => {
                              setFormData({
                                ...formData,
                                ...item,
                                recovery_email: '',
                                phone: ''
                              });
                              setShowForm(true);
                            }}
                            className="flex-1 py-3 bg-slate-50 text-slate-600 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-100"
                          >
                            Use Identity
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Add Account Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h2 className="text-xl font-black text-slate-800">New Account</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Manual Entry or Auto-Gen</p>
                </div>
                <div className="hidden md:block bg-amber-50 px-4 py-2 rounded-xl border border-amber-100">
                  <p className="text-[10px] font-bold text-amber-700 leading-tight">
                    1. Click Auto Gen<br/>
                    2. Click Create on Google<br/>
                    3. Copy-Paste details to Google
                  </p>
                </div>
                <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-200 rounded-full transition-all">
                  <Trash2 className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">First Name</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        required
                        type="text" 
                        className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
                        value={formData.first_name}
                        onChange={e => setFormData({...formData, first_name: e.target.value})}
                      />
                      <button type="button" onClick={() => copyToClipboard(formData.first_name)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-slate-200 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Name</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        required
                        type="text" 
                        className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
                        value={formData.last_name}
                        onChange={e => setFormData({...formData, last_name: e.target.value})}
                      />
                      <button type="button" onClick={() => copyToClipboard(formData.last_name)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-slate-200 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gmail Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        required
                        type="email" 
                        className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                      />
                      <button type="button" onClick={() => copyToClipboard(formData.email.split('@')[0])} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-slate-200 rounded-lg opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1">
                        <span className="text-[10px] font-bold text-slate-400">User</span>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                    <div className="relative group">
                      <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        required
                        type="text" 
                        className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-bold font-mono"
                        value={formData.password}
                        onChange={e => setFormData({...formData, password: e.target.value})}
                      />
                      <button type="button" onClick={() => copyToClipboard(formData.password)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-slate-200 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Birthdate</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        required
                        type="date" 
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
                        value={formData.birthdate}
                        onChange={e => setFormData({...formData, birthdate: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                  <div className="flex gap-2">
                    <button 
                      type="button"
                      onClick={handleGenerate}
                      className="flex items-center gap-2 px-4 py-2.5 text-xs font-black text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all uppercase tracking-widest"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Auto Gen
                    </button>
                    <button 
                      type="button"
                      onClick={handleCreateOnGoogle}
                      className="flex items-center gap-2 px-4 py-2.5 text-xs font-black text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all uppercase tracking-widest border border-emerald-100"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Create on Google
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-6 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-8 py-3 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                    >
                      Save to DB
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
