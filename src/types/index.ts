export interface Food {
  id: string;
  nickname: string;
  image_url: string;
  description: string;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface FoodCreate {
  image_uri: string;
  nickname: string;
  description: string;
  latitude: number;
  longitude: number;
}

export interface LocationCoords {
  latitude: number;
  longitude: number;
}
