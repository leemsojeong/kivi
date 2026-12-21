import logging

logger = logging.getLogger(__name__)


class {{Name}}Service:
    """{{name}}의 비즈니스 로직과 데이터 매핑을 담당한다."""

    def get_status(self) -> dict[str, str]:
        return {"name": "{{name}}", "status": "ok"}
