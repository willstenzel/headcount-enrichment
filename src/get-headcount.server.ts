import { z } from "zod"

const companySchema = z.object({
    name: z.string(),
    domain: z.string(),
    year_founded: z.number(),
    industry: z.string(),
    employees_count: z.number(),
    locality: z.string(),
    country: z.string(),
    linkedin_url: z.string(),
})
export type Company = z.infer<typeof companySchema>

export default async function getHeadcount(domain: string): Promise<Company> {
    // const response = await fetch(`https://company-enrichment.p.rapidapi.com/v1?domain=${domain}`, {
    //     headers: {
    //         'X-RapidAPI-Key': "..."
    //     }
    // })
    
    // if (!response.ok) {
    //     throw new Error(`Failed to fetch company data: ${response.statusText}`)
    // }

    // const data = await response.json()

    // Simulated response for demonstration purpose
    const data = {
        name:"Airbnb",
        domain:"airbnb.com",
        year_founded:2008,
        industry:"Internet",
        employees_count:14604,
        locality:"San Francisco",
        country:"United States",
        linkedin_url:"linkedin.com/company/airbnb"
    }

    // Wait 500ms to simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))

    return companySchema.parse(data)
}
