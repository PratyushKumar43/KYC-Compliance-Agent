
'use client';

import type { CustomerApplication, UploadedFile } from '@/lib/complyai-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ResultsDisplay } from './ResultsDisplay';
import { AuditLog } from './AuditLog';
import { FilePreview } from './FilePreview';
import { useState } from 'react';
import { format } from 'date-fns';
import { IconPdf, IconImage, IconCsv, IconUser, IconEye } from '@/components/complyai/icons';
import { updateApplicationStatusAction } from '@/lib/actions/complyai-actions';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

interface ApplicationDetailsProps {
  application: CustomerApplication;
  onApplicationUpdate: (updatedApplication: CustomerApplication) => void;
  onBackToList: () => void;
}

export function ApplicationDetails({ application, onApplicationUpdate, onBackToList }: ApplicationDetailsProps) {
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const { toast } = useToast();

  const openPreview = (file: UploadedFile) => {
    setSelectedFile(file);
    setIsPreviewOpen(true);
  };

  const handleStatusUpdate = async (newStatus: CustomerApplication['status']) => {
    setIsUpdatingStatus(true);
    try {
      const updatedApp = await updateApplicationStatusAction(application.id, newStatus);
      if (updatedApp) {
        onApplicationUpdate(updatedApp);
        toast({ title: `Status updated to ${newStatus}`, variant: "default" });
      } else {
        toast({ title: "Failed to update status", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error updating status", description: (error as Error).message, variant: "destructive" });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const getFileIcon = (file: UploadedFile) => {
    if (file.type.startsWith('image/')) return <IconImage className="w-5 h-5 text-accent" />;
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) return <IconPdf className="w-5 h-5 text-accent" />;
    if (file.type === 'text/csv' || file.name.endsWith('.csv')) return <IconCsv className="w-5 h-5 text-accent" />;
    return <IconUser className="w-5 h-5 text-muted-foreground" />;
  };
  
  const renderStatusBadge = (status: CustomerApplication['status']) => {
    let variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'outline';
    if (status === 'Approved') variant = 'default'; // green (assuming default is themed that way)
    else if (status === 'Rejected' || status === 'Error') variant = 'destructive';
    else if (status === 'PendingReview' || status === 'Escalated') variant = 'secondary'; // yellow/orange
    
    return <Badge variant={variant} className="text-sm">{status}</Badge>;
  };


  return (
    <div className="space-y-6 p-1">
       <Button onClick={onBackToList} variant="outline" className="mb-4">&larr; Back to Applications</Button>
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="font-headline text-3xl text-primary flex items-center gap-2">
                <IconUser className="w-8 h-8" /> {application.customerName}
              </CardTitle>
              <CardDescription className="text-base">
                Application ID: {application.id} <br />
                Submitted: {format(new Date(application.createdAt), "PPP p")} | Last Updated: {format(new Date(application.lastUpdatedAt), "PPP p")}
              </CardDescription>
            </div>
            <div className="text-right">
                <p className="text-sm text-muted-foreground mb-1">Status</p>
                {renderStatusBadge(application.status)}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <Separator />
          <div>
            <h3 className="font-semibold text-lg mb-2">Uploaded KYC Documents</h3>
            {application.kycDocuments.length > 0 ? (
              <ul className="space-y-1">
                {application.kycDocuments.map(doc => (
                  <li key={doc.id} className="flex items-center justify-between p-2 border rounded-md bg-muted/30">
                    <div className="flex items-center gap-2">
                      {getFileIcon(doc)} {doc.name} ({(doc.size / 1024).toFixed(1)} KB)
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => openPreview(doc)}><IconEye className="mr-1 h-4 w-4" />Preview</Button>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted-foreground">No KYC documents uploaded.</p>}
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">Uploaded Transaction Logs</h3>
            {application.transactionLogs.length > 0 ? (
              <ul className="space-y-1">
                {application.transactionLogs.map(log => (
                  <li key={log.id} className="flex items-center justify-between p-2 border rounded-md bg-muted/30">
                     <div className="flex items-center gap-2">
                      {getFileIcon(log)} {log.name} ({(log.size / 1024).toFixed(1)} KB)
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => openPreview(log)}><IconEye className="mr-1 h-4 w-4" />Preview</Button>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted-foreground">No transaction logs uploaded.</p>}
          </div>
           <Separator />
        </CardContent>

        <CardFooter className="flex flex-col items-start gap-4">
           <div className="w-full">
            {(application.status === 'PendingReview' || application.status === 'Escalated') && (
                <div className="flex gap-2 items-center">
                <p className="font-semibold">Actions:</p>
                <Button onClick={() => handleStatusUpdate('Approved')} disabled={isUpdatingStatus} variant="default" className="bg-green-600 hover:bg-green-700 text-white">Approve</Button>
                <Button onClick={() => handleStatusUpdate('Escalated')} disabled={isUpdatingStatus} variant="secondary">Escalate</Button>
                <Button onClick={() => handleStatusUpdate('Rejected')} disabled={isUpdatingStatus} variant="destructive">Reject</Button>
                </div>
            )}
            {application.status === 'Approved' && <p className="text-green-600 font-semibold">This application has been approved.</p>}
            {application.status === 'Rejected' && <p className="text-red-600 font-semibold">This application has been rejected.</p>}
             {isUpdatingStatus && <p className="text-sm text-accent">Updating status...</p>}
           </div>
        </CardFooter>
      </Card>

      <ResultsDisplay application={application} />
      <AuditLog application={application} onCommentAdded={onApplicationUpdate} />

      {selectedFile && <FilePreview file={selectedFile} isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} />}
    </div>
  );
}
