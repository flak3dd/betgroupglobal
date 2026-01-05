import json
import os
from payments_client import PaymentsClient

def handler(request):
    try:
        bin_num = int(request["queryStringParameters"]["bin"])
    except:
        return {
            "statusCode": 400,
            "body": json.dumps({"error": "Missing/invalid 'bin' query param (int)"})
        }
    
    base_url = os.environ["PAYMENTS_BASE_URL"]
    token = os.environ["PAYMENTS_TOKEN"]
    client = PaymentsClient(base_url, token)
    
    result = client.validate_card_type(bin_num)
    
    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(result)
    }