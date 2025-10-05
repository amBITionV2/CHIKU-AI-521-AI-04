import os
import pandas as pd
from sqlalchemy import create_engine
from groq import Groq
from dotenv import load_dotenv
from datetime import datetime
import smtplib
from email.message import EmailMessage
from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2
from werkzeug.utils import secure_filename
import uuid
from ocr_processor import process_receipt_image

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Configure upload folder
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Create upload folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Database configuration
DB_CONN_STRING = os.getenv("DB_CONN_STRING", "postgresql+psycopg2://avnadmin:AVNS_qCCigqrulUtrmu6J63J@pg-200703a-tarunr1234333-ba09.e.aivencloud.com:15738/defaultdb?sslmode=require")
TABLE_TO_VIEW = os.getenv("TABLE_TO_VIEW", "warehouse")

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def fetch_data_from_db(conn_string, table_name):
    """Connects to the database and fetches the entire table."""
    try:
        engine = create_engine(conn_string)
        df = pd.read_sql(f"SELECT * FROM {table_name};", engine)
        return df, None
    except Exception as e:
        return None, f"Database error: {e}"

def get_sales_suggestions_from_llm(dataframe, language, sections):
    """
    Sends warehouse data to the Groq LLM and gets sales suggestions in the specified language and sections.
    """
    if dataframe is None or dataframe.empty:
        return None, "No data to analyze."

    data_string = dataframe.to_csv(index=False)
    current_date = datetime.now().strftime("%A, %B %d, %Y")

    # Dynamically build the list of sections for the prompt
    section_list = "\n".join([f"- {s}" for s in sections])

    try:
        # Initialize Groq client with only the API key
        groq_api_key = os.getenv("GROQ_API_KEY")
        if not groq_api_key:
            return None, "GROQ_API_KEY not found in environment variables"
        
        client = Groq(api_key=groq_api_key)
        prompt_message = f"""
        You are an expert retail business analyst for a shop in Bengaluru, Karnataka, India.

        **CRITICAL INSTRUCTION: You MUST generate the entire report in the {language} language.**

        My goal is to get actionable suggestions to increase my sales. Today's date is: {current_date}.

        Please generate a concise, practical report for a local shopkeeper including ONLY the following sections:
        {section_list}

        Base your analysis on my current warehouse inventory data provided below in CSV format:
        --- DATA START ---
        {data_string}
        --- DATA END ---
        """
        chat_completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt_message}],
            model="llama-3.1-8b-instant",
        )
        return chat_completion.choices[0].message.content, None
    except Exception as e:
        return None, f"Groq API error: {e}"

def send_report_email(sender, password, receiver, report_content):
    """Formats the AI report into an HTML email and sends it."""
    if not report_content:
        return "No report content to send. Skipping email."

    msg = EmailMessage()
    msg['Subject'] = f"💡 AI Sales Suggestions Report - {datetime.now().strftime('%B %d, %Y')}"
    msg['From'] = sender
    msg['To'] = receiver

    html_body = f"""
    <!DOCTYPE html>
    <html>
      <head><style>body {{ font-family: sans-serif; }} pre {{ white-space: pre-wrap; font-family: sans-serif; }}</style></head>
      <body>
        <h2>AI-Powered Sales Suggestions Report</h2>
        <p>Hello,</p>
        <p>Here are the automated sales and inventory suggestions based on today's data:</p>
        <hr>
        <pre>{report_content}</pre>
        <hr>
        <p>Thank you,<br>Automated Business Analyst</p>
      </body>
    </html>
    """
    msg.add_alternative(html_body, subtype='html')

    try:
        with smtplib.SMTP_SSL(os.getenv("SMTP_SERVER", "smtp.gmail.com"), int(os.getenv("SMTP_PORT", 465))) as server:
            server.login(sender, password)
            server.send_message(msg)
            return "Email sent successfully!"
    except Exception as e:
        return f"Failed to send email: {e}"

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "service": "email-reports-backend"})

@app.route('/launch-sql-agent', methods=['POST'])
def launch_sql_agent():
    """Launch the Streamlit SQL Agent"""
    try:
        import subprocess
        import sys
        import os
        
        # Get the directory of the current script
        current_dir = os.path.dirname(os.path.abspath(__file__))
        sql_agent_path = os.path.join(current_dir, 'sql_agent.py')
        
        # Launch Streamlit app
        subprocess.Popen([
            sys.executable, '-m', 'streamlit', 'run', sql_agent_path,
            '--server.port', '8501',
            '--server.address', '0.0.0.0',
            '--server.headless', 'true'
        ], cwd=current_dir)
        
        return jsonify({
            "success": True,
            "message": "SQL Agent launched successfully",
            "url": "http://localhost:8501"
        })
        
    except Exception as e:
        print(f"Error launching SQL Agent: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Failed to launch SQL Agent: {str(e)}"
        }), 500

@app.route('/upload-receipt', methods=['POST'])
def upload_receipt():
    """Upload and process receipt image for OCR extraction"""
    try:
        # Check if file is present
        if 'file' not in request.files:
            return jsonify({"success": False, "error": "No file provided"}), 400
        
        file = request.files['file']
        
        # Check if file is selected
        if file.filename == '':
            return jsonify({"success": False, "error": "No file selected"}), 400
        
        # Check if file type is allowed
        if not allowed_file(file.filename):
            return jsonify({"success": False, "error": "Invalid file type. Only images are allowed"}), 400
        
        # Generate unique filename
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4()}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
        
        # Save file
        file.save(filepath)
        
        print(f"File saved: {filepath}")
        
        # Process receipt using separate OCR processor
        result, error = process_receipt_image(filepath)
        
        # Clean up uploaded file
        os.remove(filepath)
        
        if error:
            return jsonify({"success": False, "error": error}), 500
        
        # Return the result with success flag
        return jsonify({
            "success": True,
            "items": result.get("items", []),
            "message": f"Successfully extracted {len(result.get('items', []))} items"
        })
        
    except Exception as e:
        print(f"Error in upload_receipt: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Internal server error: {str(e)}"
        }), 500

@app.route('/generate-report', methods=['POST'])
def generate_report():
    """Generate and send AI-powered email report"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        email = data.get('email')
        language = data.get('language', 'English')
        sections = data.get('sections', [])
        
        if not email:
            return jsonify({"success": False, "error": "Email address is required"}), 400
        
        if not sections:
            return jsonify({"success": False, "error": "At least one section must be selected"}), 400
        
        # Check if required environment variables are set
        required_vars = ['GROQ_API_KEY', 'SENDER_EMAIL', 'APP_PASSWORD']
        missing_vars = [var for var in required_vars if not os.getenv(var)]
        
        if missing_vars:
            return jsonify({
                "success": False, 
                "error": f"Missing environment variables: {', '.join(missing_vars)}"
            }), 500
        
        # Step 1: Fetch data from database
        print("Fetching data from database...")
        df, error = fetch_data_from_db(DB_CONN_STRING, TABLE_TO_VIEW)
        if error:
            return jsonify({"success": False, "error": f"Database error: {error}"}), 500
        
        print(f"Fetched {len(df)} records from database")
        
        # Step 2: Generate AI suggestions
        print("Generating AI suggestions...")
        suggestions, error = get_sales_suggestions_from_llm(df, language, sections)
        if error:
            return jsonify({"success": False, "error": f"AI generation failed: {error}"}), 500
        
        print("AI suggestions generated successfully")
        
        # Step 3: Send email
        print("Sending email...")
        email_result = send_report_email(
            os.getenv("SENDER_EMAIL"), 
            os.getenv("APP_PASSWORD"), 
            email, 
            suggestions
        )
        
        print(f"Email result: {email_result}")
        
        return jsonify({
            "success": True,
            "message": "Report generated and sent successfully",
            "email_result": email_result,
            "report_preview": suggestions[:200] + "..." if len(suggestions) > 200 else suggestions
        })
        
    except Exception as e:
        print(f"Error in generate_report: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Internal server error: {str(e)}"
        }), 500

if __name__ == '__main__':
    print("Starting Email Reports Backend Server...")
    print("Make sure to set the following environment variables:")
    print("- GROQ_API_KEY")
    print("- SENDER_EMAIL") 
    print("- APP_PASSWORD")
    print("- RECEIVER_EMAIL (optional)")
    print("- SMTP_SERVER (optional, defaults to smtp.gmail.com)")
    print("- SMTP_PORT (optional, defaults to 465)")
    print("\nServer starting on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
