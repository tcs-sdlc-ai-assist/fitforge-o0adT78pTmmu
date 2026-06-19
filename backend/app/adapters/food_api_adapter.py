"""External food-database API adapter with a simple circuit breaker."""

import logging
import time
from typing import List

import httpx

from app.core.config import get_settings
from app.models.food import Food, MacroInfo

logger = logging.getLogger(__name__)

_MAX_CONSECUTIVE_FAILURES = 5
_CIRCUIT_OPEN_SECONDS = 60


class FoodAPIAdapter:
    """Fetches food data from an external API.

    Implements a lightweight circuit breaker: after
    ``_MAX_CONSECUTIVE_FAILURES`` consecutive failures the adapter stops
    making external calls for ``_CIRCUIT_OPEN_SECONDS`` and returns an
    empty list instead.
    """

    def __init__(self) -> None:
        self._consecutive_failures: int = 0
        self._circuit_open_until: float = 0.0

    def _is_circuit_open(self) -> bool:
        if self._consecutive_failures >= _MAX_CONSECUTIVE_FAILURES:
            if time.time() < self._circuit_open_until:
                return True
            # Half-open: allow one attempt
            self._consecutive_failures = 0
        return False

    def _record_failure(self) -> None:
        self._consecutive_failures += 1
        if self._consecutive_failures >= _MAX_CONSECUTIVE_FAILURES:
            self._circuit_open_until = time.time() + _CIRCUIT_OPEN_SECONDS
            logger.warning(
                "Food API circuit breaker OPEN – skipping external calls for %ds",
                _CIRCUIT_OPEN_SECONDS,
            )

    def _record_success(self) -> None:
        self._consecutive_failures = 0

    async def search(self, query: str) -> List[Food]:
        """Search the external food API and return a list of ``Food`` documents.

        Returns an empty list on any failure (network, parse, circuit open).
        """
        if self._is_circuit_open():
            logger.info("Food API circuit breaker is open – returning empty results")
            return []

        settings = get_settings()

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    settings.FOOD_API_URL,
                    params={"query": query},
                    headers={"X-Api-Key": settings.FOOD_API_KEY},
                )
                response.raise_for_status()

            data = response.json()
            items: List[Food] = []
            for entry in data if isinstance(data, list) else data.get("items", []):
                macros_raw = entry.get("macros", {})
                food = Food(
                    name=str(entry.get("name", "")),
                    macros=MacroInfo(
                        calories=float(macros_raw.get("calories", 0)),
                        protein=float(macros_raw.get("protein", 0)),
                        carbs=float(macros_raw.get("carbs", 0)),
                        fat=float(macros_raw.get("fat", 0)),
                    ),
                    food_type="db",
                )
                items.append(food)

            self._record_success()
            return items

        except httpx.HTTPStatusError as exc:
            logger.error("Food API HTTP error: %s", exc.response.status_code)
            self._record_failure()
            return []
        except httpx.RequestError as exc:
            logger.error("Food API request error: %s", exc)
            self._record_failure()
            return []
        except Exception as exc:
            logger.error("Food API unexpected error: %s", exc)
            self._record_failure()
            return []
