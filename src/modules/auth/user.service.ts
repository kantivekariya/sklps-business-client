import api, { userAuthHeader } from "@/services/api-client";
import { API_ENDPOINTS } from "@/services/api-endpoints";

export interface SiteUser {
  _id: string;
  name: string;
  email: string;
  mobile: string;
}

interface UserAuthResponse extends SiteUser {
  token: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  mobile: string;
  password: string;
}

export const userService = {
  register: (data: RegisterInput) =>
    api.post<UserAuthResponse>(API_ENDPOINTS.USER_REGISTER, data).then((r) => r.data),

  login: (email: string, password: string) =>
    api.post<UserAuthResponse>(API_ENDPOINTS.USER_LOGIN, { email, password }).then((r) => r.data),

  me: () =>
    api.get<SiteUser>(API_ENDPOINTS.USER_ME, { headers: userAuthHeader() }).then((r) => r.data),
};
