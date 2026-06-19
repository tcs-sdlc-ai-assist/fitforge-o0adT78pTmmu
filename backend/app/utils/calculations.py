"""Pure helper functions for fitness and nutrition calculations."""


def calculate_volume(sets: list[dict]) -> float:
    """Calculate total training volume as the sum of weight * reps for each set.

    Each dict in *sets* must contain ``"weight"`` (float) and ``"reps"`` (int) keys.
    """
    total: float = 0.0
    for s in sets:
        weight = float(s.get("weight", 0))
        reps = int(s.get("reps", 0))
        total += weight * reps
    return total


def calculate_1rm(weight: float, reps: int) -> float:
    """Estimate one-rep max using the Epley formula: weight * (1 + reps / 30).

    Returns 0.0 when *reps* is 0 (no meaningful estimate possible).
    """
    if reps == 0:
        return 0.0
    return round(weight * (1 + reps / 30), 2)


def calculate_macro_totals(foods: list[dict]) -> dict:
    """Sum macro-nutrient totals across a list of food entries.

    Each food dict is expected to have:
      - ``"qty"`` – quantity consumed in grams.
      - ``"macros"`` – a dict with per-100 g values for ``"calories"``,
        ``"protein"``, ``"carbs"``, and ``"fat"``.

    Returns a dict with the same four keys, each holding the scaled total.
    """
    totals: dict[str, float] = {
        "calories": 0.0,
        "protein": 0.0,
        "carbs": 0.0,
        "fat": 0.0,
    }

    for food in foods:
        qty = float(food.get("qty", 0))
        macros = food.get("macros", {})
        qty_factor = qty / 100.0
        for key in totals:
            totals[key] += float(macros.get(key, 0)) * qty_factor

    return totals
