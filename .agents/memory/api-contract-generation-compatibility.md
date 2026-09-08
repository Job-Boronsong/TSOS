---
name: API contract generation compatibility
description: Compatibility constraints affecting Orval regeneration of API client and Zod contracts.
---

Do not accept a broad API contract regeneration until the Orval, js-yaml, Node, and Zod versions are aligned.

**Why:** Under Node 24, the installed Orval initially fails against the resolved js-yaml module format. Pinning a compatible js-yaml release lets Orval run, but the current generator then emits Zod 4-only APIs and duplicate exports while the workspace uses Zod 3.

**How to apply:** When an OpenAPI correction is needed, keep the spec and committed generated contracts synchronized narrowly. Treat a full codegen toolchain upgrade as separate work and validate all composite libraries before accepting its output.