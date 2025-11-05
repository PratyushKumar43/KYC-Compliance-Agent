
'use client';

import React, { useState, useEffect } from 'react';
import type { CustomerApplication, UploadedFile } from '@/lib/complyai-types';
import { handleNewApplication, getApplications } from '@/lib/actions/complyai-actions';
import { FileUploadSection } from './FileUploadSection';
import { ApplicationList } from './ApplicationList';
import { ApplicationDetails } from './ApplicationDetails';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton'; // For loading state
import { ComplyAiLogo } from '@/components/complyai/icons'; // Assuming you have this
import { Button } from '@/components/ui/button';

type ViewState = 'list' | 'form' | 'details';

export function ComplyAiDashboard() {
  const [applications, setApplications] = useState<CustomerApplication[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<CustomerApplication | null>(null);
  const [viewState, setViewState] = useState<ViewState>('list'); // 'list', 'form', 'details'
  const [isLoading, setIsLoading] = useState(true); // For initial data load
  const [isSubmitting, setIsSubmitting] = useState(false); // For form submission
  const { toast } = useToast();

  useEffect(() => {
    async function fetchApplications() {
      setIsLoading(true);
      try {
        const fetchedApps = await getApplications();
        setApplications(fetchedApps);
      } catch (error) {
        toast({ title: "Error fetching applications", description: (error as Error).message, variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    }
    fetchApplications();
  }, [toast]);

  const handleSubmitApplication = async (customerName: string, kycFiles: UploadedFile[], transactionLogs: UploadedFile[]) => {
    setIsSubmitting(true);
    try {
      const newApplication = await handleNewApplication(customerName, kycFiles, transactionLogs);
      setApplications(prevApps => [newApplication, ...prevApps].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      toast({ title: "Application Submitted", description: `${customerName}'s application is being processed.`, variant: "default" });
      setSelectedApplication(newApplication); // Optionally go to details view
      setViewState('details');
    } catch (error) {
      toast({ title: "Submission Error", description: (error as Error).message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectApplication = (applicationId: string) => {
    const app = applications.find(a => a.id === applicationId);
    if (app) {
      setSelectedApplication(app);
      setViewState('details');
    }
  };
  
  const handleApplicationUpdate = (updatedApplication: CustomerApplication) => {
    setApplications(prevApps => prevApps.map(app => app.id === updatedApplication.id ? updatedApplication : app).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    if (selectedApplication?.id === updatedApplication.id) {
      setSelectedApplication(updatedApplication);
    }
  };


  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4 p-4">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="h-32 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      );
    }

    switch (viewState) {
      case 'form':
        return <FileUploadSection onSubmit={handleSubmitApplication} isSubmitting={isSubmitting} />;
      case 'details':
        if (selectedApplication) {
          return <ApplicationDetails application={selectedApplication} onApplicationUpdate={handleApplicationUpdate} onBackToList={() => { setSelectedApplication(null); setViewState('list'); }} />;
        }
        // Fallback if no selected application, though UI flow should prevent this
        setViewState('list'); 
        return null; 
      case 'list':
      default:
        return <ApplicationList applications={applications} onSelectApplication={handleSelectApplication} onNewApplication={() => setViewState('form')} />;
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 min-h-screen">
      <header className="mb-8 pb-4 border-b border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ComplyAiLogo className="h-10 w-10 text-primary" />
            <h1 className="font-headline text-4xl font-bold text-primary">ComplyAI</h1>
          </div>
           {viewState !== 'list' && (
            <Button variant="outline" onClick={() => { setSelectedApplication(null); setViewState('list'); }}>
              Back to Dashboard
            </Button>
          )}
        </div>
        <p className="text-muted-foreground mt-1">AI-Powered Compliance Analysis Dashboard</p>
      </header>
      
      <main>
        {renderContent()}
      </main>

      <footer className="text-center mt-12 py-6 border-t text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} ComplyAI. All rights reserved.
      </footer>
    </div>
  );
}
