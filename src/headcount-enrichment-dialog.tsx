import { useState, useEffect } from "react";
import { Button, TextBlock, Column, Row, Section, useQuery } from "attio/client";
import getHeadcount from "./get-headcount.server";
import getCompanyDomainQuery from "./graphql/get-company-domains.graphql";
import updateEmployeeCount from "./update-employee-count.server";

interface HeadcountEnrichmentDialogProps {
  recordId: string;
  hideDialog: () => void;
}

export function HeadcountEnrichmentDialog({ recordId, hideDialog }: HeadcountEnrichmentDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; domain?: string; count?: number } | null>(null);

  const companyData = useQuery(getCompanyDomainQuery, { recordId });

  // Get the first domain from the company data
  const domain = companyData.company?.domains?.[0];

  // Auto-trigger enrichment when dialog opens and domain is available
  useEffect(() => {
    if (domain && !result && !isLoading) {
      handleEnrichment();
    }
  }, [domain, result, isLoading]);

  const handleEnrichment = async () => {
    if (!domain) {
      setResult({
        success: false,
        message: "No domains found for this company. Please add a domain to the company record first."
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const headcountData = await getHeadcount(domain);
      
      if (headcountData && headcountData.employees_count) {
        const count = headcountData.employees_count;
        
        // Update the record with the employee count
        const updateResult = await updateEmployeeCount(recordId, count);
        
        if (updateResult.success) {
          setResult({
            success: true,
            message: `Successfully enriched headcount data for ${domain} and updated record`,
            domain,
            count
          });
        } else {
          setResult({
            success: false,
            message: `Found headcount data but failed to update record: ${updateResult.error}`,
            domain,
            count
          });
        }
      } else {
        setResult({
          success: false,
          message: `Headcount data not found for ${domain}`,
          domain
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : "An unexpected error occurred",
        domain
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle case where company has no domains
  useEffect(() => {
    if (companyData.company && (!companyData.company.domains || companyData.company.domains.length === 0)) {
      setResult({
        success: false,
        message: "No domains found for this company. Please add a domain to the company record first."
      });
    }
  }, [companyData.company]);

  // Handle case where company is not found
  if (!companyData.company) {
    return (
      <Column>
        <Section title="Error">
          <Row>
            <TextBlock align="left">❌ Company data not found</TextBlock>
          </Row>
        </Section>
        <Row>
          <Button label="Close" onClick={hideDialog} />
        </Row>
      </Column>
    );
  }

  // Loading state
  if (!result) {
    return (
      <Column>
        <Row>
          <TextBlock align="left">🔄 Enriching headcount data for {domain}...</TextBlock>
        </Row>
        <Row>
          <Button label="Cancel" onClick={hideDialog} variant="secondary" />
        </Row>
      </Column>
    );
  }

  // Results state
  if (result) {
    return (
      <Column>
        <Section title={result.success ? "✅ Success" : "❌ Error"}>
          <Row>
            <TextBlock align="left">{result.message}</TextBlock>
          </Row>
          {result.success && result.count && (
            <Row>
              <TextBlock align="left">Employee Count: <strong>{result.count.toLocaleString()}</strong></TextBlock>
            </Row>
          )}
        </Section>
        <Row>
          <Button label="Close" onClick={hideDialog} />
        </Row>
      </Column>
    );
  }

  // Initial loading state
  return (
    <Column>
      <Row>
        <TextBlock align="left">Loading company data...</TextBlock>
      </Row>
    </Column>
  );
}