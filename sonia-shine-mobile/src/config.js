const DEFAULT_API_URL = "http://10.0.2.2:3000/api";

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/$/, "");
export const API_ORIGIN = API_URL.replace(/\/api$/, "");
