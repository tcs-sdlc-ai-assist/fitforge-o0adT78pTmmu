"""Mock storage adapter for v1 – stores files locally and returns mock URLs."""

import time


class StorageAdapter:
    """Mock object-storage adapter.

    In production this would integrate with S3, GCS, or Azure Blob Storage.
    For v1 it returns deterministic mock URLs so the rest of the stack can
    develop against a stable interface.
    """

    async def upload(self, file_data: bytes, filename: str) -> str:
        """Persist *file_data* and return a public URL.

        Returns a mock URL of the form ``/uploads/{filename}``.
        """
        return f"/uploads/{filename}"

    async def get_signed_url(self, url: str) -> str:
        """Return a time-limited signed URL for the given resource.

        Appends a mock token and an expiry timestamp 1 hour from now.
        """
        expires = int(time.time()) + 3600
        return f"{url}?token=mock_token&expires={expires}"

    async def delete(self, url: str) -> None:
        """Delete the resource at *url*.

        No-op in the mock implementation.
        """
