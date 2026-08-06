export type StudentCategory = "IT" | "Non-IT" | "Core"

export function getStudentCategory(req?: {
    reason?: string
    coding_platform?: string
    github_url?: string
    coding_profile_url?: string
    skills?: any
}): StudentCategory {
    if (!req) return "IT"

    // 1. Parse tag from reason e.g. [Category: MCA], [Category: Non-IT], [Category: Core], [Category: IT]
    if (req.reason) {
        const match = req.reason.match(/^\[Category:\s*(IT|MCA|Non-IT|Core)\]/i)
        if (match) {
            const cat = match[1].toUpperCase()
            if (cat === "MCA" || cat === "IT") return "IT"
            if (cat === "NON-IT") return "Non-IT"
            if (cat === "CORE") return "Core"
        }
    }

    // 2. Check coding_platform column if set to category
    if (req.coding_platform === "MCA" || req.coding_platform === "IT") return "IT"
    if (req.coding_platform === "Non-IT") return "Non-IT"
    if (req.coding_platform === "Core") return "Core"

    // 3. Fallback check for "Not Applicable" in URLs
    if (req.github_url === "Not Applicable" || req.coding_profile_url === "Not Applicable") {
        return "Non-IT"
    }

    // Default legacy submissions to IT
    return "IT"
}

export function getCleanReason(reason?: string): string {
    if (!reason) return ""
    return reason.replace(/^\[Category:\s*(IT|MCA|Non-IT|Core)\]\r?\n?/i, "")
}
