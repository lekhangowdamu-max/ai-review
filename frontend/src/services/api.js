import axios from "axios";


const api = axios.create({
  baseURL: "http://localhost:5000",
});


export const getReviews = async (rating, productType) => {
  const params = {};
  if (rating && rating !== "All") {
    params.rating = rating;
  }
  if (productType) {
    params.product_type = productType;
  }
  const response = await api.get("/reviews", { params });
  return response.data;
};

export const addReview = async (payload) => {
  const response = await api.post("/add-review", payload);
  return response.data;
};

export const importDataset = async (formData) => {
  const response = await api.post("/import-dataset", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const getAnalytics = async () => {
  const response = await api.get("/analytics");
  return response.data;
};

export const getAnalyticsByProduct = async (productType) => {
  const response = await api.get("/analytics", {
    params: {
      product_type: productType,
    },
  });
  return response.data;
};
