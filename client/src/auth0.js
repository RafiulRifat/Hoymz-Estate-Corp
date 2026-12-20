import { Auth0Client } from "@auth0/auth0-spa-js";
import { api } from "./utils/api";
const client = new Auth0Client({
  domain: "dev-8iee6ndumnqslye8.us.auth0.com",
  clientId: "CQ65ZevqpNNjRt2qsqZYXRKWG0p8EfpE",
  authorizationParams: {
    redirect_uri: location.origin,
    audience: "http://localhost:8000",
  },
});
export const login = () => client.loginWithRedirect();
export async function callback() {
  await client.handleRedirectCallback();
  await api(
    "user/auth0",
    "POST",
    {},
    { Authorization: "Bearer " + (await client.getTokenSilently()) },
  );
}
