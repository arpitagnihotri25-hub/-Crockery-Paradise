import re
import secrets
from decimal import Decimal

from django.contrib import messages
from django.db.models import Q, Sum
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from .models import AddToCart, AdminAccount, CustomerUser, Order, Product
from .seed import ensure_seed_data


def _get_session_id(request) -> str:
    if not request.session.session_key:
        request.session.create()
    return request.session.session_key


def _cart_count(session_id: str) -> int:
    total = AddToCart.objects.filter(session_id=session_id).aggregate(s=Sum("quantity"))["s"]
    return int(total or 0)


def home(request):
    # ensure_seed_data()
    session_id = _get_session_id(request)
    session_id = _get_session_id(request)
    category = request.GET.get("category", "").strip()
    query = request.GET.get("q", "").strip()

    products = Product.objects.all().order_by("id")
    if category:
        products = products.filter(category=category)
    if query:
        products = products.filter(
            Q(name__icontains=query) | Q(description__icontains=query) | Q(category__icontains=query)
        )

    wishlist_ids = set(request.session.get("wishlist", []))
    gallery_images = [
        "/static/assets/products/cobalt-floral-dispenser.jpg",
        "/static/assets/products/crimson-heritage-teapot.jpg",
        "/static/assets/products/slate-horizon-mug.jpg",
        "/static/assets/products/blush-vine-canister.jpg",
        "/static/assets/products/golden-botanical-mug.jpg",
        "/static/assets/products/marigold-olive-dispenser.jpg",
        "/static/assets/products/azure-bird-mug.jpg",
        "https://images.unsplash.com/photo-1576020799627-aeac74d58064?w=500&q=75",
    ]
    return render(
        request,
        "store/index.html",
        {
            "products": products,
            "active_category": category,
            "search_query": query,
            "categories": ["All", "Serveware", "Cups", "Dinnerware"],
            "wishlist_ids": wishlist_ids,
            "wish_count": len(wishlist_ids),
            "bag_count": _cart_count(session_id),
            "gallery_images": gallery_images,
        },
    )


def product_detail(request, pk):
    session_id = _get_session_id(request)
    product = get_object_or_404(Product, pk=pk)
    wishlist_ids = set(request.session.get("wishlist", []))
    return render(
        request,
        "store/product_detail.html",
        {
            "product": product,
            "in_wishlist": product.id in wishlist_ids,
            "wish_count": len(wishlist_ids),
            "bag_count": _cart_count(session_id),
        },
    )


@require_POST
def toggle_wishlist(request, pk):
    product = get_object_or_404(Product, pk=pk)
    wishlist = list(request.session.get("wishlist", []))
    if product.id in wishlist:
        wishlist.remove(product.id)
        messages.info(request, f"{product.name} removed from wishlist.")
    else:
        wishlist.append(product.id)
        messages.success(request, f"{product.name} saved to wishlist.")
    request.session["wishlist"] = wishlist
    return redirect(request.META.get("HTTP_REFERER") or "home")


@require_POST
def add_to_cart(request, pk):
    session_id = _get_session_id(request)
    product = get_object_or_404(Product, pk=pk)
    item = AddToCart.objects.filter(session_id=session_id, product=product).first()
    if item:
        item.quantity += 1
        item.amount = Decimal(item.price) * item.quantity
        item.save()
    else:
        AddToCart.objects.create(
            session_id=session_id,
            product=product,
            name=product.name,
            description=product.description,
            price=product.price,
            quantity=1,
            amount=product.price,
            image_url=product.image_url,
        )
    messages.success(request, f"{product.name} added to your shopping bag.")
    return redirect(request.META.get("HTTP_REFERER") or "cart")


def cart_view(request):
    session_id = _get_session_id(request)
    items = AddToCart.objects.filter(session_id=session_id).order_by("id")
    subtotal = sum((item.amount for item in items), Decimal("0.00"))
    wishlist_ids = set(request.session.get("wishlist", []))
    return render(
        request,
        "store/cart.html",
        {
            "items": items,
            "subtotal": subtotal,
            "bag_count": _cart_count(session_id),
            "wish_count": len(wishlist_ids),
        },
    )


@require_POST
def update_cart(request, pk):
    session_id = _get_session_id(request)
    item = get_object_or_404(AddToCart, pk=pk, session_id=session_id)
    action = request.POST.get("action")
    if action == "plus":
        item.quantity += 1
        item.amount = Decimal(item.price) * item.quantity
        item.save()
    elif action == "minus":
        if item.quantity <= 1:
            item.delete()
        else:
            item.quantity -= 1
            item.amount = Decimal(item.price) * item.quantity
            item.save()
    elif action == "remove":
        item.delete()
    return redirect("cart")


@require_POST
def place_order(request):
    session_id = _get_session_id(request)
    items = list(AddToCart.objects.filter(session_id=session_id))
    if not items:
        messages.error(request, "Your shopping bag is empty.")
        return redirect("cart")

    fields = ["first_name", "last_name", "number", "gmail", "gender", "address", "pin_code"]
    cleaned = {f: request.POST.get(f, "").strip() for f in fields}
    if any(not v for v in cleaned.values()):
        messages.error(request, "Please fill all required delivery details.")
        return redirect("cart")

    user, created = CustomerUser.objects.update_or_create(
        gmail=cleaned["gmail"].lower(),
        defaults={
            "first_name": cleaned["first_name"],
            "last_name": cleaned["last_name"],
            "number": cleaned["number"],
            "gender": cleaned["gender"],
            "address": cleaned["address"],
            "pin_code": cleaned["pin_code"],
        },
    )

    order_code = f"CP-{secrets.token_hex(3).upper()}"
    for item in items:
        Order.objects.create(
            order_code=order_code,
            user=user,
            product=item.product,
            name=item.name,
            description=item.description,
            price=item.price,
            quantity=item.quantity,
            amount=Decimal(item.price) * item.quantity,
            status="Confirmed",
        )

    AddToCart.objects.filter(session_id=session_id).delete()
    return redirect("order_success", order_code=order_code)


def order_success(request, order_code):
    session_id = _get_session_id(request)
    orders = Order.objects.filter(order_code=order_code).select_related("user")
    if not orders.exists():
        return redirect("home")
    total_amount = sum((o.amount for o in orders), Decimal("0.00"))
    customer = orders.first().user
    return render(
        request,
        "store/order_success.html",
        {
            "order_code": order_code,
            "orders": orders,
            "customer": customer,
            "total_amount": total_amount,
            "bag_count": _cart_count(session_id),
            "wish_count": len(request.session.get("wishlist", [])),
        },
    )


@require_POST
def subscribe(request):
    email = request.POST.get("email", "").strip()
    if re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$", email):
        messages.success(request, "Thank you for subscribing to Crockery Paradise.")
    else:
        messages.error(request, "Please enter a valid email address.")
    return redirect(request.META.get("HTTP_REFERER") or "home")


def admin_panel(request):
    ensure_seed_data()
    admin_id = request.session.get("admin_id")
    active_tab = request.GET.get("tab", "orders")
    auth_mode = request.GET.get("mode", "login")

    if not admin_id:
        return render(
            request,
            "store/admin_panel.html",
            {"logged_in": False, "auth_mode": auth_mode},
        )

    admin_obj = AdminAccount.objects.filter(id=admin_id).first()
    if not admin_obj:
        request.session.pop("admin_id", None)
        return redirect("admin_panel")

    orders = Order.objects.select_related("user").order_by("-id")
    products = Product.objects.all().order_by("-id")
    users = CustomerUser.objects.all().order_by("-id")
    cart_items = AddToCart.objects.all().order_by("-id")

    return render(
        request,
        "store/admin_panel.html",
        {
            "logged_in": True,
            "admin_obj": admin_obj,
            "active_tab": active_tab,
            "orders": orders,
            "products": products,
            "users": users,
            "cart_items": cart_items,
            "stats": {
                "products": products.count(),
                "users": users.count(),
                "cart": cart_items.count(),
                "orders": orders.count(),
            },
        },
    )


@require_POST
def admin_login(request):
    ensure_seed_data()
    gmail = request.POST.get("gmail", "").strip().lower()
    password = request.POST.get("password", "")
    acc = AdminAccount.objects.filter(gmail__iexact=gmail).first()
    if not acc or not acc.verify_password(password):
        messages.error(request, "Invalid Gmail or Password.")
        return redirect("admin_panel")
    request.session["admin_id"] = acc.id
    return redirect("admin_panel")


@require_POST
def admin_register(request):
    ensure_seed_data()
    name = request.POST.get("name", "Store Admin").strip() or "Store Admin"
    gmail = request.POST.get("gmail", "").strip().lower()
    password = request.POST.get("password", "")
    if not gmail or len(password) < 4:
        messages.error(request, "Valid Gmail and password (min 4 characters) are required.")
        return redirect("/admin-panel/?mode=register")
    if AdminAccount.objects.filter(gmail__iexact=gmail).exists():
        messages.error(request, "An admin with this Gmail already exists.")
        return redirect("/admin-panel/?mode=register")
    acc = AdminAccount(name=name, gmail=gmail)
    acc.set_password(password)
    acc.save()
    request.session["admin_id"] = acc.id
    messages.success(request, "Admin account created and signed in.")
    return redirect("admin_panel")


def admin_logout(request):
    request.session.pop("admin_id", None)
    return redirect("admin_panel")


@require_POST
def admin_add_product(request):
    if not request.session.get("admin_id"):
        return redirect("admin_panel")
    name = request.POST.get("name", "").strip()
    description = request.POST.get("description", "").strip()
    category = request.POST.get("category", "Serveware").strip()
    image_url = request.POST.get("image_url", "/static/assets/products/cobalt-floral-dispenser.jpg").strip()
    try:
        price = Decimal(request.POST.get("price", "0"))
    except Exception:
        price = Decimal("-1")
    if name and description and price >= 0:
        Product.objects.create(
            name=name,
            description=description,
            price=price,
            category=category,
            image_url=image_url,
        )
        messages.success(request, f"Product '{name}' added.")
    else:
        messages.error(request, "Please provide valid product details.")
    return redirect("/admin-panel/?tab=products")


@require_POST
def admin_delete_product(request, pk):
    if not request.session.get("admin_id"):
        return redirect("admin_panel")
    Product.objects.filter(pk=pk).delete()
    messages.info(request, "Product deleted.")
    return redirect("/admin-panel/?tab=products")

