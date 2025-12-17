import { supabase } from './supabaseClient';
import { Mobilizer } from '../types';

// Mapping Helper: Frontend (camelCase) <-> DB (snake_case)
const mapToDb = (m: Partial<Mobilizer>) => ({
  first_name: m.firstName,
  last_name: m.lastName,
  province: m.province,
  health_zone: m.healthZone,
  health_area: m.healthArea,
  village: m.village,
  phone_number: m.phoneNumber,
  has_mobile_account: m.hasMobileAccount,
  gender: m.gender,
  status: m.status,
  notes: m.notes,
  start_date: m.startDate,
  // id et created_at sont gérés par Supabase
});

const mapFromDb = (row: any): Mobilizer => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  province: row.province,
  healthZone: row.health_zone,
  healthArea: row.health_area,
  village: row.village,
  phoneNumber: row.phone_number,
  hasMobileAccount: row.has_mobile_account,
  gender: row.gender,
  status: row.status,
  notes: row.notes,
  startDate: row.start_date,
  createdAt: row.created_at,
});

class DatabaseService {
  
  // LECTURE
  async getAll(): Promise<Mobilizer[]> {
    const { data, error } = await supabase
      .from('mobilizers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching mobilizers:', error);
      throw error;
    }

    return (data || []).map(mapFromDb);
  }

  // AJOUT SINGLE
  async add(mobilizer: Omit<Mobilizer, 'id' | 'createdAt'>): Promise<Mobilizer> {
    const dbPayload = mapToDb(mobilizer);

    const { data, error } = await supabase
      .from('mobilizers')
      .insert([dbPayload])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // Postgres unique_violation code
        throw new Error(`Le numéro de téléphone ${mobilizer.phoneNumber} existe déjà.`);
      }
      throw error;
    }

    return mapFromDb(data);
  }

  // IMPORT DE MASSE (Batch)
  async addBulk(mobilizers: Omit<Mobilizer, 'id' | 'createdAt'>[]): Promise<{ success: number; errors: string[] }> {
    const errors: string[] = [];
    const validPayloads: any[] = [];
    
    // Vérification basique avant envoi (les vrais doublons seront catchés par l'insert)
    // Supabase permet ignoreDuplicates mais on veut savoir lesquels ont échoué.
    // Pour simplifier l'UX ici, on tente d'insérer un par un ou par petits lots pour capturer les erreurs précises,
    // ou on fait un gros insert avec onConflict.
    
    // Approche Production : On vérifie d'abord les numéros existants
    const phones = mobilizers.map(m => m.phoneNumber);
    const { data: existing } = await supabase
      .from('mobilizers')
      .select('phone_number')
      .in('phone_number', phones);
    
    const existingSet = new Set(existing?.map((e: any) => e.phone_number));

    for (const m of mobilizers) {
      if (existingSet.has(m.phoneNumber)) {
        errors.push(`Ignoré (Existe déjà): ${m.firstName} ${m.lastName} (${m.phoneNumber})`);
      } else {
        validPayloads.push(mapToDb(m));
      }
    }

    if (validPayloads.length > 0) {
      const { error } = await supabase.from('mobilizers').insert(validPayloads);
      if (error) {
         console.error("Bulk insert error", error);
         throw new Error("Erreur lors de l'import massif.");
      }
    }

    return { success: validPayloads.length, errors };
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('mobilizers')
      .delete()
      .eq('id', id);
      
    if (error) throw error;
  }
}

export const db = new DatabaseService();