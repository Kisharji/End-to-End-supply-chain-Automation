"""Simulator service to mutate database state continuously for dynamic dashboard."""
import asyncio
import random
import uuid
from datetime import datetime, timezone

import structlog
from sqlalchemy import select, func, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session_factory as SessionLocal
from app.models.order import Order
from app.models.inventory import Inventory
from app.models.alert import Alert
from app.models.warehouse import Warehouse
from app.models.product import Product
from app.models.audit_log import AuditLog
from app.services.agent_service import run_all_agents

logger = structlog.get_logger()

class SimulatorService:
    def __init__(self):
        self.running = False
        self._task = None

    def start(self):
        if not self.running:
            self.running = True
            self._task = asyncio.create_task(self._simulation_loop())
            logger.info("simulator_started")

    def stop(self):
        self.running = False
        if self._task:
            self._task.cancel()
        logger.info("simulator_stopped")

    async def _simulation_loop(self):
        while self.running:
            try:
                # Run iterations of mutations
                await self._simulate_orders()
                await self._simulate_inventory()
                
                # Randomly inject an alert
                if random.random() < 0.15:  # 15% chance every 10s
                    await self._inject_random_alert()
                
                # Trigger agents periodically - Disabled to save API quota
                # if random.random() < 0.2:  # 20% chance every 10s
                #     await self._trigger_agents()

                await asyncio.sleep(10)  # Simulate every 10 seconds to keep UI lively
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error("simulation_loop_error", error=str(e))
                await asyncio.sleep(10)
    
    async def _simulate_orders(self):
        async with SessionLocal() as db:
            from app.models.product import Product
            from app.models.customer import Customer
            from app.models.rfid import RFIDEvent, RFIDReader, ESP32Device
            
            # 1. Transition pending to processing
            orders_res = await db.execute(select(Order).where(Order.status == "pending").limit(8))
            orders = orders_res.scalars().all()
            for o in orders:
                o.status = "processing"
            
            # 2. Transition processing to shipped -> Deduct inventory & trigger RFID
            orders_res = await db.execute(select(Order).where(Order.status == "processing").limit(8))
            orders = orders_res.scalars().all()
            
            # Get readers for RFID events
            reader_res = await db.execute(select(RFIDReader).limit(50))
            readers = reader_res.scalars().all()
            esp_res = await db.execute(select(ESP32Device).limit(50))
            esps = esp_res.scalars().all()
            
            for o in orders:
                o.status = "shipped"
                o.shipped_at = datetime.now(timezone.utc)
                
                # Connect to Inventory & RFID
                if o.items:
                    for item in o.items:
                        prod_id = item.get("product_id")
                        qty = item.get("quantity", 1)
                        if prod_id:
                            # Deduct inventory
                            inv_res = await db.execute(
                                select(Inventory)
                                .where(Inventory.warehouse_id == o.warehouse_id)
                                .where(Inventory.product_id == prod_id)
                            )
                            inv = inv_res.scalars().first()
                            if inv and inv.quantity_on_hand >= qty:
                                inv.quantity_on_hand -= qty
                            
                            # Generate tag_exit RFID event for shipped product
                            wh_readers = [r for r in readers if r.warehouse_id == o.warehouse_id]
                            wh_esps = [e for e in esps if e.warehouse_id == o.warehouse_id]
                            
                            if wh_readers and wh_esps:
                                evt = RFIDEvent(
                                    id=str(uuid.uuid4()),
                                    tag_id=f"RFID-OUT-{random.randint(100000, 999999)}",
                                    reader_id=random.choice(wh_readers).reader_id,
                                    esp32_device_id=random.choice(wh_esps).device_id,
                                    warehouse_id=o.warehouse_id,
                                    product_id=prod_id,
                                    event_type="tag_exit",
                                    zone="Z-OUT",
                                    signal_strength=round(random.uniform(-80, -20), 1),
                                    is_valid=True,
                                    processed_at=datetime.now(timezone.utc)
                                )
                                db.add(evt)
                db.add(AuditLog(
                    id=str(uuid.uuid4()), action="order_shipped", entity_type="order", 
                    entity_id=o.id, details={"warehouse_id": o.warehouse_id}, timestamp=datetime.now(timezone.utc)
                ))
                
            # 3. Add realistic new orders connected to real products
            wh_res = await db.execute(select(Warehouse).limit(5))
            warehouses = wh_res.scalars().all()
            if warehouses:
                wh = random.choice(warehouses)
                cust_res = await db.execute(select(Customer).limit(10))
                customers = cust_res.scalars().all()
                
                # Fetch random products for order
                prod_res = await db.execute(select(Product).limit(20))
                available_products = prod_res.scalars().all()
                
                if customers and available_products:
                    # Create 1-3 new orders per loop to keep it lively
                    for _ in range(random.randint(1, 3)):
                        customer = random.choice(customers)
                        num_items = random.randint(1, 4)
                        order_items = []
                        subtotal = 0.0
                        
                        for _ in range(num_items):
                            p = random.choice(available_products)
                            qty = random.randint(1, 5)
                            order_items.append({
                                "product_id": p.id,
                                "name": p.name,
                                "quantity": qty,
                                "price": p.unit_price
                            })
                            subtotal += p.unit_price * qty
                            
                        o = Order(
                            id=str(uuid.uuid4()),
                            order_number=f"ORD-SIM-{random.randint(100000, 999999)}",
                            customer_id=customer.id,
                            warehouse_id=wh.id,
                            status="pending",
                            priority=random.choice(["standard", "standard", "express"]),
                            items=order_items,
                            item_count=sum(i["quantity"] for i in order_items),
                            subtotal=round(subtotal, 2),
                            shipping_cost=50.0,
                            tax=round(subtotal * 0.1, 2),
                            total_amount=round(subtotal * 1.1 + 50.0, 2),
                            payment_method="upi",
                            payment_status="paid",
                            ordered_at=datetime.now(timezone.utc),
                            promised_delivery_at=datetime.now(timezone.utc),
                            delivery_address="Simulation Address"
                        )
                        db.add(o)
                        db.add(AuditLog(
                            id=str(uuid.uuid4()), action="order_created", entity_type="order", 
                            entity_id=o.id, details={"priority": o.priority}, timestamp=datetime.now(timezone.utc)
                        ))
                    
                # Fluctuate utilization slightly
                wh.current_utilization = round(max(50, min(100, float(wh.current_utilization) + random.uniform(-1, 1))), 1)

            await db.commit()

    async def _simulate_inventory(self):
        async with SessionLocal() as db:
            from app.models.rfid import RFIDEvent, RFIDReader, ESP32Device
            
            inv_res = await db.execute(select(Inventory).limit(200))
            inventory = inv_res.scalars().all()
            
            reader_res = await db.execute(select(RFIDReader).limit(50))
            readers = reader_res.scalars().all()
            esp_res = await db.execute(select(ESP32Device).limit(50))
            esps = esp_res.scalars().all()
            
            for inv in inventory:
                # If stock drops below safety stock, auto-restock so warehouse doesn't go empty
                if inv.quantity_on_hand < (inv.safety_stock or 20):
                    if random.random() < 0.6:  # 60% chance to restock when low
                        restock_qty = inv.reorder_quantity or 150
                        inv.quantity_on_hand += restock_qty
                        
                        # Generate tag_enter RFID event for the restock shipment
                        wh_readers = [r for r in readers if r.warehouse_id == inv.warehouse_id]
                        wh_esps = [e for e in esps if e.warehouse_id == inv.warehouse_id]
                        
                        if wh_readers and wh_esps:
                            evt = RFIDEvent(
                                id=str(uuid.uuid4()),
                                tag_id=f"RFID-IN-{random.randint(100000, 999999)}",
                                reader_id=random.choice(wh_readers).reader_id,
                                esp32_device_id=random.choice(wh_esps).device_id,
                                warehouse_id=inv.warehouse_id,
                                product_id=inv.product_id,
                                event_type="tag_enter",
                                zone="Z-IN",
                                signal_strength=round(random.uniform(-80, -20), 1),
                                is_valid=True,
                                processed_at=datetime.now(timezone.utc)
                            )
                            db.add(evt)
                        db.add(AuditLog(
                            id=str(uuid.uuid4()), action="inventory_restocked", entity_type="inventory", 
                            entity_id=inv.id, details={"restock_qty": restock_qty}, timestamp=datetime.now(timezone.utc)
                        ))
            
            await db.commit()

    async def _inject_random_alert(self):
        async with SessionLocal() as db:
            wh_res = await db.execute(select(Warehouse).limit(5))
            warehouses = wh_res.scalars().all()
            if warehouses:
                wh = random.choice(warehouses)
                templates = [
                    ("supplier_delay", "high", "supplier_agent", "Supplier Delay — Random Co", "Expected shipment delayed by 3 days"),
                    ("demand_spike", "medium", "demand_agent", f"Demand Spike — {wh.city}", "Orders up 25% in the last hour"),
                    ("equipment_failure", "low", "transport_agent", "Vehicle Breakdown", "Truck TN-04-112 requires immediate maintenance")
                ]
                tmpl = random.choice(templates)
                a = Alert(
                    id=str(uuid.uuid4()),
                    alert_type=tmpl[0],
                    severity=tmpl[1],
                    source_agent=tmpl[2],
                    entity_type="warehouse",
                    entity_id=wh.id,
                    title=tmpl[3],
                    message=tmpl[4],
                    status="active"
                )
                db.add(a)
                db.add(AuditLog(
                    id=str(uuid.uuid4()), action="alert_generated", entity_type="alert", 
                    entity_id=a.id, details={"alert_type": a.alert_type}, timestamp=datetime.now(timezone.utc)
                ))
                await db.commit()
                logger.info("simulator_injected_alert", alert_type=a.alert_type)

    async def _trigger_agents(self):
        async with SessionLocal() as db:
            logger.info("simulator_triggering_agents")
            await run_all_agents(db)

simulator = SimulatorService()
