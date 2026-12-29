import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from main import app
from db import Base, get_db

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def clean_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_create_and_list():
    r = client.post("/items", json={"name": "apple", "description": "fruit"})
    assert r.status_code == 201
    assert r.json()["name"] == "apple"

    r = client.get("/items")
    assert r.status_code == 200
    assert len(r.json()) == 1


def test_update_and_delete_flow():
    r = client.post("/items", json={"name": "apple"})
    item_id = r.json()["id"]

    r = client.put(f"/items/{item_id}", json={"name": "banana", "description": "yellow"})
    assert r.status_code == 200
    assert r.json()["name"] == "banana"

    assert client.delete(f"/items/{item_id}").status_code == 204
    assert client.get("/items").json() == []


def test_validation_error():
    r = client.post("/items", json={"description": "missing name"})
    assert r.status_code == 422


def test_404_on_missing_update():
    r = client.put("/items/999", json={"name": "x"})
    assert r.status_code == 404


def test_404_on_second_delete():
    r = client.post("/items", json={"name": "apple"})
    item_id = r.json()["id"]
    assert client.delete(f"/items/{item_id}").status_code == 204
    assert client.delete(f"/items/{item_id}").status_code == 404


def test_patch_updates_only_description():
    r = client.post("/items", json={"name": "apple", "description": "fruit"})
    item_id = r.json()["id"]

    r = client.patch(f"/items/{item_id}", json={"description": "red fruit"})
    assert r.status_code == 200
    body = r.json()
    assert body["name"] == "apple"  # unchanged
    assert body["description"] == "red fruit"


def test_patch_unknown_id_returns_404():
    r = client.patch("/items/999", json={"name": "x"})
    assert r.status_code == 404