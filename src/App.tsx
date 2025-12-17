import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import DashboardStats from './components/DashboardStats';
import MobilizerList from './components/MobilizerList';
import MobilizerForm from './components/MobilizerForm';
import AiAnalysis from './components/AiAnalysis';
import Settings from './components/Settings';
import Login from './components/Login';
import { type Mobilizer, AppView } from './types';
import { INITIAL_MOBILIZERS } from './constants';
import { db } from './services/db';
import { supabase } from './services/supabaseClient';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [mobilizers, setMobilizers] = useState<Mobilizer[]>([]);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Check auth session on load
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (session) {
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.warn("Auth session check failed (likely due to missing Supabase config):", err);
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch data when auth changes
  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated]);

  const refreshData = async () => {
    setLoadingData(true);
    try {
      const data = await db.getAll();
      setMobilizers(data);
    } catch (error) {
      // Fallback to mock data if DB fails (Demo mode)
      console.warn("Database connection failed, loading mock data.");
      setMobilizers(INITIAL_MOBILIZERS);
      showNotification("Mode Démo : Données locales chargées (Base de données non connectée).", 'success');
    } finally {
      setLoadingData(false);
    }
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleSaveMobilizer = async (newMobilizerData: Omit<Mobilizer, 'id' | 'createdAt'>) => {
    try {
      // DB Service handles validation and unique constraints
      await db.add(newMobilizerData);
      
      await refreshData();
      setCurrentView(AppView.LIST);
      showNotification("Mobilisateur ajouté avec succès.", 'success');
    } catch (error: any) {
      // Si erreur DB, on simule l'ajout pour la démo
      if (error.message && error.message.includes('fetch')) {
         const mockNew = { ...newMobilizerData, id: Date.now().toString(), createdAt: new Date().toISOString() };
         setMobilizers(prev => [mockNew, ...prev]);
         setCurrentView(AppView.LIST);
         showNotification("Ajouté (Mode Simulation - DB non connectée).", 'success');
      } else {
         alert(error.message); 
      }
    }
  };

  const handleBulkSaveMobilizers = async (newMobilizersData: Omit<Mobilizer, 'id' | 'createdAt'>[]) => {
    try {
        const result = await db.addBulk(newMobilizersData);
        await refreshData();
        
        if (result.errors.length === 0) {
          setCurrentView(AppView.LIST);
          showNotification(`${result.success} mobilisateurs importés avec succès.`, 'success');
        } else {
          if (result.success > 0) {
            showNotification(`Import partiel : ${result.success} ajoutés, ${result.errors.length} ignorés.`, 'success');
          } else {
            showNotification("Aucun mobilisateur importé. Vérifiez le rapport d'erreurs.", 'error');
          }
        }
        return result;
    } catch (e) {
        // Fallback demo
        const mockAdded = newMobilizersData.map((m, i) => ({ ...m, id: `bulk-${Date.now()}-${i}`, createdAt: new Date().toISOString() }));
        setMobilizers(prev => [...mockAdded, ...prev]);
        setCurrentView(AppView.LIST);
        showNotification(`${newMobilizersData.length} mobilisateurs importés (Mode Simulation).`, 'success');
        return { success: newMobilizersData.length, errors: [] };
    }
  };

  const handleDeleteMobilizer = async (id: string) => {
     try {
       await db.delete(id);
       await refreshData();
       showNotification("Mobilisateur supprimé.", 'success');
     } catch (e) {
        // Fallback demo
        setMobilizers(prev => prev.filter(m => m.id !== id));
        showNotification("Mobilisateur supprimé (Mode Simulation).", 'success');
     }
  };

  const renderContent = () => {
    if (loadingData && mobilizers.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={48} />
            </div>
        );
    }

    switch (currentView) {
      case AppView.DASHBOARD:
        return <DashboardStats mobilizers={mobilizers} />;
      case AppView.LIST:
        return (
          <MobilizerList 
            mobilizers={mobilizers} 
            setMobilizers={setMobilizers} 
            onDelete={handleDeleteMobilizer}
            showNotification={showNotification}
          />
        );
      case AppView.ADD:
        return (
          <MobilizerForm 
            onSave={handleSaveMobilizer} 
            onBulkSave={handleBulkSaveMobilizers}
            onCancel={() => setCurrentView(AppView.LIST)} 
          />
        );
      case AppView.AI_INSIGHTS:
        return <AiAnalysis mobilizers={mobilizers} />;
      case AppView.SETTINGS:
        return <Settings />;
      default:
        return <DashboardStats mobilizers={mobilizers} />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout currentView={currentView} setCurrentView={setCurrentView} onLogout={handleLogout}>
      <div className="max-w-7xl mx-auto">
        {notification && (
          <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white animate-fade-in-down ${notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
            {notification.message}
          </div>
        )}

        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {currentView === AppView.DASHBOARD && "Tableau de Bord"}
            {currentView === AppView.LIST && "Base de Données Mobilisateurs"}
            {currentView === AppView.ADD && "Ajouter un Mobilisateur"}
            {currentView === AppView.AI_INSIGHTS && "Analyses Intelligentes"}
            {currentView === AppView.SETTINGS && "Paramètres du Système"}
          </h1>
          <p className="text-gray-500 mt-1">
             {currentView === AppView.DASHBOARD && "Vue d'ensemble de la couverture et des statistiques."}
             {currentView === AppView.LIST && "Gérez, filtrez et exportez vos listes de mobilisateurs."}
             {currentView === AppView.SETTINGS && "Configuration des intégrations externes (DHIS2, Mobile Money)."}
          </p>
        </header>
        {renderContent()}
      </div>
    </Layout>
  );
};

export default App;