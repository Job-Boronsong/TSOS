---
name: VPS typecheck preflight
description: Safety constraints for running the repository-wide TypeScript check through Docker during VPS deployments.
---

The deployment preflight must rebuild against the current checkout on every update, run without requiring a TTY, and keep all environment files outside the Docker build context. Clean container builds must also exclude TypeScript incremental metadata when generated declarations are excluded.

**Why:** Compose can otherwise reuse a stale image after a pull; broad build contexts can persist live credentials in image layers; and copied `.tsbuildinfo` files can falsely mark missing declaration outputs as current.

**How to apply:** Preserve forced preflight image rebuilds, non-interactive Compose execution, global `.env` exclusions, and matching exclusions for generated output plus TypeScript build metadata whenever deployment Dockerfiles or ignore rules change.