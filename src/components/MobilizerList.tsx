import React, { useState, useMemo } from 'react';
import type { Mobilizer } from '../types';
import { Search, Filter, Phone, CheckCircle, XCircle, Wand2, Loader2, Trash2, Download, AlertTriangle, User, Smartphone, MapPin, Activity } from 'lucide-react';
import { generateSyntheticMobilizers } from '../services/geminiService';

interface MobilizerListProps {
  mobilizers: Mobilizer[];
  setMobilizers: React.Dispatch<React.SetStateAction<Mobilizer[]>>;
  onDelete: (id: string) => void;
  showNotification: (message: string, type: 'success' | 'error') => void;
}

const MobilizerList: React.FC<MobilizerListProps> = ({ mobilizers, setMobilizers, onDelete, showNotification }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProvince, setFilterProvince] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMobileAccount, setFilterMobileAccount] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const provinces = useMemo(() => Array.from(new Set(mobilizers.map(m => m.province))).sort(), [mobilizers]);

  const zones = useMemo(() => {
    let relevantMobilizers = mobilizers;
    if (filterProvince) {
      relevantMobilizers = mobilizers.filter(m => m.province === filterProvince);
    }
    return Array.from(new Set(relevantMobilizers.map(m => m.healthZone))).sort();
  }, [mobilizers, filterProvince]);

  const filteredMobilizers = mobilizers.filter(m => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      m.firstName.toLowerCase().includes(term) ||
      m.lastName.toLowerCase().includes(term) ||
      m.village.toLowerCase().includes(term) ||
      m.phoneNumber.toLowerCase().includes(term) ||
      m.healthZone.toLowerCase().includes(term);
      
    const matchesProvince = filterProvince ? m.province === filterProvince : true;
    const matchesZone = filterZone ? m.healthZone === filterZone : true;
    const matchesGender = filterGender ? m.gender === filterGender : true;
    const matchesStatus = filterStatus ? m.status === filterStatus : true;
    const matchesMobileAccount = filterMobileAccount === '' ? true : (filterMobileAccount === 'true' ? m.hasMobileAccount : !m.hasMobileAccount);
    
    return matchesSearch && matchesProvince && matchesZone && matchesGender && matchesStatus && matchesMobileAccount;
  });

  const handleGenerateData = async () => {
    setIsGenerating(true);
    try {
      const newMobilizers = await generateSyntheticMobilizers(3);
      const completeMobilizers: Mobilizer[] = newMobilizers.map((m, i) => ({
        ...m,
        id: `gen-${Date.now()}-${i}`,
        createdAt: new Date().toISOString(),
        firstName: m.firstName || 'Inconnu',
        lastName: m.lastName || 'Inconnu',
        province: m.province || 'Non spécifié',
        healthZone: m.healthZone || 'Non spécifié',
        healthArea: m.healthArea || 'Non spécifié',
        village: m.village || 'Non spécifié',
        phoneNumber: m.phoneNumber || '+243000000000',
        hasMobileAccount: m.hasMobileAccount || false,
        gender: m.gender || 'M',
        status: m.status || 'ACTIF',
        startDate: m.startDate || new Date().toISOString().split('T')[0]
      } as Mobilizer));
      
      setMobilizers(prev => [...prev, ...completeMobilizers]);
      showNotification(`${completeMobilizers.length} mobilisateurs générés avec succès.`, 'success');
    } catch (e) {
      console.error(e);
      showNotification("Erreur lors de la génération avec Gemini.", 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCSV = () => {
    if (filteredMobilizers.length === 0) {
      showNotification("Aucune donnée à exporter.", 'error');
      return;
    }
    showNotification("Lancement de l'exportation CSV...", 'success');
    setTimeout(() => {
        const headers = [
        "Prénom", "Nom", "Genre", "Statut", "Province", "Zone de Santé", "Aire de Santé", 
        "Village", "Téléphone", "Compte Mobile", "Date Début", "Notes", "Date Création"
        ];
        const rows = filteredMobilizers.map(m => [
        `"${m.firstName}"`, `"${m.lastName}"`, m.gender, m.status, `"${m.province}"`,
        `"${m.healthZone}"`, `"${m.healthArea}"`, `"${m.village}"`, `"${m.phoneNumber}"`,
        m.hasMobileAccount ? "Oui" : "Non", m.startDate || "", `"${(m.notes || "").replace(/"/g, '""')}"`, m.createdAt
        ]);
        const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
        const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `mobilisateurs_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showNotification("Export CSV terminé.", 'success');
    }, 100);
  };

  const confirmDelete = () => {
    if (deleteId) {
      onDelete(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col xl:flex-row justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4 flex-1 flex-wrap">
          <div className="relative flex-1 min-w-[250px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              aria-label="Rechercher des mobilisateurs"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          
          <div className="relative min-w-[180px]">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <select
              aria-label="Filtrer par province"
              value={filterProvince}
              onChange={(e) => { setFilterProvince(e.target.value); setFilterZone(''); }}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
            >
              <option value="">Toutes les Provinces</option>
              {provinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div className="relative min-w-[180px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <select
              aria-label="Filtrer par zone de santé"
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value)}
              disabled={zones.length === 0}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">Toutes les Zones</option>
              {zones.map(z => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>

          <div className="relative min-w-[160px]">
            <Activity className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <select
              aria-label="Filtrer par statut"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
            >
              <option value="">Tous les Statuts</option>
              <option value="ACTIF">Actif</option>
              <option value="INACTIF">Inactif</option>
              <option value="SUSPENDU">Suspendu</option>
            </select>
          </div>

          <div className="relative min-w-[180px]">
            <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <select
              aria-label="Filtrer par compte mobile money"
              value={filterMobileAccount}
              onChange={(e) => setFilterMobileAccount(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
            >
              <option value="">Mobile Money (Tous)</option>
              <option value="true">Avec Compte</option>
              <option value="false">Sans Compte</option>
            </select>
          </div>

          <div className="relative min-w-[140px]">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <select
              aria-label="Filtrer par genre"
              value={filterGender}
              onChange={(e) => setFilterGender(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
            >
              <option value="">Genre (Tous)</option>
              <option value="M">Homme</option>
              <option value="F">Femme</option>
            </select>
          </div>

        </div>
        
        <div className="flex gap-2 justify-end xl:justify-start">
             <button
                onClick={handleExportCSV}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                title="Exporter CSV"
                aria-label="Exporter la liste en CSV"
              >
                <Download size={18} />
              </button>
              <button
                onClick={handleGenerateData}
                disabled={isGenerating}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-70"
                title="Générer avec IA"
              >
                {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
                <span className="hidden md:inline">IA</span>
              </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">Nom Complet</th>
                <th className="p-4 font-semibold">Localisation</th>
                <th className="p-4 font-semibold">Statut</th>
                <th className="p-4 font-semibold">Contact</th>
                <th className="p-4 font-semibold text-center">Mobile Money</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMobilizers.length > 0 ? (
                filteredMobilizers.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${m.gender === 'F' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'}`}>
                           {m.gender || 'M'}
                         </div>
                         <div>
                            <div className="font-medium text-gray-900">{m.firstName} {m.lastName}</div>
                            <div className="text-xs text-gray-500">ID: {m.id.substring(0, 6)}</div>
                         </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm font-medium text-gray-800">{m.province}</div>
                      <div className="text-xs text-gray-500">{m.healthZone} &gt; {m.village}</div>
                    </td>
                    <td className="p-4">
                       <span className={`px-2 py-1 rounded text-xs font-medium ${m.status === 'ACTIF' ? 'bg-green-100 text-green-700' : m.status === 'SUSPENDU' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                         {m.status}
                       </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Phone size={14} className="text-gray-400" />
                        {m.phoneNumber}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      {m.hasMobileAccount ? <CheckCircle size={16} className="text-green-500 inline" /> : <XCircle size={16} className="text-red-400 inline" />}
                    </td>
                    <td className="p-4 text-right">
                       <button 
                        onClick={() => setDeleteId(m.id)} 
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        title="Supprimer"
                        aria-label="Supprimer le mobilisateur"
                       >
                         <Trash2 size={18} />
                       </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">Aucun résultat.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2"><AlertTriangle className="text-red-600"/> Confirmer la suppression</h3>
            <p className="text-gray-600">Action irréversible.</p>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 bg-gray-100 rounded-lg">Annuler</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg">Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobilizerList;