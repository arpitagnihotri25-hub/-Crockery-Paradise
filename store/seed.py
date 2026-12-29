from decimal import Decimal

from .models import AdminAccount, Product

SEED_PRODUCTS = [
    (
        "Cobalt Floral Ceramic Dispenser",
        "Hand-painted blue botanical ceramic oil and vinegar bottle with a glazed cobalt stopper.",
        Decimal("1490.00"),
        "Serveware",
        "New",
        "/static/assets/products/cobalt-floral-dispenser.jpg",
    ),
    (
        "Crimson Heritage Teapot",
        "Artisanal porcelain teapot adorned with crimson damask motifs and golden speckle detailing.",
        Decimal("2250.00"),
        "Serveware",
        "Bestseller",
        "/static/assets/products/crimson-heritage-teapot.jpg",
    ),
    (
        "Slate Horizon Matte Mug",
        "Three-tone stoneware coffee mug featuring charcoal matte, slate blue, and speckled cream glaze.",
        Decimal("690.00"),
        "Cups",
        "New",
        "/static/assets/products/slate-horizon-mug.jpg",
    ),
    (
        "Blush Vine Storage Canister",
        "Embossed terracotta-blush ceramic kitchen jar with a fitted dark wood lid and ivory knob.",
        Decimal("1650.00"),
        "Serveware",
        "Bestseller",
        "/static/assets/products/blush-vine-canister.jpg",
    ),
    (
        "Golden Botanical Relief Mug",
        "Fine ivory ceramic mug featuring raised gold-toned floral and leaf relief artwork.",
        Decimal("890.00"),
        "Cups",
        "New",
        "/static/assets/products/golden-botanical-mug.jpg",
    ),
    (
        "Marigold & Olive Ceramic Dispenser",
        "Hand-painted ceramic oil cruet with warm marigold blossoms, olive leaves, and a green stopper.",
        Decimal("1490.00"),
        "Serveware",
        "",
        "/static/assets/products/marigold-olive-dispenser.jpg",
    ),
    (
        "Gold Floral Dinner Plate Set",
        "Refined porcelain dinnerware plates finished with delicate gold-rimmed floral detailing.",
        Decimal("1850.00"),
        "Dinnerware",
        "Bestseller",
        "https://images.unsplash.com/photo-1576020799627-aeac74d58064?w=700&q=75",
    ),
    (
        "Ivory Ceramic Bowls Set",
        "Sculpted ivory ceramic serving bowls crafted for timeless everyday dining.",
        Decimal("3200.00"),
        "Serveware",
        "",
        "https://images.unsplash.com/photo-1547592180-85f173990554?w=700&q=75",
    ),
    (
        "Azure Bird Botanical Mug",
        "Hand-illustrated ceramic mug featuring cobalt blue birds and botanical branches with a twin rim stripe.",
        Decimal("790.00"),
        "Cups",
        "New",
        "/static/assets/products/azure-bird-mug.jpg",
    ),
]


def ensure_seed_data() -> None:
    if AdminAccount.objects.count() == 0:
        for gmail in ("admin@gmail.com", "admin123@gmail.com"):
            acc = AdminAccount(name="Store Admin", gmail=gmail)
            acc.set_password("admin123")
            acc.save()

    if Product.objects.count() == 0:
        Product.objects.bulk_create(
            [
                Product(
                    name=name,
                    description=desc,
                    price=price,
                    category=cat,
                    tag=tag,
                    image_url=img,
                )
                for name, desc, price, cat, tag, img in SEED_PRODUCTS
            ]
        )

