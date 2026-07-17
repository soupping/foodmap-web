import { supabase } from "../lib/supabase";
import { Food, FoodCreate } from "../types";

export async function fetchFoods(): Promise<Food[]> {
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching foods:", error);
    return [];
  }

  return data as Food[];
}

export async function fetchFoodById(id: string): Promise<Food | null> {
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching food:", error);
    return null;
  }

  return data as Food;
}

export async function createFood(food: FoodCreate): Promise<Food | null> {
  const fileName = `${Date.now()}.jpg`;

  const response = await fetch(food.image_uri);
  const blob = await response.blob();

  const { error: uploadError } = await supabase.storage
    .from("food-images")
    .upload(fileName, blob, {
      contentType: "image/jpeg",
      upsert: false,
    });

  if (uploadError) {
    console.error("Error uploading image:", uploadError);
    return null;
  }

  const { data: urlData } = supabase.storage
    .from("food-images")
    .getPublicUrl(fileName);

  const imageUrl = urlData.publicUrl;

  const { data, error } = await supabase
    .from("foods")
    .insert({
      nickname: food.nickname,
      image_url: imageUrl,
      description: food.description,
      latitude: food.latitude,
      longitude: food.longitude,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating food:", error);
    return null;
  }

  return data as Food;
}
