import { api } from "./client";

export const uploadCatImage = async (imageUri: string) => {
  const fileName = imageUri.split("/").pop() || "cat.jpg";
  const fileType = fileName.split(".").pop();

  const formData = new FormData();

  formData.append("file", {
    uri: imageUri,
    name: fileName,
    type: `image/${fileType}`,
  } as any);

  const response = await api.post("/images/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};
