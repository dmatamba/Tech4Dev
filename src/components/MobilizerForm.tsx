import React, { useState, useRef } from 'react';
import type { Mobilizer } from '../types';
import { LOCATION_HIERARCHY } from '../constants';
import { Save, AlertCircle, Activity, Upload, FileSpreadsheet, Download, Check, RefreshCw, AlertTriangle, X } from 'lucide-react';

interface MobilizerFormProps {
  onSave: (mobilizer: Omit<Mobilizer, 'id' | 'createdAt'>) => void;
  onBulkSave?: (mobilizers: Omit<Mobilizer, 'id' | 'createdAt'>[]) => Promise<{ success: number; errors: string[] } | void>;
  onCancel: () => void;
}

const MobilizerForm: React.FC<MobilizerFormProps> = ({ onSave, onBulkSave, onCancel }) => {
  const [mode, setMode] = useState<'MANUAL' | 'IMPORT'>('MANUAL');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+243');
  const [hasMobileAccount, setHasMobileAccount] = useState(false);
  const [notes, setNotes] = useState('');
  const [startDate, setStartDate] = useState('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [status, setStatus] = useState<'ACTIF' | 'INACTIF' | 'SUSPENDU'>('ACTIF');
  
  const [province, setProvince] = useState('');
  const [healthZone, setHealthZone] = useState('');
  const [healthArea, setHealthArea] = useState('');
  const [village, setVillage] = useState('');
  const [error, setError] = useState('');
  const [importResult, setImportResult] = useState<{ success: number; errors: string[] } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [importedData, setImportedData] = useState<Omit<Mobilizer, 'id' | 'createdAt'>[]>([]);
  const [importFileName, setImportFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const provinces = Object.keys(LOCATION_HIERARCHY);
  const zones = province ? Object.keys(LOCATION_HIERARCHY[province] || {}) : [];
  const areas = (province && healthZone) ? Object.keys(LOCATION_HIERARCHY[province][healthZone] || {}) : [];
  const villages = (province && healthZone && healthArea) ? LOCATION_HIERARCHY[province][healthZone][healthArea] || [] : [];

  const validatePhone = (phone: string) => /^\+243[0-9]{9}$/.test(phone.replace(/\s/g, ''));

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !province || !healthZone || !healthArea || !village || !phoneNumber) {
      setError('Champs requis manquants.');
      return;
    }
    if (!validatePhone(phoneNumber)) {
      setError('Téléphone invalide (+243...)');
      return;
    }
    onSave({
      firstName, lastName, province, healthZone, healthArea, village, phoneNumber: phoneNumber.replace(/\s/g, ''),
      hasMobileAccount, notes, startDate: startDate || new Date().toISOString().split('T')[0], gender, status
    });
  };

  const parseCSV = (text: string) => {
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) { setError("Fichier vide ou sans en-têtes."); return; }
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const data: Omit<Mobilizer, 'id' | 'createdAt'>[] = [];
    const getIndex = (keywords: string[]) => headers.findIndex(h => keywords.some(k => h.includes(k)));
    const idxFirstName = getIndex(['prenom', 'first']);
    const idxLastName = getIndex(['nom', 'last']);
    const idxPhone = getIndex(['tel', 'phone']);
    const idxProv = getIndex(['prov']);
    const idxZone = getIndex(['zone', 'zs']);
    const idxAire = getIndex(['aire', 'as']);
    const idxVillage = getIndex(['village']);
    
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
      if (row.length < 5) continue;
      data.push({
        firstName: idxFirstName > -1 ? row[idxFirstName] : 'Inconnu',
        lastName: idxLastName > -1 ? row[idxLastName] : 'Inconnu',
        phoneNumber: idxPhone > -1 ? row[idxPhone] : '',
        province: idxProv > -1 ? row[idxProv] : 'Non spécifié',
        healthZone: idxZone > -1 ? row[idxZone] : 'Non spécifié',
        healthArea: idxAire > -1 ? row[idxAire] : 'Non spécifié',
        village: idxVillage > -1 ? row[idxVillage] : 'Non spécifié',
        gender: 'M', status: 'ACTIF', hasMobileAccount: true, startDate: new Date().toISOString().split('T')[0], notes: 'Importé'
      });
    }
    if (data.length > 0) { setImportedData(data); setError(''); } else { setError("Aucune donnée valide."); }
  };

  const handleFile = (file: File) => {
    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => parseCSV(e.target?.result as string);
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-center mb-6">
        <div className="bg-white p-1 rounded-lg border border-gray-200 shadow-sm inline-flex">
          <button onClick={() => setMode('MANUAL')} className={`px-4 py-2 rounded-md text-sm font-medium ${mode === 'MANUAL' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>Manuel</button>
          <button onClick={() => setMode('IMPORT')} className={`px-4 py-2 rounded-md text-sm font-medium ${mode === 'IMPORT' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>Import CSV</button>
        </div>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{mode === 'MANUAL' ? 'Enregistrer' : 'Import'}</h2>
        {error && <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}
        {mode === 'MANUAL' ? (
          <form onSubmit={handleManualSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
               <input placeholder="Prénom" required value={firstName} onChange={e => setFirstName(e.target.value)} className="w-full px-4 py-2 rounded border" />
               <input placeholder="Nom" required value={lastName} onChange={e => setLastName(e.target.value)} className="w-full px-4 py-2 rounded border" />
            </div>
            <div className="grid grid-cols-2 gap-6">
               <input placeholder="Téléphone (+243...)" required value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} className="w-full px-4 py-2 rounded border" />
               <select value={gender} onChange={e => setGender(e.target.value as any)} className="w-full px-4 py-2 rounded border"><option value="M">Homme</option><option value="F">Femme</option></select>
            </div>
            <div className="grid grid-cols-2 gap-6">
                <select value={province} onChange={e => {setProvince(e.target.value); setHealthZone('');}} className="w-full px-4 py-2 rounded border"><option value="">Province</option>{provinces.map(p => <option key={p} value={p}>{p}</option>)}</select>
                <select value={healthZone} onChange={e => {setHealthZone(e.target.value); setHealthArea('');}} className="w-full px-4 py-2 rounded border"><option value="">Zone</option>{zones.map(z => <option key={z} value={z}>{z}</option>)}</select>
            </div>
            <div className="grid grid-cols-2 gap-6">
                <select value={healthArea} onChange={e => setHealthArea(e.target.value)} className="w-full px-4 py-2 rounded border"><option value="">Aire</option>{areas.map(a => <option key={a} value={a}>{a}</option>)}</select>
                <select value={village} onChange={e => setVillage(e.target.value)} className="w-full px-4 py-2 rounded border"><option value="">Village</option>{villages.map(v => <option key={v} value={v}>{v}</option>)}</select>
            </div>
            <div className="flex justify-end gap-3"><button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-100 rounded">Annuler</button><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Enregistrer</button></div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:bg-gray-50" onClick={() => fileInputRef.current?.click()}>
               <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={e => e.target.files && handleFile(e.target.files[0])} />
               <p>{importFileName || "Cliquez pour uploader (CSV)"}</p>
            </div>
            {importedData.length > 0 && <p className="text-green-600">{importedData.length} profils détectés.</p>}
            <div className="flex justify-end gap-3"><button onClick={onCancel} className="px-4 py-2 bg-gray-100 rounded">Annuler</button><button onClick={() => onBulkSave && onBulkSave(importedData)} disabled={importedData.length === 0} className="px-4 py-2 bg-blue-600 text-white rounded">Importer</button></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobilizerForm;