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
  const [dhisUrl, setDhisUrl] = useState('https://play.dhis2.org/demo');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'NONE' | 'SUCCESS' | 'ERROR'>('NONE');
  const [users, setUsers] = useState<UserProfile[]>([
    { id: '1', name: 'Admin Santé', email: 'admin@minisante.cd', role: 'ADMIN', status: 'ACTIF', lastActive: 'Il y a 2 min' }
  ]);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');

  const handleTestConnection = async () => {
    setIsTesting(true);
    setConnectionStatus('NONE');
    await new Promise(resolve => setTimeout(resolve, 2000));
    setConnectionStatus('SUCCESS');
    setIsTesting(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-slate-200 pb-1 gap-4">
        <div><h2 className="text-2xl font-bold text-slate-800">Paramètres</h2></div>
        <div className="flex gap-1">
            <button onClick={() => setActiveTab('USERS')} className={`px-4 py-2 border-b-2 ${activeTab === 'USERS' ? 'border-blue-600 text-blue-600' : 'border-transparent'}`}>Équipe</button>
            <button onClick={() => setActiveTab('INTEGRATIONS')} className={`px-4 py-2 border-b-2 ${activeTab === 'INTEGRATIONS' ? 'border-blue-600 text-blue-600' : 'border-transparent'}`}>Intégrations</button>
        </div>
      </div>
      {activeTab === 'USERS' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <h3 className="font-bold mb-4">Membres</h3>
           <table className="w-full text-left">
             <thead><tr><th className="p-2">Utilisateur</th><th className="p-2">Rôle</th></tr></thead>
             <tbody>
                {users.map(u => <tr key={u.id} className="border-t"><td className="p-2">{u.name} ({u.email})</td><td className="p-2">{u.role}</td></tr>)}
             </tbody>
           </table>
        </div>
      )}
      {activeTab === 'INTEGRATIONS' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
             <h3 className="font-bold">Connecteur DHIS2</h3>
             <input type="url" value={dhisUrl} onChange={e => setDhisUrl(e.target.value)} className="w-full border p-2 rounded" placeholder="URL" />
             <div className="flex gap-2"><button onClick={handleTestConnection} className="px-4 py-2 bg-gray-100 rounded">Tester</button><button className="px-4 py-2 bg-blue-600 text-white rounded">Sauvegarder</button></div>
             {connectionStatus === 'SUCCESS' && <p className="text-green-600">Connexion OK</p>}
          </div>
      )}
    </div>
  );
};

export default Settings;