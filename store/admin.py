from django.contrib import admin

from .models import AddToCart, AdminAccount, CustomerUser, Order, Product

admin.site.register(AdminAccount)
admin.site.register(CustomerUser)
admin.site.register(Product)
admin.site.register(AddToCart)
admin.site.register(Order)

