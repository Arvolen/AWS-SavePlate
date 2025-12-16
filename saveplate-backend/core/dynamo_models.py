# core/dynamo_models.py

from datetime import date, datetime
from pynamodb.models import Model
from pynamodb.attributes import (
    UnicodeAttribute, NumberAttribute, UTCDateTimeAttribute,
    BooleanAttribute
)
from decouple import config
import uuid

# Load credentials and region from .env
AWS_REGION = config("AWS_DEFAULT_REGION", default="us-east-1")
AWS_ACCESS_KEY = config("AWS_ACCESS_KEY_ID", default=None)
AWS_SECRET_KEY = config("AWS_SECRET_ACCESS_KEY", default=None)
AWS_SESSION_TOKEN = config("AWS_SESSION_TOKEN", default=None)


class FoodItemModel(Model):
    class Meta:
        table_name = "FoodItems"
        region = AWS_REGION
        host = None
        aws_access_key_id = AWS_ACCESS_KEY
        aws_secret_access_key = AWS_SECRET_KEY
        aws_session_token = AWS_SESSION_TOKEN

    id = UnicodeAttribute(hash_key=True, default_for_new=lambda: str(uuid.uuid4()))
    name = UnicodeAttribute()
    description = UnicodeAttribute(null=True)
    quantity = NumberAttribute()
    price = NumberAttribute(null=True)
    location_address = UnicodeAttribute()
    expiry_date = UnicodeAttribute(null=True)
    giveaway_reason = UnicodeAttribute(null=True)
    posted_by_id = UnicodeAttribute(null=True)
    image_url = UnicodeAttribute(null=True)
    status = UnicodeAttribute(null=True)
    created_at = UnicodeAttribute(null=True)

    def is_free_due_to_expiry(self):
        try:
            return date.fromisoformat(self.expiry_date) < date.today()
        except Exception:
            return False


class ClaimModel(Model):
    class Meta:
        table_name = "Claims"
        region = AWS_REGION
        host = None
        aws_access_key_id = AWS_ACCESS_KEY
        aws_secret_access_key = AWS_SECRET_KEY
        aws_session_token = AWS_SESSION_TOKEN

    id = UnicodeAttribute(hash_key=True, default_for_new=lambda: str(uuid.uuid4()))
    food_item_id = UnicodeAttribute()
    claimed_by_id = UnicodeAttribute()
    total_price = NumberAttribute(default=0.00)
    is_paid = BooleanAttribute(default=False)
    receipt_code = UnicodeAttribute(default_for_new=lambda: uuid.uuid4().hex[:8].upper())
    status = UnicodeAttribute(default="PENDING")
    claimed_at = UTCDateTimeAttribute(default=datetime.utcnow)
    received_at = UTCDateTimeAttribute(null=True)
