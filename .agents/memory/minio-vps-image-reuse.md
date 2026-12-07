---
name: MinIO VPS image reuse
description: MinIO image build failures on an already-provisioned TSOS VPS.
---

Routine TSOS updates should reuse the existing MinIO image and leave the MinIO container running. Do not rebuild it as part of unrelated web/API updates.

**Why:** The MinIO community binary download used by the custom image can return an HTTP error, while an existing MinIO container may still be healthy and serving persistent storage.

**How to apply:** Keep MinIO out of the normal application image-build loop. A fresh VPS or intentional storage-image change needs a separately verified, supported MinIO source and deployment plan; do not silently switch storage backends.
