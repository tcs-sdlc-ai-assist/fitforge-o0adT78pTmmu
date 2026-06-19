from fastapi import Query


class PaginationParams:
    """Common pagination query parameters.

    Usage::

        @router.get("/items")
        async def list_items(pagination: PaginationParams = Depends()):
            items = await Item.find_all().skip(pagination.skip).limit(pagination.limit).to_list()
    """

    def __init__(
        self,
        page: int = Query(1, ge=1, description="Page number (1-based)"),
        page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    ) -> None:
        self.page = page
        self.page_size = page_size

    @property
    def skip(self) -> int:
        """Number of documents to skip."""
        return (self.page - 1) * self.page_size

    @property
    def limit(self) -> int:
        """Maximum number of documents to return."""
        return self.page_size
