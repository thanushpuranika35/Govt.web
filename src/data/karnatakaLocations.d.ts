export interface DistrictConfig {
  escom: string;
  taluks: string[];
}

export declare const KARNATAKA_DISTRICTS_DATA: Record<string, DistrictConfig>;
export declare const KARNATAKA_DISTRICTS: string[];
export declare function getTaluksForDistrict(district: string): string[];
export declare function getEscomForDistrict(district: string): string;
