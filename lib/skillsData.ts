import { StudentCategory } from "./category"

export interface SkillCategoryGroup {
    groupName: string
    skills: string[]
}

export const CATEGORY_SKILLS_DATA: Record<StudentCategory, { title: string; groups: SkillCategoryGroup[] }> = {
    "IT": {
        title: "Technical Profile",
        groups: [
            {
                groupName: "Programming Languages & Frameworks",
                skills: [
                    "Java", "Python", "C", "C++", "JavaScript", "TypeScript",
                    "React", "Angular", "Next.js", "Node.js", "Spring Boot",
                    "REST APIs", "Data Structures", "Algorithms"
                ]
            },
            {
                groupName: "Databases & Cloud",
                skills: [
                    "SQL", "MySQL", "PostgreSQL", "MongoDB", "AWS", "Azure",
                    "Docker", "Kubernetes", "Git", "GitHub"
                ]
            },
            {
                groupName: "Advanced IT Fields",
                skills: [
                    "Machine Learning", "Artificial Intelligence", "Cyber Security"
                ]
            }
        ]
    },
    "Non-IT": {
        title: "Professional Skills",
        groups: [
            {
                groupName: "Software & Office Tools",
                skills: [
                    "MS Excel", "Advanced Excel", "MS Word", "PowerPoint",
                    "Outlook", "Power BI", "Tableau", "Tally ERP", "SAP", "CRM Tools"
                ]
            },
            {
                groupName: "Business & Management",
                skills: [
                    "Marketing", "Digital Marketing", "Sales", "HR Management",
                    "Recruitment", "Finance", "Accounting", "Taxation",
                    "Business Analytics", "Operations"
                ]
            },
            {
                groupName: "Soft Skills",
                skills: [
                    "Communication", "Leadership", "Teamwork", "Problem Solving",
                    "Time Management", "Presentation Skills", "Negotiation",
                    "Customer Relationship Management"
                ]
            }
        ]
    },
    "Core": {
        title: "Core Technical Skills",
        groups: [
            {
                groupName: "Mechanical Engineering",
                skills: [
                    "AutoCAD", "SolidWorks", "CATIA", "ANSYS", "CNC Programming", "GD&T"
                ]
            },
            {
                groupName: "Civil Engineering",
                skills: [
                    "AutoCAD Civil", "STAAD Pro", "ETABS", "Revit", "Surveying", "Quantity Estimation"
                ]
            },
            {
                groupName: "Electrical Engineering",
                skills: [
                    "MATLAB", "ETAP", "PLC", "SCADA", "Electrical Design"
                ]
            },
            {
                groupName: "Electronics Engineering",
                skills: [
                    "Embedded Systems", "VLSI", "PCB Design", "Arduino", "Raspberry Pi", "IoT"
                ]
            },
            {
                groupName: "General Industrial Engineering",
                skills: [
                    "Quality Control", "Production Planning", "Project Management",
                    "Lean Manufacturing", "Six Sigma", "Industrial Safety"
                ]
            }
        ]
    }
}

export function getAllSkillsForCategory(category: StudentCategory): string[] {
    const data = CATEGORY_SKILLS_DATA[category] || CATEGORY_SKILLS_DATA["IT"]
    return data.groups.flatMap(g => g.skills)
}
