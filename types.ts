
export interface SocialMetric {
  date: string;
  reach: number;           
  impressions: number;     
  engagement: number;      
  likes: number;
  comments: number;
  shares: number;
  followersGained: number; 
  linkClicks: number;      
  profileVisits: number;   
}

export interface AudienceData {
  demographics: { label: string; value: number }[];
  topCities: { name: string; value: number }[];
  topCountries: { name: string; value: number }[];
}

export interface PostMetric {
  rank: number;
  type: string;
  reach: number;
  engagement: number;
  likes: number;
  date: string;
  description: string;
  platform?: 'Facebook' | 'Instagram';
}

export interface PlatformData {
  platform: 'Facebook' | 'Instagram';
  period: string;
  metrics: SocialMetric[];
  audience?: AudienceData;
  topPosts?: PostMetric[];
}

export interface AIAnalysis {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  bestTime: string;
}
