from datetime import datetime, timedelta, timezone

import jwt
import pytest
from app.core.config import settings
from app.models.user import User
from sqlalchemy import select


@pytest.mark.asyncio(loop_scope="session")
async def test_get_me_unauthorized(client):
    response = await client.get("/auth/me")

    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}


@pytest.mark.asyncio(loop_scope="session")
async def test_register_user(client):
    response = await client.post(
        "/auth/register",
        json={
            "email": "newuser@example.com",
            "password": "password123",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["email"] == "newuser@example.com"
    assert "id" in data
    assert "created_at" in data
    assert "password_hash" not in data


@pytest.mark.asyncio(loop_scope="session")
async def test_register_duplicate_email(client):
    user_data = {
        "email": "duplicate@example.com",
        "password": "password123",
    }

    first_response = await client.post(
        "/auth/register",
        json=user_data,
    )

    second_response = await client.post(
        "/auth/register",
        json=user_data,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409
    assert second_response.json() == {"detail": "Email already registered"}


@pytest.mark.asyncio(loop_scope="session")
async def test_login_wrong_password(client):
    await client.post(
        "/auth/register",
        json={
            "email": "login@example.com",
            "password": "password123",
        },
    )

    response = await client.post(
        "/auth/login",
        json={
            "email": "login@example.com",
            "password": "wrongpassword",
        },
    )

    assert response.status_code == 401
    assert response.json() == {"detail": "Invalid email or password"}


@pytest.mark.asyncio(loop_scope="session")
async def test_login_success(client):
    await client.post(
        "/auth/register",
        json={
            "email": "success@example.com",
            "password": "password123",
        },
    )

    response = await client.post(
        "/auth/login",
        json={
            "email": "success@example.com",
            "password": "password123",
        },
    )

    assert response.status_code == 200
    assert response.json()["id"] > 0
    assert response.json()["email"] == "success@example.com"

    cookie = response.headers["set-cookie"]

    assert "access_token=" in cookie
    assert "httponly" in cookie.lower()
    assert "samesite=lax" in cookie.lower()


@pytest.mark.asyncio(loop_scope="session")
async def test_get_me_authenticated(client):
    await client.post(
        "/auth/register",
        json={
            "email": "profile@example.com",
            "password": "password123",
        },
    )

    await client.post(
        "/auth/login",
        json={
            "email": "profile@example.com",
            "password": "password123",
        },
    )

    response = await client.get("/auth/me")

    assert response.status_code == 200

    data = response.json()

    assert data["email"] == "profile@example.com"
    assert "id" in data
    assert "created_at" in data
    assert "password_hash" not in data


@pytest.mark.asyncio(loop_scope="session")
async def test_logout(client):
    await client.post(
        "/auth/register",
        json={
            "email": "logout@example.com",
            "password": "password123",
        },
    )

    await client.post(
        "/auth/login",
        json={
            "email": "logout@example.com",
            "password": "password123",
        },
    )

    response = await client.post("/auth/logout")

    assert response.status_code == 200
    assert response.json() == {"message": "Logout successful"}

    cookie = response.headers["set-cookie"]

    assert "access_token=" in cookie
    assert "max-age=0" in cookie.lower()


@pytest.mark.asyncio(loop_scope="session")
async def test_password_is_hashed(client, db_session):
    await client.post(
        "/auth/register",
        json={
            "email": "hash@example.com",
            "password": "password123",
        },
    )

    result = await db_session.execute(
        select(User).where(User.email == "hash@example.com")
    )
    user = result.scalar_one()

    assert user.password_hash != "password123"
    assert user.password_hash.startswith("$argon2")


@pytest.mark.asyncio(loop_scope="session")
async def test_login_with_different_email_case(client):
    register_response = await client.post(
        "/auth/register",
        json={
            "email": "Mixed@Case.com",
            "password": "password123",
        },
    )

    assert register_response.status_code == 201

    login_response = await client.post(
        "/auth/login",
        json={
            "email": "MIXED@CASE.COM",
            "password": "password123",
        },
    )

    assert login_response.status_code == 200
    assert login_response.json()["email"] == "mixed@case.com"


@pytest.mark.asyncio(loop_scope="session")
async def test_expired_session(client):
    register_response = await client.post(
        "/auth/register",
        json={
            "email": "expired@example.com",
            "password": "password123",
        },
    )

    assert register_response.status_code == 201

    user_id = register_response.json()["id"]

    expired_token = jwt.encode(
        {
            "sub": str(user_id),
            "exp": datetime.now(timezone.utc) - timedelta(minutes=1),
        },
        settings.secret_key,
        algorithm=settings.algorithm,
    )

    client.cookies.set("access_token", expired_token)

    response = await client.get("/auth/me")

    assert response.status_code == 401
    assert response.json() == {"detail": "Invalid or expired token"}
