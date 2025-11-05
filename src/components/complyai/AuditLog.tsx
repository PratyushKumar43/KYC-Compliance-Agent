
'use client';

import type { AuditEntry, CustomerApplication } from '@/lib/complyai-types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { format } from 'date-fns';
import { IconEdit, IconUser, IconAi, IconDownload } from '@/components/complyai/icons';
import { addAuditCommentToAction } from '@/lib/actions/complyai-actions';
import { useToast } from '@/hooks/use-toast';

interface AuditLogProps {
  application: CustomerApplication;
  onCommentAdded: (updatedApplication: CustomerApplication) => void;
}

export function AuditLog({ application, onCommentAdded }: AuditLogProps) {
  const [comment, setComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const { toast } = useToast();

  const handleAddComment = async () => {
    if (!comment.trim()) {
      toast({ title: "Cannot add empty comment", variant: "destructive" });
      return;
    }
    setIsSubmittingComment(true);
    try {
      const updatedApp = await addAuditCommentToAction(application.id, comment, "Admin Reviewer");
      if (updatedApp) {
        onCommentAdded(updatedApp);
        setComment('');
        toast({ title: "Comment added successfully", variant: "default" });
      } else {
        toast({ title: "Failed to add comment", description: "Application not found.", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error adding comment", description: (error as Error).message, variant: "destructive" });
    } finally {
      setIsSubmittingComment(false);
    }
  };
  
  const handleDownloadReport = () => {
    // This is a placeholder. In a real app, generate a PDF or CSV.
    const reportContent = `ComplyAI - Compliance Report for ${application.customerName}\n\n` +
      `Application ID: ${application.id}\n` +
      `Status: ${application.status}\n` +
      `Created At: ${format(new Date(application.createdAt), "PPP p")}\n\n` +
      `KYC Completeness: ${application.kycCompletenessResult?.isComplete ? 'Complete' : 'Incomplete'}\n` +
      `KYC Reasoning: ${application.kycCompletenessResult?.reasoning}\n\n` +
      `AML Risk: ${application.amlRiskResult?.riskScore}\n` +
      `AML Flags: ${application.amlRiskResult?.flags.join(', ')}\n` +
      `AML Reasoning: ${application.amlRiskResult?.reasoning}\n\n` +
      `Overall Summary: ${application.complianceSummary?.summary}\n` +
      `Overall Risk: ${application.complianceSummary?.riskScore}\n\n` +
      `Audit Trail:\n` +
      application.auditTrail.map(entry => 
        `${format(new Date(entry.timestamp), "PPP p")} - ${entry.actor}: ${entry.action}${entry.details ? ` - ${entry.details}` : ''}`
      ).join('\n');

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ComplyAI_Report_${application.customerName.replace(/\s+/g, '_')}_${application.id.substring(0,8)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Report downloaded (simulated)", description: "A text file report has been generated." });
  };

  const getActorIcon = (actor: string) => {
    if (actor.toLowerCase().includes('ai') || actor.toLowerCase().includes('system')) return <IconAi className="w-4 h-4 mr-1 text-accent" />;
    return <IconUser className="w-4 h-4 mr-1 text-primary" />;
  };

  return (
    <Card className="mt-6 shadow-md">
      <CardHeader className="flex flex-row justify-between items-center">
        <div>
          <CardTitle className="font-headline text-xl flex items-center gap-2"><IconEdit /> Audit Trail</CardTitle>
          <CardDescription>Chronological log of all actions and comments.</CardDescription>
        </div>
        <Button variant="outline" onClick={handleDownloadReport} disabled={application.status === 'Processing' || application.status === 'New'}>
          <IconDownload className="mr-2 h-4 w-4" /> Download Report
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64 border rounded-md p-3 mb-4 bg-background">
          {application.auditTrail.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No audit entries yet.</p>
          ) : (
            <ul className="space-y-3">
              {application.auditTrail.slice().sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(entry => (
                <li key={entry.id} className="text-sm pb-2 border-b border-dashed last:border-b-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="font-semibold flex items-center">{getActorIcon(entry.actor)} {entry.actor}: {entry.action}</span>
                    <span className="text-xs text-muted-foreground">{format(new Date(entry.timestamp), "MMM d, yyyy, h:mm a")}</span>
                  </div>
                  {entry.details && <p className="text-xs text-muted-foreground ml-6 break-words">{entry.details}</p>}
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
        
        <div className="space-y-2">
          <Label htmlFor="auditComment" className="font-semibold">Add Comment (as Admin Reviewer)</Label>
          <Textarea
            id="auditComment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Enter your review comments or actions taken..."
            rows={3}
            disabled={isSubmittingComment || application.status === 'Processing' || application.status === 'New'}
          />
          <Button onClick={handleAddComment} disabled={isSubmittingComment || !comment.trim() || application.status === 'Processing' || application.status === 'New'}>
            {isSubmittingComment ? 'Adding...' : 'Add Comment'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
