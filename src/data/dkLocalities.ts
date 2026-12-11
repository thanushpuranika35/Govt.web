import type { AreaType } from "../types/grievance";

export interface LocalityGroup {
  id: string;
  label: string;
  area_type: AreaType;
  civic_body_hint: string;
  localities: string[];
}

export const DK_LOCALITY_GROUPS: LocalityGroup[] = [
  {
    id: "mangaluru-urban",
    label: "Mangaluru Urban & City Wards (Urban)",
    area_type: "Urban",
    civic_body_hint:
      "Mangaluru City Corporation (MCC), Smart City Cell, Urban MESCOM / KUWSDB",
    localities: [
      "Hampankatta",
      "Kadri",
      "Bejai",
      "Kankanady",
      "Surathkal",
      "Derebail",
      "Kavoor",
      "Bajpe",
      "Ullal",
      "Mulki",
      "Moodbidri",
      "Valencia",
      "Pandeshwar",
      "Bendoorwell",
      "Attavar",
      "Mannagudda",
      "Urwa",
      "Ladyhill",
      "Lalbagh",
      "Kottara",
      "Kulai",
      "Panambur",
      "Padil",
      "Jeppu",
      "Morgan's Gate",
    ],
  },
  {
    id: "bantwal-rural",
    label: "Bantwal Taluk — Rural Towns & Villages (Rural)",
    area_type: "Rural",
    civic_body_hint:
      "Bantwal Taluk Panchayat / Grama Panchayat, Rural MESCOM, DK PWD / Rural Drinking Water",
    localities: [
      "Bantwal",
      "BC Road",
      "Panemangalore",
      "Vittla",
      "Melkar",
      "Mani",
      "Kalladka",
      "Farangipete",
      "Ammunje",
      "Polali",
      "Punjalkatte",
      "Salethur",
      "Sajipa",
    ],
  },
  {
    id: "belthangady-rural",
    label: "Belthangady Taluk — Rural Towns & Villages (Rural)",
    area_type: "Rural",
    civic_body_hint:
      "Belthangady Taluk Panchayat / Grama Panchayat, Rural MESCOM, DK PWD",
    localities: [
      "Belthangady",
      "Guruvayanakere",
      "Ujire",
      "Dharmasthala",
      "Madanthyar",
      "Venoor",
      "Kokkada",
      "Neriya",
      "Mundaje",
      "Gerukatte",
    ],
  },
  {
    id: "puttur-rural",
    label: "Puttur Taluk — Rural Towns & Villages (Rural)",
    area_type: "Rural",
    civic_body_hint:
      "Puttur Taluk Panchayat / Grama Panchayat, Rural MESCOM, DK PWD / RDPR",
    localities: [
      "Puttur",
      "Uppinangady",
      "Kabaka",
      "Darbe",
      "Nelyady",
      "Kadaba",
      "Subramanya",
      "Savanoor",
      "Bellare",
    ],
  },
  {
    id: "sullia-rural",
    label: "Sullia Taluk — Rural Towns & Villages (Rural)",
    area_type: "Rural",
    civic_body_hint:
      "Sullia Taluk Panchayat / Grama Panchayat, Rural MESCOM, DK PWD / RDPR",
    localities: [
      "Sullia",
      "Jalsoor",
      "Bellare",
      "Guttigar",
      "Panja",
      "Aranthodu",
    ],
  },
  {
    id: "rural-mangaluru-moodbidri",
    label: "Rural Mangaluru & Moodbidri Hubs (Rural)",
    area_type: "Rural",
    civic_body_hint:
      "Mangaluru / Moodbidri Taluk Panchayat & Grama Panchayats, Rural MESCOM, DK PWD",
    localities: [
      "Kinnigoli",
      "Kateel",
      "Haleyangadi",
      "Permude",
      "Bajpe Rural",
      "Ganjimutt",
      "Kuppepadavu",
      "Gurupura",
      "Vamanjoor",
      "Moodushedde",
      "Belvai",
      "Shirtady",
    ],
  },
];

export const ALL_DK_LOCALITIES: string[] = Array.from(
  new Set(DK_LOCALITY_GROUPS.flatMap((group) => group.localities)),
);

export function getLocalityMetadata(locality: string): {
  area_type: AreaType;
  group_label: string;
  civic_body_hint: string;
} {
  const normalized = locality.trim().toLowerCase();
  for (const group of DK_LOCALITY_GROUPS) {
    if (group.localities.some((loc) => loc.toLowerCase() === normalized)) {
      return {
        area_type: group.area_type,
        group_label: group.label,
        civic_body_hint: group.civic_body_hint,
      };
    }
  }
  return {
    area_type: "Urban",
    group_label: DK_LOCALITY_GROUPS[0].label,
    civic_body_hint: DK_LOCALITY_GROUPS[0].civic_body_hint,
  };
}

export function getAreaTypeForLocality(locality: string): AreaType {
  return getLocalityMetadata(locality).area_type;
}
