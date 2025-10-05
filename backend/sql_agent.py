# ═══════════════════════════════════════════════════════════════════
# 🎯 MULTI-TABLE SQL AGENT FOR STREAMLIT
# Choose which table to query: sales_db OR warehouse
# ═══════════════════════════════════════════════════════════════════

import os
import streamlit as st
from langchain_community.utilities import SQLDatabase
from langchain_groq import ChatGroq
from langchain_community.agent_toolkits import create_sql_agent

# ═══════════════════════════════════════════════════════════════════
# 1️⃣ STREAMLIT PAGE SETUP
# ═══════════════════════════════════════════════════════════════════
st.set_page_config(
    page_title="SQL Agent - Multi Table",
    page_icon="🗄️",
    layout="wide"
)

st.title("🗄️ Interactive SQL Agent")
st.markdown("### Chat with your database tables using natural language!")

# ═══════════════════════════════════════════════════════════════════
# 2️⃣ YOUR CREDENTIALS
# ═══════════════════════════════════════════════════════════════════
GROQ_API_KEY = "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"
DB_URI = "postgres://avnadmin:AVNS_qCCigqrulUtrmu6J63J@pg-200703a-tarunr1234333-ba09.e.aivencloud.com:15738/defaultdb?sslmode=require"

os.environ["GROQ_API_KEY"] = GROQ_API_KEY
db_uri = DB_URI.replace("postgres://", "postgresql://")

# ═══════════════════════════════════════════════════════════════════
# 3️⃣ TABLE CONFIGURATIONS
# ═══════════════════════════════════════════════════════════════════
TABLE_CONFIGS = {
    "🛒 Sales DB": {
        "table_name": "sales_db",
        "schema": {
            "sales_db": """
                CREATE TABLE sales_db (
                    product_id INTEGER PRIMARY KEY,
                    name VARCHAR(255),
                    brand VARCHAR(255),
                    price DECIMAL(10, 2),
                    unit VARCHAR(50),
                    count INTEGER,
                    sold_date DATE
                );

                /* SAMPLE QUERIES */
                -- Total sales revenue in August 2025:
                --   SELECT SUM(price * count) FROM sales_db 
                --   WHERE sold_date BETWEEN '2025-08-01' AND '2025-08-31';

                -- Top 5 expensive products:
                --   SELECT name, price FROM sales_db ORDER BY price DESC LIMIT 5;
            """
        },
        "examples": [
            "How many products are in sales_db?",
            "Show me the top 5 most expensive products",
            "Calculate total revenue in August 2025 (price * count)",
            "Which brand has the most products?",
            "Show products sold between August 1-31, 2025"
        ],
        "description": "📊 **Sales Database** - Contains product sales data with dates"
    },

    "📦 Warehouse": {
        "table_name": "warehouse",
        "schema": {
            "warehouse": """
                CREATE TABLE warehouse (
                    product_id INTEGER PRIMARY KEY,
                    name VARCHAR(255),
                    category VARCHAR(255),
                    brand VARCHAR(255),
                    price DECIMAL(10, 2),
                    unit VARCHAR(50),
                    count INTEGER
                );

                /* SAMPLE QUERIES */
                -- Total inventory value:
                --   SELECT SUM(price * count) AS total_value FROM warehouse;

                -- Products by category:
                --   SELECT category, COUNT(*) FROM warehouse GROUP BY category;
            """
        },
        "examples": [
            "How many products are in the warehouse?",
            "Show the top 5 most expensive products with brands",
            "What is the total inventory value (price * count)?",
            "Show all products in 'Masala & Spices' category",
            "Which brand has the most products?",
            "Show products with count less than 10"
        ],
        "description": "🏭 **Warehouse Inventory** - Contains product inventory data with categories"
    }
}

# ═══════════════════════════════════════════════════════════════════
# 4️⃣ SIDEBAR - TABLE SELECTION
# ═══════════════════════════════════════════════════════════════════
st.sidebar.header("⚙️ Configuration")
selected_table = st.sidebar.radio(
    "Choose a table to query:",
    options=list(TABLE_CONFIGS.keys()),
    index=0
)

# Get selected table config
config = TABLE_CONFIGS[selected_table]
st.sidebar.markdown("---")
st.sidebar.markdown(config["description"])
st.sidebar.markdown(f"**Table:** `{config['table_name']}`")


# ═══════════════════════════════════════════════════════════════════
# 5️⃣ INITIALIZE DATABASE CONNECTION
# ═══════════════════════════════════════════════════════════════════
@st.cache_resource
def get_agent(table_name, schema):
    """Create and cache the SQL agent for the selected table"""
    db = SQLDatabase.from_uri(
        db_uri,
        include_tables=[table_name],
        sample_rows_in_table_info=3,
        custom_table_info=schema
    )

    llm = ChatGroq(model_name="openai/gpt-oss-120b", temperature=0)

    agent = create_sql_agent(
        llm=llm,
        db=db,
        agent_type="openai-tools",
        verbose=False,
        max_iterations=10
    )

    return agent


# Get agent for selected table
agent_executor = get_agent(config["table_name"], config["schema"])

# ═══════════════════════════════════════════════════════════════════
# 6️⃣ MAIN CHAT INTERFACE
# ═══════════════════════════════════════════════════════════════════
st.markdown("---")
col1, col2 = st.columns([3, 1])

with col1:
    st.subheader(f"💬 Ask questions about {config['table_name']}")
    user_question = st.text_input(
        "Your question:",
        placeholder=f"e.g., {config['examples'][0]}",
        key="user_input"
    )

with col2:
    st.subheader("📊 Status")
    if user_question:
        st.info("🔄 Processing...")
    else:
        st.success("✅ Ready")

# ═══════════════════════════════════════════════════════════════════
# 7️⃣ PROCESS USER QUERY
# ═══════════════════════════════════════════════════════════════════
if user_question:
    with st.spinner("Thinking..."):
        try:
            response = agent_executor.invoke(user_question)
            answer = response.get("output", "No response received")

            # Display answer
            st.markdown("### 💡 Answer:")
            st.success(answer)

        except Exception as e:
            st.error(f"❌ Error: {str(e)}")
            st.info("💡 Try rephrasing your question or use one of the examples below")

# ═══════════════════════════════════════════════════════════════════
# 8️⃣ EXAMPLE QUESTIONS
# ═══════════════════════════════════════════════════════════════════
st.markdown("---")
st.subheader("💡 Example Questions")
st.markdown(f"*Click any button to try example queries for **{config['table_name']}***")

# Create columns for better layout
cols = st.columns(2)
for idx, example in enumerate(config["examples"]):
    with cols[idx % 2]:
        if st.button(example, key=f"example_{idx}", use_container_width=True):
            with st.spinner("Processing example query..."):
                try:
                    response = agent_executor.invoke(example)
                    answer = response.get("output", "No response received")

                    st.markdown(f"**Question:** {example}")
                    st.success(answer)

                except Exception as e:
                    st.error(f"❌ Error: {str(e)}")

# ═══════════════════════════════════════════════════════════════════
# 9️⃣ FOOTER
# ═══════════════════════════════════════════════════════════════════
st.markdown("---")
st.markdown("""
<div style='text-align: center; color: #666;'>
    <p>🤖 Powered by LangChain + Groq AI | 🗄️ PostgreSQL Database</p>
    <p><small>Switch tables using the sidebar to query different databases</small></p>
</div>
""", unsafe_allow_html=True)
