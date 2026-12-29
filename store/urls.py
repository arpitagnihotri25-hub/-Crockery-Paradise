from django.urls import path

from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("product/<int:pk>/", views.product_detail, name="product_detail"),
    path("wishlist/toggle/<int:pk>/", views.toggle_wishlist, name="toggle_wishlist"),
    path("cart/", views.cart_view, name="cart"),
    path("cart/add/<int:pk>/", views.add_to_cart, name="add_to_cart"),
    path("cart/update/<int:pk>/", views.update_cart, name="update_cart"),
    path("checkout/place-order/", views.place_order, name="place_order"),
    path("order-success/<str:order_code>/", views.order_success, name="order_success"),
    path("subscribe/", views.subscribe, name="subscribe"),
    path("admin-panel/", views.admin_panel, name="admin_panel"),
    path("admin-panel/login/", views.admin_login, name="admin_login"),
    path("admin-panel/register/", views.admin_register, name="admin_register"),
    path("admin-panel/logout/", views.admin_logout, name="admin_logout"),
    path("admin-panel/products/add/", views.admin_add_product, name="admin_add_product"),
    path("admin-panel/products/delete/<int:pk>/", views.admin_delete_product, name="admin_delete_product"),
]

