/** Perfil da empresa coletado no quiz do primeiro acesso. */
export type CompanyProfile = {
  contato: string;
  empresa: string;
  regime: string;
  segmento: string;
  porte: string;
  objetivo: string;
};

const key = (userId: string) => `carla:profile:${userId}`;

export function saveProfile(userId: string, profile: CompanyProfile) {
  localStorage.setItem(key(userId), JSON.stringify(profile));
}

export function loadProfile(userId: string): CompanyProfile | null {
  try {
    const raw = localStorage.getItem(key(userId));
    return raw ? (JSON.parse(raw) as CompanyProfile) : null;
  } catch {
    return null;
  }
}
