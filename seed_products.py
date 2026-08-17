import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'smarterp.settings')
django.setup()

from apps.products.models import Category, Product
from apps.inventory.models import StockRecord

categories_data = [
    {"name": "Electronics & Gadgets", "description": "Cutting edge consumer & enterprise electronics", "icon": "Smartphone"},
    {"name": "Computers & Laptops", "description": "High performance workstations and accessories", "icon": "Laptop"},
    {"name": "Office Furniture", "description": "Ergonomic seating and motorized desks", "icon": "Armchair"},
    {"name": "Smart Audio & Accessories", "description": "Studio-grade headphones and smart speakers", "icon": "Headphones"},
    {"name": "Industrial Equipment", "description": "Heavy-duty commercial and warehouse tools", "icon": "Wrench"}
]

categories_map = {}
for cat_info in categories_data:
    cat, _ = Category.objects.get_or_create(
        name=cat_info["name"],
        defaults={"description": cat_info["description"], "icon": cat_info["icon"]}
    )
    categories_map[cat.name] = cat
    print(f"Category: {cat.name}")

products_data = [
    {
        "code": "PROD-MBP16",
        "name": 'Apple MacBook Pro M3 Max 16"',
        "category": "Computers & Laptops",
        "multi_cats": ["Computers & Laptops", "Electronics & Gadgets"],
        "cost_price": 2100.00,
        "selling_price": 2899.00,
        "unit": "pcs",
        "stock": 28,
        "rating": 4.95,
        "is_featured": True,
        "tags": "Apple, M3, Laptop, Premium",
        "image_url": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80",
        "description": "Engineered for extreme performance with Apple M3 Max chip, Liquid Retina XDR display, and 36GB unified memory."
    },
    {
        "code": "PROD-SNY-XM5",
        "name": "Sony WH-1000XM5 Noise Canceling Headphones",
        "category": "Smart Audio & Accessories",
        "multi_cats": ["Smart Audio & Accessories", "Electronics & Gadgets"],
        "cost_price": 240.00,
        "selling_price": 399.99,
        "unit": "pcs",
        "stock": 45,
        "rating": 4.88,
        "is_featured": True,
        "tags": "Sony, Audio, Wireless, NoiseCancelling",
        "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
        "description": "Industry-leading noise cancellation with dual processors, 8 microphones, and ultra-comfortable lightweight design."
    },
    {
        "code": "PROD-CHAIR-X1",
        "name": "Ergonomic Mesh Executive Chair",
        "category": "Office Furniture",
        "multi_cats": ["Office Furniture"],
        "cost_price": 180.00,
        "selling_price": 349.00,
        "unit": "pcs",
        "stock": 19,
        "rating": 4.75,
        "is_featured": False,
        "tags": "Furniture, Ergonomic, Office",
        "image_url": "https://images.unsplash.com/photo-1580481077167-33c9223e74b3?w=800&auto=format&fit=crop&q=80",
        "description": "Fully adjustable lumbar support, 4D armrests, breathable Korean mesh back with heavy-duty aluminum base."
    },
    {
        "code": "PROD-DELL-U32",
        "name": 'Dell UltraSharp 32" 4K IPS Monitor',
        "category": "Computers & Laptops",
        "multi_cats": ["Computers & Laptops", "Electronics & Gadgets"],
        "cost_price": 620.00,
        "selling_price": 899.00,
        "unit": "pcs",
        "stock": 14,
        "rating": 4.90,
        "is_featured": True,
        "tags": "Dell, 4K, Display, Professional",
        "image_url": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
        "description": "Vibrant 4K UHD IPS display with 98% DCI-P3 color gamut and 90W USB-C power delivery."
    },
    {
        "code": "PROD-LOGI-MX3",
        "name": "Logitech MX Master 3S Performance Mouse",
        "category": "Computers & Laptops",
        "multi_cats": ["Computers & Laptops", "Smart Audio & Accessories"],
        "cost_price": 55.00,
        "selling_price": 99.99,
        "unit": "pcs",
        "stock": 85,
        "rating": 4.85,
        "is_featured": False,
        "tags": "Logitech, Wireless, Productivity",
        "image_url": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80",
        "description": "8K DPI any-surface tracking, quiet clicks, and MagSpeed electromagnetic scrolling wheel."
    },
    {
        "code": "PROD-IPHONE15P",
        "name": "Apple iPhone 15 Pro Max (Titanium)",
        "category": "Electronics & Gadgets",
        "multi_cats": ["Electronics & Gadgets"],
        "cost_price": 920.00,
        "selling_price": 1199.00,
        "unit": "pcs",
        "stock": 35,
        "rating": 4.92,
        "is_featured": True,
        "tags": "Apple, iPhone, 5G, Flagship",
        "image_url": "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80",
        "description": "Aerospace-grade titanium design, A17 Pro gaming chip, and 48MP pro camera system with 5x optical zoom."
    },
    {
        "code": "PROD-DESK-STAND",
        "name": "Dual-Motor Electric Standing Desk 60x30",
        "category": "Office Furniture",
        "multi_cats": ["Office Furniture"],
        "cost_price": 290.00,
        "selling_price": 549.00,
        "unit": "pcs",
        "stock": 12,
        "rating": 4.80,
        "is_featured": True,
        "tags": "Desk, Electric, Standing, SolidWood",
        "image_url": "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80",
        "description": "Solid walnut desktop with memory presets, anti-collision sensor, and ultra-quiet dual motor lift system."
    },
    {
        "code": "PROD-CAM-4K",
        "name": "Smart 4K Wireless Outdoor Security Camera",
        "category": "Smart Audio & Accessories",
        "multi_cats": ["Smart Audio & Accessories", "Electronics & Gadgets"],
        "cost_price": 85.00,
        "selling_price": 169.00,
        "unit": "pcs",
        "stock": 4, # Low stock demo!
        "rating": 4.65,
        "is_featured": False,
        "tags": "Security, Camera, 4K, SmartHome",
        "image_url": "https://images.unsplash.com/photo-1557862921-37829c790f19?w=800&auto=format&fit=crop&q=80",
        "description": "AI person & vehicle detection, color night vision, solar panel charging, and two-way audio intercom."
    }
]

for p_data in products_data:
    primary_cat = categories_map[p_data["category"]]
    prod, created = Product.objects.update_or_create(
        product_code=p_data["code"],
        defaults={
            "name": p_data["name"],
            "category": primary_cat,
            "cost_price": p_data["cost_price"],
            "selling_price": p_data["selling_price"],
            "unit": p_data["unit"],
            "rating": p_data["rating"],
            "is_featured": p_data["is_featured"],
            "tags": p_data["tags"],
            "image_url": p_data["image_url"],
            "description": p_data["description"]
        }
    )
    
    # Assign multi-categories
    assigned_cats = [categories_map[c_name] for c_name in p_data["multi_cats"] if c_name in categories_map]
    prod.categories.set(assigned_cats)
    prod.save()

    # Update/create stock record
    stock, _ = StockRecord.objects.get_or_create(product=prod, defaults={"quantity": p_data["stock"]})
    stock.quantity = p_data["stock"]
    stock.save()

    print(f"Product {'Created' if created else 'Updated'}: {prod.name} | Stock: {stock.quantity}")

print("Seeding completed successfully!")
