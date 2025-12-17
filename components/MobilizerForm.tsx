import React, { useState, useRef } from 'react';
import { Mobilizer, Hierarchy } from '../types';
import { LOCATION_HIERARCHY } from '../constants';
import { Save, AlertCircle, Activity, Upload, FileSpreadsheet, Download, Check, RefreshCw, AlertTriangle, X } from 'lucide-react';

interface MobilizerFormProps {
  onSave: (mobilizer: Omit<Mobilizer, 'id' | 'createdAt'>) => void;
  onBulkSave?: (mobilizers: Omit<Mobilizer, 'id' | 'createdAt'>[]) => Promise<{ success: number; errors: string[] } | void>;
  onCancel: () => void;
}

const MobilizerForm: React.FC<MobilizerFormProps> = ({ onSave, onBulkSave, onCancel }) => {
  const [mode, setMode] = useState<'MANUAL' | 'IMPORT'>('MANUAL');

  // Manual Form States
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+243');
  const [hasMobileAccount, setHasMobileAccount] = useState(false);
  const [notes, setNotes] = useState('');
  const [startDate, setStartDate] = useState('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [status, setStatus] = useState<'ACTIF' | 'INACTIF' | 'SUSPENDU'>('ACTIF');
  
  // Hierarchy States
  const [province, setProvince] = useState('');
  const [healthZone, setHealthZone] = useState('');
  const [healthArea, setHealthArea] = useState('');
  const [village, setVillage] = useState('');

  const [error, setError] = useState('');
  
  // Import Results State
  const [importResult, setImportResult] = useState<{ success: number; errors: string[] } | null>(null);

  // Import States
  const [dragActive, setDragActive] = useState(false);
  const [importedData, setImportedData] = useState<Omit<Mobilizer, 'id' | 'createdAt'>[]>([]);
  const [importFileName, setImportFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Derived options based on selection
  const provinces = Object.keys(LOCATION_HIERARCHY);
  const zones = province ? Object.keys(LOCATION_HIERARCHY[province] || {}) : [];
  const areas = (province && healthZone) ? Object.keys(LOCATION_HIERARCHY[province][healthZone] || {}) : [];
  const villages = (province && healthZone && healthArea) ? LOCATION_HIERARCHY[province][healthZone][healthArea] || [] : [];

  const validatePhone = (phone: string) => {
    // Regex pour RDC: Commence par +243 suivi de 9 chiffres (ex: +243 81 234 56 78)
    const drcPhoneRegex = /^\+243[0-9]{9}$/;
    return drcPhoneRegex.test(phone.replace(/\s/g, ''));
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 1. Validation des champs requis
    if (!firstName || !lastName || !province || !healthZone || !healthArea || !village || !phoneNumber) {
      setError('Veuillez remplir tous les champs obligatoires marqués par *.');
      return;
    }

    // 2. Validation stricte du téléphone
    if (!validatePhone(phoneNumber)) {
      setError('Format de téléphone invalide. Utilisez le format: +243 suivi de 9 chiffres (ex: +243810000000).');
      return;
    }

    // Tentative de sauvegarde
    try {
      onSave({
        firstName,
        lastName,
        province,
        healthZone,
        healthArea,
        village,
        phoneNumber: phoneNumber.replace(/\s/g, ''), // Clean spaces
        hasMobileAccount,
        notes,
        startDate: startDate || new Date().toISOString().split('T')[0],
        gender,
        status
      });
    } catch (e: any) {
       // Error bubbling handled by parent
    }
  };

  // Import Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const parseCSV = (text: string) => {
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) {
      setError("Le fichier semble vide ou ne contient pas d'en-têtes.");
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const data: Omit<Mobilizer, 'id' | 'createdAt'>[] = [];

    // Helper to find column index loosely
    const getIndex = (keywords: string[]) => headers.findIndex(h => keywords.some(k => h.includes(k)));

    const idxFirstName = getIndex(['prenom', 'first', 'first_name']);
    const idxLastName = getIndex(['nom', 'last', 'last_name', 'postnom']);
    const idxPhone = getIndex(['tel', 'phone', 'numero']);
    const idxProv = getIndex(['prov']);
    const idxZone = getIndex(['zone', 'zs']);
    const idxAire = getIndex(['aire', 'as', 'area']);
    const idxVillage = getIndex(['village', 'quartier', 'avenue']);
    const idxGender = getIndex(['genre', 'sexe', 'sex']);
    const idxStatus = getIndex(['statut', 'status']);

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
        gender: (idxGender > -1 && row[idxGender].toUpperCase().startsWith('F')) ? 'F' : 'M',
        status: (idxStatus > -1 && ['INACTIF', 'SUSPENDU'].includes(row[idxStatus].toUpperCase())) ? row[idxStatus].toUpperCase() as any : 'ACTIF',
        hasMobileAccount: true, 
        startDate: new Date().toISOString().split('T')[0],
        notes: 'Importé via fichier'
      });
    }

    if (data.length > 0) {
      setImportedData(data);
      setImportResult(null); // Reset previous results
      setError('');
    } else {
      setError("Aucune donnée valide trouvée dans le fichier.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const handleBulkSubmit = async () => {
    if (importedData.length > 0 && onBulkSave) {
      const result = await onBulkSave(importedData);
      if (result) {
        setImportResult(result);
        if (result.errors.length === 0) {
            // Success logic handled by App.tsx (redirect), 
            // but we clear data just in case
            setImportedData([]);
        }
      }
    }
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Prénom,Nom,Sexe,Province,Zone_Sante,Aire_Sante,Village,Telephone,Statut\nJean,Mutombo,M,Kinshasa,Limete,Kingabwa,Pêcheurs,+243810000000,ACTIF";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "modele_import_mobilisateurs.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* View Switcher */}
      <div className="flex justify-center mb-6">
        <div className="bg-white p-1 rounded-lg border border-gray-200 shadow-sm inline-flex">
          <button
            onClick={() => setMode('MANUAL')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${mode === 'MANUAL' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            Saisie Manuelle
          </button>
          <button
            onClick={() => setMode('IMPORT')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${mode === 'IMPORT' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Upload size={16} />
            Import Fichier (Excel/CSV)
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {mode === 'MANUAL' ? 'Enregistrer un Mobilisateur' : 'Import de Masse (ODK / Kobocollect / Excel)'}
        </h2>
        
        {/* DATABASE INTEGRITY WARNING */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-100 text-blue-800 rounded-lg flex items-start gap-3">
            <Activity className="shrink-0 mt-1" size={20} />
            <div className="text-sm">
                <p className="font-bold">Règles de Qualité des Données activées</p>
                <p>Le système vérifiera automatiquement l'unicité des numéros de téléphone et le format (+243) avant l'enregistrement.</p>
            </div>
        </div>
        
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 border border-red-100 animate-pulse">
            <AlertCircle size={20} />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* IMPORT REPORT DISPLAY */}
        {importResult && importResult.errors.length > 0 && (
            <div className="mb-6 bg-orange-50 border border-orange-200 rounded-xl p-6 animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-lg font-bold text-orange-800 flex items-center gap-2">
                            <AlertTriangle className="text-orange-600" />
                            Rapport d'importation
                        </h3>
                        <p className="text-sm text-orange-700 mt-1">
                            L'opération est terminée. <span className="font-bold">{importResult.success}</span> mobilisateurs ont été ajoutés avec succès.
                            Cependant, <span className="font-bold">{importResult.errors.length}</span> lignes ont été ignorées car les numéros de téléphone existent déjà dans la base.
                        </p>
                    </div>
                    <button onClick={() => setImportResult(null)} className="text-orange-400 hover:text-orange-700">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="bg-white border border-orange-100 rounded-lg max-h-60 overflow-y-auto">
                    <ul className="divide-y divide-orange-50">
                        {importResult.errors.map((err, idx) => (
                            <li key={idx} className="p-3 text-sm text-orange-800 hover:bg-orange-50 transition-colors flex items-start gap-2">
                                <span className="mt-1 block w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0"></span>
                                {err}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        )}

        {mode === 'MANUAL' ? (
          <form onSubmit={handleManualSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Ex: Jean"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Ex: Mutombo"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'M' | 'F')}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="M">Homme</option>
                  <option value="F">Femme</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Activity size={16} className="text-blue-500" />
                  Statut
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="ACTIF">Actif</option>
                  <option value="INACTIF">Inactif</option>
                  <option value="SUSPENDU">Suspendu</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de Téléphone *</label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none font-mono ${phoneNumber && !validatePhone(phoneNumber) ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                  placeholder="+243..."
                />
                <div className="flex justify-between mt-1">
                    <p className="text-xs text-gray-500">Ex: +243819999999 (Code + 9 chiffres)</p>
                    {phoneNumber && !validatePhone(phoneNumber) && (
                        <p className="text-xs text-red-500 font-bold">Format invalide</p>
                    )}
                </div>
              </div>
              <div className="flex items-center pt-6">
                <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded-lg w-full transition-colors">
                  <input
                    type="checkbox"
                    checked={hasMobileAccount}
                    onChange={(e) => setHasMobileAccount(e.target.checked)}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700 font-medium">Compte Mobile Money Actif ?</span>
                </label>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Localisation</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Province *</label>
                  <select
                    value={province}
                    required
                    onChange={(e) => {
                      setProvince(e.target.value);
                      setHealthZone('');
                      setHealthArea('');
                      setVillage('');
                    }}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                  >
                    <option value="">Sélectionner une province</option>
                    {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zone de Santé *</label>
                  <select
                    value={healthZone}
                    required
                    onChange={(e) => {
                      setHealthZone(e.target.value);
                      setHealthArea('');
                      setVillage('');
                    }}
                    disabled={!province}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    <option value="">Sélectionner une zone</option>
                    {zones.map(z => <option key={z} value={z}>{z}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Aire de Santé *</label>
                  <select
                    value={healthArea}
                    required
                    onChange={(e) => {
                      setHealthArea(e.target.value);
                      setVillage('');
                    }}
                    disabled={!healthZone}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    <option value="">Sélectionner une aire</option>
                    {areas.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Village / Quartier *</label>
                  <select
                    value={village}
                    required
                    onChange={(e) => setVillage(e.target.value)}
                    disabled={!healthArea}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    <option value="">Sélectionner un village</option>
                    {villages.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optionnel)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none h-24 resize-none"
                placeholder="Ajouter des commentaires ou informations supplémentaires..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-2 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors font-medium"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
              >
                <Save size={18} />
                Enregistrer
              </button>
            </div>
          </form>
        ) : (
          /* IMPORT MODE */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-gray-600">
                Téléversez un fichier CSV généré par ODK, Kobocollect, RapidPro ou Excel.
              </p>
              <button onClick={downloadTemplate} className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                <Download size={14} /> Télécharger le modèle
              </button>
            </div>

            <div 
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                ref={fileInputRef}
                type="file" 
                accept=".csv"
                className="hidden" 
                onChange={handleFileChange}
              />
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                   <FileSpreadsheet size={32} />
                </div>
                <div>
                   <p className="text-lg font-medium text-gray-700">
                     {importFileName ? importFileName : "Glissez-déposez votre fichier ici"}
                   </p>
                   <p className="text-sm text-gray-500 mt-1">ou cliquez pour parcourir (Format CSV uniquement)</p>
                </div>
              </div>
            </div>

            {importedData.length > 0 && (
              <div className="mt-6">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                   <Check className="text-green-500" size={20} />
                   {importedData.length} profils détectés
                </h3>
                
                <div className="mb-4 text-xs text-orange-700 bg-orange-50 p-2 rounded border border-orange-100 flex items-center gap-2">
                    <AlertTriangle size={14} />
                    Les doublons (numéros de téléphone existants) seront automatiquement ignorés lors de l'import.
                </div>

                <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="p-3 font-semibold">Prénom</th>
                        <th className="p-3 font-semibold">Nom</th>
                        <th className="p-3 font-semibold">Téléphone</th>
                        <th className="p-3 font-semibold">Localisation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {importedData.map((m, i) => (
                        <tr key={i}>
                          <td className="p-3">{m.firstName}</td>
                          <td className="p-3">{m.lastName}</td>
                          <td className="p-3">{m.phoneNumber}</td>
                          <td className="p-3">{m.province} &gt; {m.healthZone}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-2 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors font-medium"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleBulkSubmit}
                disabled={importedData.length === 0}
                className="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw size={18} />
                Importer {importedData.length > 0 ? `(${importedData.length})` : ''}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobilizerForm;