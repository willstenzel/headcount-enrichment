"use server";

import { attioFetch } from "attio/server";

export default async function updateEmployeeCount(recordId: string, employeeCount: number) {
  try {
    const response = await attioFetch({
      method: "PATCH",
      path: `/v2/objects/companies/records/${recordId}`,
      body: {
        data: {
          values: {
            "fd28ceb6-64db-4efe-9739-4251500065f4": employeeCount
          }
        }
      }
    });

    return { success: true, data: response.data };
  } catch (error) {
    console.error("Failed to update employee count:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to update record" 
    };
  }
}
