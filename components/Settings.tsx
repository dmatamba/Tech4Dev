import React, { useState } from 'react';
import { Save, RefreshCw, CheckCircle, Database, Lock, Globe, Server, Shield, Users, UserPlus, Mail, ShieldAlert, Trash2 } from 'lucide-react';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EDITEUR' | 'LECTEUR';
  status: 'ACTIF' | 'EN_ATTENTE';
  lastActive: string;
}

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'INTEGRATIONS' | 'USERS'>('USERS');
  
  // States Integration
  const [dhisUrl, setDhisUrl] = useState('https://play.dhis2.org/demo');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'NONE' | 'SUCCESS' | 'ERROR'>('NONE');

  // States Users
  const [users, setUsers] = useState<UserProfile[]>([
    { id: '1', name: 'Admin Santé', email: 'admin@minisante.cd', role: 'ADMIN', status: 'ACTIF', lastActive: 'Il y a 2 min' },
    { id: '2', name: 'Dr. Kabila', email: 'kabila.m@minisante.cd', role: 'EDITEUR', status: 'ACTIF', lastActive: 'Il y a 2 heures' },
    { id: '3', name: 'Superviseur Goma', email: 'goma.sup@minisante.cd', role: 'LECTEUR', status: 'EN_ATTENTE', lastActive: '-' },
  ]);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'ADMIN' | 'EDITEUR' | 'LECTEUR'>('LECTEUR');

  const handleTestConnection = async () => {
    setIsTesting(true);
    setConnectionStatus('NONE');
    await new Promise(resolve => setTimeout(resolve, 2000));
    if (dhisUrl && username && password) {
        setConnectionStatus('SUCCESS');
    } else {
        setConnectionStatus('ERROR');
    }
    setIsTesting(false);
  };

  const handleInviteUser = (e: React.FormEvent) => {
    e.preventDefault();
    if(newUserEmail) {
        const newUser: UserProfile = {
            id: Date.now().toString(),
            name: newUserEmail.split('@')[0], // Mock name
            email: newUserEmail,
            role: newUserRole,
            status: 'EN_ATTENTE',
            lastActive: '-'
        };
        setUsers([...users, newUser]);
        setNewUserEmail('');
        setShowInviteForm(false);
        // Note: In a real app, this would trigger a Supabase Edge Function to invite the user via email.
    }
  };

  const handleDeleteUser = (id: string) => {
    if(confirm('Voulez-vous vraiment retirer cet accès ?')) {
        setUsers(users.filter(u => u.id !== id));
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-slate-200 pb-1 gap-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Paramètres du Système</h2>
            <p className="text-slate-500 text-sm">Gérez les connexions externes et les droits d'accès.</p>
        </div>
        <div className="flex gap-1">
            <button
                onClick={() => setActiveTab('USERS')}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'USERS' ? 'border-blue-600 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <Users size={18} />
                Équipe & Accès
            </button>
            <button
                onClick={() => setActiveTab('INTEGRATIONS')}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'INTEGRATIONS' ? 'border-blue-600 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <Server size={18} />
                Intégrations
            </button>
        </div>
      </div>

      {/* CONTENT: USERS TAB */}
      {activeTab === 'USERS' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
                <div>
                    <h3 className="font-bold text-slate-800">Membres de l'équipe</h3>
                    <p className="text-sm text-slate-500">Gérez qui peut accéder au portail d'administration.</p>
                </div>
                <button 
                    onClick={() => setShowInviteForm(!showInviteForm)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 text-sm font-medium"
                >
                    <UserPlus size={18} />
                    Inviter un utilisateur
                </button>
            </div>

            {showInviteForm && (
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
                    <h4 className="font-bold text-slate-800 mb-4">Nouvelle invitation</h4>
                    <form onSubmit={handleInviteUser} className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 w-full">
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email professionnel</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    type="email" 
                                    required
                                    value={newUserEmail}
                                    onChange={e => setNewUserEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="collegue@minisante.cd"
                                />
                            </div>
                        </div>
                        <div className="w-full md:w-48">
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Rôle</label>
                            <select 
                                value={newUserRole}
                                onChange={e => setNewUserRole(e.target.value as any)}
                                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            >
                                <option value="ADMIN">Administrateur</option>
                                <option value="EDITEUR">Éditeur</option>
                                <option value="LECTEUR">Lecteur seul</option>
                            </select>
                        </div>
                        <button type="submit" className="w-full md:w-auto px-6 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 font-medium">
                            Envoyer
                        </button>
                    </form>
                    <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
                        <ShieldAlert size={12} />
                        L'utilisateur recevra un email de Supabase pour configurer son mot de passe.
                    </p>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Utilisateur</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Rôle</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Statut</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Dernière activité</th>
                            <th className="p-4 text-right text-xs font-bold text-slate-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {users.map(user => (
                            <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                                            {user.name.substring(0,2).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-slate-800">{user.name}</div>
                                            <div className="text-xs text-slate-500">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${
                                        user.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                        user.role === 'EDITEUR' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                        'bg-slate-100 text-slate-600 border-slate-200'
                                    }`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="p-4">
                                    {user.status === 'ACTIF' ? (
                                        <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Actif
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1.5 text-xs text-amber-600 font-medium">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Invitation envoyée
                                        </span>
                                    )}
                                </td>
                                <td className="p-4 text-sm text-slate-500">
                                    {user.lastActive}
                                </td>
                                <td className="p-4 text-right">
                                    {user.role !== 'ADMIN' && (
                                        <button 
                                            onClick={() => handleDeleteUser(user.id)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
                                            title="Révoquer l'accès"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {/* CONTENT: INTEGRATIONS TAB */}
      {activeTab === 'INTEGRATIONS' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="border-b border-slate-100 p-6 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                        <span className="text-white font-black text-xs">dhis2</span>
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-slate-800">Connecteur DHIS2</h3>
                        <p className="text-slate-400 text-xs">v2.38 ou supérieur requis</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium border border-green-100">
                    <Shield size={12} />
                    Connexion Chiffrée
                </div>
            </div>
            
            <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-2">
                        <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                            <Globe size={16} className="text-slate-400" /> URL de l'instance
                        </label>
                        <input 
                            type="url" 
                            value={dhisUrl}
                            onChange={(e) => setDhisUrl(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-mono text-sm transition-all"
                            placeholder="https://snis.sante.gouv.cd/api"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Nom d'utilisateur</label>
                        <input 
                            type="text" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                            <Lock size={16} className="text-slate-400" /> Mot de passe
                        </label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                        />
                    </div>
                </div>

                {/* Connection Status Feedback */}
                {connectionStatus === 'SUCCESS' && (
                    <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                        <div className="p-1 bg-emerald-200 rounded-full text-emerald-700">
                            <CheckCircle size={16} />
                        </div>
                        <div>
                            <p className="font-bold text-sm">Connexion établie</p>
                            <p className="text-xs opacity-80">Serveur accessible (Latence: 124ms)</p>
                        </div>
                    </div>
                )}

                {connectionStatus === 'ERROR' && (
                    <div className="p-4 bg-red-50 text-red-800 rounded-xl border border-red-100 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                        <div className="p-1 bg-red-200 rounded-full text-red-700">
                            <Database size={16} />
                        </div>
                        <div>
                            <p className="font-bold text-sm">Échec de connexion</p>
                            <p className="text-xs opacity-80">Vérifiez l'URL et vos identifiants.</p>
                        </div>
                    </div>
                )}

                <div className="pt-6 border-t border-slate-50 flex justify-end gap-3">
                    <button 
                        onClick={handleTestConnection}
                        disabled={isTesting}
                        className="px-5 py-2.5 bg-white text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-800 transition-colors font-medium flex items-center gap-2 disabled:opacity-50 shadow-sm"
                    >
                        {isTesting ? <RefreshCw className="animate-spin" size={18} /> : <RefreshCw size={18} />}
                        Tester
                    </button>
                    <button className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-md hover:shadow-lg font-medium flex items-center gap-2">
                        <Save size={18} />
                        Sauvegarder
                    </button>
                </div>
            </div>
          </div>
      )}
    </div>
  );
};

export default Settings;