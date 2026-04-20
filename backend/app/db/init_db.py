from app.db.base import Base
from app.db.session import engine
from app.models.transaction import Transaction  # noqa: F401


def init() -> None:
    Base.metadata.create_all(bind=engine)


if __name__ == "__main__":
    init()
