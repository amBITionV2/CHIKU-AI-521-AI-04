import os
import base64
import json
import psycopg2
from groq import Groq
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# -------------------------------
# Helper function: Encode Image
# -------------------------------
def encode_image(image_path):
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")

# -------------------------------
# Main OCR extraction function
# -------------------------------
def process_receipt_image(image_path):
    """
    Extract bill data from image using Groq vision model
    """
    try:
        print(f"🔍 Processing image: {image_path}")
        
        # Get Groq API key
        groq_api_key = os.getenv("GROQ_API_KEY")
        if not groq_api_key:
            return None, "GROQ_API_KEY not found in environment variables"
        
        # Initialize Groq client with error handling
        try:
            client = Groq(api_key=groq_api_key)
            print("✅ Groq client initialized")
        except Exception as client_error:
            print(f"❌ Groq client initialization failed: {client_error}")
            # Try alternative initialization
            try:
                import httpx
                http_client = httpx.Client()
                client = Groq(api_key=groq_api_key, http_client=http_client)
                print("✅ Groq client initialized with httpx")
            except Exception as alt_error:
                print(f"❌ Alternative initialization failed: {alt_error}")
                return None, f"Groq client initialization failed: {str(alt_error)}"
        
        # Encode image
        base64_image = encode_image(image_path)
        print(f"✅ Image encoded, length: {len(base64_image)}")
        
        # Ask Groq LLM to extract structured data
        print("🤖 Sending request to Groq vision model...")
        response = client.chat.completions.create(
            model="meta-llama/llama-4-maverick-17b-128e-instruct",
            messages=[
                {
                    "role": "user",
                    "content": (
                        "Extract the following fields from this bill image as a JSON object where the key 'items' contains an array of objects with the fields: "
                        "item, quantity, price, tax, total_amount. "
                        "Return only this JSON object."
                    )
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image_url",
                            "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}
                        }
                    ]
                }
            ],
            response_format={"type": "json_object"}
        )
        
        # Parse JSON response
        bill_items = json.loads(response.choices[0].message.content)
        print(f"✅ Extracted {len(bill_items.get('items', []))} items from bill")
        
        # Save to database
        try:
            # Connect to PostgreSQL
            conn = psycopg2.connect(
                'postgres://avnadmin:AVNS_qCCigqrulUtrmu6J63J@pg-200703a-tarunr1234333-ba09.e.aivencloud.com:15738/defaultdb?sslmode=require'
            )
            cur = conn.cursor()
            print("✅ Connected to database")
            
            # Create table if not exists
            cur.execute("""
                CREATE TABLE IF NOT EXISTS called_new_bills (
                    id SERIAL PRIMARY KEY,
                    item TEXT,
                    quantity INT,
                    price NUMERIC,
                    tax NUMERIC,
                    total_amount NUMERIC,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            conn.commit()
            print("✅ Table ensured")
            
            # Insert extracted items
            for entry in bill_items['items']:
                cur.execute("""
                    INSERT INTO called_new_bills (item, quantity, price, tax, total_amount)
                    VALUES (%s, %s, %s, %s, %s)
                """, (
                    entry.get('item'),
                    entry.get('quantity'),
                    entry.get('price'),
                    entry.get('tax'),
                    entry.get('total_amount')
                ))
            
            conn.commit()
            print("📥 Data inserted successfully!")
            
            # Close DB connection
            cur.close()
            conn.close()
            print("🔒 Database connection closed")
            
        except Exception as db_error:
            print(f"⚠️ Database save failed: {db_error}")
            # Continue even if database save fails
        
        return bill_items, None
        
    except Exception as e:
        print(f"❌ AI extraction failed: {e}")
        return None, f"Error extracting bill data: {str(e)}"