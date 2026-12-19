// The resume, as tables. Edit this file to update what the query console returns.
const GITHUB = "https://github.com/gopichand-reddy";

export const tables = {
  projects: [
    { name: "Operations dashboard", question: "What changed profit, and which plant needs help?", tools: "SQL, Python, JavaScript", link: "https://gopichand-reddy.github.io/operations-performance-dashboard/" },
    { name: "Subscription analytics", question: "Who is about to cancel, and did the new onboarding work?", tools: "SQL, Python, SciPy, Streamlit", link: `${GITHUB}/saas-subscription-analytics` },
    { name: "Healthcare claims", question: "Which claims were paid wrongly?", tools: "SQL, Python", link: `${GITHUB}/healthcare-claims-analytics` },
    { name: "Demand forecasting", question: "How much stock should each warehouse order?", tools: "SQL, Python, Excel", link: `${GITHUB}/inventory-demand-forecasting` },
  ],
  experience: [
    { company: "Adobe", title: "Data Analyst", location: "San Jose, CA", started: "2025-06", ended: "Present", industry: "Software", focus: "Churn, A/B testing, Power BI" },
    { company: "Humana", title: "Data Analyst", location: "Louisville, KY", started: "2024-08", ended: "2025-05", industry: "Healthcare", focus: "Claims, Tableau, HEDIS care gaps" },
    { company: "HCLTech", title: "Data Analyst", location: "Hyderabad, India", started: "2021-01", ended: "2023-11", industry: "IT services", focus: "ETL, data quality, forecasting" },
  ],
  // Figures come from the resume.
  results: [
    { result: "Less processing time", percent: 40, source: "HCLTech" },
    { result: "Higher operational efficiency", percent: 30, source: "Adobe" },
    { result: "Faster project delivery", percent: 30, source: "Humana" },
    { result: "More revenue from engagement and retention", percent: 25, source: "Career summary" },
    { result: "Better team efficiency", percent: 20, source: "Career summary" },
  ],
  skills: [
    { skill: "SQL", area: "Analysis", used_in: "All roles and projects" },
    { skill: "Python", area: "Analysis", used_in: "Adobe, all projects" },
    { skill: "Pandas", area: "Analysis", used_in: "Adobe, all projects" },
    { skill: "A/B testing", area: "Analysis", used_in: "Adobe, Subscription analytics" },
    { skill: "Customer segmentation", area: "Analysis", used_in: "Adobe, Subscription analytics" },
    { skill: "Regression forecasting", area: "Analysis", used_in: "HCLTech, Demand forecasting" },
    { skill: "Power BI and DAX", area: "Dashboards", used_in: "Adobe" },
    { skill: "Tableau", area: "Dashboards", used_in: "Humana" },
    { skill: "Streamlit", area: "Dashboards", used_in: "Subscription analytics" },
    { skill: "Excel and VBA", area: "Dashboards", used_in: "HCLTech, Demand forecasting" },
    { skill: "Snowflake", area: "Data engineering", used_in: "Adobe" },
    { skill: "SQL Server", area: "Data engineering", used_in: "Humana, HCLTech" },
    { skill: "Azure Data Factory", area: "Data engineering", used_in: "HCLTech" },
    { skill: "SSIS", area: "Data engineering", used_in: "HCLTech" },
    { skill: "Alteryx", area: "Data engineering", used_in: "HCLTech" },
    { skill: "Dimensional modeling", area: "Data engineering", used_in: "Demand forecasting" },
    { skill: "Claims auditing", area: "Healthcare", used_in: "Humana, Healthcare claims" },
    { skill: "HEDIS care gaps", area: "Healthcare", used_in: "Humana, Healthcare claims" },
    { skill: "HIPAA de-identification", area: "Healthcare", used_in: "Humana, Healthcare claims" },
  ],
  education: [
    { degree: "Master's in Computer Science", school: "University of Central Missouri" },
    { degree: "Bachelor's in Computer Science", school: "Anil Neerukonda Institute of Technology and Sciences" },
  ],
};

export const questions = [
  ["What have you built?", "SELECT name, question, link\nFROM projects"],
  ["Where have you worked?", "SELECT company, title, focus, started, ended\nFROM experience\nORDER BY started DESC"],
  ["What results did you get?", "SELECT result, source, percent\nFROM results\nORDER BY percent DESC"],
  ["What are you good at?", "SELECT area, COUNT(*)\nFROM skills\nGROUP BY area\nORDER BY count DESC"],
  ["Do you know healthcare data?", "SELECT skill, used_in\nFROM skills\nWHERE area = 'Healthcare'"],
  ["Where did you use Excel?", "SELECT skill, area, used_in\nFROM skills\nWHERE skill LIKE '%excel%'"],
];
