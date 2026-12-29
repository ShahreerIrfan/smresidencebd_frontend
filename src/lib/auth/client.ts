import { API_BASE_URL } from "../api";
import { createApiClient } from "./api-client";

// One shared instance for the whole browser session.
export const api = createApiClient({ baseUrl: API_BASE_URL });
