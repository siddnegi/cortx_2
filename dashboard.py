"""
Cortx AI Analytics Dashboard
Comprehensive metrics dashboard for monitoring platform usage and growth.
Run with: streamlit run dashboard.py --server.port=9000
"""

import streamlit as st
import sqlite3
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime, timedelta
from typing import List, Tuple
import numpy as np

# Ignore list - test/development users to exclude from metrics
IGNORE_LIST = [
    'swarsatkn@gmail.com',
    'siddharthnegi58@gmail.com',
    'swrstnth@gmail.com',
    'alldata2206@gmail.com',
    'jagmohansinghnegi@yahoo.com',
    'nathswarsat@gmail.com'
]

# Page configuration
st.set_page_config(
    page_title="Cortx AI Analytics",
    page_icon="📊",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for better styling
st.markdown("""
<style>
    .metric-card {
        background-color: #f0f2f6;
        padding: 20px;
        border-radius: 10px;
        margin: 10px 0;
    }
    .big-font {
        font-size: 32px !important;
        font-weight: bold;
    }
    .positive {
        color: #00cc00;
    }
    .negative {
        color: #ff3333;
    }
</style>
""", unsafe_allow_html=True)

@st.cache_resource
def get_db_connection():
    """Create database connection with caching"""
    return sqlite3.connect('cortx_ai.db', check_same_thread=False)

def execute_query(query: str, params: tuple = ()) -> pd.DataFrame:
    """Execute SQL query and return DataFrame"""
    conn = get_db_connection()
    try:
        return pd.read_sql_query(query, conn, params=params)
    except Exception as e:
        st.error(f"Database query error: {e}")
        return pd.DataFrame()

def get_ignore_placeholders():
    """Get SQL placeholders for ignore list"""
    return ','.join(['?' for _ in IGNORE_LIST])

# =============================
# DATA FETCHING FUNCTIONS
# =============================

def get_total_queries() -> int:
    """Get total number of queries (user messages)"""
    query = f"""
    SELECT COUNT(*) as total
    FROM messages m
    JOIN conversations c ON m.conversation_id = c.id
    JOIN users u ON c.user_id = u.id
    WHERE m.role = 'user'
    AND u.email NOT IN ({get_ignore_placeholders()})
    """
    df = execute_query(query, tuple(IGNORE_LIST))
    return int(df['total'].iloc[0]) if not df.empty else 0

def get_day_wise_queries() -> pd.DataFrame:
    """Get queries grouped by date"""
    query = f"""
    SELECT 
        DATE(m.created_at) as date,
        COUNT(*) as queries
    FROM messages m
    JOIN conversations c ON m.conversation_id = c.id
    JOIN users u ON c.user_id = u.id
    WHERE m.role = 'user'
    AND u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY DATE(m.created_at)
    ORDER BY date DESC
    """
    df = execute_query(query, tuple(IGNORE_LIST))
    df['date'] = pd.to_datetime(df['date'])
    return df

def get_day_wise_signups() -> pd.DataFrame:
    """Get signups grouped by date"""
    query = f"""
    SELECT 
        DATE(u.created_at) as date,
        COUNT(*) as signups
    FROM users u
    WHERE u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY DATE(u.created_at)
    ORDER BY date DESC
    """
    df = execute_query(query, tuple(IGNORE_LIST))
    df['date'] = pd.to_datetime(df['date'])
    return df

def get_day_wise_signins() -> pd.DataFrame:
    """Get sign-ins (last_login) grouped by date"""
    query = f"""
    SELECT 
        DATE(u.last_login) as date,
        COUNT(*) as signins
    FROM users u
    WHERE u.last_login IS NOT NULL
    AND u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY DATE(u.last_login)
    ORDER BY date DESC
    """
    df = execute_query(query, tuple(IGNORE_LIST))
    if not df.empty:
        df['date'] = pd.to_datetime(df['date'])
    return df

def get_user_query_stats() -> pd.DataFrame:
    """Get query statistics per user"""
    query = f"""
    SELECT 
        u.id,
        u.full_name,
        u.email,
        u.specialty,
        u.created_at,
        COUNT(DISTINCT c.id) as conversation_count,
        COUNT(CASE WHEN m.role = 'user' THEN 1 END) as query_count
    FROM users u
    LEFT JOIN conversations c ON u.id = c.user_id
    LEFT JOIN messages m ON c.id = m.conversation_id
    WHERE u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY u.id, u.full_name, u.email, u.specialty, u.created_at
    ORDER BY query_count DESC
    """
    df = execute_query(query, tuple(IGNORE_LIST))
    return df

def get_session_stats() -> pd.DataFrame:
    """Get queries per session (conversation)"""
    query = f"""
    SELECT 
        c.id as conversation_id,
        c.user_id,
        c.created_at,
        COUNT(CASE WHEN m.role = 'user' THEN 1 END) as queries_per_session
    FROM conversations c
    JOIN users u ON c.user_id = u.id
    LEFT JOIN messages m ON c.id = m.conversation_id
    WHERE u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY c.id, c.user_id, c.created_at
    HAVING queries_per_session > 0
    """
    df = execute_query(query, tuple(IGNORE_LIST))
    return df

def get_total_signups() -> int:
    """Get total number of signups"""
    query = f"""
    SELECT COUNT(*) as total
    FROM users u
    WHERE u.email NOT IN ({get_ignore_placeholders()})
    """
    df = execute_query(query, tuple(IGNORE_LIST))
    return int(df['total'].iloc[0]) if not df.empty else 0

def get_specialty_distribution() -> pd.DataFrame:
    """Get user distribution by specialty"""
    query = f"""
    SELECT 
        u.specialty,
        COUNT(*) as count
    FROM users u
    WHERE u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY u.specialty
    ORDER BY count DESC
    """
    return execute_query(query, tuple(IGNORE_LIST))

def get_country_distribution() -> pd.DataFrame:
    """Get user distribution by country"""
    query = f"""
    SELECT 
        u.country,
        COUNT(*) as count
    FROM users u
    WHERE u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY u.country
    ORDER BY count DESC
    """
    return execute_query(query, tuple(IGNORE_LIST))

def get_hourly_activity() -> pd.DataFrame:
    """Get query activity by hour of day"""
    query = f"""
    SELECT 
        CAST(strftime('%H', m.created_at) AS INTEGER) as hour,
        COUNT(*) as queries
    FROM messages m
    JOIN conversations c ON m.conversation_id = c.id
    JOIN users u ON c.user_id = u.id
    WHERE m.role = 'user'
    AND u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY hour
    ORDER BY hour
    """
    return execute_query(query, tuple(IGNORE_LIST))

def get_retention_metrics() -> pd.DataFrame:
    """Get user retention metrics"""
    query = f"""
    SELECT 
        u.id,
        u.full_name,
        u.email,
        DATE(u.created_at) as signup_date,
        DATE(u.last_login) as last_active_date,
        COUNT(DISTINCT DATE(m.created_at)) as active_days,
        JULIANDAY('now') - JULIANDAY(u.created_at) as days_since_signup,
        JULIANDAY('now') - JULIANDAY(u.last_login) as days_since_last_active
    FROM users u
    LEFT JOIN conversations c ON u.id = c.user_id
    LEFT JOIN messages m ON c.id = m.conversation_id AND m.role = 'user'
    WHERE u.email NOT IN ({get_ignore_placeholders()})
    GROUP BY u.id, u.full_name, u.email, u.created_at, u.last_login
    """
    return execute_query(query, tuple(IGNORE_LIST))

def calculate_percentage_change(current: float, previous: float) -> float:
    """Calculate percentage change"""
    if previous == 0:
        return 100.0 if current > 0 else 0.0
    return ((current - previous) / previous) * 100

# =============================
# DASHBOARD LAYOUT
# =============================

# Header
st.title("📊 Cortx AI Analytics Dashboard")
st.markdown(f"**Last Updated:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
st.markdown("---")

# Sidebar filters
with st.sidebar:
    st.header("⚙️ Filters & Settings")
    
    date_range = st.selectbox(
        "Date Range",
        ["Last 7 Days", "Last 30 Days", "Last 90 Days", "All Time"],
        index=3
    )
    
    st.markdown("---")
    st.info(f"**Excluded Test Users:** {len(IGNORE_LIST)}")
    
    if st.checkbox("Show excluded users"):
        for email in IGNORE_LIST:
            st.text(f"• {email}")
    
    st.markdown("---")
    if st.button("🔄 Refresh Data", use_container_width=True):
        st.cache_resource.clear()
        st.rerun()

# =============================
# KEY METRICS ROW
# =============================

col1, col2, col3, col4 = st.columns(4)

# Total Queries
total_queries = get_total_queries()
day_wise_queries = get_day_wise_queries()
queries_today = day_wise_queries[day_wise_queries['date'] == day_wise_queries['date'].max()]['queries'].sum() if not day_wise_queries.empty else 0
queries_yesterday = day_wise_queries[day_wise_queries['date'] == (day_wise_queries['date'].max() - timedelta(days=1))]['queries'].sum() if len(day_wise_queries) > 1 else 0
query_change = calculate_percentage_change(queries_today, queries_yesterday)

with col1:
    st.metric(
        label="📝 Total Queries",
        value=f"{total_queries:,}",
        delta=f"{query_change:+.1f}% from yesterday" if queries_yesterday > 0 else "N/A"
    )

# Total Signups
total_signups = get_total_signups()
day_wise_signups = get_day_wise_signups()
signups_today = day_wise_signups[day_wise_signups['date'] == day_wise_signups['date'].max()]['signups'].sum() if not day_wise_signups.empty else 0
signups_yesterday = day_wise_signups[day_wise_signups['date'] == (day_wise_signups['date'].max() - timedelta(days=1))]['signups'].sum() if len(day_wise_signups) > 1 else 0
signup_change = calculate_percentage_change(signups_today, signups_yesterday)

with col2:
    st.metric(
        label="👥 Total Signups",
        value=f"{total_signups:,}",
        delta=f"{signup_change:+.1f}% from yesterday" if signups_yesterday > 0 else "N/A"
    )

# Average Queries Per User
user_stats = get_user_query_stats()
avg_queries_per_user = user_stats['query_count'].mean() if not user_stats.empty else 0
median_queries_per_user = user_stats['query_count'].median() if not user_stats.empty else 0

with col3:
    st.metric(
        label="📊 Avg Queries/User",
        value=f"{avg_queries_per_user:.1f}",
        delta=f"Median: {median_queries_per_user:.0f}"
    )

# Average Queries Per Session
session_stats = get_session_stats()
avg_queries_per_session = session_stats['queries_per_session'].mean() if not session_stats.empty else 0

with col4:
    st.metric(
        label="💬 Avg Queries/Session",
        value=f"{avg_queries_per_session:.2f}",
        delta=f"Total: {len(session_stats)} sessions"
    )

st.markdown("---")

# =============================
# GROWTH TRENDS
# =============================

st.header("📈 Growth & Activity Trends")

col1, col2 = st.columns(2)

with col1:
    st.subheader("Daily Queries")
    if not day_wise_queries.empty:
        fig = px.line(
            day_wise_queries.sort_values('date'),
            x='date',
            y='queries',
            title='Queries Over Time',
            markers=True
        )
        fig.update_layout(xaxis_title="Date", yaxis_title="Number of Queries")
        st.plotly_chart(fig, use_container_width=True)
        
        # Show last 7 days in table
        st.caption("Last 7 Days")
        st.dataframe(
            day_wise_queries.head(7)[['date', 'queries']].rename(columns={'date': 'Date', 'queries': 'Queries'}),
            hide_index=True,
            use_container_width=True
        )
    else:
        st.info("No query data available")

with col2:
    st.subheader("Daily Signups")
    if not day_wise_signups.empty:
        fig = px.bar(
            day_wise_signups.sort_values('date'),
            x='date',
            y='signups',
            title='Signups Over Time',
            color='signups',
            color_continuous_scale='Blues'
        )
        fig.update_layout(xaxis_title="Date", yaxis_title="Number of Signups")
        st.plotly_chart(fig, use_container_width=True)
        
        # Show last 7 days in table
        st.caption("Last 7 Days")
        st.dataframe(
            day_wise_signups.head(7)[['date', 'signups']].rename(columns={'date': 'Date', 'signups': 'Signups'}),
            hide_index=True,
            use_container_width=True
        )
    else:
        st.info("No signup data available")

st.markdown("---")

# =============================
# SIGN-INS ANALYSIS
# =============================

st.header("🔐 Sign-in Activity")

day_wise_signins = get_day_wise_signins()

col1, col2 = st.columns([2, 1])

with col1:
    if not day_wise_signins.empty:
        signins_today = day_wise_signins[day_wise_signins['date'] == day_wise_signins['date'].max()]['signins'].sum()
        signins_yesterday = day_wise_signins[day_wise_signins['date'] == (day_wise_signins['date'].max() - timedelta(days=1))]['signins'].sum() if len(day_wise_signins) > 1 else 0
        signin_change = calculate_percentage_change(signins_today, signins_yesterday)
        
        fig = px.area(
            day_wise_signins.sort_values('date'),
            x='date',
            y='signins',
            title='Sign-ins Over Time',
            color_discrete_sequence=['#00cc96']
        )
        fig.update_layout(xaxis_title="Date", yaxis_title="Number of Sign-ins")
        st.plotly_chart(fig, use_container_width=True)
    else:
        st.info("No sign-in data available")

with col2:
    if not day_wise_signins.empty:
        total_signins = day_wise_signins['signins'].sum()
        st.metric(
            label="Total Sign-ins",
            value=f"{total_signins:,}",
            delta=f"{signin_change:+.1f}% from yesterday" if signins_yesterday > 0 else "N/A"
        )
        
        st.metric(
            label="Today's Sign-ins",
            value=f"{signins_today:,}"
        )
        
        st.metric(
            label="Yesterday's Sign-ins",
            value=f"{signins_yesterday:,}"
        )

st.markdown("---")

# =============================
# USER ENGAGEMENT
# =============================

st.header("👤 User Engagement")

col1, col2 = st.columns(2)

with col1:
    st.subheader("Top Users by Query Count")
    if not user_stats.empty:
        top_users = user_stats.nlargest(10, 'query_count')[['full_name', 'specialty', 'query_count', 'conversation_count']]
        top_users.columns = ['Name', 'Specialty', 'Queries', 'Conversations']
        st.dataframe(top_users, hide_index=True, use_container_width=True)
    else:
        st.info("No user data available")

with col2:
    st.subheader("Query Distribution")
    if not user_stats.empty:
        # Create bins for query counts
        bins = [0, 1, 5, 10, 20, 50, float('inf')]
        labels = ['0', '1-5', '6-10', '11-20', '21-50', '50+']
        user_stats['query_range'] = pd.cut(user_stats['query_count'], bins=bins, labels=labels)
        distribution = user_stats['query_range'].value_counts().sort_index()
        
        fig = px.bar(
            x=distribution.index,
            y=distribution.values,
            title='Users by Query Count Range',
            labels={'x': 'Query Range', 'y': 'Number of Users'},
            color=distribution.values,
            color_continuous_scale='Viridis'
        )
        st.plotly_chart(fig, use_container_width=True)
    else:
        st.info("No distribution data available")

st.markdown("---")

# =============================
# SPECIALTY & GEOGRAPHY
# =============================

st.header("🌍 Demographics")

col1, col2 = st.columns(2)

with col1:
    st.subheader("Users by Specialty")
    specialty_dist = get_specialty_distribution()
    if not specialty_dist.empty:
        fig = px.pie(
            specialty_dist,
            values='count',
            names='specialty',
            title='Specialty Distribution'
        )
        st.plotly_chart(fig, use_container_width=True)
    else:
        st.info("No specialty data available")

with col2:
    st.subheader("Users by Country")
    country_dist = get_country_distribution()
    if not country_dist.empty:
        fig = px.bar(
            country_dist.head(10),
            x='country',
            y='count',
            title='Top 10 Countries',
            color='count',
            color_continuous_scale='Teal'
        )
        fig.update_layout(xaxis_title="Country", yaxis_title="Number of Users")
        st.plotly_chart(fig, use_container_width=True)
    else:
        st.info("No country data available")

st.markdown("---")

# =============================
# ACTIVITY PATTERNS
# =============================

st.header("⏰ Activity Patterns")

col1, col2 = st.columns([2, 1])

with col1:
    st.subheader("Hourly Query Activity")
    hourly_activity = get_hourly_activity()
    if not hourly_activity.empty:
        fig = go.Figure(data=[
            go.Bar(
                x=hourly_activity['hour'],
                y=hourly_activity['queries'],
                marker_color='indianred'
            )
        ])
        fig.update_layout(
            title='Queries by Hour of Day',
            xaxis_title="Hour (UTC)",
            yaxis_title="Number of Queries",
            xaxis=dict(tickmode='linear', tick0=0, dtick=1)
        )
        st.plotly_chart(fig, use_container_width=True)
    else:
        st.info("No hourly activity data available")

with col2:
    st.subheader("Peak Activity Hours")
    if not hourly_activity.empty:
        peak_hour = hourly_activity.loc[hourly_activity['queries'].idxmax(), 'hour']
        peak_queries = hourly_activity['queries'].max()
        
        st.metric(
            label="Peak Hour",
            value=f"{int(peak_hour)}:00 UTC",
            delta=f"{int(peak_queries)} queries"
        )
        
        # Show top 5 hours
        st.caption("Top 5 Hours")
        top_hours = hourly_activity.nlargest(5, 'queries')
        for _, row in top_hours.iterrows():
            st.text(f"{int(row['hour'])}:00 UTC → {int(row['queries'])} queries")

st.markdown("---")

# =============================
# RETENTION & ENGAGEMENT
# =============================

st.header("🔁 Retention Metrics")

retention_data = get_retention_metrics()

if not retention_data.empty:
    col1, col2, col3 = st.columns(3)
    
    with col1:
        # Active users (logged in within last 7 days)
        active_users = len(retention_data[retention_data['days_since_last_active'] <= 7])
        active_rate = (active_users / len(retention_data)) * 100
        st.metric(
            label="Active Users (7d)",
            value=f"{active_users}",
            delta=f"{active_rate:.1f}% of total"
        )
    
    with col2:
        # Dormant users (no activity in 30+ days)
        dormant_users = len(retention_data[retention_data['days_since_last_active'] > 30])
        dormant_rate = (dormant_users / len(retention_data)) * 100
        st.metric(
            label="Dormant Users (30d+)",
            value=f"{dormant_users}",
            delta=f"{dormant_rate:.1f}% of total",
            delta_color="inverse"
        )
    
    with col3:
        # Average active days
        avg_active_days = retention_data['active_days'].mean()
        st.metric(
            label="Avg Active Days",
            value=f"{avg_active_days:.1f}",
            delta=f"Max: {int(retention_data['active_days'].max())}"
        )
    
    # Cohort analysis
    st.subheader("User Activity Segmentation")
    
    # Define activity segments
    def categorize_activity(row):
        if pd.isna(row['days_since_last_active']):
            return 'Never Active'
        elif row['days_since_last_active'] <= 1:
            return 'Very Active (1d)'
        elif row['days_since_last_active'] <= 7:
            return 'Active (7d)'
        elif row['days_since_last_active'] <= 30:
            return 'Moderately Active (30d)'
        else:
            return 'Dormant (30d+)'
    
    retention_data['activity_segment'] = retention_data.apply(categorize_activity, axis=1)
    segment_counts = retention_data['activity_segment'].value_counts()
    
    fig = px.pie(
        values=segment_counts.values,
        names=segment_counts.index,
        title='User Activity Segmentation',
        color_discrete_sequence=px.colors.sequential.RdBu
    )
    st.plotly_chart(fig, use_container_width=True)

st.markdown("---")

# =============================
# SESSION ANALYSIS
# =============================

st.header("💬 Session Analysis")

if not session_stats.empty:
    col1, col2, col3 = st.columns(3)
    
    with col1:
        total_sessions = len(session_stats)
        st.metric("Total Sessions", f"{total_sessions:,}")
    
    with col2:
        avg_session_queries = session_stats['queries_per_session'].mean()
        st.metric("Avg Queries/Session", f"{avg_session_queries:.2f}")
    
    with col3:
        median_session_queries = session_stats['queries_per_session'].median()
        st.metric("Median Queries/Session", f"{median_session_queries:.0f}")
    
    # Session length distribution
    st.subheader("Session Length Distribution")
    
    bins = [0, 1, 3, 5, 10, float('inf')]
    labels = ['1', '2-3', '4-5', '6-10', '10+']
    session_stats['session_range'] = pd.cut(session_stats['queries_per_session'], bins=bins, labels=labels)
    session_distribution = session_stats['session_range'].value_counts().sort_index()
    
    fig = px.bar(
        x=session_distribution.index,
        y=session_distribution.values,
        title='Sessions by Query Count',
        labels={'x': 'Queries per Session', 'y': 'Number of Sessions'},
        color=session_distribution.values,
        color_continuous_scale='Sunset'
    )
    st.plotly_chart(fig, use_container_width=True)

st.markdown("---")

# =============================
# DETAILED USER TABLE
# =============================

st.header("📋 Detailed User Data")

if not user_stats.empty:
    # Add filters
    col1, col2 = st.columns(2)
    
    with col1:
        specialty_filter = st.multiselect(
            "Filter by Specialty",
            options=user_stats['specialty'].unique(),
            default=[]
        )
    
    with col2:
        min_queries = st.slider(
            "Minimum Query Count",
            min_value=0,
            max_value=int(user_stats['query_count'].max()),
            value=0
        )
    
    # Apply filters
    filtered_users = user_stats.copy()
    if specialty_filter:
        filtered_users = filtered_users[filtered_users['specialty'].isin(specialty_filter)]
    filtered_users = filtered_users[filtered_users['query_count'] >= min_queries]
    
    # Display table
    display_df = filtered_users[['full_name', 'email', 'specialty', 'query_count', 'conversation_count', 'created_at']]
    display_df.columns = ['Name', 'Email', 'Specialty', 'Queries', 'Conversations', 'Signup Date']
    display_df['Signup Date'] = pd.to_datetime(display_df['Signup Date']).dt.strftime('%Y-%m-%d')
    
    st.dataframe(
        display_df,
        hide_index=True,
        use_container_width=True,
        height=400
    )
    
    # Download button
    csv = display_df.to_csv(index=False)
    st.download_button(
        label="📥 Download User Data as CSV",
        data=csv,
        file_name=f"cortx_users_{datetime.now().strftime('%Y%m%d')}.csv",
        mime="text/csv"
    )

# Footer
st.markdown("---")
st.caption(f"Cortx AI Analytics Dashboard • Excluding {len(IGNORE_LIST)} test accounts • Data as of {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
