import boto3
from datetime import datetime

# Initialize DynamoDB resource
dynamodb = boto3.resource('dynamodb')

# Reference tables
food_table = dynamodb.Table('FoodItems')
claim_table = dynamodb.Table('Claims')


def save_food_item(item_data):
    """Save a food item into DynamoDB"""
    food_table.put_item(Item=item_data)


def get_all_food_items():
    """Retrieve all food items"""
    response = food_table.scan()
    return response.get('Items', [])


def save_claim(claim_data):
    """Save a claim record"""
    claim_table.put_item(Item=claim_data)
