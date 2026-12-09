from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.database.models import Tag, TagName
from app.tests import example
from app.utils import REVIEW_SALT, generate_url_safe_token

base_url = "/shipment/"


def _auth(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


async def _create_shipment(client: AsyncClient, seller_token: str) -> dict:
    response = await client.post(
        base_url,
        json=example.SHIPMENT,
        headers=_auth(seller_token),
    )
    assert response.status_code == 201
    return response.json()


async def _ensure_tag(session: AsyncSession, tag_name: TagName) -> None:
    existing_tag = await session.scalar(select(Tag).where(Tag.name == tag_name))
    if existing_tag is not None:
        return

    session.add(
        Tag(
            name=tag_name,
            instruction=f"{tag_name.value.replace('_', ' ').title()} instructions.",
        )  # type: ignore
    )
    await session.commit()


async def test_create_shipment_requires_seller_auth(client: AsyncClient):
    response = await client.post(base_url, json={})
    assert response.status_code == 401


async def test_create_and_get_shipment(client: AsyncClient, seller_token: str):
    shipment = await _create_shipment(client, seller_token)

    assert shipment["status"] == "placed"
    assert shipment["timeline"][0]["description"].startswith("assigned to")

    response = await client.get(
        base_url,
        params={"id": shipment["id"]},
    )
    assert response.status_code == 200
    assert response.json()["id"] == shipment["id"]


async def test_get_shipment_by_tracking_code(client: AsyncClient, seller_token: str):
    shipment = await _create_shipment(client, seller_token)
    code = "FS-" + shipment["id"].replace("-", "")[-8:].upper()

    for value in (code, code.lower(), code[3:]):
        response = await client.get(f"{base_url}tracking/{value}")
        assert response.status_code == 200
        assert response.json()["id"] == shipment["id"]

    assert (await client.get(f"{base_url}tracking/FS-00000000")).status_code == 404
    assert (await client.get(f"{base_url}tracking/not-a-code")).status_code == 404


async def test_create_shipment_without_partner_for_zip(
    client: AsyncClient, seller_token: str
):
    response = await client.post(
        base_url,
        json={**example.SHIPMENT, "destination": 99999},
        headers=_auth(seller_token),
    )

    assert response.status_code == 406
    assert "99999" in response.json()["detail"]


async def test_update_shipment_requires_partner_auth(
    client: AsyncClient, seller_token: str
):
    shipment = await _create_shipment(client, seller_token)
    response = await client.patch(
        base_url,
        params={"id": shipment["id"]},
        json={"status": "in_transit", "location": 11002},
    )

    assert response.status_code == 401


async def test_update_shipment(
    client: AsyncClient, seller_token: str, partner_token: str
):
    shipment = await _create_shipment(client, seller_token)

    response = await client.patch(
        base_url,
        params={"id": shipment["id"]},
        json={
            "status": "in_transit",
            "location": 11002,
            "description": "Reached transfer hub.",
            "estimated_delivery": "2030-01-01T10:00:00",
        },
        headers=_auth(partner_token),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "in_transit"
    assert body["timeline"][-1]["status"] == "in_transit"
    assert body["estimated_delivery"].startswith("2030-01-01")


async def test_partner_cannot_cancel_or_skip_to_delivered(
    client: AsyncClient, seller_token: str, partner_token: str
):
    shipment = await _create_shipment(client, seller_token)

    response = await client.patch(
        base_url,
        params={"id": shipment["id"]},
        json={"status": "cancelled"},
        headers=_auth(partner_token),
    )
    assert response.status_code == 409

    response = await client.patch(
        base_url,
        params={"id": shipment["id"]},
        json={"status": "delivered", "verification_code": "None"},
        headers=_auth(partner_token),
    )
    assert response.status_code == 409


async def test_delete_shipment(client: AsyncClient, seller_token: str):
    shipment = await _create_shipment(client, seller_token)

    response = await client.delete(
        base_url,
        params={"id": shipment["id"]},
        headers=_auth(seller_token),
    )
    assert response.status_code == 204

    response = await client.get(
        base_url,
        params={"id": shipment["id"]},
    )
    assert response.status_code == 404


async def test_cancel_shipment(client: AsyncClient, seller_token: str):
    shipment = await _create_shipment(client, seller_token)

    response = await client.post(
        "/shipment/cancel",
        params={"id": shipment["id"]},
        headers=_auth(seller_token),
    )

    assert response.status_code == 200
    assert response.json()["timeline"][-1]["status"] == "cancelled"

    response = await client.post(
        "/shipment/cancel",
        params={"id": shipment["id"]},
        headers=_auth(seller_token),
    )
    assert response.status_code == 409


async def test_get_review_form(client: AsyncClient):
    response = await client.get(
        "/shipment/review-form",
        params={"token": "sample-token"},
    )

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]


async def test_submit_review(client: AsyncClient, seller_token: str):
    shipment = await _create_shipment(client, seller_token)
    token = generate_url_safe_token({"id": shipment["id"]}, salt=REVIEW_SALT)

    response = await client.post(
        "/shipment/review",
        params={"token": token},
        data={"rating": "5", "comment": "Good service."},
    )

    assert response.status_code == 200
    assert response.json()["detail"] == "Review Submitted! Thank you."

    response = await client.post(
        "/shipment/review",
        params={"token": token},
        data={"rating": "4"},
    )
    assert response.status_code == 409


async def test_submit_review_with_bad_token(client: AsyncClient):
    response = await client.post(
        "/shipment/review",
        params={"token": "not-a-real-token"},
        data={"rating": "5"},
    )

    assert response.status_code == 401


async def test_add_and_remove_shipment_tag(
    client: AsyncClient, seller_token: str, db_session: AsyncSession
):
    await _ensure_tag(db_session, TagName.STANDARD)
    shipment = await _create_shipment(client, seller_token)
    params = {"id": shipment["id"], "tag_name": TagName.STANDARD.value}

    response = await client.post("/shipment/tag", params=params)
    assert response.status_code == 401

    response = await client.post(
        "/shipment/tag", params=params, headers=_auth(seller_token)
    )

    assert response.status_code == 200
    assert any(tag["name"] == TagName.STANDARD.value for tag in response.json()["tags"])

    response = await client.delete(
        "/shipment/tag", params=params, headers=_auth(seller_token)
    )

    assert response.status_code == 200
    assert all(tag["name"] != TagName.STANDARD.value for tag in response.json()["tags"])


async def test_get_shipments_with_tag(
    client: AsyncClient, seller_token: str, db_session: AsyncSession
):
    await _ensure_tag(db_session, TagName.EXPRESS)
    shipment = await _create_shipment(client, seller_token)

    response = await client.post(
        "/shipment/tag",
        params={"id": shipment["id"], "tag_name": TagName.EXPRESS.value},
        headers=_auth(seller_token),
    )
    assert response.status_code == 200

    response = await client.get(
        "/shipment/tagged",
        params={"tag_name": TagName.EXPRESS.value},
        headers=_auth(seller_token),
    )

    assert response.status_code == 200
    assert any(item["id"] == shipment["id"] for item in response.json())


async def test_seller_shipments_are_paginated(client: AsyncClient, seller_token: str):
    for _ in range(3):
        await _create_shipment(client, seller_token)

    response = await client.get(
        "/seller/shipments",
        params={"page": 1, "page_size": 2},
        headers=_auth(seller_token),
    )

    assert response.status_code == 200
    body = response.json()
    assert len(body["items"]) == 2
    assert body["total"] >= 3
    assert body["total_pages"] == -(-body["total"] // 2)
    assert "timeline" in body["items"][0]


async def test_partner_shipments_filter_and_stats(
    client: AsyncClient, seller_token: str, partner_token: str
):
    shipment = await _create_shipment(client, seller_token)
    await client.post(
        "/shipment/cancel",
        params={"id": shipment["id"]},
        headers=_auth(seller_token),
    )

    response = await client.get(
        "/partner/shipments",
        params={"status": "cancelled", "page_size": 50},
        headers=_auth(partner_token),
    )
    assert response.status_code == 200
    items = response.json()["items"]
    assert items and all(item["status"] == "cancelled" for item in items)

    response = await client.get("/partner/shipments/stats", headers=_auth(partner_token))
    assert response.status_code == 200
    stats = response.json()
    assert stats["cancelled"] >= 1
    assert stats["total"] == sum(
        stats[key]
        for key in ("placed", "in_transit", "out_for_delivery", "delivered", "cancelled")
    )


async def test_delivery_needs_the_customer_code(
    client: AsyncClient, seller_token: str, partner_token: str
):
    from app.main import app

    shipment = await _create_shipment(client, seller_token)
    params = {"id": shipment["id"]}

    response = await client.patch(
        base_url,
        params=params,
        json={"status": "out_for_delivery"},
        headers=_auth(partner_token),
    )
    assert response.status_code == 200

    code = app.state.test_verification_codes[shipment["id"]]

    response = await client.patch(
        base_url,
        params=params,
        json={"status": "delivered", "verification_code": "000000"},
        headers=_auth(partner_token),
    )
    assert response.status_code == 400

    response = await client.patch(
        base_url,
        params=params,
        json={"status": "delivered", "verification_code": code},
        headers=_auth(partner_token),
    )
    assert response.status_code == 200
    assert response.json()["status"] == "delivered"

    response = await client.patch(
        base_url,
        params=params,
        json={"status": "in_transit"},
        headers=_auth(partner_token),
    )
    assert response.status_code == 409
