
'use client';

import type { CustomerApplication } from '@/lib/complyai-types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { IconRiskLow, IconRiskMedium, IconRiskHigh, IconStatusOk, IconStatusError, IconStatusWarning, IconAi } from '@/components/complyai/icons';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ResultsDisplayProps {
  application: CustomerApplication;
}

function getRiskBadgeVariant(riskScore?: 'Low' | 'Medium' | 'High'): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (!riskScore) return 'outline';
  switch (riskScore) {
    case 'Low': return 'default'; // default is often primary, which works for 'Low' if green is primary
    case 'Medium': return 'secondary'; // secondary/warning
    case 'High': return 'destructive';
    default: return 'outline';
  }
}

function getRiskIcon(riskScore?: 'Low' | 'Medium' | 'High') {
  if (!riskScore) return <IconStatusWarning className="w-5 h-5" />;
  switch (riskScore) {
    case 'Low': return <IconRiskLow className="w-5 h-5" />;
    case 'Medium': return <IconRiskMedium className="w-5 h-5" />;
    case 'High': return <IconRiskHigh className="w-5 h-5" />;
    default: return <IconStatusWarning className="w-5 h-5" />;
  }
}

export function ResultsDisplay({ application }: ResultsDisplayProps) {
  const { kycCompletenessResult, amlRiskResult, complianceSummary, analysisError } = application;

  if (analysisError) {
    return (
      <Alert variant="destructive" className="mt-4">
        <IconStatusError className="h-4 w-4" />
        <AlertTitle>Analysis Error</AlertTitle>
        <AlertDescription>{analysisError}</AlertDescription>
      </Alert>
    );
  }
  
  if (!kycCompletenessResult && !amlRiskResult && !complianceSummary) {
     return (
      <Card className="mt-6 shadow-md">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center gap-2"><IconAi /> AI Compliance Analysis Results</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Analysis results will appear here once processing is complete.</p>
          {application.status === 'Processing' && <p className="text-accent font-semibold mt-2">Processing in progress...</p>}
        </CardContent>
      </Card>
    );
  }


  return (
    <Card className="mt-6 shadow-md">
      <CardHeader>
        <CardTitle className="font-headline text-xl flex items-center gap-2"><IconAi /> AI Compliance Analysis Results</CardTitle>
        {complianceSummary && (
          <div className="flex items-center gap-2 mt-2">
            <CardDescription>Overall Risk Assessment:</CardDescription>
            {getRiskIcon(complianceSummary.riskScore)}
            <Badge variant={getRiskBadgeVariant(complianceSummary.riskScore)} className="text-sm px-3 py-1">
              {complianceSummary.riskScore}
            </Badge>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {complianceSummary && (
          <div>
            <h3 className="font-semibold text-lg mb-1">Executive Summary</h3>
            <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">{complianceSummary.summary}</p>
          </div>
        )}

        <Accordion type="multiple" className="w-full" defaultValue={['kyc', 'aml']}>
          {kycCompletenessResult && (
            <AccordionItem value="kyc">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center gap-2">
                  {kycCompletenessResult.isComplete ? <IconStatusOk className="w-5 h-5" /> : <IconStatusError className="w-5 h-5" />}
                  KYC Document Completeness
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-2 pt-2">
                <p><strong>Status:</strong> {kycCompletenessResult.isComplete ? 'Complete' : 'Incomplete'}</p>
                {!kycCompletenessResult.isComplete && kycCompletenessResult.missingInformation.length > 0 && (
                  <div>
                    <strong>Missing Information:</strong>
                    <ul className="list-disc list-inside ml-4 text-sm">
                      {kycCompletenessResult.missingInformation.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </div>
                )}
                <p><strong>AI Reasoning:</strong> <span className="text-sm text-muted-foreground">{kycCompletenessResult.reasoning}</span></p>
              </AccordionContent>
            </AccordionItem>
          )}

          {amlRiskResult && (
            <AccordionItem value="aml">
              <AccordionTrigger className="text-lg font-semibold">
                 <div className="flex items-center gap-2">
                    {getRiskIcon(amlRiskResult.riskScore)}
                    AML Risk Flags
                 </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-2 pt-2">
                <div className="flex items-center gap-2">
                   <p><strong>Risk Score:</strong></p>
                   <Badge variant={getRiskBadgeVariant(amlRiskResult.riskScore)}>{amlRiskResult.riskScore}</Badge>
                </div>
                {amlRiskResult.flags.length > 0 && (
                  <div>
                    <strong>Identified Flags:</strong>
                    <ul className="list-disc list-inside ml-4 text-sm">
                      {amlRiskResult.flags.map((flag, index) => <li key={index}>{flag}</li>)}
                    </ul>
                  </div>
                )}
                <p><strong>AI Reasoning:</strong> <span className="text-sm text-muted-foreground">{amlRiskResult.reasoning}</span></p>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}
