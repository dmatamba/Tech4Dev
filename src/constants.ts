import type { Hierarchy, Mobilizer } from './types';

// Mock Data for DRC Health Pyramid Structure representing the 26 provinces
export const LOCATION_HIERARCHY: Hierarchy = {
  "Kinshasa": {
    "Gombe": {
      "Gombe-Matadi": ["Village A", "Village B"],
      "Fleuve": ["Port", "Quartier 1"]
    },
    "Limete": {
      "Kingabwa": ["Pêcheurs", "Grand Monde"],
      "Mombele": ["Rue A", "Rue B"]
    },
    "Ngaliema": {
      "Binza": ["Pigeon", "Ozone"],
      "Kinsuka": ["Pompage", "Mimosa"]
    }
  },
  "Kongo-Central": {
    "Matadi": {
      "Ville Basse": ["Port", "Gare"],
      "Ville Haute": ["Centre", "Kinkanda"]
    },
    "Boma": {
        "Kalamu": ["Boma Rive", "Mbangu"],
        "Nzadi": ["Soko", "Kiveve"]
    },
    "Mbanza-Ngungu": {
        "Noki": ["Centre", "Loma"],
        "Ngungu": ["Ville", "Mission"]
    }
  },
  "Kwango": { 
    "Kenge": { "Ville": ["Centre", "Mission"] },
    "Popokabaka": { "Centre": ["Village A"] }
  },
  "Kwilu": { 
    "Bandundu": { "Basoko": ["Centre", "Rivière"] },
    "Kikwit": { "Kazamba": ["Ville Haute", "Ville Basse"] }
  },
  "Mai-Ndombe": { "Inongo": { "Centre": ["Port", "Cité"] } },
  "Kasaï": { "Tshikapa": { "Kanzala": ["Centre", "Marché"] } },
  "Kasaï-Central": { "Kananga": { "Nganza": ["Centre", "Gare"], "Katoka": ["Mission"] } },
  "Kasaï-Oriental": {
    "Mbuji-Mayi": {
        "Dibindi": ["Misesa", "Bonzola"],
        "Diulu": ["Tshikisha", "Masanka"]
    }
  },
  "Lomami": { "Kabinda": { "Centre": ["Ville"] }, "Mwene-Ditu": { "Bondoyi": ["Gare"] } },
  "Sankuru": { "Lusambo": { "Ville": ["Centre"] }, "Lodja": { "Centre": ["Marché"] } },
  "Maniema": { "Kindu": { "Mikelenge": ["Centre", "Bloc 1"], "Alunguli": ["Rive Droite"] } },
  "Sud-Kivu": {
    "Bukavu": {
        "Ibanda": ["Panzi", "Ndendere"],
        "Kadutu": ["Nkafu", "Kasali"]
    },
    "Uvira": { "Centre": ["Port", "Mulongwe"] }
  },
  "Nord-Kivu": {
    "Goma": {
      "Kahembe": ["Av. des Musée", "Av. Kivu"],
      "Mikeno": ["Q. Les Volcans", "Q. Mapendo"]
    },
    "Karisimbi": {
      "Majengo": ["Bloc 1", "Bloc 2"],
      "Virunga": ["Camp", "Marché"]
    },
    "Beni": { "Centre": ["Mabakanga", "Matonge"] }
  },
  "Ituri": {
    "Bunia": {
        "Nyakasanza": ["Simbiduso", "Hoho"],
        "Shari": ["Mudzipela", "Kongo"]
    }
  },
  "Haut-Uele": {
      "Isiro": {
          "Kupa": ["Centre", "Marché"],
          "Mambaya": ["Quartier 1", "Quartier 2"]
      }
  },
  "Bas-Uele": { "Buta": { "Centre": ["Centre", "Mission"] } },
  "Tshopo": {
      "Kisangani": {
          "Makiso": ["Plateau", "Lumumba"],
          "Kabondo": ["Boyoma", "Kisangani"]
      }
  },
  "Haut-Katanga": {
    "Lubumbashi": {
      "Kamalondo": ["Centre", "Gare"],
      "Kenya": ["Marché Kenya", "Stade"]
    },
    "Likasi": { "Centre": ["Ville"] }
  },
  "Lualaba": {
    "Kolwezi": {
        "Dilala": ["Mutoshi", "Kasulo"],
        "Manika": ["Mutoshi", "Biashara"]
    }
  },
  "Haut-Lomami": { "Kamina": { "Centre": ["Gare", "Base"] } },
  "Tanganyika": { "Kalemie": { "Lukuga": ["Plage", "Centre"] } },
  "Nord-Ubangi": { "Gbadolite": { "Molegbe": ["Centre", "Barrage"] } },
  "Sud-Ubangi": { "Gemena": { "Centre": ["Marché", "Hôpital"] } },
  "Mongala": { "Lisala": { "Centre": ["Port"] } },
  "Tshuapa": { "Boende": { "Centre": ["Port"] } },
  "Équateur": { "Mbandaka": { "Wangata": ["Centre", "Port"] } }
};

export const INITIAL_MOBILIZERS: Mobilizer[] = [
  {
    id: '1',
    firstName: 'Jean',
    lastName: 'Ilunga',
    province: 'Kinshasa',
    healthZone: 'Limete',
    healthArea: 'Kingabwa',
    village: 'Pêcheurs',
    phoneNumber: '+243812345678',
    hasMobileAccount: true,
    createdAt: new Date().toISOString(),
    gender: 'M',
    status: 'ACTIF',
    startDate: '2023-01-15'
  },
  {
    id: '2',
    firstName: 'Marie',
    lastName: 'Kabuo',
    province: 'Nord-Kivu',
    healthZone: 'Goma',
    healthArea: 'Kahembe',
    village: 'Av. Kivu',
    phoneNumber: '+243998765432',
    hasMobileAccount: true,
    createdAt: new Date().toISOString(),
    gender: 'F',
    status: 'ACTIF',
    startDate: '2023-03-10'
  },
  {
    id: '3',
    firstName: 'Paul',
    lastName: 'Mutombo',
    province: 'Haut-Katanga',
    healthZone: 'Lubumbashi',
    healthArea: 'Kamalondo',
    village: 'Centre',
    phoneNumber: '+243851112233',
    hasMobileAccount: false,
    createdAt: new Date().toISOString(),
    gender: 'M',
    status: 'INACTIF',
    startDate: '2022-11-05'
  },
  {
    id: '4',
    firstName: 'Sophie',
    lastName: 'Masika',
    province: 'Ituri',
    healthZone: 'Bunia',
    healthArea: 'Nyakasanza',
    village: 'Simbiduso',
    phoneNumber: '+243990001122',
    hasMobileAccount: true,
    createdAt: new Date().toISOString(),
    gender: 'F',
    status: 'ACTIF',
    startDate: '2023-06-20'
  },
  {
    id: '5',
    firstName: 'Patrice',
    lastName: 'Lumumba',
    province: 'Tshopo',
    healthZone: 'Kisangani',
    healthArea: 'Makiso',
    village: 'Plateau',
    phoneNumber: '+243819998877',
    hasMobileAccount: true,
    createdAt: new Date().toISOString(),
    gender: 'M',
    status: 'ACTIF',
    startDate: '2023-02-01'
  }
];