"""
Study Time Analyzer
===================
Track and analyze hours spent on subjects, compare with performance 
to give productivity feedback with advanced visualizations.
"""

import sys
import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime
from scipy import stats

# Configure UTF-8 encoding for Windows console
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# Set modern styling
sns.set_style("whitegrid")
sns.set_palette("husl")
plt.rcParams['figure.facecolor'] = 'white'
plt.rcParams['axes.facecolor'] = '#f8f9fa'

# ============================================================================
# DATA LOADING & VALIDATION
# ============================================================================

def load_and_validate_data(filepath="study_data.csv"):
    """Load CSV data and perform validation checks."""
    try:
        df = pd.read_csv(filepath)
    except FileNotFoundError:
        print(f"❌ Error: File '{filepath}' not found.")
        sys.exit(1)
    
    # Convert Date column
    df['Date'] = pd.to_datetime(df['Date'])
    
    # Validate required columns
    required_cols = {"Date", "Study_Hours", "Subject", "Test_Score"}
    missing = required_cols - set(df.columns)
    if missing:
        print(f"❌ Error: Missing required columns: {', '.join(sorted(missing))}")
        sys.exit(1)
    
    # Ensure numeric columns are numeric
    df['Study_Hours'] = pd.to_numeric(df['Study_Hours'], errors='coerce')
    df['Test_Score'] = pd.to_numeric(df['Test_Score'], errors='coerce')
    
    # Warn about missing values
    if df['Study_Hours'].isna().any() or df['Test_Score'].isna().any():
        print("⚠️  Warning: Some rows have invalid data and will be excluded from analysis.")
        df = df.dropna(subset=['Study_Hours', 'Test_Score'])
    
    print(f"✅ Successfully loaded {len(df)} records from {df['Date'].min().date()} to {df['Date'].max().date()}")
    print(f"📚 Subjects: {', '.join(df['Subject'].unique())}\n")
    
    return df

# ============================================================================
# ANALYTICS & INSIGHTS
# ============================================================================

def calculate_productivity_metrics(df):
    """Calculate productivity score and efficiency metrics."""
    # Productivity = Score per Hour of Study
    df['Productivity'] = df['Test_Score'] / df['Study_Hours'].replace(0, np.nan)
    
    # Efficiency categories
    df['Efficiency'] = pd.cut(df['Productivity'], 
                              bins=[0, 25, 30, 35, float('inf')],
                              labels=['Low', 'Medium', 'High', 'Excellent'])
    
    return df

def generate_insights(df):
    """Generate actionable insights from the data."""
    print("\n" + "="*70)
    print("📊 STUDY TIME ANALYSIS REPORT")
    print("="*70)
    
    # Overall Statistics
    total_hours = df['Study_Hours'].sum()
    avg_score = df['Test_Score'].mean()
    avg_hours_per_day = df.groupby('Date')['Study_Hours'].sum().mean()
    
    print(f"\n📈 OVERALL STATISTICS")
    print(f"   Total Study Hours: {total_hours:.1f} hours")
    print(f"   Average Test Score: {avg_score:.1f}%")
    print(f"   Average Daily Study Time: {avg_hours_per_day:.1f} hours")
    
    # Subject-wise Analysis
    print(f"\n📚 SUBJECT-WISE PERFORMANCE")
    subject_stats = df.groupby('Subject').agg({
        'Study_Hours': ['sum', 'mean'],
        'Test_Score': 'mean',
        'Productivity': 'mean'
    }).round(2)
    
    subject_stats.columns = ['Total Hours', 'Avg Hours/Session', 'Avg Score', 'Productivity']
    subject_stats = subject_stats.sort_values('Productivity', ascending=False)
    print(subject_stats.to_string())
    
    # Best and Worst Performers
    best_subject = subject_stats['Productivity'].idxmax()
    worst_subject = subject_stats['Productivity'].idxmin()
    
    print(f"\n🏆 PRODUCTIVITY INSIGHTS")
    print(f"   Most Efficient Subject: {best_subject} ({subject_stats.loc[best_subject, 'Productivity']:.2f} points/hour)")
    print(f"   Needs Improvement: {worst_subject} ({subject_stats.loc[worst_subject, 'Productivity']:.2f} points/hour)")
    
    # Correlation Analysis
    correlation = df['Study_Hours'].corr(df['Test_Score'])
    print(f"\n🔗 CORRELATION ANALYSIS")
    print(f"   Study Hours ↔ Test Score: {correlation:.3f}", end="")
    
    if correlation > 0.7:
        print(" (Strong Positive - More study = Better scores! 💪)")
    elif correlation > 0.4:
        print(" (Moderate Positive - Study helps, but quality matters too 📖)")
    elif correlation > 0:
        print(" (Weak Positive - Focus on study quality over quantity ⚡)")
    else:
        print(" (Negative - Review your study methods! 🤔)")
    
    # Recommendations
    print(f"\n💡 PERSONALIZED RECOMMENDATIONS")
    
    # Find optimal study duration
    optimal_hours = df.loc[df['Productivity'].idxmax(), 'Study_Hours']
    print(f"   1. Your optimal study session length: ~{optimal_hours:.1f} hours")
    
    # Subject-specific recommendations
    low_productivity_subjects = subject_stats[subject_stats['Productivity'] < subject_stats['Productivity'].median()].index.tolist()
    if low_productivity_subjects:
        print(f"   2. Focus on improving efficiency in: {', '.join(low_productivity_subjects)}")
    
    # Study pattern recommendation
    if avg_hours_per_day < 3:
        print(f"   3. Consider increasing daily study time to 3-4 hours for better results")
    elif avg_hours_per_day > 8:
        print(f"   3. You might be over-studying. Quality > Quantity! Take breaks 🧘")
    else:
        print(f"   3. Your study duration is balanced. Maintain consistency! ✨")
    
    print("\n" + "="*70 + "\n")
    
    return subject_stats

# ============================================================================
# VISUALIZATION FUNCTIONS
# ============================================================================

def plot_study_trends(df):
    """Create comprehensive line graphs showing study trends over time."""
    fig, axes = plt.subplots(2, 2, figsize=(16, 10))
    fig.suptitle('📈 Study Time Trends & Patterns', fontsize=18, fontweight='bold', y=1.00)
    
    # 1. Daily Total Study Hours
    daily_total = df.groupby('Date')['Study_Hours'].sum()
    axes[0, 0].plot(daily_total.index, daily_total.values, marker='o', linewidth=2.5, 
                    markersize=8, color='#2E86AB', label='Daily Total')
    axes[0, 0].axhline(daily_total.mean(), color='#A23B72', linestyle='--', 
                       linewidth=2, label=f'Average ({daily_total.mean():.1f}h)')
    axes[0, 0].fill_between(daily_total.index, daily_total.values, alpha=0.3, color='#2E86AB')
    axes[0, 0].set_title('Daily Total Study Hours', fontsize=14, fontweight='bold')
    axes[0, 0].set_xlabel('Date', fontsize=11)
    axes[0, 0].set_ylabel('Hours', fontsize=11)
    axes[0, 0].legend(loc='upper left')
    axes[0, 0].grid(True, alpha=0.3)
    axes[0, 0].tick_params(axis='x', rotation=45)
    
    # 2. Study Hours by Subject Over Time
    for subject in df['Subject'].unique():
        subject_data = df[df['Subject'] == subject].groupby('Date')['Study_Hours'].sum()
        axes[0, 1].plot(subject_data.index, subject_data.values, marker='o', 
                       linewidth=2, markersize=6, label=subject)
    axes[0, 1].set_title('Study Hours by Subject Over Time', fontsize=14, fontweight='bold')
    axes[0, 1].set_xlabel('Date', fontsize=11)
    axes[0, 1].set_ylabel('Hours', fontsize=11)
    axes[0, 1].legend(loc='best', framealpha=0.9)
    axes[0, 1].grid(True, alpha=0.3)
    axes[0, 1].tick_params(axis='x', rotation=45)
    
    # 3. Average Test Scores Over Time
    daily_scores = df.groupby('Date')['Test_Score'].mean()
    axes[1, 0].plot(daily_scores.index, daily_scores.values, marker='s', 
                    linewidth=2.5, markersize=8, color='#F18F01', label='Avg Score')
    axes[1, 0].axhline(daily_scores.mean(), color='#C73E1D', linestyle='--', 
                       linewidth=2, label=f'Overall Avg ({daily_scores.mean():.1f})')
    axes[1, 0].fill_between(daily_scores.index, daily_scores.values, 
                            daily_scores.mean(), alpha=0.3, color='#F18F01')
    axes[1, 0].set_title('Average Test Scores Trend', fontsize=14, fontweight='bold')
    axes[1, 0].set_xlabel('Date', fontsize=11)
    axes[1, 0].set_ylabel('Score (%)', fontsize=11)
    axes[1, 0].legend(loc='lower right')
    axes[1, 0].grid(True, alpha=0.3)
    axes[1, 0].tick_params(axis='x', rotation=45)
    
    # 4. Productivity Trend (Score per Hour)
    daily_productivity = df.groupby('Date').apply(
        lambda x: x['Test_Score'].sum() / x['Study_Hours'].sum()
    )
    axes[1, 1].plot(daily_productivity.index, daily_productivity.values, 
                    marker='D', linewidth=2.5, markersize=7, color='#06A77D', 
                    label='Productivity')
    axes[1, 1].axhline(daily_productivity.mean(), color='#D62246', linestyle='--', 
                       linewidth=2, label=f'Avg ({daily_productivity.mean():.1f})')
    axes[1, 1].fill_between(daily_productivity.index, daily_productivity.values, 
                            alpha=0.3, color='#06A77D')
    axes[1, 1].set_title('Daily Productivity (Points/Hour)', fontsize=14, fontweight='bold')
    axes[1, 1].set_xlabel('Date', fontsize=11)
    axes[1, 1].set_ylabel('Points per Hour', fontsize=11)
    axes[1, 1].legend(loc='best')
    axes[1, 1].grid(True, alpha=0.3)
    axes[1, 1].tick_params(axis='x', rotation=45)
    
    plt.tight_layout()
    plt.savefig('study_trends.png', dpi=300, bbox_inches='tight')
    print("✅ Saved: study_trends.png")
    plt.show()

def plot_correlation_analysis(df):
    """Create detailed correlation and relationship visualizations."""
    fig, axes = plt.subplots(2, 2, figsize=(16, 12))
    fig.suptitle('🔗 Correlation Analysis: Study Time vs Performance', 
                 fontsize=18, fontweight='bold', y=0.995)
    
    # 1. Scatter plot with regression line
    sns.regplot(data=df, x='Study_Hours', y='Test_Score', ax=axes[0, 0],
                scatter_kws={'s': 100, 'alpha': 0.6, 'edgecolors': 'black', 'linewidth': 0.5},
                line_kws={'color': '#E63946', 'lw': 3})
    
    # Add correlation coefficient
    corr = df['Study_Hours'].corr(df['Test_Score'])
    axes[0, 0].text(0.05, 0.95, f'Correlation: {corr:.3f}', 
                    transform=axes[0, 0].transAxes, fontsize=12,
                    verticalalignment='top', bbox=dict(boxstyle='round', 
                    facecolor='wheat', alpha=0.8))
    axes[0, 0].set_title('Study Hours vs Test Score (Overall)', fontsize=14, fontweight='bold')
    axes[0, 0].set_xlabel('Study Hours', fontsize=12)
    axes[0, 0].set_ylabel('Test Score (%)', fontsize=12)
    axes[0, 0].grid(True, alpha=0.3)
    
    # 2. Subject-wise scatter plot
    for subject in df['Subject'].unique():
        subject_df = df[df['Subject'] == subject]
        axes[0, 1].scatter(subject_df['Study_Hours'], subject_df['Test_Score'], 
                          s=120, alpha=0.7, label=subject, edgecolors='black', linewidth=0.5)
    axes[0, 1].set_title('Study Hours vs Score by Subject', fontsize=14, fontweight='bold')
    axes[0, 1].set_xlabel('Study Hours', fontsize=12)
    axes[0, 1].set_ylabel('Test Score (%)', fontsize=12)
    axes[0, 1].legend(loc='best', framealpha=0.9)
    axes[0, 1].grid(True, alpha=0.3)
    
    # 3. Correlation Heatmap
    corr_matrix = df[['Study_Hours', 'Test_Score', 'Productivity']].corr()
    sns.heatmap(corr_matrix, annot=True, fmt='.3f', cmap='RdYlGn', 
                center=0, square=True, linewidths=2, cbar_kws={"shrink": 0.8},
                ax=axes[1, 0], vmin=-1, vmax=1, annot_kws={'size': 14, 'weight': 'bold'})
    axes[1, 0].set_title('Correlation Heatmap', fontsize=14, fontweight='bold')
    
    # 4. Productivity Distribution by Subject
    productivity_by_subject = [df[df['Subject'] == subj]['Productivity'].dropna().values 
                               for subj in df['Subject'].unique()]
    bp = axes[1, 1].boxplot(productivity_by_subject, labels=df['Subject'].unique(),
                            patch_artist=True, notch=True, showmeans=True,
                            meanprops=dict(marker='D', markerfacecolor='red', markersize=8))
    
    # Color the boxes
    colors = sns.color_palette("husl", len(productivity_by_subject))
    for patch, color in zip(bp['boxes'], colors):
        patch.set_facecolor(color)
        patch.set_alpha(0.7)
    
    axes[1, 1].set_title('Productivity Distribution by Subject', fontsize=14, fontweight='bold')
    axes[1, 1].set_xlabel('Subject', fontsize=12)
    axes[1, 1].set_ylabel('Productivity (Points/Hour)', fontsize=12)
    axes[1, 1].grid(True, alpha=0.3, axis='y')
    axes[1, 1].tick_params(axis='x', rotation=45)
    
    plt.tight_layout()
    plt.savefig('correlation_analysis.png', dpi=300, bbox_inches='tight')
    print("✅ Saved: correlation_analysis.png")
    plt.show()

def plot_subject_analysis(df):
    """Create comprehensive subject-wise analysis visualizations."""
    fig, axes = plt.subplots(2, 2, figsize=(16, 10))
    fig.suptitle('📚 Subject-Wise Performance Analysis', 
                 fontsize=18, fontweight='bold', y=0.995)
    
    # 1. Total Study Hours by Subject (Bar Chart)
    subject_hours = df.groupby('Subject')['Study_Hours'].sum().sort_values(ascending=False)
    colors_bar = sns.color_palette("viridis", len(subject_hours))
    bars = axes[0, 0].bar(subject_hours.index, subject_hours.values, color=colors_bar, 
                          edgecolor='black', linewidth=1.5, alpha=0.8)
    
    # Add value labels on bars
    for bar in bars:
        height = bar.get_height()
        axes[0, 0].text(bar.get_x() + bar.get_width()/2., height,
                       f'{height:.1f}h', ha='center', va='bottom', fontsize=11, fontweight='bold')
    
    axes[0, 0].set_title('Total Study Hours by Subject', fontsize=14, fontweight='bold')
    axes[0, 0].set_xlabel('Subject', fontsize=12)
    axes[0, 0].set_ylabel('Total Hours', fontsize=12)
    axes[0, 0].grid(True, alpha=0.3, axis='y')
    axes[0, 0].tick_params(axis='x', rotation=45)
    
    # 2. Average Test Scores by Subject
    subject_scores = df.groupby('Subject')['Test_Score'].mean().sort_values(ascending=False)
    colors_score = sns.color_palette("coolwarm", len(subject_scores))
    bars2 = axes[0, 1].barh(subject_scores.index, subject_scores.values, 
                            color=colors_score, edgecolor='black', linewidth=1.5, alpha=0.8)
    
    # Add value labels
    for i, bar in enumerate(bars2):
        width = bar.get_width()
        axes[0, 1].text(width, bar.get_y() + bar.get_height()/2.,
                       f'{width:.1f}%', ha='left', va='center', fontsize=11, 
                       fontweight='bold', color='black')
    
    axes[0, 1].set_title('Average Test Scores by Subject', fontsize=14, fontweight='bold')
    axes[0, 1].set_xlabel('Average Score (%)', fontsize=12)
    axes[0, 1].set_ylabel('Subject', fontsize=12)
    axes[0, 1].grid(True, alpha=0.3, axis='x')
    axes[0, 1].set_xlim(0, 105)
    
    # 3. Study Time Distribution (Pie Chart)
    colors_pie = sns.color_palette("Set2", len(subject_hours))
    wedges, texts, autotexts = axes[1, 0].pie(subject_hours.values, labels=subject_hours.index,
                                               autopct='%1.1f%%', startangle=90, colors=colors_pie,
                                               explode=[0.05] * len(subject_hours),
                                               shadow=True, textprops={'fontsize': 11})
    
    # Make percentage text bold
    for autotext in autotexts:
        autotext.set_color('white')
        autotext.set_fontweight('bold')
        autotext.set_fontsize(12)
    
    axes[1, 0].set_title('Study Time Distribution', fontsize=14, fontweight='bold')
    
    # 4. Productivity Ranking
    subject_productivity = df.groupby('Subject')['Productivity'].mean().sort_values(ascending=True)
    colors_prod = ['#2ecc71' if x > subject_productivity.median() else '#e74c3c' 
                   for x in subject_productivity.values]
    
    bars3 = axes[1, 1].barh(subject_productivity.index, subject_productivity.values,
                            color=colors_prod, edgecolor='black', linewidth=1.5, alpha=0.8)
    
    # Add median line
    axes[1, 1].axvline(subject_productivity.median(), color='#34495e', 
                       linestyle='--', linewidth=2, label=f'Median ({subject_productivity.median():.1f})')
    
    # Add value labels
    for bar in bars3:
        width = bar.get_width()
        axes[1, 1].text(width, bar.get_y() + bar.get_height()/2.,
                       f'{width:.1f}', ha='left', va='center', fontsize=11, 
                       fontweight='bold', color='black')
    
    axes[1, 1].set_title('Productivity Ranking (Points/Hour)', fontsize=14, fontweight='bold')
    axes[1, 1].set_xlabel('Productivity Score', fontsize=12)
    axes[1, 1].set_ylabel('Subject', fontsize=12)
    axes[1, 1].legend(loc='lower right')
    axes[1, 1].grid(True, alpha=0.3, axis='x')
    
    plt.tight_layout()
    plt.savefig('subject_analysis.png', dpi=300, bbox_inches='tight')
    print("✅ Saved: subject_analysis.png")
    plt.show()

def plot_advanced_insights(df):
    """Create advanced analytical visualizations."""
    fig = plt.figure(figsize=(16, 10))
    gs = fig.add_gridspec(3, 3, hspace=0.3, wspace=0.3)
    fig.suptitle('🎯 Advanced Performance Insights', fontsize=18, fontweight='bold')
    
    # 1. Study Session Distribution
    ax1 = fig.add_subplot(gs[0, :2])
    sns.histplot(data=df, x='Study_Hours', bins=15, kde=True, ax=ax1, 
                 color='#3498db', edgecolor='black', linewidth=1.2)
    ax1.axvline(df['Study_Hours'].mean(), color='#e74c3c', linestyle='--', 
                linewidth=2, label=f'Mean: {df["Study_Hours"].mean():.1f}h')
    ax1.axvline(df['Study_Hours'].median(), color='#2ecc71', linestyle='--', 
                linewidth=2, label=f'Median: {df["Study_Hours"].median():.1f}h')
    ax1.set_title('Study Session Duration Distribution', fontsize=13, fontweight='bold')
    ax1.set_xlabel('Study Hours', fontsize=11)
    ax1.set_ylabel('Frequency', fontsize=11)
    ax1.legend()
    ax1.grid(True, alpha=0.3)
    
    # 2. Score Distribution
    ax2 = fig.add_subplot(gs[0, 2])
    sns.violinplot(y=df['Test_Score'], ax=ax2, color='#9b59b6', inner='box')
    ax2.set_title('Score Distribution', fontsize=13, fontweight='bold')
    ax2.set_ylabel('Test Score (%)', fontsize=11)
    ax2.grid(True, alpha=0.3, axis='y')
    
    # 3. Efficiency Categories
    ax3 = fig.add_subplot(gs[1, 0])
    efficiency_counts = df['Efficiency'].value_counts()
    colors_eff = {'Excellent': '#27ae60', 'High': '#f39c12', 'Medium': '#e67e22', 'Low': '#c0392b'}
    colors_list = [colors_eff.get(x, '#95a5a6') for x in efficiency_counts.index]
    
    wedges, texts, autotexts = ax3.pie(efficiency_counts.values, labels=efficiency_counts.index,
                                        autopct='%1.1f%%', colors=colors_list, startangle=90,
                                        explode=[0.1 if x == 'Excellent' else 0 for x in efficiency_counts.index])
    for autotext in autotexts:
        autotext.set_color('white')
        autotext.set_fontweight('bold')
    ax3.set_title('Study Efficiency Categories', fontsize=13, fontweight='bold')
    
    # 4. Weekly Pattern (if enough data)
    ax4 = fig.add_subplot(gs[1, 1:])
    df['DayOfWeek'] = df['Date'].dt.day_name()
    day_order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    weekly_hours = df.groupby('DayOfWeek')['Study_Hours'].sum().reindex(day_order, fill_value=0)
    
    bars_week = ax4.bar(weekly_hours.index, weekly_hours.values, 
                        color=sns.color_palette("rocket", len(weekly_hours)),
                        edgecolor='black', linewidth=1.2, alpha=0.8)
    
    for bar in bars_week:
        height = bar.get_height()
        if height > 0:
            ax4.text(bar.get_x() + bar.get_width()/2., height,
                    f'{height:.1f}h', ha='center', va='bottom', fontsize=10, fontweight='bold')
    
    ax4.set_title('Study Hours by Day of Week', fontsize=13, fontweight='bold')
    ax4.set_xlabel('Day', fontsize=11)
    ax4.set_ylabel('Total Hours', fontsize=11)
    ax4.tick_params(axis='x', rotation=45)
    ax4.grid(True, alpha=0.3, axis='y')
    
    # 5. Performance Quadrant Analysis
    ax5 = fig.add_subplot(gs[2, :])
    
    # Calculate medians for quadrant division
    median_hours = df['Study_Hours'].median()
    median_score = df['Test_Score'].median()
    
    # Create scatter plot with quadrants
    for subject in df['Subject'].unique():
        subject_df = df[df['Subject'] == subject]
        ax5.scatter(subject_df['Study_Hours'], subject_df['Test_Score'], 
                   s=150, alpha=0.7, label=subject, edgecolors='black', linewidth=1)
    
    # Add quadrant lines
    ax5.axvline(median_hours, color='gray', linestyle='--', linewidth=2, alpha=0.5)
    ax5.axhline(median_score, color='gray', linestyle='--', linewidth=2, alpha=0.5)
    
    # Add quadrant labels
    ax5.text(median_hours * 0.5, median_score * 1.15, 'Low Effort\nHigh Score', 
            ha='center', va='center', fontsize=11, style='italic', 
            bbox=dict(boxstyle='round', facecolor='lightgreen', alpha=0.7))
    ax5.text(median_hours * 1.5, median_score * 1.15, 'High Effort\nHigh Score', 
            ha='center', va='center', fontsize=11, style='italic',
            bbox=dict(boxstyle='round', facecolor='gold', alpha=0.7))
    ax5.text(median_hours * 0.5, median_score * 0.85, 'Low Effort\nLow Score', 
            ha='center', va='center', fontsize=11, style='italic',
            bbox=dict(boxstyle='round', facecolor='lightcoral', alpha=0.7))
    ax5.text(median_hours * 1.5, median_score * 0.85, 'High Effort\nLow Score', 
            ha='center', va='center', fontsize=11, style='italic',
            bbox=dict(boxstyle='round', facecolor='orange', alpha=0.7))
    
    ax5.set_title('Performance Quadrant Analysis', fontsize=13, fontweight='bold')
    ax5.set_xlabel('Study Hours', fontsize=11)
    ax5.set_ylabel('Test Score (%)', fontsize=11)
    ax5.legend(loc='best', framealpha=0.9)
    ax5.grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig('advanced_insights.png', dpi=300, bbox_inches='tight')
    print("✅ Saved: advanced_insights.png")
    plt.show()

# ============================================================================
# MAIN EXECUTION
# ============================================================================

def main():
    """Main execution function."""
    print("\n" + "="*70)
    print("📚 STUDY TIME ANALYZER - Advanced Analytics Dashboard")
    print("="*70 + "\n")
    
    # Load and validate data
    df = load_and_validate_data("study_data.csv")
    
    # Calculate productivity metrics
    df = calculate_productivity_metrics(df)
    
    # Generate insights and recommendations
    subject_stats = generate_insights(df)
    
    # Create visualizations
    print("\n📊 Generating Visualizations...")
    print("-" * 70)
    
    plot_study_trends(df)
    plot_correlation_analysis(df)
    plot_subject_analysis(df)
    plot_advanced_insights(df)
    
    print("\n" + "="*70)
    print("✨ Analysis Complete! All visualizations have been generated.")
    print("="*70 + "\n")

if __name__ == "__main__":
    main()
