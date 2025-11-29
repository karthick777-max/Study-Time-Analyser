# 📚 Study Time Analyzer

A comprehensive Python application that tracks and analyzes study hours across different subjects, correlates them with test performance, and provides actionable productivity feedback through advanced visualizations.

## ✨ Features

### 📊 Advanced Analytics
- **Productivity Metrics**: Calculate efficiency scores (points per study hour)
- **Correlation Analysis**: Understand the relationship between study time and performance
- **Subject-wise Performance**: Compare efficiency across different subjects
- **Trend Analysis**: Track study patterns and score improvements over time
- **Personalized Recommendations**: Get actionable insights to improve study habits

### 📈 Comprehensive Visualizations

#### 1. **Study Trends Dashboard** (`study_trends.png`)
- Daily total study hours with trend lines
- Subject-wise study time progression
- Average test scores over time
- Daily productivity metrics (points/hour)

#### 2. **Correlation Analysis** (`correlation_analysis.png`)
- Overall study hours vs test score scatter plot with regression
- Subject-specific correlation patterns
- Correlation heatmap for all metrics
- Productivity distribution by subject (box plots)

#### 3. **Subject Analysis** (`subject_analysis.png`)
- Total study hours by subject (bar chart)
- Average test scores by subject (horizontal bar chart)
- Study time distribution (pie chart)
- Productivity ranking with median comparison

#### 4. **Advanced Insights** (`advanced_insights.png`)
- Study session duration distribution
- Test score distribution (violin plot)
- Study efficiency categories breakdown
- Weekly study pattern analysis
- Performance quadrant analysis (effort vs results)

## 🚀 Getting Started

### Prerequisites

```bash
pip install pandas numpy matplotlib seaborn scipy
```

### Installation

1. Clone or download this repository
2. Ensure you have Python 3.7+ installed
3. Install required dependencies (see above)

### Usage

1. **Prepare your data**: Edit `study_data.csv` with your study records
2. **Run the analyzer**:
   ```bash
   python analyzer.py
   ```
3. **View results**: The script will generate:
   - Console output with detailed insights and recommendations
   - Four high-resolution PNG visualizations

## 📝 Data Format

The `study_data.csv` file should have the following columns:

| Column | Type | Description |
|--------|------|-------------|
| `Date` | Date (YYYY-MM-DD) | Date of study session |
| `Subject` | String | Subject name (e.g., Math, Physics) |
| `Study_Hours` | Float | Hours spent studying |
| `Test_Score` | Integer | Test score (0-100) |

### Example Data

```csv
Date,Subject,Study_Hours,Test_Score
2025-01-01,Math,2.0,78
2025-01-01,Physics,1.5,72
2025-01-02,Math,2.5,82
2025-01-02,English,1.5,75
```

## 📊 Understanding Your Results

### Productivity Score
**Formula**: `Test_Score / Study_Hours`

- **Excellent** (>35): Highly efficient studying
- **High** (30-35): Good study efficiency
- **Medium** (25-30): Average efficiency, room for improvement
- **Low** (<25): Need to improve study methods

### Correlation Coefficient
Measures the relationship between study hours and test scores:

- **>0.7**: Strong positive correlation - more study = better scores
- **0.4-0.7**: Moderate positive correlation - study helps, quality matters
- **0-0.4**: Weak positive correlation - focus on study quality
- **<0**: Negative correlation - review study methods

### Performance Quadrants

1. **Low Effort, High Score** (Green): Natural aptitude or efficient study methods
2. **High Effort, High Score** (Gold): Hard work paying off
3. **Low Effort, Low Score** (Red): Need to increase study time
4. **High Effort, Low Score** (Orange): Need to improve study techniques

## 🎯 Sample Insights

The analyzer provides personalized recommendations such as:

- Optimal study session duration based on your data
- Subjects that need efficiency improvements
- Study time balance recommendations
- Correlation strength interpretation
- Best and worst performing subjects

## 🛠️ Customization

### Modify Efficiency Thresholds

Edit the `calculate_productivity_metrics()` function:

```python
df['Efficiency'] = pd.cut(df['Productivity'], 
                          bins=[0, 25, 30, 35, float('inf')],
                          labels=['Low', 'Medium', 'High', 'Excellent'])
```

### Change Visualization Style

Modify the seaborn theme at the top of the script:

```python
sns.set_style("whitegrid")  # Options: darkgrid, white, dark, ticks
sns.set_palette("husl")     # Options: deep, muted, bright, pastel, dark, colorblind
```

## 📦 Output Files

After running the analyzer, you'll get:

1. **study_trends.png** - Time-series analysis of study patterns
2. **correlation_analysis.png** - Relationship between study time and scores
3. **subject_analysis.png** - Subject-wise performance breakdown
4. **advanced_insights.png** - Advanced statistical analysis

All images are saved at 300 DPI for high-quality printing or presentations.

## 🔍 Troubleshooting

### Missing Dependencies
```bash
pip install --upgrade pandas numpy matplotlib seaborn scipy
```

### File Not Found Error
Ensure `study_data.csv` is in the same directory as `analyzer.py`

### Invalid Data Warning
Check that:
- Dates are in YYYY-MM-DD format
- Study_Hours and Test_Score are numeric
- No empty rows in the CSV

## 📈 Future Enhancements

Potential features for future versions:
- [ ] Interactive web dashboard
- [ ] Export to PDF report
- [ ] Goal setting and tracking
- [ ] Study session reminders
- [ ] Integration with calendar apps
- [ ] Machine learning predictions
- [ ] Mobile app companion

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork this project and submit pull requests with improvements!

## 📧 Support

For questions or issues, please create an issue in the repository.

---

**Made with ❤️ for students who want to study smarter, not just harder!**
