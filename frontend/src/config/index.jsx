// config.js
import axios from "axios";

// export const BASE_URL = "http://localhost:9090";

export const BASE_URL = "https://socialconnectwebapp.onrender.com";

export const clientServer = axios.create({
  baseURL: BASE_URL,
});
