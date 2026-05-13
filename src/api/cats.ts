import { api } from "./client";

export type CatImage = {
  id: string;
  url: string;
  width: number;
  height: number;
};

export const fetchCatImages = async (): Promise<CatImage[]> => {
  const response = await api.get("/images", {
    params: {
      limit: 20,
      order: "DESC",
    },
  });

  return response.data;
};
