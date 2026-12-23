# ERS's Heimdall secret from Vault Manager

In kind, ERS reads its Heimdall client secret from
[Vault Manager](https://github.com/Himanshu-Koshti-lab/vault-manager/blob/main/docs/kubernetes-access.md) each time its pod
starts. No vault credential is stored: the init container `vault-agent` signs in with the pod's ServiceAccount token and
writes the secret to a file in an in-memory volume. Spring Boot reads it (`SPRING_CONFIG_IMPORT=configtree:/vault/secrets/`).

The database password still comes from pgaas-agent (Secret `ers-db`), and the first dev logins from the overlay.

## Set it up (once)

This needs Vault Manager 3.0.0 or later in `infra-dev`.

1. In the vault-manager repo: `make agent-image`.
2. In Vault Manager: create the application `event-register-service`. In **dev**, add the secret `ERS_HEIMDALL_CLIENT_SECRET`.
3. On its **Kubernetes access** tab, add namespace `product-dev`, ServiceAccount `event-register-service` (the one ERS's pod runs as).
4. Here: `make deploy`. Then check `kubectl -n product-dev logs deploy/event-register-service -c vault-agent`.

**Changing the value:** update it in Vault Manager, then `kubectl -n product-dev rollout restart deploy/event-register-service`.

**The Secret `ers-heimdall`** (`make heimdall-secret`) is no longer used in kind. Keep it if you run ERS locally:
`make backend` reads it, and without it only password logins work there.

**Turning it off:** remove `components` from `deploy/overlays/dev/kustomization.yaml` and deploy. ERS uses `ers-heimdall` again.

If the vault is down, access is refused or the key is missing, a new pod does not start. The old one keeps running.
