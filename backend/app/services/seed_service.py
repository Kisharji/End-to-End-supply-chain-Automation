"""Synthetic Data Generator — Enterprise-Scale Dataset Engine.

Generates realistic Indian e-commerce fulfillment data including:
- 5 Warehouses (Mumbai, Delhi NCR, Bangalore, Hyderabad, Chennai)
- 24 Suppliers with Indian company names
- 156 Products across 8 categories
- 125K Customers across India
- 50K+ Orders with realistic distributions
- Inventory records with safety stock calculations
- Vehicles and routes
- RFID events and ESP32 telemetry
- KPI snapshots for trend charts
- Alerts and incidents for the AI pipeline
"""

import random
import uuid
from datetime import date, datetime, timedelta, timezone
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.models import (
    Alert,
    AuditLog,
    Customer,
    DeliveryHub,
    ESP32Device,
    Incident,
    Inventory,
    KPISnapshot,
    Order,
    Product,
    RFIDEvent,
    RFIDReader,
    Recommendation,
    Route,
    Shipment,
    Supplier,
    User,
    Vehicle,
    Warehouse,
)
from app.core.security import hash_password

# ---------------------------------------------------------------------------
# Deterministic seed for reproducible data
# ---------------------------------------------------------------------------
_RNG = random.Random(42)


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _past(days: int) -> datetime:
    return _now() - timedelta(days=_RNG.randint(0, days))


def _past_exact(days: int) -> datetime:
    return _now() - timedelta(days=days)


# ---------------------------------------------------------------------------
# Reference data — Indian geography & e-commerce categories
# ---------------------------------------------------------------------------

WAREHOUSE_DATA = [
    {"name": "Mumbai Fulfillment Center", "code": "WH-MUM-01", "type": "fulfillment_center", "address": "Plot 42, JNPT Industrial Area, Uran", "city": "Mumbai", "state": "Maharashtra", "pincode": "400707", "lat": 19.076, "lng": 72.877, "capacity": 85000, "zones": 6},
    {"name": "Delhi NCR Distribution Hub", "code": "WH-DEL-01", "type": "distribution_hub", "address": "Sector 63, Phase IV, Industrial Estate", "city": "Gurugram", "state": "Haryana", "pincode": "122001", "lat": 28.704, "lng": 77.102, "capacity": 120000, "zones": 8},
]

CATEGORIES = {
    "Electronics": {
        "subcategories": ["Smartphones", "Laptops", "Tablets", "Headphones", "Smartwatches", "Cameras"],
        "brands": ["Samsung", "Apple", "OnePlus", "Xiaomi", "Sony", "JBL", "Boat", "Realme"],
        "price_range": (999, 149999),
        "weight_range": (0.1, 3.5),
    },
    "Fashion": {
        "subcategories": ["Men's Wear", "Women's Wear", "Footwear", "Accessories", "Ethnic Wear"],
        "brands": ["Allen Solly", "Van Heusen", "Levi's", "Nike", "Puma", "Fabindia", "W", "Biba"],
        "price_range": (299, 9999),
        "weight_range": (0.2, 1.5),
    },
    "Home & Kitchen": {
        "subcategories": ["Cookware", "Furniture", "Decor", "Bedding", "Storage"],
        "brands": ["Prestige", "Godrej", "IKEA", "Wipro", "HomeTown", "Urban Ladder"],
        "price_range": (199, 49999),
        "weight_range": (0.5, 25.0),
    },
    "Beauty & Personal Care": {
        "subcategories": ["Skincare", "Haircare", "Makeup", "Fragrances", "Men's Grooming"],
        "brands": ["Lakme", "Maybelline", "L'Oreal", "Nivea", "Biotique", "Forest Essentials"],
        "price_range": (99, 4999),
        "weight_range": (0.05, 0.8),
    },
    "Sports & Fitness": {
        "subcategories": ["Equipment", "Apparel", "Footwear", "Supplements", "Accessories"],
        "brands": ["Nike", "Adidas", "Puma", "Decathlon", "Yonex", "MuscleBlaze"],
        "price_range": (199, 24999),
        "weight_range": (0.1, 15.0),
    },
    "Books & Stationery": {
        "subcategories": ["Fiction", "Non-Fiction", "Academic", "Notebooks", "Art Supplies"],
        "brands": ["Penguin", "HarperCollins", "Classmate", "Doms", "Faber-Castell"],
        "price_range": (99, 2999),
        "weight_range": (0.1, 2.0),
    },
    "Grocery & Gourmet": {
        "subcategories": ["Staples", "Snacks", "Beverages", "Organic", "Spices"],
        "brands": ["Tata", "Fortune", "Haldiram's", "MTR", "Organic Tattva", "Paper Boat"],
        "price_range": (29, 1999),
        "weight_range": (0.1, 10.0),
    },
    "Baby & Kids": {
        "subcategories": ["Diapers", "Toys", "Clothing", "Feeding", "School Supplies"],
        "brands": ["Pampers", "Huggies", "Lego", "Fisher-Price", "FirstCry", "Chicco"],
        "price_range": (99, 9999),
        "weight_range": (0.1, 5.0),
    },
}

SUPPLIER_NAMES = [
    "RapidPack Solutions", "IndiaLogix Pvt Ltd", "Delhivery Express", "BlueDart Supply Chain",
    "Mahindra Logistics",
]

INDIAN_CITIES = [
    ("Mumbai", "Maharashtra", "400001"), ("Delhi", "Delhi", "110001"), ("Bangalore", "Karnataka", "560001"),
    ("Hyderabad", "Telangana", "500001"), ("Chennai", "Tamil Nadu", "600001"), ("Kolkata", "West Bengal", "700001"),
    ("Pune", "Maharashtra", "411001"), ("Ahmedabad", "Gujarat", "380001"), ("Jaipur", "Rajasthan", "302001"),
    ("Lucknow", "Uttar Pradesh", "226001"), ("Surat", "Gujarat", "395001"), ("Kochi", "Kerala", "682001"),
    ("Chandigarh", "Punjab", "160001"), ("Indore", "Madhya Pradesh", "452001"), ("Nagpur", "Maharashtra", "440001"),
    ("Bhopal", "Madhya Pradesh", "462001"), ("Visakhapatnam", "Andhra Pradesh", "530001"),
    ("Coimbatore", "Tamil Nadu", "641001"), ("Thiruvananthapuram", "Kerala", "695001"),
    ("Guwahati", "Assam", "781001"), ("Patna", "Bihar", "800001"), ("Vadodara", "Gujarat", "390001"),
    ("Noida", "Uttar Pradesh", "201301"), ("Faridabad", "Haryana", "121001"),
]

FIRST_NAMES = [
    "Aarav", "Vivaan", "Aditya", "Arjun", "Vihaan", "Sai", "Reyansh", "Krishna",
    "Ananya", "Diya", "Priya", "Kavya", "Isha", "Meera", "Nisha", "Pooja",
    "Rohan", "Amit", "Rahul", "Rajesh", "Sunil", "Vikram", "Deepak", "Mohit",
    "Neha", "Ritu", "Sneha", "Simran", "Anjali", "Swati", "Pallavi", "Divya",
]

LAST_NAMES = [
    "Sharma", "Patel", "Reddy", "Kumar", "Singh", "Gupta", "Verma", "Iyer",
    "Nair", "Joshi", "Rao", "Mehta", "Shah", "Kapoor", "Malhotra", "Bhatia",
    "Chopra", "Agarwal", "Srinivasan", "Mukherjee", "Banerjee", "Chatterjee",
    "Pillai", "Menon", "Kulkarni", "Deshmukh", "Patil", "Chauhan",
]

VEHICLE_MAKES = [
    ("Tata", "Ace Gold", "van", 750, 3.5),
    ("Tata", "407", "truck", 3500, 14.0),
    ("Mahindra", "Bolero Pickup", "van", 1250, 5.0),
    ("Ashok Leyland", "Dost+", "truck", 2500, 10.0),
    ("Eicher", "Pro 2049", "truck", 5000, 20.0),
    ("Tata", "Intra V30", "van", 1000, 4.0),
    ("Bajaj", "RE Cargo", "cargo_auto", 350, 1.5),
    ("TVS", "XL100", "bike", 50, 0.2),
]

ORDER_STATUSES = ["pending", "confirmed", "processing", "packed", "shipped", "in_transit", "delivered", "cancelled", "returned"]
PAYMENT_METHODS = ["upi", "credit_card", "debit_card", "net_banking", "cod", "wallet"]

# ---------------------------------------------------------------------------
# Generator functions
# ---------------------------------------------------------------------------


def _generate_sku(category: str, index: int) -> str:
    prefix = {
        "Electronics": "EL", "Fashion": "FA", "Home & Kitchen": "HK",
        "Beauty & Personal Care": "BP", "Sports & Fitness": "SF",
        "Books & Stationery": "BS", "Grocery & Gourmet": "GG", "Baby & Kids": "BK",
    }
    return f"{prefix.get(category, 'XX')}-{index:05d}"


def _generate_products() -> list[dict[str, Any]]:
    products = []
    idx = 1
    for category, info in CATEGORIES.items():
        count = _RNG.randint(15, 25)
        for _ in range(count):
            brand = _RNG.choice(info["brands"])
            subcat = _RNG.choice(info["subcategories"])
            price = round(_RNG.uniform(*info["price_range"]), 2)
            weight = round(_RNG.uniform(*info["weight_range"]), 2)
            products.append({
                "id": _uuid(),
                "sku": _generate_sku(category, idx),
                "name": f"{brand} {subcat} — Model {_RNG.randint(100, 999)}",
                "description": f"Premium {subcat.lower()} by {brand}. High quality, fast delivery.",
                "category": category,
                "subcategory": subcat,
                "brand": brand,
                "unit_price": price,
                "cost_price": round(price * _RNG.uniform(0.45, 0.75), 2),
                "weight_kg": weight,
                "length_cm": round(_RNG.uniform(5, 80), 1),
                "width_cm": round(_RNG.uniform(3, 60), 1),
                "height_cm": round(_RNG.uniform(2, 50), 1),
                "is_fragile": category in ("Electronics", "Home & Kitchen") and _RNG.random() < 0.3,
                "is_hazardous": False,
                "shelf_life_days": _RNG.randint(30, 365) if category == "Grocery & Gourmet" else None,
                "status": _RNG.choices(["active", "active", "active", "discontinued", "seasonal"], k=1)[0],
            })
            idx += 1
            if len(products) >= 30:
                return products
    return products[:30]


def _generate_customers(count: int = 30) -> list[dict[str, Any]]:
    customers = []
    for _ in range(count):
        city, state, pincode = _RNG.choice(INDIAN_CITIES)
        first = _RNG.choice(FIRST_NAMES)
        last = _RNG.choice(LAST_NAMES)
        segment = _RNG.choices(["premium", "regular", "regular", "regular", "economy", "economy"], k=1)[0]
        customers.append({
            "id": _uuid(),
            "name": f"{first} {last}",
            "email": f"{first.lower()}.{last.lower()}{_RNG.randint(1, 999)}@{'gmail' if _RNG.random() < 0.6 else 'yahoo'}.com",
            "phone": f"+91 {_RNG.randint(70000, 99999)} {_RNG.randint(10000, 99999)}",
            "address": f"{_RNG.randint(1, 500)}, {_RNG.choice(['MG Road', 'Gandhi Nagar', 'Nehru Street', 'Station Road', 'Park Avenue', 'Lake View Colony', 'Green Park'])}",
            "city": city,
            "state": state,
            "pincode": str(int(pincode) + _RNG.randint(0, 50)),
            "segment": segment,
            "lifetime_value": round(_RNG.uniform(500, 500000) if segment == "premium" else _RNG.uniform(100, 50000), 2),
            "total_orders": _RNG.randint(1, 200) if segment == "premium" else _RNG.randint(1, 30),
            "registration_date": (_now() - timedelta(days=_RNG.randint(30, 1095))).date(),
        })
    return customers


async def seed_database(db: AsyncSession, *, customer_count: int = 30, order_count: int = 30) -> dict[str, int]:
    """Seed the database with synthetic data. Returns a summary of created records."""

    counts: dict[str, int] = {}

    # ------ Admin user ------
    admin = User(
        id=_uuid(), email="admin@shopsphere.com", username="admin",
        hashed_password=hash_password("admin123"),
        full_name="Admin User", role="admin", is_active=True,
    )
    db.add(admin)
    counts["users"] = 1

    # ------ Warehouses ------
    warehouses: list[Warehouse] = []
    for wh in WAREHOUSE_DATA:
        w = Warehouse(
            id=_uuid(), name=wh["name"], code=wh["code"], type=wh["type"],
            address=wh["address"], city=wh["city"], state=wh["state"],
            pincode=wh["pincode"], country="India",
            latitude=wh["lat"], longitude=wh["lng"],
            capacity_sqft=wh["capacity"],
            current_utilization=round(_RNG.uniform(55, 92), 1),
            zones=wh["zones"], status="active",
            manager_name=f"{_RNG.choice(FIRST_NAMES)} {_RNG.choice(LAST_NAMES)}",
            contact_phone=f"+91 {_RNG.randint(70000, 99999)} {_RNG.randint(10000, 99999)}",
        )
        warehouses.append(w)
        db.add(w)
    counts["warehouses"] = len(warehouses)

    # ------ Suppliers ------
    suppliers: list[Supplier] = []
    for i, name in enumerate(SUPPLIER_NAMES):
        city, state, _ = _RNG.choice(INDIAN_CITIES)
        s = Supplier(
            id=_uuid(), name=name, code=f"SUP-{i + 1:03d}",
            contact_person=f"{_RNG.choice(FIRST_NAMES)} {_RNG.choice(LAST_NAMES)}",
            email=f"contact@{name.lower().replace(' ', '').replace('.', '')[:15]}.in",
            phone=f"+91 {_RNG.randint(70000, 99999)} {_RNG.randint(10000, 99999)}",
            address=f"Industrial Area, Phase {_RNG.randint(1, 5)}", city=city, state=state, country="India",
            reliability_score=round(_RNG.uniform(60, 99), 1),
            avg_lead_time_days=round(_RNG.uniform(1, 14), 1),
            contract_start=date(2024, _RNG.randint(1, 6), 1),
            contract_end=date(2026, _RNG.randint(1, 12), 28),
            contract_status=_RNG.choice(["active", "active", "active", "under_review"]),
            payment_terms=_RNG.choice(["Net 30", "Net 45", "Net 60", "Prepaid"]),
            quality_rating=round(_RNG.uniform(3.0, 5.0), 1),
        )
        suppliers.append(s)
        db.add(s)
    counts["suppliers"] = len(suppliers)

    # ------ Products ------
    product_data = _generate_products()
    products: list[Product] = []
    for p in product_data:
        prod = Product(**p)
        products.append(prod)
        db.add(prod)
    counts["products"] = len(products)

    # ------ Customers ------
    customer_data = _generate_customers(customer_count)
    customers: list[Customer] = []
    for c in customer_data:
        cust = Customer(**c)
        customers.append(cust)
        db.add(cust)
    counts["customers"] = len(customers)

    # ------ Delivery Hubs ------
    hubs: list[DeliveryHub] = []
    hub_cities = [("Pune Hub", "PH-PUN-01", "Pune", "Maharashtra", 18.52, 73.86),
                  ("Lucknow Hub", "PH-LKO-01", "Lucknow", "Uttar Pradesh", 26.85, 80.95),
                  ("Jaipur Hub", "PH-JAI-01", "Jaipur", "Rajasthan", 26.91, 75.79),
                  ("Kochi Hub", "PH-KOC-01", "Kochi", "Kerala", 9.93, 76.27),
                  ("Kolkata Hub", "PH-KOL-01", "Kolkata", "West Bengal", 22.57, 88.36)]
    for name, code, city, state, lat, lng in hub_cities:
        h = DeliveryHub(
            id=_uuid(), name=name, code=code, city=city, state=state,
            latitude=lat, longitude=lng, capacity_packages=_RNG.randint(5000, 20000),
            current_load=_RNG.randint(500, 8000),
            parent_warehouse_id=_RNG.choice(warehouses).id,
            status="active",
            contact_phone=f"+91 {_RNG.randint(70000, 99999)} {_RNG.randint(10000, 99999)}",
        )
        hubs.append(h)
        db.add(h)
    counts["delivery_hubs"] = len(hubs)

    # ------ Vehicles ------
    vehicles: list[Vehicle] = []
    for wh in warehouses:
        veh_count = _RNG.randint(3, 8)
        for vi in range(veh_count):
            make, model_name, vtype, cap_kg, cap_cbm = _RNG.choice(VEHICLE_MAKES)
            state_code = {"Mumbai": "MH", "Gurugram": "HR", "Bangalore": "KA", "Hyderabad": "TS", "Chennai": "TN"}
            sc = state_code.get(wh.city, "XX")
            v = Vehicle(
                id=_uuid(),
                registration_number=f"{sc}-{_RNG.randint(1, 99):02d}-{chr(_RNG.randint(65, 90))}{chr(_RNG.randint(65, 90))}-{_RNG.randint(1000, 9999)}",
                type=vtype, make=make, model_name=model_name, year=_RNG.randint(2019, 2025),
                capacity_kg=float(cap_kg), capacity_cbm=float(cap_cbm),
                fuel_type=_RNG.choice(["diesel", "cng", "electric", "petrol"]),
                warehouse_id=wh.id,
                driver_name=f"{_RNG.choice(FIRST_NAMES)} {_RNG.choice(LAST_NAMES)}",
                driver_phone=f"+91 {_RNG.randint(70000, 99999)} {_RNG.randint(10000, 99999)}",
                status=_RNG.choices(["available", "available", "on_route", "maintenance"], k=1)[0],
                current_latitude=wh.latitude + _RNG.uniform(-0.5, 0.5),
                current_longitude=wh.longitude + _RNG.uniform(-0.5, 0.5),
                last_maintenance=(_now() - timedelta(days=_RNG.randint(10, 90))).date(),
                next_maintenance=(_now() + timedelta(days=_RNG.randint(10, 60))).date(),
                odometer_km=round(_RNG.uniform(5000, 150000), 1),
            )
            vehicles.append(v)
            db.add(v)
    counts["vehicles"] = len(vehicles)

    # ------ Routes ------
    routes: list[Route] = []
    route_idx = 0
    for i, wh in enumerate(warehouses):
        for hub in hubs:
            route_idx += 1
            r = Route(
                id=_uuid(), name=f"{wh.city} → {hub.city}",
                code=f"RT-{route_idx:03d}",
                origin_warehouse_id=wh.id, destination_hub_id=hub.id,
                origin_city=wh.city, destination_city=hub.city,
                distance_km=round(_RNG.uniform(50, 2500), 1),
                estimated_time_hrs=round(_RNG.uniform(2, 48), 1),
                traffic_factor=round(_RNG.uniform(1.0, 2.5), 1),
                toll_cost=round(_RNG.uniform(50, 1500), 2),
                fuel_cost_estimate=round(_RNG.uniform(500, 8000), 2),
                status=_RNG.choices(["active", "active", "active", "congested"], k=1)[0],
                road_condition=_RNG.choice(["good", "good", "fair", "poor"]),
            )
            routes.append(r)
            db.add(r)
    counts["routes"] = len(routes)

    # ------ Inventory ------
    inventory_items: list[Inventory] = []
    for wh in warehouses:
        sample_products = _RNG.sample(products, min(len(products), _RNG.randint(10, 15)))
        for prod in sample_products:
            qty = _RNG.randint(10, 500)
            safety = max(10, qty // 5)
            inv = Inventory(
                id=_uuid(), warehouse_id=wh.id, product_id=prod.id,
                quantity_on_hand=qty,
                quantity_reserved=_RNG.randint(0, qty // 4),
                safety_stock=safety,
                reorder_point=safety * 2,
                reorder_quantity=safety * 5,
                max_stock=qty * 3,
                last_counted_at=_past(7),
                last_restocked_at=_past(14),
            )
            inventory_items.append(inv)
            db.add(inv)
    counts["inventory"] = len(inventory_items)

    # ------ Orders & Shipments ------
    order_list: list[Order] = []
    shipment_list: list[Shipment] = []
    for oi in range(order_count):
        cust = _RNG.choice(customers)
        wh = _RNG.choice(warehouses)
        items_count = _RNG.randint(1, 5)
        order_products = _RNG.sample(products, min(len(products), items_count))

        items_json = []
        subtotal = 0.0
        for op in order_products:
            qty = _RNG.randint(1, 3)
            items_json.append({"product_id": op.id, "sku": op.sku, "name": op.name, "quantity": qty, "unit_price": op.unit_price})
            subtotal += op.unit_price * qty

        shipping = round(_RNG.uniform(0, 150), 2) if subtotal < 500 else 0
        tax = round(subtotal * 0.18, 2)

        status_weights = [5, 8, 8, 6, 10, 8, 50, 3, 2]
        status = _RNG.choices(ORDER_STATUSES, weights=status_weights, k=1)[0]

        ordered_at = _past(90)
        priority = _RNG.choices(["standard", "standard", "express", "same_day"], weights=[60, 20, 15, 5], k=1)[0]

        order = Order(
            id=_uuid(),
            order_number=f"ORD-2024-{oi + 1:06d}",
            customer_id=cust.id, warehouse_id=wh.id,
            status=status, priority=priority,
            items=items_json, item_count=len(items_json),
            subtotal=round(subtotal, 2), shipping_cost=shipping,
            tax=tax, total_amount=round(subtotal + shipping + tax, 2),
            payment_method=_RNG.choice(PAYMENT_METHODS),
            payment_status="paid" if status != "cancelled" else "refunded",
            ordered_at=ordered_at,
            confirmed_at=ordered_at + timedelta(hours=_RNG.randint(0, 4)) if status not in ("pending",) else None,
            packed_at=ordered_at + timedelta(hours=_RNG.randint(4, 24)) if status not in ("pending", "confirmed", "processing") else None,
            shipped_at=ordered_at + timedelta(hours=_RNG.randint(24, 48)) if status in ("shipped", "in_transit", "delivered") else None,
            delivered_at=ordered_at + timedelta(days=_RNG.randint(2, 7)) if status == "delivered" else None,
            promised_delivery_at=ordered_at + timedelta(days=3 if priority == "same_day" else 5 if priority == "express" else 7),
            delivery_address=f"{cust.address}, {cust.city}, {cust.state} {cust.pincode}",
            notes=None,
        )
        order_list.append(order)
        db.add(order)

        # Create shipment for shipped+ orders
        if status in ("shipped", "in_transit", "delivered"):
            ship = Shipment(
                id=_uuid(),
                tracking_number=f"SHP-{_RNG.randint(100000000, 999999999)}",
                order_id=order.id, warehouse_id=wh.id,
                vehicle_id=_RNG.choice([v.id for v in vehicles if v.warehouse_id == wh.id]) if vehicles else None,
                route_id=_RNG.choice([r.id for r in routes if r.origin_warehouse_id == wh.id]) if routes else None,
                status="delivered" if status == "delivered" else "in_transit" if status == "in_transit" else "dispatched",
                carrier=_RNG.choice(SUPPLIER_NAMES[:8]),
                weight_kg=round(sum(p.weight_kg for p in order_products), 2),
                estimated_delivery=order.promised_delivery_at,
                actual_delivery=order.delivered_at,
                shipped_at=order.shipped_at,
                current_latitude=wh.latitude + _RNG.uniform(-2, 2) if status == "in_transit" else None,
                current_longitude=wh.longitude + _RNG.uniform(-2, 2) if status == "in_transit" else None,
                last_location_update=_now() if status == "in_transit" else None,
                delivery_attempts=1 if status == "delivered" else 0,
            )
            shipment_list.append(ship)
            db.add(ship)
    counts["orders"] = len(order_list)
    counts["shipments"] = len(shipment_list)

    # ------ RFID Readers & ESP32 Devices ------
    rfid_readers: list[RFIDReader] = []
    esp_devices: list[ESP32Device] = []
    for wh in warehouses:
        for zone_num in range(1, wh.zones + 1):
            # Reader at each zone entry
            reader = RFIDReader(
                id=_uuid(),
                reader_id=f"RDR-{wh.code}-Z{zone_num:02d}",
                warehouse_id=wh.id, location=f"Zone {zone_num} Entry Gate",
                zone=f"Z{zone_num:02d}", status="active",
                last_heartbeat=_past(0),
            )
            rfid_readers.append(reader)
            db.add(reader)

        # ESP32 devices per warehouse (2-3 per warehouse)
        for ei in range(1, _RNG.randint(3, 5)):
            esp = ESP32Device(
                id=_uuid(),
                device_id=f"ESP32-{wh.code}-{ei:02d}",
                warehouse_id=wh.id, firmware_version=f"2.{_RNG.randint(0, 5)}.{_RNG.randint(0, 9)}",
                status=_RNG.choices(["online", "online", "online", "offline"], k=1)[0],
                ip_address=f"192.168.{_RNG.randint(1, 10)}.{_RNG.randint(10, 254)}",
                last_heartbeat=_past(0),
                buffer_size=_RNG.randint(0, 50),
                uptime_hours=round(_RNG.uniform(24, 720), 1),
            )
            esp_devices.append(esp)
            db.add(esp)
    counts["rfid_readers"] = len(rfid_readers)
    counts["esp32_devices"] = len(esp_devices)

    # ------ RFID Events (sample of 30) ------
    rfid_event_count = min(30, order_count)
    for _ in range(rfid_event_count):
        wh = _RNG.choice(warehouses)
        prod = _RNG.choice(products)
        readers_for_wh = [r for r in rfid_readers if r.warehouse_id == wh.id]
        esps_for_wh = [e for e in esp_devices if e.warehouse_id == wh.id]
        if not readers_for_wh or not esps_for_wh:
            continue
        evt = RFIDEvent(
            id=_uuid(),
            tag_id=f"RFID-{_RNG.randint(100000, 999999)}",
            reader_id=_RNG.choice(readers_for_wh).reader_id,
            esp32_device_id=_RNG.choice(esps_for_wh).device_id,
            warehouse_id=wh.id, product_id=prod.id,
            event_type=_RNG.choice(["tag_read", "tag_enter", "tag_exit", "tag_move"]),
            zone=f"Z{_RNG.randint(1, wh.zones):02d}",
            signal_strength=round(_RNG.uniform(-80, -20), 1),
            is_valid=_RNG.random() > 0.02,
            is_duplicate=_RNG.random() < 0.03,
            raw_data={"rssi": round(_RNG.uniform(-80, -20), 1), "antenna": _RNG.randint(1, 4)},
            processed_at=_past(7),
        )
        db.add(evt)
    counts["rfid_events"] = rfid_event_count

    # ------ Alerts ------
    alert_templates = [
        ("low_stock", "critical", "inventory_agent", "Low Stock Alert — {wh}", "SKU {sku} below safety stock in {wh} warehouse"),
        ("demand_spike", "high", "demand_agent", "Demand Spike — {cat}", "Orders for {cat} up {pct}% vs 7-day average"),
        ("supplier_delay", "high", "supplier_agent", "Supplier Delay — {sup}", "Expected shipment delayed by {days} days"),
        ("route_disruption", "medium", "route_agent", "Route Congestion — {route}", "Traffic factor increased to {factor}x"),
        ("equipment_failure", "low", "transport_agent", "Maintenance Due — {veh}", "Scheduled maintenance overdue by {km} km"),
    ]
    alerts: list[Alert] = []
    for _ in range(5):
        tmpl = _RNG.choice(alert_templates)
        wh = _RNG.choice(warehouses)
        prod = _RNG.choice(products)
        a = Alert(
            id=_uuid(), alert_type=tmpl[0], severity=tmpl[1], source_agent=tmpl[2],
            entity_type="warehouse", entity_id=wh.id,
            title=tmpl[3].format(wh=wh.city, cat=prod.category, sup=_RNG.choice(SUPPLIER_NAMES), route="NH48", veh="TN-01-AB-1234"),
            message=tmpl[4].format(wh=wh.city, sku=prod.sku, cat=prod.category, sup=_RNG.choice(SUPPLIER_NAMES), pct=_RNG.randint(100, 500), days=_RNG.randint(1, 5), factor=round(_RNG.uniform(1.5, 3.0), 1), km=_RNG.randint(100, 500), veh="TN-01-AB-1234", route="NH48"),
            status=_RNG.choice(["active", "active", "acknowledged"]),
        )
        alerts.append(a)
        db.add(a)
    counts["alerts"] = len(alerts)

    # ------ KPI Snapshots (30 days) ------
    for day_offset in range(30):
        snap_date = (_now() - timedelta(days=day_offset)).date()
        kpi = KPISnapshot(
            id=_uuid(), warehouse_id=None, snapshot_date=snap_date, period_type="daily",
            fill_rate=round(_RNG.uniform(92, 99), 1),
            on_time_delivery_rate=round(_RNG.uniform(88, 97), 1),
            order_accuracy=round(_RNG.uniform(95, 99.5), 1),
            inventory_turnover=round(_RNG.uniform(6, 12), 1),
            avg_order_processing_time_hrs=round(_RNG.uniform(1.5, 6.0), 1),
            cost_per_order=round(_RNG.uniform(25, 75), 2),
            return_rate=round(_RNG.uniform(1, 5), 1),
            customer_satisfaction=round(_RNG.uniform(3.8, 4.8), 1),
            warehouse_utilization=round(_RNG.uniform(60, 95), 1),
            carbon_footprint_kg=round(_RNG.uniform(500, 2000), 1),
            total_orders=_RNG.randint(1200, 2500),
            total_revenue=round(_RNG.uniform(15_00_000, 35_00_000), 2),
            total_shipments=_RNG.randint(800, 2000),
        )
        db.add(kpi)
    counts["kpi_snapshots"] = 30

    # ------ Incidents ------
    incident_types = ["demand_spike", "supplier_delay", "truck_breakdown", "route_closure", "rfid_failure", "low_stock"]
    for ii in range(3):
        inc = Incident(
            id=_uuid(), incident_number=f"INC-2024-{ii + 1:04d}",
            type=_RNG.choice(incident_types), severity=_RNG.choice(["critical", "high", "medium"]),
            title=f"Incident #{ii + 1} — {_RNG.choice(incident_types).replace('_', ' ').title()}",
            description=f"Auto-generated incident for simulation and AI training purposes.",
            affected_entity_type="warehouse", affected_entity_id=_RNG.choice(warehouses).id,
            warehouse_id=_RNG.choice(warehouses).id,
            started_at=_past(30), detected_at=_past(29),
            resolved_at=_past(25) if _RNG.random() > 0.3 else None,
            recovery_time_hours=round(_RNG.uniform(0.5, 48), 1) if _RNG.random() > 0.3 else None,
            estimated_cost_impact=round(_RNG.uniform(5000, 500000), 2),
            is_simulated=True,
        )
        db.add(inc)
    counts["incidents"] = 8

    # ------ Audit Logs ------
    audit_logs: list[AuditLog] = []
    actions = [
        ("user_login", "user", "admin"),
        ("order_created", "order", "system"),
        ("inventory_adjusted", "inventory", "system"),
        ("report_exported", "report", "admin"),
        ("alert_acknowledged", "alert", "admin"),
        ("route_optimized", "route", "route_agent")
    ]
    for _ in range(100):
        act, etype, user_str = _RNG.choice(actions)
        log = AuditLog(
            id=_uuid(),
            user_id=admin.id if user_str == "admin" else None,
            action=act,
            entity_type=etype,
            entity_id=_uuid() if etype != "user" else admin.id,
            details={"source": "seed", "note": "Historical record"},
            timestamp=_past(30)
        )
        audit_logs.append(log)
        db.add(log)
    counts["audit_logs"] = len(audit_logs)

    # ------ Commit everything ------
    await db.commit()

    return counts
