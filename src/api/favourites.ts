import { api } from "./client";

export const favouriteCat = async (imageId: string) => {
  const response = await api.post("/favourites", {
    image_id: imageId,
  });

  return response.data;
};

export const unfavouriteCat = async (favouriteId: number) => {
  const response = await api.delete(`/favourites/${favouriteId}`);

  return response.data;
};

export const fetchFavourites = async () => {
  const response = await api.get("/favourites");

  return response.data;
};
