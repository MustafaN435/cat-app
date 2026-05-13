import { api } from "./client";

export const voteCat = async (imageId: string, value: 0 | 1) => {
  const response = await api.post("/votes", {
    image_id: imageId,
    value,
  });

  return response.data;
};

export const fetchVotes = async () => {
  const response = await api.get("/votes");

  return response.data;
};
