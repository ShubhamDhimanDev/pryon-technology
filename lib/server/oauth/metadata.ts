import "server-only";
import { ISSUER, RESOURCE, SCOPES } from "./config";

/* The two public documents Claude reads to find out how to sign in. */

const publicJson = (body: unknown) => Response.json(body, { headers: { "Cache-Control": "public, max-age=300" } });

export const protectedResourceMetadata = () =>
  publicJson({
    resource: RESOURCE,
    authorization_servers: [ISSUER],
    scopes_supported: SCOPES,
    bearer_methods_supported: ["header"],
    resource_name: "Pryon blog",
  });

export const authorizationServerMetadata = () =>
  publicJson({
    issuer: ISSUER,
    authorization_endpoint: `${ISSUER}/oauth/authorize`,
    token_endpoint: `${ISSUER}/oauth/token`,
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: SCOPES,
    client_id_metadata_document_supported: true,
    authorization_response_iss_parameter_supported: true,
  });
