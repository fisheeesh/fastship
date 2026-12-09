from httpx import AsyncClient

from app.tests import example


async def test_app(client: AsyncClient):
    response = await client.get("/")

    assert response.status_code == 200
    assert response.json()["name"] == "FastShip"


async def test_seller_login(client: AsyncClient):
    response = await client.post(
        "/seller/login",
        data={
            "grant_type": "password",
            "username": example.SELLER["email"],
            "password": example.SELLER["password"],
        },
    )

    assert response.status_code == 200
    assert "access_token" in response.json()


async def test_login_is_case_insensitive(client: AsyncClient):
    response = await client.post(
        "/seller/login",
        data={
            "username": example.SELLER["email"].upper(),
            "password": example.SELLER["password"],
        },
    )

    assert response.status_code == 200


async def test_login_with_wrong_password(client: AsyncClient):
    response = await client.post(
        "/seller/login",
        data={"username": example.SELLER["email"], "password": "wrong-password"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password."


async def test_signup_with_taken_email_is_a_conflict(client: AsyncClient):
    response = await client.post(
        "/seller/signup",
        json={
            "name": "Copycat",
            "email": example.SELLER["email"],
            "password": "long-enough-password",
            "address": "1 Test Road",
            "zip_code": 11001,
        },
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "This email is already registered."


async def test_signup_then_login_requires_verification(client: AsyncClient):
    response = await client.post(
        "/partner/signup",
        json={
            "name": "New Rider",
            "email": "new.rider@xmailg.one",
            "password": "long-enough-password",
            "servicable_zip_codes": [11003],
            "max_handling_capacity": 5,
        },
    )
    assert response.status_code == 201

    response = await client.post(
        "/partner/login",
        data={"username": "new.rider@xmailg.one", "password": "long-enough-password"},
    )
    assert response.status_code == 401
    assert "verify" in response.json()["detail"].lower()


async def test_profile_update(client: AsyncClient, seller_token: str):
    response = await client.patch(
        "/seller/me",
        json={"address": "43 Canopy Lane"},
        headers={"Authorization": f"Bearer {seller_token}"},
    )

    assert response.status_code == 200
    assert response.json()["address"] == "43 Canopy Lane"


async def test_partner_reset_password_accepts_form_post(client: AsyncClient):
    response = await client.post(
        "/partner/reset-password",
        params={"token": "expired-or-fake"},
        data={"password": "a-new-password"},
    )

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]


async def test_forgot_password_does_not_reveal_accounts(client: AsyncClient):
    response = await client.post(
        "/seller/forgot-password",
        json={"email": "nobody@xmailg.one"},
    )

    assert response.status_code == 200


async def test_contact_form_is_accepted(client: AsyncClient):
    response = await client.post(
        "/contact",
        json={
            "first_name": "Ada",
            "last_name": "Lovelace",
            "email": "ada@xmailg.one",
            "phone": "0812345678",
            "message": "I would like a demo of FastShip for my shop.",
        },
    )

    assert response.status_code == 202
